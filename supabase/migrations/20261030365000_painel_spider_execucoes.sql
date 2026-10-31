-- Spider auditor constante (2026-10-30): o Spider passa a CONSERTAR na VPS com o Claude Code logado (assinatura, sem token de
-- API). Para o gasto e o trabalho continuarem visíveis no painel, cada execução dele (conserto, caça a bugs, revisão) é
-- registrada aqui:
--  1. `painel.spider_execucoes`: o que rodou, quanto demorou, o que deu e quanto TERIA custado pela API (equivalente, só
--     informação: a assinatura não cobra por token).
--  2. `painel.spider_execucao_registrar(p)`: grava a execução (idempotente por `id`) e uma linha em `llm_usage` com custo 0
--     (modelo, tokens e propósito `spider-vps:<tipo>`), para o relatório de custo mostrar o volume que saiu da API.
--  3. `painel.spider_execucoes_resumo(p)`: últimas execuções e totais (24 h e 7 dias), para a tela e para o Vega.
-- As tabelas só se leem por função (service_role sem SELECT direto). Aditiva e idempotente; nada se apaga.

set search_path = painel, public;

create table if not exists painel.spider_execucoes (
  id                    uuid primary key default gen_random_uuid(),
  tipo                  text not null,                       -- conserto | caca | revisao | auditoria
  achado                text,                                -- check do achado que motivou
  alvo                  text,
  branch                text,                                -- spider/<achado> (conserto)
  commit_sha            text,
  inicio                timestamptz not null default now(),
  duracao_ms            integer not null default 0,
  modelo                text,
  input_tokens          integer not null default 0,
  output_tokens         integer not null default 0,
  cache_write_tokens    integer not null default 0,
  cache_read_tokens     integer not null default 0,
  custo_equivalente_usd numeric(12,6) not null default 0,    -- o que a API cobraria; na assinatura o gasto real é 0
  resultado             text not null,                       -- proposta | sem_mudanca | teste_falhou | erro | ok | falhou
  detalhe               text,
  sessao                text,                                -- id da sessão do Claude Code
  created_at            timestamptz not null default now()
);
create index if not exists spider_execucoes_inicio_idx on painel.spider_execucoes (inicio desc);
alter table painel.spider_execucoes enable row level security;
revoke all on painel.spider_execucoes from public, anon, authenticated;

create or replace function painel.spider_execucao_registrar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_id uuid; v_novo boolean;
begin
  perform painel._need_object(p);
  if coalesce(p->>'tipo', '') = '' or coalesce(p->>'resultado', '') = '' then
    raise exception 'tipo_e_resultado_obrigatorios: "tipo" e "resultado" são obrigatórios' using errcode = '22023';
  end if;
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
  -- a linha do llm_usage só entra quando houve modelo de verdade (tokens); custo 0: é assinatura
  if v_novo and coalesce((p->>'input_tokens')::int, 0) + coalesce((p->>'output_tokens')::int, 0) + coalesce((p->>'cache_read_tokens')::int, 0) > 0 then
    insert into painel.llm_usage (layer, model, input_tokens, output_tokens, cache_write_tokens, cache_read_tokens, cost_usd, request_id, purpose)
    values ('manager', coalesce(nullif(p->>'modelo', ''), 'claude-code'), greatest(coalesce((p->>'input_tokens')::int, 0), 0),
            greatest(coalesce((p->>'output_tokens')::int, 0), 0), greatest(coalesce((p->>'cache_write_tokens')::int, 0), 0),
            greatest(coalesce((p->>'cache_read_tokens')::int, 0), 0), 0, 'spider-vps:' || v_id::text, 'spider-vps:' || (p->>'tipo'))
    on conflict (request_id) do nothing;
  end if;
  return jsonb_build_object('id', v_id, 'novo', v_novo);
end $fn$;
revoke all on function painel.spider_execucao_registrar(jsonb) from public, anon, authenticated;
grant execute on function painel.spider_execucao_registrar(jsonb) to service_role;

