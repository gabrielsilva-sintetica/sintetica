-- Teste da migration 20261101050000: llm_usage.conta, execução do Spider na conta nova e reconciliação por conta.
set search_path = painel, public;
do $t$
declare r jsonb; v_id uuid := gen_random_uuid(); v_sfx text := replace(gen_random_uuid()::text, '-', ''); v_n int; v_antes numeric; v_c text;
begin
  -- 1. coluna e restrição
  assert exists (select 1 from information_schema.columns where table_schema = 'painel' and table_name = 'llm_usage' and column_name = 'conta'), 'coluna conta existe';
  begin
    insert into painel.llm_usage (layer, model, request_id, conta) values ('manager', 'm', 'conta-ruim-' || v_sfx, 'outra');
    assert false, 'conta inválida deve falhar';
  exception when check_violation then null; end;

  -- 2. Spider na API: custo real na conta spider
  r := painel.spider_execucao_registrar(jsonb_build_object('id', v_id, 'tipo', 'revisao', 'conta', 'spider', 'modelo', 'claude-sonnet-5-5',
        'input_tokens', 1000, 'output_tokens', 100, 'custo_equivalente_usd', 0.25, 'resultado', 'ok'));
  select conta into v_c from painel.llm_usage where request_id = 'spider-vps:' || v_id::text and cost_usd = 0.25;
  assert v_c = 'spider', 'revisão pela API: llm_usage com conta spider e custo real';

  -- 3. Claude Code na VPS: assinatura, custo 0 (sem passar a conta)
  r := painel.spider_execucao_registrar(jsonb_build_object('id', gen_random_uuid(), 'tipo', 'conserto', 'input_tokens', 10, 'output_tokens', 5, 'custo_equivalente_usd', 3, 'resultado', 'ok'));
  select count(*) into v_n from painel.llm_usage where purpose = 'spider-vps:conserto' and conta = 'assinatura' and cost_usd = 0;
  assert v_n >= 1, 'conserto: conta assinatura e custo 0';
  -- o gatilho preenche a assinatura de quem insere direto (fila da VPS, Oficina GPT)
  insert into painel.llm_usage (layer, model, request_id, purpose) values ('manager', 'm', 'vps-' || v_sfx, 'vps-claude-code:leitura');
  assert (select conta from painel.llm_usage where request_id = 'vps-' || v_sfx) = 'assinatura', 'gatilho: assinatura';

  -- 4. Vega e Distilla, e a reconciliação
  select (painel.uso_por_conta('{}')->>'conta_nova_usd')::numeric into v_antes;
  insert into painel.llm_usage (layer, model, cost_usd, request_id, purpose, conta) values ('manager', 'claude-sonnet-5-5', 1.5, 'vega-' || v_sfx, 'chat', 'vega');
  insert into painel.llm_usage (layer, model, cost_usd, request_id, purpose, conta) values ('manager', 'claude-opus-5-5', 2, 'dist-' || v_sfx, 'distilla', 'distilla');
  r := painel.uso_por_conta('{}');
  assert (r->>'conta_nova_usd')::numeric - v_antes = 1.5, 'conta nova soma vega + spider, sem a Distilla';
  assert exists (select 1 from jsonb_array_elements(r->'por_conta') x where x->>'conta' = 'distilla' and (x->>'usd')::numeric >= 2), 'por_conta lista a distilla';
  r := painel.uso_por_conta(jsonb_build_object('console_nova_usd', (r->>'conta_nova_usd')::numeric + 1, 'console_atual_usd', (r->>'conta_atual_usd')::numeric));
  assert (r->'comparacao'->'nova'->>'diferenca_usd')::numeric = 1, 'diferença nova = console − painel';
  assert (r->'comparacao'->'atual'->>'diferenca_usd')::numeric = 0, 'conta atual bate';
  assert painel.uso_por_conta('{}')->'comparacao'->'nova' = 'null'::jsonb, 'sem valor do Console não há comparação';

  -- 5. tela de créditos traz por_conta
  assert jsonb_typeof(painel.creditos_resumo()->'por_conta') = 'array', 'creditos_resumo.por_conta';

  delete from painel.llm_usage where request_id in ('vega-' || v_sfx, 'dist-' || v_sfx, 'vps-' || v_sfx, 'spider-vps:' || v_id::text);
  delete from painel.spider_execucoes where id = v_id;
  raise notice 'uso_por_conta.sql: ok';
end $t$;
