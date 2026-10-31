-- Teste da migration da Central de Comando (20261030320000). Roda depois de todas as migrations, em banco local.
-- Uso: psql -v ON_ERROR_STOP=1 -f supabase/tests/central.sql   (falha = exceção)
set search_path = painel, public;

do $t$
declare r jsonb; v_n int; v_dir uuid; v_cmd uuid;
begin
  -- as duas tarefas recorrentes nascem registradas, com nome e descrição (R12)
  assert (select count(*) from painel.central_pulsos where slug in ('central-amostra', 'central-nota-do-dia') and titulo <> '' and descricao <> '') = 2,
    'pulsos conhecidos semeados';

  -- um Diretor com dois pedidos concluídos (10 e 30 min) e um pendente
  r := painel.register_agent('{"slug":"dir-central-teste","kind":"grok_bot","display_name":"Diretor de teste"}');
  select id into v_dir from painel.agents where slug = 'dir-central-teste';
  assert (select camada from painel.agents where id = v_dir) = 'diretor', 'camada do bot é diretor';
  insert into painel.commands (target_agent_id, kind, status, requires_confirmation, created_by, created_at, acked_at, finished_at)
    values (v_dir, 'send_message', 'done', false, 'human', now() - interval '60 min', now() - interval '58 min', now() - interval '50 min'),
           (v_dir, 'send_message', 'done', false, 'human', now() - interval '90 min', now() - interval '85 min', now() - interval '60 min'),
           (v_dir, 'send_message', 'pending', false, 'human', now() - interval '20 min', null, null);

  -- amostrar: sem IA, devolve contagem e bate o pulso
  r := painel.central_amostrar('{"por":"teste"}');
  assert (r->>'amostras')::int > 5, 'amostras gravadas: ' || r::text;
  assert (select count(*) from painel.central_amostras where metrica = 'fila_pendente') = 1, 'fila_pendente gravada';
  assert (select valor from painel.central_amostras where metrica = 'latencia_diretor_p50_min' and chave = 'dir-central-teste') = 20,
    'p50 do Diretor = 20 min (10 e 30)';
  assert (select ultimo_ok and execucoes = 1 and ultima_em is not null from painel.central_pulsos where slug = 'central-amostra'), 'pulso da amostra batido';
  assert (select dados->>'por' from painel.central_pulsos where slug = 'central-amostra') = 'teste', 'quem amostrou ficou registrado';

  -- resumo: tudo que a tela precisa
  r := painel.central_resumo('{"dias":7}');
  assert r ? 'camadas' and r ? 'diretores' and r ? 'fila' and r ? 'vega' and r ? 'rotinas' and r ? 'contas' and r ? 'pulsos' and r ? 'series',
    'chaves do resumo: ' || (select string_agg(k, ',') from jsonb_object_keys(r) k);
  assert (select (x->>'p50_min')::numeric from jsonb_array_elements(r->'diretores') x where x->>'slug' = 'dir-central-teste') = 20, 'p50 do Diretor no resumo';
  assert (select (x->>'pendentes')::int from jsonb_array_elements(r->'diretores') x where x->>'slug' = 'dir-central-teste') = 1, 'pendente do Diretor';
  assert (r->'fila'->>'na_fila')::int >= 1, 'fila conta o pendente';
  assert exists (select 1 from jsonb_array_elements(r->'camadas') x where x->>'camada' = 'diretor'), 'camada diretor no resumo';
  assert jsonb_array_length(r->'pulsos') >= 2, 'pulsos no resumo';
  assert (r->'vega'->'hoje') ? 'cache_pct', 'vega.hoje com cache';

  -- varredura de saúde e teia do Spider (chat "Método de eficiência"): embutidas só se as funções existirem
  if to_regprocedure('painel.saude_varredura()') is not null then
    assert jsonb_typeof(r->'saude'->'achados') = 'array', 'saude embutida: ' || coalesce((r->'saude')::text, 'nula');
    assert exists (select 1 from painel.central_amostras where metrica = 'saude_achados'), 'achados de saúde amostrados';
  else
    assert r->'saude' = 'null'::jsonb, 'sem a função, saude é nula';
  end if;
  if to_regprocedure('painel.spider_teia(integer)') is not null then
    assert jsonb_typeof(r->'teia') in ('object', 'array'), 'teia embutida: ' || coalesce((r->'teia')::text, 'nula');
  end if;

  -- custo do Vega entra no resumo e na amostra
  insert into painel.llm_usage (layer, model, input_tokens, cache_read_tokens, cache_write_tokens, cost_usd, request_id)
    values ('manager', 'claude-teste', 1000, 9000, 0, 0.5, 'central-teste-1'), ('manager', 'claude-teste', 0, 0, 150000, 1.5, 'central-teste-2');
  r := painel.central_resumo('{}');
  assert (r->'vega'->'hoje'->>'custo_usd')::numeric >= 2.0 and (r->'vega'->'hoje'->>'frias')::int >= 1, 'custo e chamada fria do dia: ' || (r->'vega'->'hoje')::text;
  assert exists (select 1 from jsonb_array_elements(r->'vega'->'modelos') m where m->>'modelo' = 'claude-teste'), 'modelo no resumo';

  -- Grok Machine registra a nota do dia (cria o pulso se não existir; atualiza o resumo)
  r := painel.central_pulso('{"slug":"central-nota-do-dia","resumo":"Dia calmo; fila em dia.","dados":{"autor":"grok-machine"}}');
  assert r->>'resumo' = 'Dia calmo; fila em dia.' and (r->>'execucoes')::int = 1, 'nota registrada: ' || r::text;
  r := painel.central_pulso('{"slug":"tarefa-nova-teste","titulo":"Tarefa nova","descricao":"Faz algo.","executor":"grok_machine","intervalo_min":30,"erro":"falhou"}');
  assert (r->>'ultimo_ok')::boolean = false and r->>'ultimo_erro' = 'falhou', 'erro registrado: ' || r::text;

  -- slug obrigatório
  begin perform painel.central_pulso('{}'); assert false, 'slug vazio devia falhar';
  exception when sqlstate '22023' then null; end;

  -- só o service_role executa
  assert not has_function_privilege('anon', 'painel.central_resumo(jsonb)', 'execute'), 'anon sem acesso';
  assert has_function_privilege('service_role', 'painel.central_resumo(jsonb)', 'execute'), 'service_role executa';

  -- idempotente: amostrar de novo não quebra
  perform painel.central_amostrar('{}');
  assert (select execucoes from painel.central_pulsos where slug = 'central-amostra') = 2, 'segunda amostra conta';
  raise notice 'central.sql: ok';
end $t$;
