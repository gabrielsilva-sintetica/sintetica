-- Cada chamada ao modelo passa a dizer em qual conta da API foi cobrada (01/11, pedido do Gabriel: Vega e Spider só na conta nova).
--   vega       = conta nova (Fernando): chat, flutuante e delegações do Vega
--   spider     = conta nova (Fernando): revisão diária do Spider direto na API (ANTHROPIC_API_KEY_SPIDER)
--   distilla   = conta atual (Gabriel): Distilla
--   assinatura = Claude Code, Antigravity e ChatGPT da VPS (custo 0)
-- Linhas anteriores a esta migration ficam com `conta` nula (não dá para saber a conta delas); a tela mostra "sem conta".

alter table painel.llm_usage add column if not exists conta text;
alter table painel.llm_usage drop constraint if exists llm_usage_conta_check;
alter table painel.llm_usage add constraint llm_usage_conta_check check (conta is null or conta in ('vega', 'spider', 'distilla', 'assinatura'));
comment on column painel.llm_usage.conta is 'Conta da API que cobrou a chamada: vega | spider (conta nova), distilla (conta atual), assinatura (VPS, custo 0).';
create index if not exists llm_usage_conta_idx on painel.llm_usage (conta, created_at desc);

-- o que já é da assinatura da VPS
update painel.llm_usage set conta = 'assinatura'
 where conta is null and (purpose like 'vps-%' or purpose like 'spider-vps:%');

-- as funções que gravam a assinatura (fila da VPS, Oficina GPT, Spider) não precisam saber da coluna: o gatilho preenche
create or replace function painel.llm_usage_conta_padrao() returns trigger language plpgsql as $fn$
begin
  if new.conta is null and (new.purpose like 'vps-%' or new.purpose like 'spider-vps:%') then new.conta := 'assinatura'; end if;
  return new;
end $fn$;
revoke all on function painel.llm_usage_conta_padrao() from public, anon, authenticated;
drop trigger if exists trg_llm_usage_conta_padrao on painel.llm_usage;
create trigger trg_llm_usage_conta_padrao before insert on painel.llm_usage for each row execute function painel.llm_usage_conta_padrao();

-- Execução do Spider: com `conta = 'spider'` (revisão pela API) a linha do llm_usage leva o custo real; sem ela, é assinatura (custo 0).
create or replace function painel.spider_execucao_registrar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_id uuid; v_novo boolean; v_conta text;
begin
  perform painel._need_object(p);
  if coalesce(p->>'tipo', '') = '' or coalesce(p->>'resultado', '') = '' then
    raise exception 'tipo_e_resultado_obrigatorios: "tipo" e "resultado" são obrigatórios' using errcode = '22023';
  end if;
  v_conta := case when p->>'conta' = 'spider' then 'spider' else 'assinatura' end;
  v_id := coalesce(nullif(p->>'id', '')::uuid, gen_random_uuid());
  insert into painel.spider_execucoes (id, tipo, achado, alvo, branch, commit_sha, inicio, duracao_ms, modelo, input_tokens, output_tokens,
                                       cache_write_tokens, cache_read_tokens, custo_equivalente_usd, resultado, detalhe, sessao)
  values (v_id, p->>'tipo', left(p->>'achado', 200), left(p->>'alvo', 300), left(p->>'branch', 200), left(p->>'commit_sha', 64),
          coalesce(nullif(p->>'inicio', '')::timestamptz, now()), greatest(coalesce((p->>'duracao_ms')::int, 0), 0), left(p->>'modelo', 100),
          greatest(coalesce((p->>'input_tokens')::int, 0), 0), greatest(coalesce((p->>'output_tokens')::int, 0), 0),
          greatest(coalesce((p->>'cache_write_tokens')::int, 0), 0), greatest(coalesce((p->>'cache_read_tokens')::int, 0), 0),
          greatest(coalesce((p->>'custo_equivalente_usd')::numeric, 0), 0), p->>'resultado', left(p->>'detalhe', 4000), left(p->>'sessao', 100))
  on conflict (id) do nothing;
  get diagnostics v_novo = row_count;
  -- a linha do llm_usage só entra quando houve modelo de verdade (tokens)
  if v_novo and coalesce((p->>'input_tokens')::int, 0) + coalesce((p->>'output_tokens')::int, 0) + coalesce((p->>'cache_read_tokens')::int, 0) > 0 then
    insert into painel.llm_usage (layer, model, input_tokens, output_tokens, cache_write_tokens, cache_read_tokens, cost_usd, request_id, purpose, conta)
    values ('manager', coalesce(nullif(p->>'modelo', ''), 'claude-code'), greatest(coalesce((p->>'input_tokens')::int, 0), 0),
            greatest(coalesce((p->>'output_tokens')::int, 0), 0), greatest(coalesce((p->>'cache_write_tokens')::int, 0), 0),
            greatest(coalesce((p->>'cache_read_tokens')::int, 0), 0),
            case when v_conta = 'spider' then greatest(coalesce((p->>'custo_equivalente_usd')::numeric, 0), 0) else 0 end,
            'spider-vps:' || v_id::text, 'spider-vps:' || (p->>'tipo'), v_conta)
    on conflict (request_id) do nothing;
  end if;
  return jsonb_build_object('id', v_id, 'novo', v_novo);