create or replace function painel.spider_execucoes_resumo(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_n int := least(greatest(coalesce((p->>'limite')::int, 20), 1), 100);
begin
  return jsonb_build_object(
    'total_24h', (select jsonb_build_object('execucoes', count(*), 'duracao_ms', coalesce(sum(duracao_ms), 0),
                   'equivalente_usd', round(coalesce(sum(custo_equivalente_usd), 0), 4)) from painel.spider_execucoes where inicio >= now() - interval '24 hours'),
    'total_7d', (select jsonb_build_object('execucoes', count(*), 'duracao_ms', coalesce(sum(duracao_ms), 0),
                   'equivalente_usd', round(coalesce(sum(custo_equivalente_usd), 0), 4)) from painel.spider_execucoes where inicio >= now() - interval '7 days'),
    'ultimas', coalesce((select jsonb_agg(to_jsonb(x) order by x.inicio desc) from (
                  select id, tipo, achado, alvo, branch, commit_sha, inicio, duracao_ms, modelo, custo_equivalente_usd, resultado, left(detalhe, 400) as detalhe
                    from painel.spider_execucoes order by inicio desc limit v_n) x), '[]'::jsonb));
end $fn$;
revoke all on function painel.spider_execucoes_resumo(jsonb) from public, anon, authenticated;
grant execute on function painel.spider_execucoes_resumo(jsonb) to service_role;

-- 4. O ciclo da painel-api NÃO abre conversa de API para o que o Spider conserta sozinho na VPS (conserto = 'spider-vps'): esse trabalho
--    vai pelo Claude Code da VPS (assinatura). Única mudança em relação à migration 330000: o filtro de casos_para_ia.
create or replace function painel.spider_ciclo(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_ini timestamptz := clock_timestamp(); v jsonb; v_cons jsonb := '[]'::jsonb; v_acao text; a jsonb; v_chave text; v_para jsonb;
begin
  v := painel.saude_varredura();
  if coalesce((p->>'consertar')::boolean, true) then
    for v_acao in
      select distinct substring(x->>'conserto' from 8) from jsonb_array_elements(v->'achados') x
       where x->>'conserto' in ('codigo:marcar_offline', 'codigo:destravar_rotina', 'codigo:encerrar_execucao_parada')
    loop
      v_cons := v_cons || painel.saude_consertar(jsonb_build_object('acao', v_acao));
    end loop;
    if jsonb_array_length(v_cons) > 0 then v := painel.saude_varredura(); end if;
  end if;

  for a in select x from jsonb_array_elements(v->'achados') x where x->>'gravidade' in ('aviso', 'alerta') loop
    v_chave := (a->>'check') || '|' || coalesce(a->>'alvo', '');
    insert into painel.spider_casos (chave, check_nome, gravidade, alvo, detalhe, conserto, primeira_vez, ultima_vez)
    values (v_chave, a->>'check', a->>'gravidade', a->>'alvo', a->>'detalhe', a->>'conserto', clock_timestamp(), clock_timestamp())
    on conflict (chave) do update set
      gravidade = excluded.gravidade, detalhe = excluded.detalhe, conserto = excluded.conserto, ultima_vez = clock_timestamp(), ciclos_sem_ver = 0,
      repeticoes = case when painel.spider_casos.estado = 'resolvido' then 1 else painel.spider_casos.repeticoes + 1 end,
      primeira_vez = case when painel.spider_casos.estado = 'resolvido' then clock_timestamp() else painel.spider_casos.primeira_vez end,
      thread_id = case when painel.spider_casos.estado = 'resolvido' then null else painel.spider_casos.thread_id end,
      ia_aberta_em = case when painel.spider_casos.estado = 'resolvido' then null else painel.spider_casos.ia_aberta_em end,
      resolvido_em = null,
      estado = case when painel.spider_casos.estado = 'resolvido' then 'aberto' else painel.spider_casos.estado end;
  end loop;
  update painel.spider_casos set ciclos_sem_ver = ciclos_sem_ver + 1 where ultima_vez < v_ini and estado <> 'resolvido';
  update painel.spider_casos set estado = 'resolvido', resolvido_em = now() where ciclos_sem_ver >= 1 and estado <> 'resolvido';

  insert into painel.saude_checks (origem, resumo, achados) values ('spider', v->'resumo', v->'achados');
  delete from painel.saude_checks where id < (select max(id) from painel.saude_checks) - 2000;

  select coalesce(jsonb_agg(jsonb_build_object('chave', c.chave, 'check', c.check_nome, 'gravidade', c.gravidade, 'alvo', c.alvo,
           'detalhe', c.detalhe, 'conserto', c.conserto, 'repeticoes', c.repeticoes, 'primeira_vez', c.primeira_vez) order by c.gravidade, c.primeira_vez), '[]'::jsonb)
    into v_para from painel.spider_casos c
   where c.estado in ('aberto', 'em_ia') and coalesce(c.conserto, 'ia') <> 'spider-vps' and c.repeticoes >= 2 and (c.ia_aberta_em is null or c.ia_aberta_em < now() - interval '12 hours');

  return jsonb_build_object('gerado_em', now(), 'resumo', v->'resumo', 'consertos', v_cons, 'casos_para_ia', v_para,
    'casos_abertos', (select count(*) from painel.spider_casos where estado <> 'resolvido'));
end $fn$;
revoke all on function painel.spider_ciclo(jsonb) from public, anon, authenticated;
grant execute on function painel.spider_ciclo(jsonb) to service_role;
