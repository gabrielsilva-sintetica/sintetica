-- Spider gerenciado rodando o tempo inteiro a partir do /opt/spider (ordem do Gabriel, 03/11): cada turno do agente da
-- Claude Platform (conta do Fernando) vira execução em spider_execucoes e linha em llm_usage com a conta certa (`vega`,
-- como o VEGA e o Edwin gerenciados) e o purpose `spider-gerenciado:<motivo>`. A função passa a aceitar `conta` = `vega`
-- (além de `spider`) e um `purpose` dado; sem eles, igual à de 20261101050000. Só a função muda.

create or replace function painel.spider_execucao_registrar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_id uuid; v_novo boolean; v_conta text;
begin
  perform painel._need_object(p);
  if coalesce(p->>'tipo', '') = '' or coalesce(p->>'resultado', '') = '' then
    raise exception 'tipo_e_resultado_obrigatorios: "tipo" e "resultado" são obrigatórios' using errcode = '22023';
  end if;
  v_conta := case when p->>'conta' in ('spider', 'vega') then p->>'conta' else 'assinatura' end;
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
            case when v_conta in ('spider', 'vega') then greatest(coalesce((p->>'custo_equivalente_usd')::numeric, 0), 0) else 0 end,
            'spider-vps:' || v_id::text, coalesce(nullif(left(p->>'purpose', 100), ''), 'spider-vps:' || (p->>'tipo')), v_conta)
    on conflict (request_id) do nothing;
  end if;
  return jsonb_build_object('id', v_id, 'novo', v_novo);
end $fn$;
revoke all on function painel.spider_execucao_registrar(jsonb) from public, anon, authenticated;
grant execute on function painel.spider_execucao_registrar(jsonb) to service_role;