end $fn$;
revoke all on function painel.spider_execucao_registrar(jsonb) from public, anon, authenticated;
grant execute on function painel.spider_execucao_registrar(jsonb) to service_role;

-- Reconciliação com o Console: soma o llm_usage por conta e, se vierem os gastos do Console, mostra a diferença.
--   select painel.uso_por_conta('{"desde":"2026-11-01","ate":"2026-11-30","console_nova_usd":12.34,"console_atual_usd":5.6}');
-- Conta nova = vega + spider; conta atual = distilla. `sem_conta` = linhas de antes desta migration.
create or replace function painel.uso_por_conta(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_de date := coalesce(nullif(p->>'desde', '')::date, date_trunc('month', v_hoje::timestamp)::date);
  v_ate date := coalesce(nullif(p->>'ate', '')::date, v_hoje);
  v_nova numeric; v_atual numeric; v_cn numeric := nullif(p->>'console_nova_usd', '')::numeric; v_ca numeric := nullif(p->>'console_atual_usd', '')::numeric;
begin
  select coalesce(sum(cost_usd) filter (where conta in ('vega', 'spider')), 0), coalesce(sum(cost_usd) filter (where conta = 'distilla'), 0)
    into v_nova, v_atual
    from painel.llm_usage
   where (created_at at time zone 'America/Sao_Paulo')::date between v_de and v_ate;
  return jsonb_build_object(
    'periodo', jsonb_build_object('desde', v_de, 'ate', v_ate),
    'por_conta', (select coalesce(jsonb_agg(x order by (x->>'usd')::numeric desc), '[]'::jsonb) from (
                    select jsonb_build_object('conta', coalesce(conta, 'sem_conta'), 'usd', round(sum(cost_usd), 4), 'chamadas', count(*),
                             'input_tokens', sum(input_tokens), 'output_tokens', sum(output_tokens),
                             'cache_write_tokens', sum(cache_write_tokens), 'cache_read_tokens', sum(cache_read_tokens)) as x
                      from painel.llm_usage
                     where (created_at at time zone 'America/Sao_Paulo')::date between v_de and v_ate
                     group by conta) t),
    'conta_nova_usd', round(v_nova, 4),
    'conta_atual_usd', round(v_atual, 4),
    'comparacao', jsonb_build_object(
      'nova', case when v_cn is null then null else jsonb_build_object('painel_usd', round(v_nova, 4), 'console_usd', v_cn, 'diferenca_usd', round(v_cn - v_nova, 4),
                     'diferenca_pct', case when v_cn > 0 then round((v_cn - v_nova) / v_cn * 100, 1) end) end,
      'atual', case when v_ca is null then null else jsonb_build_object('painel_usd', round(v_atual, 4), 'console_usd', v_ca, 'diferenca_usd', round(v_ca - v_atual, 4),
                      'diferenca_pct', case when v_ca > 0 then round((v_ca - v_atual) / v_ca * 100, 1) end) end));
end $fn$;
revoke all on function painel.uso_por_conta(jsonb) from public, anon, authenticated;
grant execute on function painel.uso_por_conta(jsonb) to service_role;

-- Tela Créditos: "por_conta" dos últimos 30 dias ao lado de finalidade e modelo (o resto da função é o da migration 20261101020000).
create or replace function painel.creditos_resumo() returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_primeira date; v_total numeric; v_gasto_desde numeric; v_saldo numeric; v_media numeric; v_cfg record;
begin
  select min(carregado_em), coalesce(sum(valor_usd), 0) into v_primeira, v_total from painel.api_creditos;
  select * into v_cfg from painel.api_creditos_config where id;
  select coalesce(sum(cost_usd), 0) into v_gasto_desde from painel.llm_usage
   where v_primeira is not null and (created_at at time zone 'America/Sao_Paulo')::date >= v_primeira;
  v_saldo := case when v_primeira is null then null else round(v_total - v_gasto_desde, 2) end;
  select coalesce(sum(cost_usd), 0) / 7 into v_media from painel.llm_usage where created_at > now() - interval '7 days';

  return jsonb_build_object(
    'gerado_em', now(),
    'config', jsonb_build_object('alerta_saldo_usd', v_cfg.alerta_saldo_usd, 'alerta_dias', v_cfg.alerta_dias),
    'recargas', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'valor_usd', c.valor_usd, 'carregado_em', c.carregado_em,
                   'nota', c.nota, 'por', (select u.username from painel.panel_users u where u.id = c.por))
                   order by c.carregado_em desc, c.criado_em desc), '[]'::jsonb) from painel.api_creditos c),
    'total_carregado_usd', v_total,
    'primeira_recarga', v_primeira,
    'gasto_desde_primeira_usd', round(v_gasto_desde, 2),
    'saldo_estimado_usd', v_saldo,
    'media_diaria_7d_usd', round(v_media, 2),
    'dias_restantes', case when v_saldo is not null and v_media > 0 then round(v_saldo / v_media, 1) end,
    'gasto_hoje_usd', (select round(coalesce(sum(cost_usd), 0), 2) from painel.llm_usage
                        where (created_at at time zone 'America/Sao_Paulo')::date = v_hoje),
    'gasto_mes_usd', (select round(coalesce(sum(cost_usd), 0), 2) from painel.llm_usage
                       where date_trunc('month', created_at at time zone 'America/Sao_Paulo') = date_trunc('month', v_hoje::timestamp)),
    'por_dia', (select jsonb_agg(jsonb_build_object('dia', d.dia, 'usd', round(coalesce(g.usd, 0), 2)) order by d.dia)
                  from generate_series(v_hoje - 29, v_hoje, interval '1 day') as d(dia)
                  left join (select (created_at at time zone 'America/Sao_Paulo')::date as dia, sum(cost_usd) as usd
                               from painel.llm_usage where created_at > now() - interval '31 days' group by 1) g on g.dia = d.dia::date),
    'por_finalidade', (select coalesce(jsonb_agg(x order by (x->>'usd')::numeric desc), '[]'::jsonb) from (
                         select jsonb_build_object('nome', coalesce(purpose, '(sem finalidade)'), 'usd', round(sum(cost_usd), 2), 'chamadas', count(*)) as x
                           from painel.llm_usage where created_at > now() - interval '30 days' and cost_usd > 0
                          group by purpose order by sum(cost_usd) desc limit 6) t),
    'por_modelo', (select coalesce(jsonb_agg(x order by (x->>'usd')::numeric desc), '[]'::jsonb) from (
                     select jsonb_build_object('nome', coalesce(model, '(sem modelo)'), 'usd', round(sum(cost_usd), 2), 'chamadas', count(*)) as x
                       from painel.llm_usage where created_at > now() - interval '30 days' and cost_usd > 0
                      group by model order by sum(cost_usd) desc limit 6) t),
    'por_conta', (select coalesce(jsonb_agg(x order by (x->>'usd')::numeric desc), '[]'::jsonb) from (
                    select jsonb_build_object('nome', coalesce(conta, 'sem_conta'), 'usd', round(sum(cost_usd), 2), 'chamadas', count(*)) as x
                      from painel.llm_usage where created_at > now() - interval '30 days' and cost_usd > 0
                     group by conta) t)
  );
end $fn$;
revoke all on function painel.creditos_resumo() from public, anon, authenticated;
grant execute on function painel.creditos_resumo() to service_role;
