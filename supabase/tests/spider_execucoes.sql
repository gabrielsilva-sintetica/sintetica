-- Teste da migration do Spider auditor (20261030365000): registro de execuções na VPS. Roda depois de todas as migrations.
set search_path = painel, public;
do $t$
declare r jsonb; v_id uuid := gen_random_uuid(); v_n int;
begin
  r := painel.spider_execucao_registrar(jsonb_build_object('id', v_id, 'tipo', 'conserto', 'achado', 'prompt_numeracao', 'alvo', 'papeis.ts#MANAGER',
        'branch', 'spider/teste', 'duracao_ms', 90000, 'modelo', 'claude-sonnet-5-5', 'input_tokens', 1200, 'output_tokens', 800, 'cache_read_tokens', 50000,
        'custo_equivalente_usd', 0.42, 'resultado', 'proposta', 'detalhe', 'ok'));
  assert (r->>'novo')::boolean, 'primeira gravação é nova';
  r := painel.spider_execucao_registrar(jsonb_build_object('id', v_id, 'tipo', 'conserto', 'resultado', 'proposta'));
  assert not (r->>'novo')::boolean, 'idempotente por id';
  select count(*) into v_n from painel.llm_usage where request_id = 'spider-vps:' || v_id::text and cost_usd = 0 and purpose = 'spider-vps:conserto';
  assert v_n = 1, 'uma linha em llm_usage com custo 0';
  r := painel.spider_execucoes_resumo('{"limite": 5}');
  assert (r->'total_24h'->>'execucoes')::int >= 1 and jsonb_array_length(r->'ultimas') >= 1, 'resumo traz a execução';
  begin
    perform painel.spider_execucao_registrar('{"tipo":"conserto"}');
    assert false, 'sem resultado deve falhar';
  exception when sqlstate '22023' then null; end;
  delete from painel.llm_usage where request_id = 'spider-vps:' || v_id::text;
  delete from painel.spider_execucoes where id = v_id;
  raise notice 'spider_execucoes.sql: ok';
end $t$;
