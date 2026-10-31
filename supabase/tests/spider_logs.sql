-- Teste da migration do Spider na VPS (20261030340000): spider_logs, spider_achar e a ronda em spider_teia.
-- Roda depois de todas as migrations, em banco local. Uso: psql -v ON_ERROR_STOP=1 -f supabase/tests/spider_logs.sql
set search_path = painel, public;

do $t$
declare r jsonb; v_dir uuid; v_ocioso uuid; v_run uuid := gen_random_uuid(); v_n int;
begin
  -- um Diretor com erros repetidos, fila aberta, execuções em erro e mensagens do próprio agente
  r := painel.register_agent('{"slug":"dir-spider-teste","kind":"grok_bot","display_name":"Diretor do teste do Spider"}');
  select id into v_dir from painel.agents where slug = 'dir-spider-teste';
  insert into painel.events (occurred_at, reporter_agent_id, agent_id, type, severity, summary, idempotency_key)
    select now() - make_interval(mins => g), v_dir, v_dir, 'error', 'error', 'limit_reached na conta ' || g, 'spider-teste-' || g from generate_series(1, 4) g;
  insert into painel.runs (id, agent_id, tool, state, started_at) values
    (v_run, v_dir, 'grok_bot', 'error', now() - interval '10 min'), (gen_random_uuid(), v_dir, 'grok_bot', 'limit_reached', now() - interval '20 min');
  insert into painel.commands (target_agent_id, kind, status, requires_confirmation, created_by, created_at, acked_at, finished_at)
    values (v_dir, 'send_message', 'done', false, 'human', now() - interval '60 min', now() - interval '58 min', now() - interval '50 min'),
           (v_dir, 'send_message', 'pending', false, 'human', now() - interval '20 min', null, null),
           (v_dir, 'send_message', 'failed', false, 'human', now() - interval '30 min', null, null);
  insert into painel.agent_messages (bot_agent_id, focus_agent_id, direction, author, text) values
    (v_dir, v_dir, 'to_agent', 'vega', 'gere a peça X'), (v_dir, v_dir, 'to_agent', 'vega', 'gere a peça X'),
    (v_dir, v_dir, 'from_agent', 'dir-spider-teste', 'relatório da execução: 3 erros de limite');
  -- um agente hospedado e parado, para o paralelismo
  insert into painel.agents (slug, kind, display_name, status, parent_agent_id) values ('hosp-spider-teste', 'gpt', 'Hospedado parado', 'idle', v_dir)
    returning id into v_ocioso;
  update painel.commands set status = 'acked' where target_agent_id = v_dir and status = 'pending';
  -- uma nota com frase restritiva sem o Gabriel
  insert into painel.memoria (projeto, agente, fonte, chave, titulo, texto) values ('geral', 'ambos', 'nota', 'spider-teste#1', 'Nota do teste', 'É proibido rodar qualquer teste sem aprovação.');

  r := painel.spider_logs('{"horas": 6}');
  assert r ? 'janela' and r ? 'agentes' and r ? 'erros_repetidos' and r ? 'filas' and r ? 'repetidos' and r ? 'paralelismo' and r ? 'regras_suspeitas' and r ? 'mensagens',
    'o dossiê tem as sete seções: ' || (select string_agg(k, ',') from jsonb_object_keys(r) k);
  assert (r #>> '{janela,horas}')::int = 6, 'janela de 6 h';
  assert (select count(*) from jsonb_array_elements(r->'agentes') a where a->>'slug' = 'dir-spider-teste') = 1, 'o Diretor está no dossiê';
  assert (select (a #>> '{eventos,erro}')::int from jsonb_array_elements(r->'agentes') a where a->>'slug' = 'dir-spider-teste') = 4, 'quatro erros do Diretor';
  assert (select (a #>> '{execucoes,erro}')::int from jsonb_array_elements(r->'agentes') a where a->>'slug' = 'dir-spider-teste') = 1, 'uma execução em erro';
  assert (select (a #>> '{execucoes,limite}')::int from jsonb_array_elements(r->'agentes') a where a->>'slug' = 'dir-spider-teste') = 1, 'uma execução no limite';
  assert (select (a->>'mensagens_do_agente')::int from jsonb_array_elements(r->'agentes') a where a->>'slug' = 'dir-spider-teste') = 1, 'uma mensagem do agente';
  -- os quatro erros "limit_reached na conta N" viram um grupo só (números normalizados)
  assert (select count(*) from jsonb_array_elements(r->'erros_repetidos') e where e->>'agente' = 'dir-spider-teste' and (e->>'n')::int = 4) = 1, 'erros repetidos agrupados: ' || (r->'erros_repetidos')::text;
  assert (select (f->>'abertos')::int + (f->>'aceitos')::int from jsonb_array_elements(r->'filas') f where f->>'alvo' = 'dir-spider-teste') = 1, 'fila aberta';
  assert (select (f->>'falhos')::int from jsonb_array_elements(r->'filas') f where f->>'alvo' = 'dir-spider-teste') = 1, 'comando falho';
  assert (select (f->>'conclusao_p50_s')::int from jsonb_array_elements(r->'filas') f where f->>'alvo' = 'dir-spider-teste') = 600, 'conclusão p50 de 10 min';
  assert (select (e->>'n')::int from jsonb_array_elements(r->'repetidos') e where e->>'agente' = 'dir-spider-teste') = 2, 'pedido repetido duas vezes';
  assert (select (p->>'ociosos')::int from jsonb_array_elements(r->'paralelismo') p where p->>'bot' = 'dir-spider-teste') = 1, 'um agente parado perto da fila';
  assert (select count(*) from jsonb_array_elements(r->'regras_suspeitas') x where x->>'chave' = 'spider-teste#1') = 1, 'a frase restritiva sem origem aparece';
  assert jsonb_array_length(r->'mensagens') >= 1, 'mensagens recentes';

  -- o pedido do Spider conta nas últimas 24 h
  insert into painel.agent_messages (bot_agent_id, focus_agent_id, direction, author, text) values (v_dir, v_dir, 'to_agent', 'spider', 'pedido de log');
  r := painel.spider_logs('{}');
  assert (select (a->>'pedidos_do_spider_24h')::int from jsonb_array_elements(r->'agentes') a where a->>'slug' = 'dir-spider-teste') = 1, 'pedido do Spider contado';
  assert (select (e->>'n')::int from jsonb_array_elements(r->'repetidos') e where e->>'agente' = 'dir-spider-teste') = 2, 'o pedido do Spider não conta como repetido';

  -- spider_achar: só aviso e alerta viram caso; a repetição só sobe depois de 10 min
  r := painel.spider_achar('{"achados":[{"check":"log_ausente","gravidade":"aviso","alvo":"dir-spider-teste","detalhe":"sem log","conserto":"pedir_log"},{"check":"regra_sem_origem","gravidade":"info","alvo":"x","detalhe":"y"}]}');
  assert (r->>'casos')::int = 1, 'só o aviso vira caso';
  assert (select repeticoes from painel.spider_casos where chave = 'log_ausente|dir-spider-teste') = 1, 'primeira vez';
  perform painel.spider_achar('{"achados":[{"check":"log_ausente","gravidade":"aviso","alvo":"dir-spider-teste","detalhe":"sem log","conserto":"pedir_log"}]}');
  assert (select repeticoes from painel.spider_casos where chave = 'log_ausente|dir-spider-teste') = 1, 'dentro de 10 min não repete';
  update painel.spider_casos set ultima_vez = now() - interval '12 minutes' where chave = 'log_ausente|dir-spider-teste';
  perform painel.spider_achar('{"achados":[{"check":"log_ausente","gravidade":"aviso","alvo":"dir-spider-teste","detalhe":"sem log","conserto":"pedir_log"}]}');
  assert (select repeticoes from painel.spider_casos where chave = 'log_ausente|dir-spider-teste') = 2, 'passou de 10 min: repete';
  begin
    perform painel.spider_achar('{"achados": 1}');
    assert false, 'achados que não é lista deve falhar';
  exception when sqlstate '22023' then null;
  end;

  -- a ronda da VPS aparece na teia
  perform painel.saude_registrar('{"origem":"spider-vps","resumo":{"aviso":1},"achados":[]}');
  r := painel.spider_teia(24);
  assert r #>> '{ronda,resumo,aviso}' = '1', 'a teia mostra a última ronda da VPS: ' || (r->'ronda')::text;
  assert r ? 'nos' and r ? 'fios', 'a teia continua com nós e fios';

  -- só o service_role executa
  assert has_function_privilege('service_role', 'painel.spider_logs(jsonb)', 'execute'), 'service_role executa spider_logs';
  assert not has_function_privilege('anon', 'painel.spider_logs(jsonb)', 'execute'), 'anon não executa spider_logs';
  assert not has_function_privilege('authenticated', 'painel.spider_achar(jsonb)', 'execute'), 'authenticated não executa spider_achar';
end $t$;

select 'spider_logs.sql: tudo passou' as resultado;
