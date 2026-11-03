-- Teste da migration 20261103000000 (registro de tarefas, troca de contas, auditoria do Atlas).
-- Roda depois de todas as migrations. Não deixa dado: tudo em transação com rollback no fim.
-- Uso: psql -v ON_ERROR_STOP=1 -f supabase/tests/registro_tarefas.sql   (falha = exceção)
begin;
set local search_path = painel, public;

do $t$
declare r jsonb; v_aud0 bigint; v_a bigint; v_ant text; v_grupo text; v_old_state text; v_conta_grok text; v_n int;
begin
  select coalesce(max(id), 0) into v_aud0 from painel.atlas_auditoria;
  -- RLS ligada nas 3 tabelas; papéis sem acesso direto; service_role só executa as funções
  assert (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'painel' and c.relname in ('contas_ativas', 'registro_tarefas', 'atlas_auditoria') and c.relrowsecurity) = 3, 'RLS nas 3 tabelas';
  assert not has_table_privilege('service_role', 'painel.registro_tarefas', 'select'), 'service_role sem acesso direto à tabela';
  assert not has_function_privilege('anon', 'painel.atlas_limpar_finalizadas()', 'execute'), 'anon sem execute';
  assert has_function_privilege('service_role', 'painel.atlas_limpar_finalizadas()', 'execute'), 'service_role executa a limpeza';
  assert has_function_privilege('service_role', 'painel.trocar_conta(jsonb)', 'execute'), 'service_role executa a troca';

  -- seed: grok e as demais camadas existem
  assert (select count(*) from painel.contas_ativas where provider = 'grok') = 1, 'seed do grok';

  -- criar (id estável), idempotência e preservação de campos
  r := painel.registro_tarefa_gravar('{"id":"t-teste-1","projeto":"proj-teste-a","titulo":"Tarefa A","camada":"diretor","agente_slug":"grok-machine","conta_label":"grok-2","grupo":"principal","metadata":{"x":1,"y":2}}');
  assert (r->>'criado')::boolean and r->>'estado' = 'em_andamento', 'criada em andamento';
  r := painel.registro_tarefa_gravar('{"id":"t-teste-1","ultimo_ponto":"passo 3","metadata":{"y":null,"z":3}}');
  assert not (r->>'criado')::boolean and r->>'titulo' = 'Tarefa A' and r->>'projeto' = 'proj-teste-a', 'upsert preserva campos';
  assert r->'metadata' = '{"x":1,"z":3}'::jsonb, 'metadata mescla e null remove: ' || (r->'metadata')::text;
  assert (select count(*) from painel.registro_tarefas where id = 't-teste-1') = 1, 'sem duplicata';

  -- outras tarefas: parada e duas finalizadas em projetos diferentes
  perform painel.registro_tarefa_gravar('{"id":"t-teste-2","projeto":"proj-teste-b","titulo":"Tarefa B","estado":"parada","grupo":"principal","ultimo_ponto":"travou na etapa 2"}');
  perform painel.registro_tarefa_gravar('{"id":"t-teste-3","projeto":"proj-teste-a","titulo":"Tarefa C","estado":"em_andamento"}');
  perform painel.registro_tarefa_gravar('{"id":"t-teste-4","projeto":"proj-teste-b","titulo":"Tarefa D"}');
  r := painel.registro_tarefa_estado('{"id":"t-teste-3","estado":"finalizada","ultimo_ponto":"entregue"}');
  assert r->>'finalizada_em' is not null, 'finalizada_em preenchida';
  perform painel.registro_tarefa_estado('{"id":"t-teste-4","estado":"finalizada"}');

  -- worker link: acrescenta, e o mesmo url só atualiza
  r := painel.registro_tarefa_worker_link('{"id":"t-teste-1","worker":"deepseek_web","url":"https://chat.exemplo/a","titulo":"chat 1","maquina":"vps"}');
  r := painel.registro_tarefa_worker_link('{"id":"t-teste-1","worker":"grok_web","url":"https://chat.exemplo/b"}');
  r := painel.registro_tarefa_worker_link('{"id":"t-teste-1","worker":"deepseek_web","url":"https://chat.exemplo/a","titulo":"chat 1 novo"}');
  assert jsonb_array_length(r->'worker_links') = 2, 'dois links, sem duplicar: ' || (r->'worker_links')::text;
  assert (select count(*) from jsonb_array_elements(r->'worker_links') x where x->>'titulo' = 'chat 1 novo') = 1, 'link atualizado';

  -- listar e abertas por projeto
  assert jsonb_array_length(painel.registro_tarefas_listar('{"projeto":"proj-teste-a"}')) = 2, 'listar por projeto';
  assert jsonb_array_length(painel.registro_tarefas_listar('{"estado":"finalizada","projeto":"proj-teste-a"}')) = 1, 'listar finalizadas';
  r := painel.registro_tarefas_abertas_por_projeto('{}');
  assert (select (x->>'em_andamento')::int from jsonb_array_elements(r) x where x->>'projeto' = 'proj-teste-a') = 1, 'abertas A em andamento';
  assert (select (x->>'paradas')::int from jsonb_array_elements(r) x where x->>'projeto' = 'proj-teste-b') = 1, 'abertas B paradas';
  assert (select count(*) from painel.v_registro_tarefas_abertas where id like 't-teste-%') = 2, 'visão de abertas';

  -- erros em PT-BR / validações
  begin perform painel.registro_tarefa_estado('{"id":"t-teste-1","estado":"xis"}'); assert false, 'estado inválido deveria falhar';
  exception when sqlstate '22023' then null; end;
  begin perform painel.registro_tarefa_estado('{"id":"nao-existe","estado":"parada"}'); assert false, 'inexistente deveria falhar';
  exception when sqlstate 'P0002' then null; end;

  -- limpeza: apaga só as finalizadas e audita
  v_a := coalesce((select max(id) from painel.atlas_auditoria), 0);
  r := painel.atlas_limpar_finalizadas();
  assert (r->>'registros')::int = 2, 'limpeza apagou 2: ' || r::text;
  assert (select count(*) from painel.registro_tarefas where id like 't-teste-%') = 2, 'ficaram em andamento e parada';
  assert (select count(*) from painel.registro_tarefas where estado = 'finalizada') = 0, 'nenhuma finalizada restou';
  select * into v_n from (select registros from painel.atlas_auditoria where id > v_a and acao = 'limpeza_diaria') s;
  assert v_n = 2, 'auditoria com a quantidade';
  assert (select projetos from painel.atlas_auditoria where id > v_a and acao = 'limpeza_diaria') @> array['proj-teste-a', 'proj-teste-b'], 'auditoria com os projetos';
  assert (select quando is not null and jsonb_array_length(detalhes->'removidas') = 2 from painel.atlas_auditoria where id > v_a and acao = 'limpeza_diaria'), 'auditoria com quando e ids';
  -- segunda limpeza sem finalizadas: audita zero e não apaga o resto
  r := painel.atlas_limpar_finalizadas();
  assert (r->>'registros')::int = 0 and (select count(*) from painel.registro_tarefas where id like 't-teste-%') = 2, 'limpeza vazia';

  -- troca de conta (grok) para a outra conta e de volta
  select conta_ativa, grupo_ativo into v_ant, v_grupo from painel.contas_ativas where camada = 'diretor' and provider = 'grok';
  v_conta_grok := (select label from painel.ai_accounts where provider = 'grok' and label <> v_ant order by failover_order limit 1);
  v_a := coalesce((select max(id) from painel.atlas_auditoria), 0);
  r := painel.trocar_conta(jsonb_build_object('camada', 'diretor', 'provider', 'grok', 'conta_ativa', v_conta_grok,
         'grupo_ativo', 'secundaria', 'motivo', 'teste: créditos acabaram', 'limit_resets_at', '2026-11-05T00:00:00Z'));
  assert r->'anterior'->>'conta_ativa' = v_ant and r->'atual'->>'grupo_ativo' = 'secundaria', 'troca devolve antes e depois';
  assert (select conta_ativa from painel.contas_ativas where camada = 'diretor' and provider = 'grok') = v_conta_grok, 'conta ativa mudou';
  assert (select state from painel.ai_accounts where label = v_ant) = 'limit_reached', 'conta antiga marcada';
  assert (select limit_resets_at from painel.ai_accounts where label = v_ant) = '2026-11-05T00:00:00Z', 'retorno do limite gravado';
  assert (select count(*) from painel.atlas_auditoria where id > v_a and acao = 'troca_de_conta' and detalhes->>'para' = v_conta_grok) = 1, 'troca auditada';
  assert painel.conta_ativa_ler('{"provider":"grok"}')->0->>'grupo_ativo' = 'secundaria', 'conta_ativa_ler';
  begin perform painel.trocar_conta('{"camada":"diretor","provider":"grok","conta_ativa":"claude-max-1"}'); assert false, 'outro provider deveria falhar';
  exception when sqlstate '22023' then null; end;
  begin perform painel.trocar_conta('{"camada":"diretor","provider":"grok","conta_ativa":"nao-existe"}'); assert false, 'desconhecida deveria falhar';
  exception when sqlstate '22023' then null; end;
  perform painel.trocar_conta(jsonb_build_object('camada', 'diretor', 'provider', 'grok', 'conta_ativa', v_ant,
         'grupo_ativo', coalesce(v_grupo, 'principal'), 'motivo', 'teste: volta', 'marcar_antiga', false));
  assert (select count(*) from painel.atlas_auditoria where id > v_aud0 and acao = 'troca_de_conta') = 2, 'duas trocas auditadas';

  -- grupos de bots: o mesmo papel central existe nos dois grupos; _central_bot segue o grupo ativo
  update painel.agents set last_seen_at = now() where role = 'machine' and retired_at is null and coalesce(metadata->>'grupo', 'principal') = 'principal';
  insert into painel.agents (slug, kind, display_name, role, metadata, last_seen_at) values
    ('zz-machine-b', 'grok_bot', 'teste b', 'machine', '{"grupo":"secundaria"}', now());
  begin insert into painel.agents (slug, kind, display_name, role, metadata) values ('zz-machine-c', 'grok_bot', 'dup', 'machine', '{"grupo":"secundaria"}');
    assert false, 'duplicata no mesmo grupo deveria falhar';
  exception when unique_violation then null; end;
  perform painel.trocar_conta('{"camada":"diretor","provider":"grok","conta_ativa":"grok-2","grupo_ativo":"secundaria","marcar_antiga":false}');
  assert painel._central_bot('machine') = (select id from painel.agents where slug = 'zz-machine-b'), '_central_bot segue o grupo secundário';
  perform painel.trocar_conta('{"camada":"diretor","provider":"grok","conta_ativa":"grok-2","grupo_ativo":"principal","marcar_antiga":false}');
  assert painel._central_bot('machine') = (select id from painel.agents where role = 'machine' and retired_at is null and coalesce(metadata->>'grupo', 'principal') = 'principal'), '_central_bot segue o grupo principal';
end $t$;

rollback;
select 'registro_tarefas.sql: ok' as resultado;
