-- Verificação do banco do painel A2A (contratos 01 e 01b). Roda LOCAL (Postgres 16 no Docker) e REMOTO (Supabase).
-- Não deixa dado de teste: tudo acontece numa subtransação que termina em rollback; só o resultado sai.
-- Termina com ERRO se qualquer item falhar (o psql com ON_ERROR_STOP e o `supabase db query` acusam saída diferente de zero).
-- Pré-requisitos: migrations 0001 e 0002 aplicadas e seed.sql aplicado (o seed é reaplicável).
-- Como rodar: ver supabase/README.md.

drop table if exists pg_temp._verifica;
create temp table _verifica (n serial primary key, id text, ok boolean, detail text);

-- Roda uma consulta de um valor só; se `p_role` vier, executa como esse papel. Devolve o valor ou 'ERR:<sqlstate>|<mensagem>'.
create or replace function pg_temp.run(p_role text, q text) returns text
language plpgsql as $$
declare v text;
begin
  if p_role is not null then execute format('set local role %I', p_role); end if;
  begin
    execute q into v;
  exception when others then
    v := 'ERR:' || sqlstate || '|' || sqlerrm;
  end;
  if p_role is not null then reset role; end if;
  return v;
end $$;

create or replace function pg_temp.chk(res jsonb, p_id text, p_ok boolean, p_detail text default null) returns jsonb
language sql as $$
  select res || jsonb_build_array(jsonb_build_object('id', p_id, 'ok', coalesce(p_ok, false), 'detail', p_detail))
$$;

-- Evento de exemplo válido (contrato 02) de um tipo; `p_extra` sobrescreve/acrescenta campos de topo.
create or replace function pg_temp.ev(p_type text, p_key text, p_data jsonb, p_extra jsonb default '{}'::jsonb) returns jsonb
language sql as $$
  select jsonb_build_object(
    'schema', 'a2a.event.v1',
    'idempotency_key', p_key,
    'occurred_at', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
    'reporter', jsonb_build_object('agent', 'grok-bot-1', 'host', 'pc-do-grok'),
    'agent', 'claude-code-a',
    'project', 'painel-a2a',
    'type', p_type,
    'summary', 'Exemplo de teste do tipo ' || p_type,
    'data', p_data
  ) || p_extra
$$;

do $verifica$
declare
  r        jsonb := '[]'::jsonb;
  v        text;
  j        jsonb;
  n        int;
  sfx      text  := substr(md5(random()::text), 1, 8);
  proj     uuid;
  ag_a     uuid;
  ag_b     uuid;
  t1       uuid  := gen_random_uuid();
  t2       uuid  := gen_random_uuid();
  t3       uuid  := gen_random_uuid();
  r1       uuid  := gen_random_uuid();
  r2       uuid  := gen_random_uuid();
  r3       uuid  := gen_random_uuid();
  cmd      uuid;
  cmd2     uuid;
  cmd_exp  uuid;
  seq1     bigint;
  batch    jsonb;
  tbl      record;
  fn       record;
  bad      text;
  v_detail text;
