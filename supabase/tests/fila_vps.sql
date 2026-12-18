-- Teste da fila painel -> VPS (20261030350000). Roda depois de todas as migrations, em banco local.
-- Uso: psql -v ON_ERROR_STOP=1 -f supabase/tests/fila_vps.sql   (falha = exceção; não deixa dado: termina em rollback)
begin;
set search_path = painel, public;
do $t$
declare r jsonb; v_a uuid; v_b uuid; n int;
begin
  begin perform painel.vps_pedido_criar('{"agente":"grok","prompt":"x"}'); assert false, 'agente inválido';
  exception when sqlstate '22023' then null; end;
  begin perform painel.vps_pedido_criar('{"agente":"edwin","prompt":" "}'); assert false, 'prompt vazio';
  exception when sqlstate '22023' then null; end;
  begin perform painel.vps_pedido_criar('{"agente":"edwin","prompt":"x","repo":"outro"}'); assert false, 'repo inválido';
  exception when sqlstate '22023' then null; end;

  v_a := (painel.vps_pedido_criar('{"agente":"edwin","titulo":"Edwin: plano","prompt":"planeje","ref":{"edwin_request":"abc"}}')->>'id')::uuid;
  v_b := (painel.vps_pedido_criar('{"agente":"distilla","prompt":"polir","repo":"aprendizado-frontend"}')->>'id')::uuid;

  -- só o Distilla: reivindica o segundo; depois nada dele
  r := painel.vps_pedido_reivindicar('{"executor":"t1","agentes":["distilla"]}');
  assert (r->>'id')::uuid = v_b and r->>'repo' = 'aprendizado-frontend' and (r->>'tentativas')::int = 1, r::text;
  assert painel.vps_pedido_reivindicar('{"executor":"t1","agentes":["distilla"]}') is null, 'nada mais do Distilla';
  r := painel.vps_pedido_reivindicar('{"executor":"t2"}');
  assert (r->>'id')::uuid = v_a and r->'ref'->>'edwin_request' = 'abc', r::text;
  assert painel.vps_pedido_reivindicar('{}') is null, 'fila vazia';

  -- retomada: sem batimento volta à fila; na 3ª tentativa vira erro
  update painel.vps_pedidos set batimento_em = now() - interval '30 minutes' where id = v_a;
  r := painel.vps_pedido_retomar('{"sem_batimento_min":10}');
  assert (r->>'devolvidos')::int = 1, r::text;
  update painel.vps_pedidos set tentativas = 3, estado = 'rodando', batimento_em = now() - interval '30 minutes' where id = v_a;
  r := painel.vps_pedido_retomar('{}');
  assert (r->>'erros')::int = 1, r::text;

  -- conclusão: saída e uma linha em llm_usage (motor de verdade: front é o agy; custo 0, modelo do pedido)
  assert (painel.vps_pedido_batimento(jsonb_build_object('id', v_b, 'sessao', 's-1'))->>'ok')::boolean;
  r := painel.vps_pedido_concluir(jsonb_build_object('id', v_b, 'saida', 'plano pronto', 'duracao_ms', 90000,
        'tokens_entrada', 1200, 'tokens_saida', 800, 'custo_estimado_usd', 0.42, 'modelo', 'opus', 'tipo', 'front', 'voltas', 7));
  assert r->>'estado' = 'feito', r::text;
  select count(*) into n from painel.llm_usage
   where purpose = 'vps-agy:front' and model = 'opus' and request_id = 'vps:' || v_b and cost_usd = 0 and output_tokens = 800;
  assert n = 1, 'llm_usage registrado';
  begin perform painel.vps_pedido_concluir(jsonb_build_object('id', v_b)); assert false, 'concluir duas vezes';
  exception when sqlstate 'PT404' then null; end;

  r := painel.vps_pedido_ver(jsonb_build_object('id', v_b));
  assert (r->>'voltas')::int = 7 and r->>'tipo' = 'front' and r->>'saida' = 'plano pronto' and (r->>'duracao_ms')::int = 90000 and r->>'sessao' = 's-1', r::text;

  -- erro
  v_a := (painel.vps_pedido_criar('{"agente":"spider","prompt":"diagnostique"}')->>'id')::uuid;
  perform painel.vps_pedido_reivindicar('{}');
  r := painel.vps_pedido_concluir(jsonb_build_object('id', v_a, 'erro', 'timeout', 'duracao_ms', 1000));
  assert r->>'estado' = 'erro', r::text;

  -- Atlas: comando sem IA e CLI do Cursor, cada um com o motor de verdade no uso e o agente em tool_names
  v_a := (painel.vps_pedido_criar('{"agente":"atlas","titulo":"Atlas: hostname","prompt":"hostname","ref":{"tipo":"comando"}}')->>'id')::uuid;
  perform painel.vps_pedido_reivindicar('{"agentes":["atlas"]}');
  r := painel.vps_pedido_concluir(jsonb_build_object('id', v_a, 'saida', 'srv', 'duracao_ms', 20, 'modelo', 'bash', 'tipo', 'comando', 'voltas', 1));
  assert r->>'estado' = 'feito', r::text;
  select count(*) into n from painel.llm_usage
   where request_id = 'vps:' || v_a and purpose = 'vps-comando' and model = 'bash' and conta = 'assinatura' and tool_names = array['atlas'];
  assert n = 1, 'uso do comando do Atlas';
  v_a := (painel.vps_pedido_criar('{"agente":"atlas","prompt":"leia","ref":{"tipo":"cursor-leitura"}}')->>'id')::uuid;
  perform painel.vps_pedido_reivindicar('{"agentes":["atlas"]}');
  perform painel.vps_pedido_concluir(jsonb_build_object('id', v_a, 'saida', 'ok', 'modelo', 'composer-2.5-fast', 'tipo', 'cursor-leitura'));
  select count(*) into n from painel.llm_usage where request_id = 'vps:' || v_a and purpose = 'vps-cursor:cursor-leitura' and model = 'composer-2.5-fast';
  assert n = 1, 'uso da CLI do Cursor';

  -- lista e número de uso
  r := painel.vps_pedidos_listar('{}');
  assert (r->'resumo'->>'fila')::int = 0 and (r->'resumo'->'uso'->>'execucoes_24h')::int >= 3
     and jsonb_array_length(r->'pedidos') >= 3, r::text;
  assert (r->'resumo'->'uso'->>'custo_estimado_7d_usd')::numeric >= 0.42, r::text;
  assert jsonb_array_length(painel.vps_pedidos_listar('{"agente":"distilla"}')->'pedidos') = 1;
end $t$;
rollback;