begin
  begin  -- subtransação: tudo abaixo é desfeito no fim
    select id into proj from painel.projects where slug = 'painel-a2a';
    select id into ag_a from painel.agents where slug = 'claude-code-a';
    select id into ag_b from painel.agents where slug = 'claude-code-b';

    ---------------------------------------------------------------- estrutura e permissões
    select count(*) into n from pg_tables where schemaname = 'painel';
    r := pg_temp.chk(r, 'tabelas_20', n = 20, 'tabelas no schema painel = ' || n);

    select count(*) into n from pg_tables where schemaname = 'painel' and rowsecurity;
    r := pg_temp.chk(r, 'A2-1_rls_ligada_nas_20', n = 20, 'tabelas com RLS ligada = ' || n);

    select count(*) into n from pg_policies where schemaname = 'painel';
    r := pg_temp.chk(r, 'rls_sem_policy', n = 0, 'policies no painel = ' || n);

    bad := '';
    for tbl in select c.oid, c.relname from pg_class c join pg_namespace s on s.oid = c.relnamespace
               where s.nspname = 'painel' and c.relkind in ('r', 'p', 'v', 'm', 'f') loop
      for fn in select unnest(array['anon', 'authenticated', 'service_role']) as role loop
        if has_table_privilege(fn.role, tbl.oid, 'select,insert,update,delete,truncate,references,trigger') then
          bad := bad || fn.role || '.' || tbl.relname || ' ';
        end if;
      end loop;
    end loop;
    r := pg_temp.chk(r, 'papeis_sem_acesso_a_tabelas', bad = '',
                     case when bad = '' then 'anon, authenticated e service_role sem privilégio em nenhuma tabela' else 'COM acesso: ' || bad end);

    bad := '';
    for tbl in select c.oid, c.relname from pg_class c join pg_namespace s on s.oid = c.relnamespace
               where s.nspname = 'painel' and c.relkind = 'S' loop
      for fn in select unnest(array['anon', 'authenticated', 'service_role']) as role loop
        if has_sequence_privilege(fn.role, tbl.oid, 'usage,select,update') then
          bad := bad || fn.role || '.' || tbl.relname || ' ';
        end if;
      end loop;
    end loop;
    r := pg_temp.chk(r, 'papeis_sem_acesso_a_sequencias', bad = '', coalesce(nullif(bad, ''), 'nenhuma sequência exposta'));

    r := pg_temp.chk(r, 'schema_anon_authenticated_sem_uso',
                     not has_schema_privilege('anon', 'painel', 'usage') and not has_schema_privilege('authenticated', 'painel', 'usage'),
                     'anon/authenticated sem USAGE no schema painel');
    r := pg_temp.chk(r, 'schema_service_role_com_uso', has_schema_privilege('service_role', 'painel', 'usage'),
                     'service_role com USAGE no schema (precisa para chamar as funções)');

    bad := '';
    for fn in select p.oid, p.proname, pg_get_function_identity_arguments(p.oid) as args
              from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'painel' loop
      if has_function_privilege('anon', fn.oid, 'execute') or has_function_privilege('authenticated', fn.oid, 'execute') then
        bad := bad || fn.proname || ' ';
      end if;
    end loop;
    r := pg_temp.chk(r, 'funcoes_sem_execute_para_anon_authenticated', bad = '', coalesce(nullif(bad, ''), 'nenhuma função executável por anon/authenticated'));

    select count(*) into n from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'painel' and has_function_privilege('service_role', p.oid, 'execute')
        and p.proname in ('register_agent', 'ingest_event', 'ingest_events', 'ingest_continuity', 'pull_commands',
                          'ack_command', 'get_packet', 'claim_packet', 'complete_packet', 'fail_packet',
                          'list_accounts', 'set_account_state');
    r := pg_temp.chk(r, 'service_role_executa_as_12_funcoes', n = 12, 'funções do 01b com EXECUTE para service_role = ' || n);

    select count(*) into n from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'painel' and has_function_privilege('service_role', p.oid, 'execute')
        and p.proname not in ('register_agent', 'ingest_event', 'ingest_events', 'ingest_continuity', 'pull_commands',
                              'ack_command', 'get_packet', 'claim_packet', 'complete_packet', 'fail_packet',
                              'list_accounts', 'set_account_state');
    r := pg_temp.chk(r, 'service_role_so_executa_o_01b', n = 0, 'outras funções do painel executáveis por service_role = ' || n);

    select count(*) into n from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace s on s.oid = c.relnamespace
      where s.nspname = 'painel' and t.tgname like 'trg\_notify\_%' and not t.tgisinternal;
    r := pg_temp.chk(r, 'gatilhos_de_aviso_8', n = 8, 'gatilhos trg_notify_* = ' || n || ' (o disparo no canal painel_changes é testado em run_local.sh)');

    -- as consultas diretas por cada papel precisam ser negadas
    for fn in select unnest(array['anon', 'authenticated', 'service_role']) as role loop
      v := pg_temp.run(fn.role, 'select count(*)::text from painel.panel_users');
      r := pg_temp.chk(r, 'A2-2_select_direto_negado_' || fn.role, v like 'ERR:42501%', coalesce(v, 'sem erro (select funcionou!)'));
    end loop;
    v := pg_temp.run('anon', 'select painel.list_accounts()::text');
    r := pg_temp.chk(r, 'anon_nao_chama_funcao', v like 'ERR:42501%', coalesce(v, 'sem erro'));
    v := pg_temp.run('authenticated', 'select painel.list_accounts()::text');
    r := pg_temp.chk(r, 'authenticated_nao_chama_funcao', v like 'ERR:42501%', coalesce(v, 'sem erro'));

    ---------------------------------------------------------------- restrições de status e valores
    v := pg_temp.run(null, $q$insert into painel.demands (project_id, title, status) select id, 'x', 'invalido' from painel.projects limit 1 returning 'x'$q$);
    r := pg_temp.chk(r, 'check_demands_status', v like 'ERR:23514%', v);
    v := pg_temp.run(null, $q$insert into painel.tasks (project_id, title, status) select id, 'x', 'invalido' from painel.projects limit 1 returning 'x'$q$);
    r := pg_temp.chk(r, 'check_tasks_status', v like 'ERR:23514%', v);
    v := pg_temp.run(null, $q$insert into painel.tasks (project_id, title, priority) select id, 'x', 9 from painel.projects limit 1 returning 'x'$q$);
    r := pg_temp.chk(r, 'check_tasks_priority', v like 'ERR:23514%', v);
    v := pg_temp.run(null, $q$insert into painel.agents (slug, kind, display_name) values ('x-invalido', 'nao_existe', 'x') returning 'x'$q$);
    r := pg_temp.chk(r, 'check_agents_kind', v like 'ERR:23514%', v);
    v := pg_temp.run(null, $q$insert into painel.ai_accounts (provider, label, state) values ('claude', 'x-invalida', 'quebrada') returning 'x'$q$);
    r := pg_temp.chk(r, 'check_ai_accounts_state', v like 'ERR:23514%', v);
    v := pg_temp.run(null, $q$insert into painel.commands (target_agent_id, kind, status, created_by) select id, 'send_message', 'invalido', 'human' from painel.agents limit 1 returning 'x'$q$);
    r := pg_temp.chk(r, 'check_commands_status', v like 'ERR:23514%', v);
    v := pg_temp.run(null, $q$insert into painel.commands (target_agent_id, kind, created_by) select id, 'comando_inexistente', 'human' from painel.agents limit 1 returning 'x'$q$);
    r := pg_temp.chk(r, 'check_commands_kind', v like 'ERR:23514%', v);
    v := pg_temp.run(null, $q$insert into painel.packets (code, task_id, body, status) values ('PKT-X', gen_random_uuid(), '{}', 'dispatched') returning 'x'$q$);
    r := pg_temp.chk(r, 'fk_packets_task', v like 'ERR:23503%', v);
    v := pg_temp.run(null, format($q$insert into painel.events (occurred_at, type, severity, summary, idempotency_key) values (now(), 'note', 'grave', 'x', %L) returning 'x'$q$, 'sev-' || sfx));
    r := pg_temp.chk(r, 'check_events_severity', v like 'ERR:23514%', v);

    ---------------------------------------------------------------- idempotência direta na tabela
    v := pg_temp.run(null, format($q$insert into painel.events (occurred_at, type, summary, idempotency_key) values (now(), 'note', 'a', %L) returning id::text$q$, 'direto-' || sfx));
    r := pg_temp.chk(r, 'events_primeira_insercao', v not like 'ERR:%', v);
    v := pg_temp.run(null, format($q$insert into painel.events (occurred_at, type, summary, idempotency_key) values (now(), 'note', 'b', %L) returning id::text$q$, 'direto-' || sfx));
    r := pg_temp.chk(r, 'events_idempotency_key_unica', v like 'ERR:23505%', v);

    ---------------------------------------------------------------- llm_usage: request_id único (registro idempotente) e purpose
    select count(*) into n from information_schema.columns
      where table_schema = 'painel' and table_name = 'llm_usage' and column_name in ('request_id', 'purpose');
    r := pg_temp.chk(r, 'llm_usage_colunas_request_id_purpose', n = 2, 'colunas request_id e purpose presentes = ' || n);
    v := pg_temp.run(null, format($q$insert into painel.llm_usage (layer, model, request_id, purpose) values ('worker', 'modelo-de-teste', %L, 'chat') returning id::text$q$, 'req-' || sfx));
    r := pg_temp.chk(r, 'llm_usage_request_id_primeira_insercao', v not like 'ERR:%', v);
    v := pg_temp.run(null, format($q$insert into painel.llm_usage (layer, model, request_id, purpose) values ('worker', 'modelo-de-teste', %L, 'plano') returning id::text$q$, 'req-' || sfx));
    r := pg_temp.chk(r, 'llm_usage_request_id_unico', v like 'ERR:23505%' and v like '%request_id%', v);
    v := pg_temp.run(null, $q$with a as (insert into painel.llm_usage (layer, model) values ('scout', 'modelo-de-teste') returning 1),
                                    b as (insert into painel.llm_usage (layer, model) values ('scout', 'modelo-de-teste') returning 1)
                               select (select count(*) from a) + (select count(*) from b) || ' linhas sem request_id'$q$);
    r := pg_temp.chk(r, 'llm_usage_request_id_nulo_repetivel', v = '2 linhas sem request_id', v);
    select count(*) into n from painel.llm_usage where request_id = 'req-' || sfx;
    r := pg_temp.chk(r, 'llm_usage_uma_linha_por_request_id', n = 1, 'linhas com a mesma request_id = ' || n);

    ---------------------------------------------------------------- seed
    select count(*) into n from painel.agents where slug in ('grok-bot-1', 'claude-code-a', 'claude-code-b', 'antigravity-1', 'gpt-1', 'cursor-cloud', 'colab-vm', 'painel-agente');
    r := pg_temp.chk(r, 'seed_agentes_8', n = 8, 'agentes do seed = ' || n);
    select count(*) into n from painel.ai_accounts where label in ('claude-max-1', 'claude-max-2', 'antigravity-1', 'antigravity-2', 'gpt-plus-1', 'cursor-1', 'grok-1', 'colab-1');
    r := pg_temp.chk(r, 'seed_contas_8', n = 8, 'contas do seed = ' || n);
    select count(*) into n from painel.projects where slug in ('painel-a2a', 'veluna', 'aprendizado-frontend', 'sintetica-site');
    r := pg_temp.chk(r, 'seed_projetos_4', n = 4, 'projetos do seed = ' || n);
    select count(*) into n from painel.projects where kind = 'client';
    r := pg_temp.chk(r, 'seed_sem_cliente', n = 0, 'projetos de cliente = ' || n);

    ---------------------------------------------------------------- register_agent
    v := pg_temp.run('service_role', $q$select painel.register_agent('{"slug":"a2-teste","kind":"gpt","display_name":"A2 teste","host":"pc"}'::jsonb)::text$q$);
    r := pg_temp.chk(r, 'register_agent_cria', v like '{"agent_id"%', v);
    j := v::jsonb;
    v := pg_temp.run('service_role', $q$select painel.register_agent('{"slug":"a2-teste","kind":"gpt","capabilities":{"x":1}}'::jsonb)::text$q$);
    r := pg_temp.chk(r, 'register_agent_idempotente', v::jsonb = j and
                     (select capabilities = '{"x":1}'::jsonb and host = 'pc' and status = 'online' from painel.agents where slug = 'a2-teste'),
                     'mesmo agent_id, capabilities mescladas, host mantido');
    v := pg_temp.run('service_role', $q$select painel.register_agent('{"slug":"a2-sem-kind"}'::jsonb)::text$q$);
    r := pg_temp.chk(r, 'register_agent_exige_campos', v like 'ERR:22023|campos_obrigatorios_ausentes%', v);
    v := pg_temp.run('service_role', $q$select painel.register_agent('{"slug":"a2-kind-ruim","kind":"nao_existe"}'::jsonb)::text$q$);
    r := pg_temp.chk(r, 'register_agent_kind_invalido', v like 'ERR:23514%', v);

    ---------------------------------------------------------------- eventos: um por tipo, em lote
    insert into painel.tasks (id, project_id, title, status) values (t1, proj, 'Tarefa de teste dos eventos', 'ready');
    batch := jsonb_build_array(
      pg_temp.ev('run_started', 'A2-' || sfx || '-01', '{"tool":"claude_code","branch":"feat/x","worktree":"C:\\wt\\x"}', jsonb_build_object('run_id', r1, 'task_id', t1)),
      pg_temp.ev('progress', 'A2-' || sfx || '-02', '{"state":"working","tool":"claude_code","account":"claude-max-1","branch":"feat/x","percent":40,"current_step":"Escrevendo o teste","done":["T1"],"next":["T2"],"tests":{"not_run":true}}', jsonb_build_object('run_id', r1, 'task_id', t1)),
      pg_temp.ev('run_ended', 'A2-' || sfx || '-03', '{}', jsonb_build_object('run_id', r1, 'task_id', t1)),
      pg_temp.ev('error', 'A2-' || sfx || '-04', '{"tool":"shell","detail":"falha de exemplo"}', jsonb_build_object('run_id', r2, 'severity', 'error')),
      pg_temp.ev('blocked', 'A2-' || sfx || '-05', '{"tool":"shell","reason":"aguardando decisão"}', jsonb_build_object('run_id', r3, 'severity', 'warning')),
      pg_temp.ev('account_limit_reached', 'A2-' || sfx || '-06', '{"tool":"claude_code","account":"claude-max-1","resets_at":"2099-01-01T00:00:00Z"}', '{"severity":"warning"}'),
      pg_temp.ev('account_switched', 'A2-' || sfx || '-07', '{"tool":"claude_code","from_account":"claude-max-1","to_account":"claude-max-2"}'),
      pg_temp.ev('commit_made', 'A2-' || sfx || '-08', '{"repo":"sintetica","branch":"feat/x","sha":"abc1234","pushed":true}'),
      pg_temp.ev('continuity_saved', 'A2-' || sfx || '-09', '{"path":"docs/diario/execucoes/x.md"}'),
      pg_temp.ev('audit_finding', 'A2-' || sfx || '-10', '{"rule":"branch editou arquivo geral da raiz","verdict":"attention"}'),
      pg_temp.ev('packet_claimed', 'A2-' || sfx || '-11', '{"code":"PKT-TESTE"}'),
      pg_temp.ev('packet_completed', 'A2-' || sfx || '-12', '{"code":"PKT-TESTE"}'),
      pg_temp.ev('packet_failed', 'A2-' || sfx || '-13', '{"code":"PKT-TESTE"}', '{"severity":"error"}'),
      pg_temp.ev('cursor_run', 'A2-' || sfx || '-14', '{"state":"running"}'),
      pg_temp.ev('colab_job', 'A2-' || sfx || '-15', '{"session_name":"treino-1","state":"running"}'),
      pg_temp.ev('command_ack', 'A2-' || sfx || '-16', '{"status":"done"}'),
      pg_temp.ev('note', 'A2-' || sfx || '-17', '{}')
    );
    v := pg_temp.run('service_role', format('select painel.ingest_events(%L::jsonb)::text', batch::text));
    j := case when v like 'ERR:%' then null else v::jsonb end;
    r := pg_temp.chk(r, 'eventos_17_tipos_aceitos', j is not null and (j->>'accepted')::int = 17 and (j->>'duplicated')::int = 0 and jsonb_array_length(j->'rejected') = 0, v);
    select count(*) into n from painel.events where idempotency_key like 'A2-' || sfx || '-%';
    r := pg_temp.chk(r, 'eventos_17_linhas', n = 17, 'linhas em painel.events = ' || n);
    select count(distinct type) into n from painel.events where idempotency_key like 'A2-' || sfx || '-%';
    r := pg_temp.chk(r, 'eventos_17_tipos_distintos', n = 17, 'tipos distintos = ' || n);

    -- reenvio do mesmo lote: tudo duplicado, nada novo
    v := pg_temp.run('service_role', format('select painel.ingest_events(%L::jsonb)::text', batch::text));
    j := case when v like 'ERR:%' then null else v::jsonb end;
    r := pg_temp.chk(r, 'lote_duplicado', j is not null and (j->>'accepted')::int = 0 and (j->>'duplicated')::int = 17, v);
    select count(*) into n from painel.events where idempotency_key like 'A2-' || sfx || '-%';
    r := pg_temp.chk(r, 'lote_duplicado_sem_linhas_novas', n = 17, 'linhas em painel.events = ' || n);

    -- efeitos nos runs, tarefas, agentes e contas
    r := pg_temp.chk(r, 'run_started_progress_run_ended',
                     (select state = 'finished' and ended_at is not null and tool = 'claude_code' and branch = 'feat/x' and account_id is not null
                      from painel.runs where id = r1),
                     'run r1: iniciado, progresso e encerrado (state=finished, conta resolvida pelo rótulo)');
    r := pg_temp.chk(r, 'run_error', (select state = 'error' from painel.runs where id = r2), 'evento error leva o run a error');
    r := pg_temp.chk(r, 'run_blocked', (select state = 'blocked' from painel.runs where id = r3), 'evento blocked leva o run a blocked');
    r := pg_temp.chk(r, 'progress_atualiza_tarefa',
                     (select progress = 40 and status = 'running' and started_at is not null from painel.tasks where id = t1),
                     'progress com percent=40 e task_id move a tarefa para running');
    r := pg_temp.chk(r, 'limite_da_conta_registrado',
                     (select state = 'limit_reached' and limit_resets_at = '2099-01-01T00:00:00Z' from painel.ai_accounts where label = 'claude-max-1'),
                     'account_limit_reached marca claude-max-1 como limit_reached com resets_at');
    r := pg_temp.chk(r, 'reporter_com_last_seen', (select last_seen_at is not null from painel.agents where slug = 'grok-bot-1'), 'reporter grok-bot-1 com last_seen_at');

    -- troca de conta reativa uma conta cujo limite já passou
    perform painel.set_account_state('claude-max-2', 'limit_reached', now() - interval '1 hour');
    v := pg_temp.run('service_role', format('select painel.ingest_event(%L::jsonb)::text',
         pg_temp.ev('account_switched', 'A2-' || sfx || '-18', '{"tool":"claude_code","from_account":"claude-max-1","to_account":"claude-max-2"}')::text));
    r := pg_temp.chk(r, 'account_switched_reativa_conta',
                     (select state = 'active' from painel.ai_accounts where label = 'claude-max-2'), v);

    -- rejeições dentro do lote
    v := pg_temp.run('service_role', format('select painel.ingest_events(%L::jsonb)::text', jsonb_build_array(
         pg_temp.ev('note', 'A2-' || sfx || '-19', '{}'),
         pg_temp.ev('note', 'A2-' || sfx || '-20', '{}', '{"schema":"outro.v9"}'),
         pg_temp.ev('note', 'A2-' || sfx || '-21', '{}', '{"reporter":{"agent":"agente-que-nao-existe"}}'),
         pg_temp.ev('note', 'A2-' || sfx || '-22', '{}', '{"severity":"grave"}'))::text));
    j := case when v like 'ERR:%' then null else v::jsonb end;
    r := pg_temp.chk(r, 'lote_rejeita_itens_invalidos',
                     j is not null and (j->>'accepted')::int = 1 and jsonb_array_length(j->'rejected') = 3
                     and (j->'rejected'->0->>'index')::int = 1 and (j->'rejected'->1->>'index')::int = 2 and (j->'rejected'->2->>'index')::int = 3,
                     v);
    v := pg_temp.run('service_role', $q$select painel.ingest_events('{"nao":"array"}'::jsonb)::text$q$);
    r := pg_temp.chk(r, 'lote_exige_array', v like 'ERR:22023|esperado_array%', v);
    v := pg_temp.run('service_role', format('select painel.ingest_events(%L::jsonb)::text',
         (select jsonb_agg(pg_temp.ev('note', 'A2-' || sfx || '-big-' || g, '{}')) from generate_series(1, 51) g)::text));
    r := pg_temp.chk(r, 'lote_maximo_50', v like 'ERR:22023|lote_grande_demais%', v);

    -- A2-3: duas chamadas com a mesma idempotency_key; a segunda volta "duplicated" e o banco guarda 1 linha
    v := pg_temp.run('service_role', format('select painel.ingest_event(%L::jsonb)::text',
         pg_temp.ev('note', 'A2-3-' || sfx, '{}')::text));
    j := case when v like 'ERR:%' then null else v::jsonb end;
    v := pg_temp.run('service_role', format('select painel.ingest_event(%L::jsonb)::text',
         pg_temp.ev('note', 'A2-3-' || sfx, '{}')::text));
    select count(*) into n from painel.events where idempotency_key = 'A2-3-' || sfx;
    r := pg_temp.chk(r, 'A2-3_mesma_chave_duas_vezes',
                     j->>'status' = 'accepted' and v::jsonb->>'status' = 'duplicated' and n = 1,
                     '1a chamada: ' || coalesce(j->>'status', '?') || ' · 2a chamada: ' || coalesce(v::jsonb->>'status', v) || ' · linhas no banco: ' || n);

    ---------------------------------------------------------------- continuidade
    v := pg_temp.run('service_role', format($q$select painel.ingest_continuity(%L::jsonb)::text$q$,
         jsonb_build_object('schema', 'a2a.continuity.v1', 'saved_by', 'claude-code-a', 'project', 'painel-a2a',
                            'repo', 'sintetica', 'path', 'docs/x-' || sfx || '.md', 'kind', 'execution_md',
                            'content_hash', 'h-' || sfx, 'content_md', '# teste')::text));
    r := pg_temp.chk(r, 'continuidade_aceita', v like '%"accepted"%', v);
    v := pg_temp.run('service_role', format($q$select painel.ingest_continuity(%L::jsonb)::text$q$,
         jsonb_build_object('schema', 'a2a.continuity.v1', 'saved_by', 'claude-code-a', 'project', 'painel-a2a',
                            'repo', 'sintetica', 'path', 'docs/x-' || sfx || '.md', 'kind', 'execution_md',
                            'content_hash', 'h-' || sfx, 'content_md', '# teste')::text));
    r := pg_temp.chk(r, 'continuidade_duplicada', v like '%"duplicated"%', v);

    ---------------------------------------------------------------- comandos: criado -> pull_commands -> ack_command
    insert into painel.commands (target_agent_id, kind, payload, status, requires_confirmation, created_by)
      values (ag_a, 'send_message', '{"text":"Olá, teste"}', 'pending', false, 'human') returning id, seq into cmd, seq1;
    insert into painel.commands (target_agent_id, kind, payload, status, requires_confirmation, created_by, expires_at)
      values (ag_a, 'stop', '{}', 'pending', false, 'human', now() - interval '1 minute') returning id into cmd_exp;
    insert into painel.commands (target_agent_id, kind, payload, status, requires_confirmation, created_by)
      values (ag_b, 'pause', '{}', 'pending', false, 'human') returning id into cmd2;

    v := pg_temp.run('service_role', $q$select painel.pull_commands('claude-code-a', 0, 20)::text$q$);
    j := case when v like 'ERR:%' then null else v::jsonb end;
    r := pg_temp.chk(r, 'pull_commands_entrega_so_os_do_agente',
                     j is not null
                     and (select count(*) from jsonb_array_elements(j) e where e->>'id' = cmd::text and e->>'kind' = 'send_message'
                            and e->>'schema' = 'a2a.command.v1' and e->'target'->>'agent' = 'claude-code-a' and e->'payload'->>'text' = 'Olá, teste') = 1
                     and not exists (select 1 from jsonb_array_elements(j) e where e->'target'->>'agent' <> 'claude-code-a' or e->>'id' in (cmd2::text, cmd_exp::text)),
                     left(v, 300));
    r := pg_temp.chk(r, 'pull_commands_marca_delivered_e_expira',
                     (select status = 'delivered' and delivered_at is not null from painel.commands where id = cmd)
                     and (select status = 'expired' from painel.commands where id = cmd_exp)
                     and (select status = 'pending' from painel.commands where id = cmd2),
                     'entregue=delivered, vencido=expired, de outro agente continua pending');
    v := pg_temp.run('service_role', $q$select painel.pull_commands('claude-code-a', 0, 20)::text$q$);
    r := pg_temp.chk(r, 'pull_commands_nao_reentrega_antes_de_5min', v not like 'ERR:%' and v not like '%' || cmd::text || '%', left(v, 120));
    update painel.commands set delivered_at = now() - interval '6 minutes' where id = cmd;
    v := pg_temp.run('service_role', $q$select painel.pull_commands('claude-code-a', 0, 20)::text$q$);
    r := pg_temp.chk(r, 'pull_commands_reentrega_apos_5min', v like '%' || cmd::text || '%', left(v, 120));
    v := pg_temp.run('service_role', format($q$select painel.pull_commands('claude-code-b', %s, 20)::text$q$, (select seq from painel.commands where id = cmd2) - 1));
    r := pg_temp.chk(r, 'pull_commands_cursor_after_seq', v like '%' || cmd2::text || '%', left(v, 120));
    v := pg_temp.run('service_role', $q$select painel.pull_commands('agente-que-nao-existe')::text$q$);
    r := pg_temp.chk(r, 'pull_commands_agente_desconhecido', v like 'ERR:22023|agente_desconhecido%', v);

    v := pg_temp.run('service_role', format($q$select painel.ack_command(%L::uuid, 'acked')::text$q$, cmd));
    r := pg_temp.chk(r, 'ack_command_acked', v = '{"status": "acked"}', v);
    v := pg_temp.run('service_role', format($q$select painel.ack_command(%L::uuid, 'done', '{"ok":true}'::jsonb)::text$q$, cmd));
    r := pg_temp.chk(r, 'A2-6_ack_command_done',
                     v = '{"status": "done"}' and (select status = 'done' and acked_at is not null and finished_at is not null and result = '{"ok": true}' from painel.commands where id = cmd),
                     v || ' · comando em done com acked_at, finished_at e result');
    v := pg_temp.run('service_role', format($q$select painel.ack_command(%L::uuid, 'done')::text$q$, cmd));
    r := pg_temp.chk(r, 'ack_command_encerrado_nao_muda', v like 'ERR:P0002|comando_nao_encontrado_ou_encerrado%', v);
    v := pg_temp.run('service_role', format($q$select painel.ack_command(%L::uuid, 'qualquer')::text$q$, cmd2));
    r := pg_temp.chk(r, 'ack_command_status_invalido', v like 'ERR:22023|status_invalido%', v);
    v := pg_temp.run('service_role', format($q$select painel.ack_command(%L::uuid, 'failed', null, 'deu ruim')::text$q$, cmd2));
    r := pg_temp.chk(r, 'ack_command_failed_guarda_erro',
                     (select status = 'failed' and result->>'error' = 'deu ruim' from painel.commands where id = cmd2), v);

    ---------------------------------------------------------------- packets: dispatched -> claim -> complete (e fail)
    insert into painel.tasks (id, project_id, title, status) values (t2, proj, 'Tarefa com packet', 'ready');
    insert into painel.tasks (id, project_id, title, status) values (t3, proj, 'Tarefa com packet que falha', 'ready');
    insert into painel.packets (code, task_id, body, status, dispatched_at) values
      ('PKT-T-' || sfx || '-1', t2, '{"schema":"a2a.packet.v1"}', 'dispatched', now()),
      ('PKT-T-' || sfx || '-2', t3, '{"schema":"a2a.packet.v1"}', 'dispatched', now());

    v := pg_temp.run('service_role', format($q$select painel.get_packet(%L)::text$q$, 'PKT-T-' || sfx || '-1'));
    r := pg_temp.chk(r, 'get_packet', v like '%"dispatched"%' and v like '%a2a.packet.v1%', left(v, 120));
    v := pg_temp.run('service_role', $q$select painel.get_packet('PKT-NAO-EXISTE')::text$q$);
    r := pg_temp.chk(r, 'get_packet_inexistente', v like 'ERR:P0002|packet_nao_encontrado%', v);
    v := pg_temp.run('service_role', format($q$select painel.claim_packet(%L, 'agente-que-nao-existe')::text$q$, 'PKT-T-' || sfx || '-1'));
    r := pg_temp.chk(r, 'claim_packet_agente_desconhecido', v like 'ERR:22023|agente_desconhecido%', v);
    v := pg_temp.run('service_role', format($q$select painel.claim_packet(%L, 'claude-code-a')::text$q$, 'PKT-T-' || sfx || '-1'));
    r := pg_temp.chk(r, 'claim_packet',
                     v like '%"claimed"%' and (select p.status = 'claimed' and p.assignee_agent_id = ag_a and p.claimed_at is not null
                                                      and t.status = 'running' and t.assignee_agent_id = ag_a
                                               from painel.packets p join painel.tasks t on t.id = p.task_id where p.code = 'PKT-T-' || sfx || '-1'),
                     v || ' · packet claimed e tarefa running');
    v := pg_temp.run('service_role', format($q$select painel.claim_packet(%L, 'claude-code-b')::text$q$, 'PKT-T-' || sfx || '-1'));
    r := pg_temp.chk(r, 'claim_packet_so_uma_vez', v like 'ERR:P0001|packet_indisponivel%', v);
    v := pg_temp.run('service_role', format($q$select painel.complete_packet(%L, 'claude-code-a', null)::text$q$, 'PKT-T-' || sfx || '-1'));
    r := pg_temp.chk(r, 'complete_packet_exige_evidencia', v like 'ERR:22023|evidencia_obrigatoria%', v);
    v := pg_temp.run('service_role', format($q$select painel.complete_packet(%L, 'claude-code-b', '{"A2-1":"ok"}'::jsonb)::text$q$, 'PKT-T-' || sfx || '-1'));
    r := pg_temp.chk(r, 'complete_packet_so_quem_reivindicou', v like 'ERR:P0001|packet_nao_reivindicado_por_este_agente%', v);
    v := pg_temp.run('service_role', format($q$select painel.complete_packet(%L, 'claude-code-a', '{"A2-1":"ok"}'::jsonb)::text$q$, 'PKT-T-' || sfx || '-1'));
    r := pg_temp.chk(r, 'complete_packet_com_evidencia',
                     v like '%"completed"%' and (select p.status = 'completed' and p.evidence = '{"A2-1": "ok"}' and p.completed_at is not null
                                                        and t.status = 'review' and t.progress = 100
                                                 from painel.packets p join painel.tasks t on t.id = p.task_id where p.code = 'PKT-T-' || sfx || '-1'),
                     v || ' · packet completed com evidência e tarefa em review (100%)');
    v := pg_temp.run('service_role', format($q$select painel.fail_packet(%L, 'claude-code-a', '{}'::jsonb)::text$q$, 'PKT-T-' || sfx || '-2'));
    r := pg_temp.chk(r, 'fail_packet_exige_claim', v like 'ERR:P0001|packet_nao_reivindicado_por_este_agente%', v);
    perform painel.claim_packet('PKT-T-' || sfx || '-2', 'claude-code-b');
    v := pg_temp.run('service_role', format($q$select painel.fail_packet(%L, 'claude-code-b', '{"motivo":"teste"}'::jsonb)::text$q$, 'PKT-T-' || sfx || '-2'));
    r := pg_temp.chk(r, 'fail_packet',
                     v like '%"failed"%' and (select p.status = 'failed' and t.status = 'failed'
                                              from painel.packets p join painel.tasks t on t.id = p.task_id where p.code = 'PKT-T-' || sfx || '-2'),
                     v || ' · packet failed e tarefa failed');

    ---------------------------------------------------------------- contas de IA
    v := pg_temp.run('service_role', $q$select painel.list_accounts()::text$q$);
    j := case when v like 'ERR:%' then null else v::jsonb end;
    r := pg_temp.chk(r, 'A2-2_list_accounts',
                     j is not null and jsonb_array_length(j) >= 8 and j->0 ? 'label' and not (j->0 ? 'notes') and v not like '%password%' and v not like '%token%',
                     'itens: ' || coalesce(jsonb_array_length(j)::text, '?') || ' · campos: ' || coalesce((select string_agg(k, ',' order by k) from jsonb_object_keys(j->0) k), '?'));
    v := pg_temp.run('service_role', $q$select painel.set_account_state('claude-max-1', 'disabled')::text$q$);
    r := pg_temp.chk(r, 'set_account_state', v like '%"disabled"%' and (select state = 'disabled' from painel.ai_accounts where label = 'claude-max-1'), v);
    v := pg_temp.run('service_role', $q$select painel.set_account_state('claude-max-1', 'quebrada')::text$q$);
    r := pg_temp.chk(r, 'set_account_state_estado_invalido', v like 'ERR:22023|estado_invalido%', v);
    v := pg_temp.run('service_role', $q$select painel.set_account_state('conta-que-nao-existe', 'active')::text$q$);
    r := pg_temp.chk(r, 'set_account_state_conta_inexistente', v like 'ERR:P0002|conta_nao_encontrada%', v);

    raise exception 'fim dos testes' using errcode = 'P0099', detail = r::text;   -- desfaz tudo
  exception when sqlstate 'P0099' then
    get stacked diagnostics v_detail = pg_exception_detail;
    r := v_detail::jsonb;
  end;

  insert into _verifica (id, ok, detail)
  select e->>'id', (e->>'ok')::boolean, e->>'detail' from jsonb_array_elements(r) e;
end $verifica$;

-- Resultado item a item
select n, case when ok then 'OK ' else 'FALHA' end as resultado, id, detail from _verifica order by n;
select count(*) filter (where ok) as passaram, count(*) filter (where not ok) as falharam, count(*) as total from _verifica;

-- Sai com erro se algo falhou
do $fim$
declare falhas text;
begin
  select string_agg(id, ', ') into falhas from _verifica where not ok;
  if falhas is not null then
    raise exception 'verifica.sql: itens com falha: %', falhas using errcode = 'P0100';
  end if;
end $fim$;
