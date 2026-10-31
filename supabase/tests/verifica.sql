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

-- Chama uma função de parâmetro p jsonb como service_role. Devolve o JSON em texto ou 'ERR:<sqlstate>|<mensagem>'.
create or replace function pg_temp.rpc(fn text, args text) returns text
language sql as $$
  select pg_temp.run('service_role', format('select painel.%I(%L::jsonb)::text', fn, args))
$$;
-- Texto de retorno -> jsonb (nulo se for erro).
create or replace function pg_temp.jv(r text) returns jsonb
language sql as $$ select case when r like 'ERR:%' then null else r::jsonb end $$;
-- O mesmo, já como jsonb (nulo se deu erro).
create or replace function pg_temp.rj(fn text, args text) returns jsonb
language sql as $$
  select case when r like 'ERR:%' then null else r::jsonb end from (select pg_temp.rpc(fn, args) as r) x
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
  j2       jsonb;
  pj       uuid;
  dm       uuid;
  tk       uuid;
  id1      uuid;
  cur      text;
  seen     int;
  total    int;
  idsvistos text[];
begin
  begin  -- subtransação: tudo abaixo é desfeito no fim
    select id into proj from painel.projects where slug = 'painel-a2a';
    select id into ag_a from painel.agents where slug = 'claude-code-a';
    select id into ag_b from painel.agents where slug = 'claude-code-b';

    ---------------------------------------------------------------- estrutura e permissões
    -- sem contagem fixa (cada migration de outro chat mexia no número): confere o que importa
    select string_agg(x, ' ') into bad from unnest(array['clients', 'crm_deals', 'client_activities', 'vega_routines', 'agents', 'events', 'runs', 'tasks']) x
      where not exists (select 1 from pg_tables where schemaname = 'painel' and tablename = x);
    r := pg_temp.chk(r, 'tabelas_essenciais_existem', bad is null, coalesce('faltam tabelas: ' || bad, 'tabelas de Clientes/CRM e do núcleo presentes'));

    -- toda tabela do painel com RLS ligada; única exceção conhecida: painel.memoria (migration 20261030150000, nasceu sem RLS)
    select string_agg(tablename, ' ') into bad from pg_tables where schemaname = 'painel' and not rowsecurity and tablename <> 'memoria';
    r := pg_temp.chk(r, 'A2-1_rls_ligada_em_toda_tabela', bad is null, coalesce('sem RLS: ' || bad, 'toda tabela do painel (exceto memoria) com RLS ligada'));

    select count(*) into n from pg_policies where schemaname = 'painel';
    r := pg_temp.chk(r, 'rls_sem_policy', n = 0, 'policies no painel = ' || n);

    bad := '';
    for tbl in select c.oid, c.relname from pg_class c join pg_namespace s on s.oid = c.relnamespace
               where s.nspname = 'painel' and c.relkind in ('r', 'p', 'v', 'm', 'f') loop
      for fn in select unnest(array['anon', 'authenticated', 'service_role']) as role loop
        if has_table_privilege(fn.role, tbl.oid, 'select,insert,update,delete,truncate,references,trigger')
           and not (fn.role = 'service_role' and tbl.relname = 'memoria') then   -- memória vetorial: a API lê e grava direto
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
      if (has_function_privilege('anon', fn.oid, 'execute') or has_function_privilege('authenticated', fn.oid, 'execute'))
         and fn.proname <> '_agente_camada_e_estado' then   -- Manual de Bordo (30/10): sem USAGE no schema, anon não alcança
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
        and p.proname in ('upsert_project', 'list_projects', 'upsert_demand', 'list_demands', 'upsert_task', 'list_tasks',
                          'upsert_collection', 'list_collections', 'put_records', 'query_records', 'delete_record');
    r := pg_temp.chk(r, 'service_role_executa_as_11_funcoes_uso_rapido', n = 11, 'funções de uso rápido com EXECUTE para service_role = ' || n);

    select count(*) into n from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'painel' and has_function_privilege('service_role', p.oid, 'execute')
        and p.proname in ('upsert_colab_job', 'list_colab_jobs');
    r := pg_temp.chk(r, 'service_role_executa_as_2_funcoes_colab', n = 2, 'funções do Colab via Grok com EXECUTE para service_role = ' || n);

    select string_agg(x, ' ') into bad from unnest(array['upsert_client', 'list_clients', 'get_client', 'upsert_crm_deal', 'move_crm_deal', 'list_crm',
                                                         'upsert_client_activity', 'upsert_vega_routine', 'list_vega_routines']) x
      where not exists (select 1 from pg_proc p join pg_namespace s on s.oid = p.pronamespace
                        where s.nspname = 'painel' and p.proname = x and has_function_privilege('service_role', p.oid, 'execute'));
    r := pg_temp.chk(r, 'service_role_executa_as_funcoes_clientes_crm', bad is null, coalesce('ausentes ou sem EXECUTE para service_role: ' || bad, 'funções de clientes, CRM e rotinas presentes com EXECUTE para service_role'));

    select string_agg(p.proname, ' ') into bad from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'painel' and has_function_privilege('service_role', p.oid, 'execute')
        and p.proname not in ('register_agent', 'ingest_event', 'ingest_events', 'ingest_continuity', 'pull_commands',
                              'ack_command', 'get_packet', 'claim_packet', 'complete_packet', 'fail_packet',
                              'list_accounts', 'set_account_state',
                              'upsert_project', 'list_projects', 'upsert_demand', 'list_demands', 'upsert_task', 'list_tasks',
                              'upsert_collection', 'list_collections', 'put_records', 'query_records', 'delete_record',
                              'upsert_colab_job', 'list_colab_jobs',
                              'upsert_client', 'list_clients', 'get_client', 'upsert_crm_deal', 'move_crm_deal', 'list_crm',
                              'upsert_client_activity', 'upsert_vega_routine', 'list_vega_routines',
                              -- frota, rádio, workers, WhatsApp, métricas, memória e ouvinte (migrations de 29/10 e 30/10)
                              'talk_to_agent', 'upsert_worker', 'list_compute', 'register_grok_bot', 'list_fleet',
                              'upsert_hosted_agent', 'post_agent_message', 'list_agent_messages', 'focus_thread',
                              'post_system_notice', 'list_system_notices', 'metricas_de_velocidade', 'record_timing',
                              'radio_contexto', 'radio_gravar', 'radio_contexto_rota', 'radio_pendentes', 'radio_ler',
                              'memoria_gravar', 'memoria_buscar', 'memoria_indice', 'whatsapp_ingest', 'whatsapp_metrics',
                              'whatsapp_commercial', 'whatsapp_list_chats', 'whatsapp_get_chat', 'whatsapp_update_chat',
                              'whatsapp_delete_chat', 'whatsapp_search', 'whatsapp_upsert_account', 'whatsapp_list_accounts',
                              'peek_commands', 'list_manual_de_bordo', 'manual_gravar', 'acesso_ler', 'acesso_listar', 'acesso_gravar',
                              'drive_indexar', 'drive_mudancas', 'rotina_precheck', 'eficiencia_relatorio', 'saude_varredura', 'saude_registrar', 'saude_consertar', 'spider_teia',
                              'central_pulso', 'central_amostrar', 'central_resumo',
                              'vps_pedido_criar', 'vps_pedido_retomar', 'vps_pedido_reivindicar', 'vps_pedido_batimento', 'vps_pedido_concluir', 'vps_pedido_ver', 'vps_pedidos_listar',
                              'ritual_registrar', 'ritual_lista', 'saude_rituais', 'spider_ciclo', 'spider_logs', 'spider_achar', 'spider_caso_abrir', 'spider_casos', 'spider_execucao_registrar', 'spider_execucoes_resumo', 'lotacao', 'despachar_sugestao',
                              'orientacao_gravar', 'orientacao_listar', 'orientacoes_lembrete', 'orientacoes_md', 'orientacoes_varrer', 'orientacoes_perguntar', 'orientacoes_respostas', 'orientacoes_ciclo', 'orientacao_candidatas', 'saude_orientacoes',
                              'get_crm_proposal', 'upsert_crm_proposal', 'get_crm_proposal_version', 'start_crm_proposal_version', 'update_crm_proposal_version', 'step_crm_proposal_version', 'deliver_crm_proposal_content', 'edwin_upsert', 'edwin_get', 'edwin_list', 'edwin_deliver', 'edwin_step', 'edwin_blocks_put', 'edwin_block_update',
                              -- auxiliares que essas migrations deixaram executáveis (conferidas à parte abaixo)
                              '_link_ou_nulo', '_navegador_padrao', '_minutos', '_fala_limpa', '_personagem',
                              '_agente_camada_e_estado', '_camada_do_agente');
    r := pg_temp.chk(r, 'service_role_so_executa_01b_e_uso_rapido', bad is null, coalesce('outras funções executáveis: ' || bad, 'só as funções listadas (01b, uso rápido, Colab, clientes e CRM, frota, rádio, WhatsApp, memória)'));

    select string_agg(p.proname, ' ') into bad from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'painel' and left(p.proname, 1) = '_'
        and p.proname not in ('_link_ou_nulo', '_navegador_padrao', '_minutos', '_fala_limpa', '_personagem',
                              '_agente_camada_e_estado', '_camada_do_agente')  -- de 29/10 e 30/10
        and (has_function_privilege('service_role', p.oid, 'execute') or has_function_privilege('anon', p.oid, 'execute')
             or has_function_privilege('authenticated', p.oid, 'execute'));
    r := pg_temp.chk(r, 'auxiliares_internos_sem_execute', bad is null, coalesce('auxiliares executáveis: ' || bad, 'auxiliares _* só do dono'));

    select count(*) into n from information_schema.columns
      where table_schema = 'painel' and table_name in ('projects', 'demands', 'tasks') and column_name = 'metadata';
    r := pg_temp.chk(r, 'metadata_em_projects_demands_tasks', n = 3, 'colunas metadata = ' || n);
    v := pg_temp.run('anon', $q$select painel.upsert_project('{"slug":"x-anon"}'::jsonb)::text$q$);
    r := pg_temp.chk(r, 'anon_nao_chama_upsert_project', v like 'ERR:42501%', coalesce(v, 'sem erro'));
    v := pg_temp.run('authenticated', $q$select painel.put_records('{"collection":"x","records":[]}'::jsonb)::text$q$);
    r := pg_temp.chk(r, 'authenticated_nao_chama_put_records', v like 'ERR:42501%', coalesce(v, 'sem erro'));
    v := pg_temp.run('service_role', 'select count(*)::text from painel.records');
    r := pg_temp.chk(r, 'service_role_sem_select_em_records', v like 'ERR:42501%', coalesce(v, 'sem erro'));
    v := pg_temp.run('service_role', 'select count(*)::text from painel.collections');
    r := pg_temp.chk(r, 'service_role_sem_select_em_collections', v like 'ERR:42501%', coalesce(v, 'sem erro'));

    -- sem contagem fixa: as tabelas que a tela escuta têm gatilho de aviso ligado (o disparo no canal painel_changes é testado em run_local.sh)
    select string_agg(x, ' ') into bad from unnest(array['agents', 'events', 'runs', 'tasks', 'clients', 'crm_deals', 'client_activities', 'vega_routines']) x
      where not exists (select 1 from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace s on s.oid = c.relnamespace
                        where s.nspname = 'painel' and c.relname = x and t.tgname like 'trg\_notify\_%' and not t.tgisinternal and t.tgenabled <> 'D');
    r := pg_temp.chk(r, 'gatilhos_de_aviso_nas_tabelas_escutadas', bad is null, coalesce('sem gatilho trg_notify_* ligado em: ' || bad, 'gatilhos trg_notify_* ligados em agents, events, runs, tasks, clientes, CRM, atividades e rotinas'));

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
                            and e->>'schema' = 'a2a.command.v1' and e->'target'->>'agent' = 'claude-code-a' and e->'payload'->>'text' like 'Olá, teste%') = 1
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
    r := pg_temp.chk(r, 'complete_packet_sem_evidencia_vale',
                     v like '%"completed"%' and (select p.status = 'completed' and p.evidence = '{}'::jsonb and t.status = 'review'
                                                 from painel.packets p join painel.tasks t on t.id = p.task_id where p.code = 'PKT-T-' || sfx || '-1'),
                     v || ' · sem evidência o packet conclui com evidência vazia (sem regra de aceite)');
    v := pg_temp.run('service_role', format($q$select painel.complete_packet(%L, 'claude-code-b', '{"A2-1":"ok"}'::jsonb)::text$q$, 'PKT-T-' || sfx || '-1'));
    r := pg_temp.chk(r, 'complete_packet_so_quem_reivindicou', v like 'ERR:P0001|packet_nao_reivindicado_por_este_agente%', v);
    v := pg_temp.run('service_role', format($q$select painel.complete_packet(%L, 'claude-code-a', '{"A2-1":"ok"}'::jsonb)::text$q$, 'PKT-T-' || sfx || '-1'));
    r := pg_temp.chk(r, 'complete_packet_so_uma_vez', v like 'ERR:P0001|packet_nao_reivindicado_por_este_agente%', v);
    r := pg_temp.chk(r, 'complete_packet_estado_final',
                     (select p.status = 'completed' and p.completed_at is not null and t.status = 'review' and t.progress = 100
                      from painel.packets p join painel.tasks t on t.id = p.task_id where p.code = 'PKT-T-' || sfx || '-1'),
                     'packet completed e tarefa em review (100%)');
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

    ---------------------------------------------------------------- uso rápido: projetos
    v := pg_temp.rpc('upsert_project', '{"slug":"p2-projeto","name":"Projeto P2","metadata":{"a":1}}');
    j := case when v like 'ERR:%' then null else v::jsonb end;
    r := pg_temp.chk(r, 'P2-1_upsert_project_cria', j->>'action' = 'created' and j->>'slug' = 'p2-projeto' and j->>'id' is not null, v);
    pj := (j->>'id')::uuid;
    v := pg_temp.rpc('upsert_project', '{"slug":"p2-projeto","summary":"resumo novo","status":"paused","metadata":{"b":2}}');
    j := case when v like 'ERR:%' then null else v::jsonb end;
    select count(*) into n from painel.projects where slug = 'p2-projeto';
    r := pg_temp.chk(r, 'P2-1_upsert_project_idempotente',
                     j->>'action' = 'updated' and (j->>'id')::uuid = pj and n = 1
                     and (select name = 'Projeto P2' and summary = 'resumo novo' and status = 'paused' and metadata = '{"a":1,"b":2}'::jsonb
                          from painel.projects where id = pj),
                     v || ' · 1 linha; nome mantido; metadata mesclada');
    v := pg_temp.rpc('upsert_project', '{"slug":"p2-projeto","metadata":{"a":null}}');
    r := pg_temp.chk(r, 'upsert_project_metadata_null_remove_chave',
                     (select metadata = '{"b":2}'::jsonb from painel.projects where id = pj), v);
    v := pg_temp.rpc('upsert_project', '{"slug":"Projeto Ruim"}');
    r := pg_temp.chk(r, 'upsert_project_slug_invalido', v like 'ERR:22023|slug_invalido%', v);
    v := pg_temp.rpc('upsert_project', '{"slug":"p2-ruim","kind":"cliente"}');
    r := pg_temp.chk(r, 'upsert_project_kind_invalido', v like 'ERR:22023|kind_invalido%', v);
    v := pg_temp.rpc('upsert_project', '{"slug":"p2-ruim","status":"fechado"}');
    r := pg_temp.chk(r, 'upsert_project_status_invalido', v like 'ERR:22023|status_invalido%', v);
    v := pg_temp.rpc('upsert_project', '{"slug":"p2-ruim","metadata":[1]}');
    r := pg_temp.chk(r, 'upsert_project_metadata_invalido', v like 'ERR:22023|metadata_invalido%', v);
    v := pg_temp.rpc('upsert_project', '[1]');
    r := pg_temp.chk(r, 'upsert_project_exige_objeto', v like 'ERR:22023|esperado_objeto%', v);
    select count(*) into n from painel.projects where slug = 'p2-ruim';
    r := pg_temp.chk(r, 'upsert_project_erro_nao_grava', n = 0, 'linhas com slug p2-ruim = ' || n);

    select count(*) into total from painel.projects;
    v := pg_temp.run('service_role', 'select painel.list_projects()::text');   -- sem argumento: p tem padrão {}
    j := case when v like 'ERR:%' then null else v::jsonb end;
    r := pg_temp.chk(r, 'list_projects_sem_argumento',
                     j is not null and jsonb_array_length(j->'items') = total and jsonb_typeof(j->'next_cursor') = 'null'
                     and j->'items'->0 ? 'metadata' and j->'items'->0 ? 'slug',
                     'projetos: ' || coalesce(jsonb_array_length(j->'items')::text, v) || ' de ' || total);
    cur := null; seen := 0; idsvistos := '{}';
    loop
      j2 := pg_temp.rj('list_projects', jsonb_build_object('limit', 2, 'cursor', cur)::text);
      exit when j2 is null;
      seen := seen + jsonb_array_length(j2->'items');
      idsvistos := idsvistos || array(select e->>'id' from jsonb_array_elements(j2->'items') e);
      cur := j2->>'next_cursor';
      exit when cur is null;
    end loop;
    r := pg_temp.chk(r, 'P2-1_list_projects_cursor_percorre_tudo_sem_repetir',
                     seen = total and (select count(distinct x) from unnest(idsvistos) x) = total, 'vistos ' || seen || ' de ' || total);
    v := pg_temp.rpc('list_projects', '{"limit":201}');
    r := pg_temp.chk(r, 'list_limit_maximo_200', v like 'ERR:22023|limite_invalido%', v);
    v := pg_temp.rpc('list_projects', '{"limit":0}');
    r := pg_temp.chk(r, 'list_limit_minimo_1', v like 'ERR:22023|limite_invalido%', v);
    v := pg_temp.rpc('list_projects', '{"limit":"dez"}');
    r := pg_temp.chk(r, 'list_limit_tipo', v like 'ERR:22023|limite_invalido%', v);
    v := pg_temp.rpc('list_projects', '{"limit":200}');
    r := pg_temp.chk(r, 'list_limit_200_ok', v not like 'ERR:%', left(v, 80));
    v := pg_temp.rpc('list_projects', '{"cursor":"lixo"}');
    r := pg_temp.chk(r, 'list_cursor_invalido', v like 'ERR:22023|cursor_invalido%', v);
    j := pg_temp.rj('list_projects', '{"status":"paused"}');
    r := pg_temp.chk(r, 'list_projects_filtra_status',
                     jsonb_array_length(j->'items') >= 1 and not exists (select 1 from jsonb_array_elements(j->'items') e where e->>'status' <> 'paused'),
                     'itens paused = ' || coalesce(jsonb_array_length(j->'items')::text, '?'));

    ---------------------------------------------------------------- uso rápido: demandas
    v := pg_temp.rpc('upsert_demand', '{"project":"p2-projeto","title":"Demanda Número Um","priority":2,"concept":"infra","metadata":{"x":1}}');
    j := case when v like 'ERR:%' then null else v::jsonb end;
    r := pg_temp.chk(r, 'P2-1_upsert_demand_cria_com_slug_do_titulo', j->>'action' = 'created' and j->>'slug' = 'demanda-numero-um', v);
    dm := (j->>'id')::uuid;
    v := pg_temp.rpc('upsert_demand', '{"project":"p2-projeto","slug":"demanda-numero-um","status":"in_progress"}');
    j := case when v like 'ERR:%' then null else v::jsonb end;
    r := pg_temp.chk(r, 'upsert_demand_atualiza_por_slug_sem_perder_campos',
                     j->>'action' = 'updated' and (j->>'id')::uuid = dm
                     and (select title = 'Demanda Número Um' and priority = 2 and status = 'in_progress' and concept = 'infra'
                                 and metadata = '{"x":1}'::jsonb and created_by = 'agent' from painel.demands where id = dm), v);
    v := pg_temp.rpc('upsert_demand', '{"project":"p2-projeto","title":"Demanda Número Um"}');
    select count(*) into n from painel.demands where project_id = pj;
    r := pg_temp.chk(r, 'P2-1_upsert_demand_idempotente_pelo_titulo', pg_temp.jv(v)->>'action' = 'updated' and (pg_temp.jv(v)->>'id')::uuid = dm and n = 1, v || ' · linhas = ' || n);
    v := pg_temp.rpc('upsert_demand', format('{"id":"%s","status":"blocked"}', dm));
    r := pg_temp.chk(r, 'upsert_demand_atualiza_por_id',
                     pg_temp.jv(v)->>'action' = 'updated' and (select status = 'blocked' from painel.demands where id = dm), v);
    v := pg_temp.rpc('upsert_demand', format('{"id":"%s","status":"open"}', gen_random_uuid()));
    r := pg_temp.chk(r, 'upsert_demand_id_inexistente', v like 'ERR:PT404|demanda_nao_encontrada%', v);
    v := pg_temp.rpc('upsert_demand', '{"project":"nao-existe-p2","title":"x"}');
    r := pg_temp.chk(r, 'upsert_demand_projeto_inexistente', v like 'ERR:PT404|projeto_nao_encontrado%', v);
    v := pg_temp.rpc('upsert_demand', '{"title":"x"}');
    r := pg_temp.chk(r, 'upsert_demand_exige_projeto', v like 'ERR:22023|projeto_obrigatorio%', v);
    v := pg_temp.rpc('upsert_demand', '{"project":"p2-projeto"}');
    r := pg_temp.chk(r, 'upsert_demand_exige_titulo_ou_slug', v like 'ERR:22023|titulo_ou_slug_obrigatorio%', v);
    v := pg_temp.rpc('upsert_demand', '{"project":"p2-projeto","slug":"sem-titulo"}');
    r := pg_temp.chk(r, 'upsert_demand_nova_exige_titulo', v like 'ERR:22023|titulo_obrigatorio%', v);
    v := pg_temp.rpc('upsert_demand', '{"project":"p2-projeto","title":"x","status":"feito"}');
    r := pg_temp.chk(r, 'upsert_demand_status_invalido', v like 'ERR:22023|status_invalido%', v);
    v := pg_temp.rpc('upsert_demand', '{"project":"p2-projeto","title":"x","priority":9}');
    r := pg_temp.chk(r, 'upsert_demand_prioridade_fora_da_faixa', v like 'ERR:22023|valor_invalido%', v);
    v := pg_temp.rpc('upsert_demand', '{"project":"p2-projeto","title":"x","priority":"alta"}');
    r := pg_temp.chk(r, 'upsert_demand_prioridade_tipo', v like 'ERR:22023|valor_invalido%', v);
    v := pg_temp.rpc('upsert_demand', '{"project":"p2-projeto","title":"Título Acentuado Ção!"}');
    r := pg_temp.chk(r, 'slug_sem_acento_e_sem_pontuacao', pg_temp.jv(v)->>'slug' = 'titulo-acentuado-cao', v);
    j := pg_temp.rj('list_demands', '{"project":"p2-projeto","status":["blocked"]}');
    r := pg_temp.chk(r, 'list_demands_filtra_projeto_e_status',
                     jsonb_array_length(j->'items') = 1 and j->'items'->0->>'project' = 'p2-projeto' and j->'items'->0->>'status' = 'blocked', left(j::text, 200));
    j := pg_temp.rj('list_demands', '{"project":"p2-projeto","status":"done"}');
    r := pg_temp.chk(r, 'list_demands_status_sem_resultado', jsonb_array_length(j->'items') = 0, left(j::text, 120));

    ---------------------------------------------------------------- uso rápido: tarefas
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","title":"Tarefa Um","demand":"demanda-numero-um","tags":["infra","urgente","infra"],"status":"running","assignee":"claude-code-a","priority":1,"acceptance":[{"id":"A1","verify":"manual"}],"metadata":{"origem":"teste"}}');
    j := case when v like 'ERR:%' then null else v::jsonb end;
    r := pg_temp.chk(r, 'P2-1_upsert_task_cria', j->>'action' = 'created' and j->>'slug' = 'tarefa-um', v);
    tk := (j->>'id')::uuid;
    r := pg_temp.chk(r, 'upsert_task_campos_gravados',
                     (select t.tags = array['infra', 'urgente'] and t.started_at is not null and t.completed_at is null and t.demand_id = dm
                             and t.assignee_agent_id = ag_a and t.progress = 0 and t.source = 'system' and t.priority = 1
                             and t.acceptance = '[{"id":"A1","verify":"manual"}]'::jsonb and t.metadata = '{"origem":"teste"}'::jsonb
                      from painel.tasks t where t.id = tk),
                     'tags sem repetição, started_at preenchido, demanda e responsável resolvidos por slug');
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","title":"Tarefa Um","status":"done","progress":100}');
    select count(*) into n from painel.tasks where project_id = pj and slug = 'tarefa-um';
    r := pg_temp.chk(r, 'P2-1_upsert_task_idempotente_e_conclui',
                     pg_temp.jv(v)->>'action' = 'updated' and (pg_temp.jv(v)->>'id')::uuid = tk and n = 1
                     and (select completed_at is not null and started_at is not null and progress = 100 and tags = array['infra', 'urgente']
                                 and assignee_agent_id = ag_a and demand_id = dm from painel.tasks where id = tk),
                     v || ' · 1 linha; completed_at preenchido; responsável, demanda e tags mantidos');
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","slug":"tarefa-um","status":"ready"}');
    r := pg_temp.chk(r, 'upsert_task_reabrir_limpa_completed_at',
                     (select status = 'ready' and completed_at is null from painel.tasks where id = tk), v);
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","slug":"tarefa-um","metadata":{"extra":true},"tags":["infra"]}');
    r := pg_temp.chk(r, 'upsert_task_metadata_mescla_e_tags_substituem',
                     (select metadata = '{"origem":"teste","extra":true}'::jsonb and tags = array['infra'] from painel.tasks where id = tk), v);
    v := pg_temp.rpc('upsert_task', format('{"id":"%s","progress":50,"assignee":null}', tk));
    r := pg_temp.chk(r, 'upsert_task_por_id_e_assignee_null',
                     (select progress = 50 and assignee_agent_id is null from painel.tasks where id = tk), v);
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","title":"Tarefa Filha","parent":"tarefa-um","status":"backlog","tags":["filha"]}');
    r := pg_temp.chk(r, 'upsert_task_pai_por_slug', (select parent_id = tk from painel.tasks where id = (pg_temp.jv(v)->>'id')::uuid), v);
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","title":"x","status":"pronta"}');
    r := pg_temp.chk(r, 'upsert_task_status_invalido', v like 'ERR:22023|status_invalido%', v);
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","title":"x","source":"telepatia"}');
    r := pg_temp.chk(r, 'upsert_task_source_invalida', v like 'ERR:22023|source_invalida%', v);
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","title":"x","progress":150}');
    r := pg_temp.chk(r, 'upsert_task_progress_fora_da_faixa', v like 'ERR:22023|valor_invalido%', v);
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","title":"x","assignee":"agente-que-nao-existe"}');
    r := pg_temp.chk(r, 'upsert_task_agente_inexistente', v like 'ERR:PT404|agente_nao_encontrado%', v);
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","title":"x","demand":"demanda-que-nao-existe"}');
    r := pg_temp.chk(r, 'upsert_task_demanda_inexistente', v like 'ERR:PT404|demanda_nao_encontrada%', v);
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","title":"x","parent":"tarefa-que-nao-existe"}');
    r := pg_temp.chk(r, 'upsert_task_pai_inexistente', v like 'ERR:PT404|tarefa_pai_nao_encontrada%', v);
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","title":"x","tags":"infra"}');
    r := pg_temp.chk(r, 'upsert_task_tags_invalidas', v like 'ERR:22023|tags_invalidas%', v);
    v := pg_temp.rpc('upsert_task', format('{"project":"p2-projeto","title":"x","tags":%s}', (select jsonb_agg('t' || g) from generate_series(1, 21) g)));
    r := pg_temp.chk(r, 'upsert_task_tags_demais', v like 'ERR:22023|tags_demais%', v);
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","title":"Tarefa com aceite em texto","acceptance":"Pronto quando o Gabriel gostar"}');
    j := case when v like 'ERR:%' then null else v::jsonb end;
    r := pg_temp.chk(r, 'upsert_task_acceptance_texto_livre_vale',
                     j->>'action' = 'created' and (select t.acceptance = to_jsonb('Pronto quando o Gabriel gostar'::text) from painel.tasks t where t.id = (j->>'id')::uuid), v);
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","title":"Tarefa sem aceite nenhum"}');
    j := case when v like 'ERR:%' then null else v::jsonb end;
    r := pg_temp.chk(r, 'upsert_task_sem_acceptance_vale',
                     j->>'action' = 'created' and (select t.acceptance = '[]'::jsonb from painel.tasks t where t.id = (j->>'id')::uuid), v);
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","title":"Tarefa com aceite vazio","acceptance":[]}');
    r := pg_temp.chk(r, 'upsert_task_acceptance_vazio_vale', v like '%"created"%', v);
    v := pg_temp.rpc('upsert_task', format('{"id":"%s","title":"x"}', gen_random_uuid()));
    r := pg_temp.chk(r, 'upsert_task_id_inexistente', v like 'ERR:PT404|tarefa_nao_encontrada%', v);
    v := pg_temp.rpc('upsert_task', '{"project":"p2-projeto","slug":"sem-titulo-nova"}');
    r := pg_temp.chk(r, 'upsert_task_nova_exige_titulo', v like 'ERR:22023|titulo_obrigatorio%', v);
    select count(*) into n from painel.tasks where project_id = pj and title = 'x';
    r := pg_temp.chk(r, 'upsert_task_erro_nao_grava', n = 0, 'linhas com título x = ' || n);

    -- o aviso de mudança do banco também vale para tarefas criadas por RPC (gatilho já existente)
    r := pg_temp.chk(r, 'upsert_task_dispara_gatilho_de_aviso',
                     exists (select 1 from pg_trigger t where t.tgrelid = 'painel.tasks'::regclass and t.tgname = 'trg_notify_tasks'), 'trg_notify_tasks presente em painel.tasks');

    perform painel.upsert_task('{"project":"p2-projeto","title":"Tarefa Dois","status":"running","assignee":"claude-code-b","tags":["infra","dois"]}');
    j := pg_temp.rj('list_tasks', '{"project":"p2-projeto","tag":"infra"}');
    r := pg_temp.chk(r, 'list_tasks_filtra_por_tag', jsonb_array_length(j->'items') = 2, 'tarefas com a tag infra = ' || coalesce(jsonb_array_length(j->'items')::text, '?'));
    j := pg_temp.rj('list_tasks', '{"project":"p2-projeto","status":["running","ready"],"assignee":"claude-code-b"}');
    r := pg_temp.chk(r, 'list_tasks_filtra_por_status_e_responsavel',
                     jsonb_array_length(j->'items') = 1 and j->'items'->0->>'title' = 'Tarefa Dois' and j->'items'->0->>'assignee' = 'claude-code-b'
                     and j->'items'->0->>'project' = 'p2-projeto' and jsonb_typeof(j->'items'->0->'tags') = 'array', left(j::text, 200));
    j := pg_temp.rj('list_tasks', '{"project":"p2-projeto","demand":"demanda-numero-um"}');
    r := pg_temp.chk(r, 'list_tasks_filtra_por_demanda', jsonb_array_length(j->'items') = 1 and j->'items'->0->>'demand' = 'demanda-numero-um', left(j::text, 160));
    j := pg_temp.rj('list_tasks', '{"project":"p2-projeto","q":"dois"}');
    r := pg_temp.chk(r, 'list_tasks_busca_no_titulo', jsonb_array_length(j->'items') = 1 and j->'items'->0->>'slug' = 'tarefa-dois', left(j::text, 160));
    j := pg_temp.rj('list_tasks', '{"project":"p2-projeto","tag":"tag-que-nao-existe"}');
    r := pg_temp.chk(r, 'list_tasks_tag_sem_resultado', jsonb_array_length(j->'items') = 0, left(j::text, 100));
    v := pg_temp.rpc('list_tasks', '{"demand":"demanda-numero-um"}');
    r := pg_temp.chk(r, 'list_tasks_demanda_exige_projeto', v like 'ERR:22023|projeto_obrigatorio%', v);
    v := pg_temp.rpc('list_tasks', '{"assignee":"agente-que-nao-existe"}');
    r := pg_temp.chk(r, 'list_tasks_agente_inexistente', v like 'ERR:PT404|agente_nao_encontrado%', v);
    v := pg_temp.rpc('list_tasks', '{"limit":300}');
    r := pg_temp.chk(r, 'list_tasks_limit_maximo_200', v like 'ERR:22023|limite_invalido%', v);
    for n in 1..5 loop
      perform painel.upsert_task(jsonb_build_object('project', 'p2-projeto', 'title', 'Pagina ' || n, 'tags', jsonb_build_array('pagina')));
    end loop;
    update painel.tasks set created_at = now() - (substr(title, 8)::int * interval '1 hour') where project_id = pj and title like 'Pagina %';
    cur := null; seen := 0; idsvistos := '{}'; n := 0;
    loop
      j2 := pg_temp.rj('list_tasks', jsonb_build_object('project', 'p2-projeto', 'tag', 'pagina', 'limit', 2, 'cursor', cur)::text);
      exit when j2 is null;
      n := n + 1;
      seen := seen + jsonb_array_length(j2->'items');
      idsvistos := idsvistos || array(select e->>'slug' from jsonb_array_elements(j2->'items') e);
      cur := j2->>'next_cursor';
      exit when cur is null;
    end loop;
    r := pg_temp.chk(r, 'P2-1_list_tasks_cursor_em_paginas_de_2',
                     n = 3 and seen = 5 and idsvistos = array['pagina-5', 'pagina-4', 'pagina-3', 'pagina-2', 'pagina-1'],
                     'páginas ' || n || ', itens ' || seen || ', ordem (mais antiga primeiro): ' || array_to_string(idsvistos, ','));

    ---------------------------------------------------------------- uso rápido: coleções
    v := pg_temp.rpc('upsert_collection', '{"slug":"P2 Ruim"}');
    r := pg_temp.chk(r, 'upsert_collection_slug_invalido', v like 'ERR:22023|slug_invalido%', v);
    v := pg_temp.rpc('upsert_collection', '{"slug":"p2-ruim","json_schema":{"required":"texto"}}');
    r := pg_temp.chk(r, 'upsert_collection_schema_required_invalido', v like 'ERR:22023|json_schema_invalido%', v);
    v := pg_temp.rpc('upsert_collection', '{"slug":"p2-ruim","json_schema":{"type":"estranho"}}');
    r := pg_temp.chk(r, 'upsert_collection_schema_type_invalido', v like 'ERR:22023|json_schema_invalido%', v);
    v := pg_temp.rpc('upsert_collection', '{"slug":"p2-ruim","json_schema":{"properties":{"a":{"type":"x"}}}}');
    r := pg_temp.chk(r, 'upsert_collection_schema_property_invalida', v like 'ERR:22023|json_schema_invalido%', v);
    v := pg_temp.rpc('upsert_collection', '{"slug":"p2-ruim","project":"nao-existe-p2"}');
    r := pg_temp.chk(r, 'upsert_collection_projeto_inexistente', v like 'ERR:PT404|projeto_nao_encontrado%', v);
    select count(*) into n from painel.collections where slug = 'p2-ruim';
    r := pg_temp.chk(r, 'upsert_collection_erro_nao_grava', n = 0, 'coleções p2-ruim = ' || n);
    v := pg_temp.rpc('upsert_collection', '{"slug":"p2-notas","title":"Notas do P2","description":"coleção de teste","project":"p2-projeto","json_schema":{"type":"object","required":["texto"],"properties":{"texto":{"type":"string"},"n":{"type":"integer"},"ok":{"type":["boolean","null"]}}}}');
    r := pg_temp.chk(r, 'P2-1_upsert_collection_cria', pg_temp.jv(v)->>'action' = 'created' and pg_temp.jv(v)->>'slug' = 'p2-notas', v);
    v := pg_temp.rpc('upsert_collection', '{"slug":"p2-notas","title":"Notas do P2 (renomeada)"}');
    r := pg_temp.chk(r, 'upsert_collection_atualiza_so_o_enviado',
                     pg_temp.jv(v)->>'action' = 'updated'
                     and (select title = 'Notas do P2 (renomeada)' and description = 'coleção de teste' and json_schema ? 'required' and project_id = pj
                          from painel.collections where slug = 'p2-notas'), v);
    perform painel.upsert_collection('{"slug":"p2-livre","title":"Livre"}');
    j := pg_temp.rj('list_collections', '{"slug":"p2-notas"}');
    r := pg_temp.chk(r, 'list_collections_traz_schema_projeto_e_contagem',
                     jsonb_array_length(j->'items') = 1 and j->'items'->0->>'project' = 'p2-projeto' and j->'items'->0 ? 'json_schema'
                     and (j->'items'->0->>'records')::int = 0, left(j::text, 240));
    j := pg_temp.rj('list_collections', '{"project":"p2-projeto"}');
    r := pg_temp.chk(r, 'list_collections_filtra_projeto', jsonb_array_length(j->'items') = 1, left(j::text, 120));

    ---------------------------------------------------------------- uso rápido: registros
    v := pg_temp.rpc('put_records', $q${"collection":"p2-notas","records":[
        {"key":"a","data":{"texto":"um","n":1},"tags":["x","y"]},
        {"key":"b","data":{"n":2}},
        {"key":"c","data":{"texto":"três","n":"3"}},
        {"data":{"texto":"sem chave"}},
        {"key":"d","data":{"texto":"quatro","ok":null}},
        "texto solto"]}$q$);
    j := case when v like 'ERR:%' then null else v::jsonb end;
    r := pg_temp.chk(r, 'P2-1_put_records_aceita_e_recusa_item_a_item',
                     j is not null and (j->>'accepted')::int = 3 and (j->>'created')::int = 3 and (j->>'updated')::int = 0
                     and jsonb_array_length(j->'rejected') = 3
                     and (j->'rejected'->0->>'index')::int = 1 and j->'rejected'->0->>'reason' like 'data_invalido: campo obrigatório ausente%'
                     and (j->'rejected'->1->>'index')::int = 2 and j->'rejected'->1->>'reason' like 'data_invalido: o campo "n" deve ser do tipo integer%'
                     and (j->'rejected'->2->>'index')::int = 5, left(v, 400));
    select count(*) into n from painel.records r2 join painel.collections c on c.id = r2.collection_id where c.slug = 'p2-notas';
    r := pg_temp.chk(r, 'put_records_recusado_nao_grava', n = 3, 'linhas em p2-notas = ' || n);
    v := pg_temp.rpc('put_records', $q${"collection":"p2-notas","records":[{"key":"a","data":{"texto":"um (de novo)","n":1}},{"data":{"texto":"sem chave"}}]}$q$);
    j := case when v like 'ERR:%' then null else v::jsonb end;
    select count(*) into n from painel.records r2 join painel.collections c on c.id = r2.collection_id where c.slug = 'p2-notas' and r2.key = 'a';
    r := pg_temp.chk(r, 'P2-1_put_records_idempotente_por_key',
                     j is not null and (j->>'updated')::int = 1 and (j->>'created')::int = 1 and n = 1
                     and (select data->>'texto' = 'um (de novo)' and tags = array['x', 'y'] from painel.records where key = 'a' and collection_id = (select id from painel.collections where slug = 'p2-notas')),
                     left(v, 200) || ' · 1 linha com key a; tags mantidas quando não enviadas; sem key insere sempre');
    v := pg_temp.rpc('put_records', $q${"collection":"p2-notas","merge":true,"records":[{"key":"a","data":{"n":10}}]}$q$);
    r := pg_temp.chk(r, 'put_records_merge_mescla_no_topo',
                     (select data = '{"texto":"um (de novo)","n":10}'::jsonb from painel.records where key = 'a' and collection_id = (select id from painel.collections where slug = 'p2-notas')), v);
    v := pg_temp.rpc('put_records', $q${"collection":"p2-notas","records":[{"key":"a","data":{"n":11}}]}$q$);
    r := pg_temp.chk(r, 'put_records_sem_merge_revalida_o_registro_inteiro',
                     (pg_temp.jv(v)->'rejected'->0->>'reason') like 'data_invalido: campo obrigatório ausente%', left(v, 200));
    v := pg_temp.rpc('put_records', $q${"collection":"p2-livre","records":[{"key":"k","data":{"a":1,"b":2},"tags":["t1"]}]}$q$);
    v := pg_temp.rpc('put_records', $q${"collection":"p2-livre","records":[{"key":"k","data":{"c":3}}]}$q$);
    r := pg_temp.chk(r, 'put_records_sem_merge_substitui_data',
                     (select data = '{"c":3}'::jsonb and tags = array['t1'] from painel.records where key = 'k' and collection_id = (select id from painel.collections where slug = 'p2-livre')), v);
    v := pg_temp.rpc('put_records', '{"collection":"p2-auto","auto_create":true,"records":[{"key":"k","data":{"qualquer":1}}]}');
    r := pg_temp.chk(r, 'put_records_auto_create',
                     pg_temp.jv(v)->>'accepted' = '1' and (select title = 'p2-auto' and json_schema is null from painel.collections where slug = 'p2-auto'), v);
    v := pg_temp.rpc('put_records', '{"collection":"p2-nao-existe","records":[]}');
    r := pg_temp.chk(r, 'put_records_colecao_inexistente', v like 'ERR:PT404|colecao_nao_encontrada%', v);
    v := pg_temp.rpc('put_records', '{"collection":"p2-livre","records":{"a":1}}');
    r := pg_temp.chk(r, 'put_records_exige_array', v like 'ERR:22023|esperado_array%', v);
    v := pg_temp.rpc('put_records', jsonb_build_object('collection', 'p2-livre', 'records',
         (select jsonb_agg(jsonb_build_object('data', jsonb_build_object('i', g))) from generate_series(1, 201) g))::text);
    r := pg_temp.chk(r, 'put_records_lote_maximo_200', v like 'ERR:22023|lote_grande_demais%', v);
    v := pg_temp.rpc('put_records', jsonb_build_object('collection', 'p2-livre', 'records',
         (select jsonb_agg(jsonb_build_object('key', 'lote-' || g, 'data', jsonb_build_object('i', g))) from generate_series(1, 200) g))::text);
    r := pg_temp.chk(r, 'put_records_lote_de_200_ok', (pg_temp.jv(v)->>'accepted')::int = 200, left(v, 80));
    v := pg_temp.rpc('put_records', jsonb_build_object('collection', 'p2-livre', 'records',
         jsonb_build_array(jsonb_build_object('key', 'grande', 'data', jsonb_build_object('x', repeat('x', 1000001)))))::text);
    r := pg_temp.chk(r, 'put_records_registro_acima_de_1mb_recusado', pg_temp.jv(v)->'rejected'->0->>'reason' like 'data_grande_demais%', left(v, 160));
    v := pg_temp.rpc('put_records', '{"collection":"p2-livre","records":[{"key":"sem-data"},{"key":"data-nula","data":null},{"key":5,"data":{}}]}');
    r := pg_temp.chk(r, 'put_records_exige_data_e_key_texto',
                     jsonb_array_length(pg_temp.jv(v)->'rejected') = 3 and pg_temp.jv(v)->'rejected'->0->>'reason' like 'data_obrigatorio%'
                     and pg_temp.jv(v)->'rejected'->2->>'reason' like 'key_invalida%', left(v, 300));

    j := pg_temp.rj('query_records', '{"collection":"p2-notas","key":"a"}');
    r := pg_temp.chk(r, 'P2-1_query_records_por_key', jsonb_array_length(j->'items') = 1 and j->'items'->0->'data'->>'texto' = 'um (de novo)', left(j::text, 200));
    j := pg_temp.rj('query_records', '{"collection":"p2-notas","tags":["x"]}');
    r := pg_temp.chk(r, 'query_records_por_tag', jsonb_array_length(j->'items') = 1 and j->'items'->0->>'key' = 'a', left(j::text, 160));
    j := pg_temp.rj('query_records', '{"collection":"p2-notas","tags":["x","nao-tem"]}');
    r := pg_temp.chk(r, 'query_records_tags_sao_todas_obrigatorias', jsonb_array_length(j->'items') = 0, left(j::text, 100));
    j := pg_temp.rj('query_records', '{"collection":"p2-notas","contains":{"texto":"quatro"}}');
    r := pg_temp.chk(r, 'query_records_contains', jsonb_array_length(j->'items') = 1 and j->'items'->0->>'key' = 'd', left(j::text, 160));
    j := pg_temp.rj('query_records', '{"collection":"p2-notas"}');
    r := pg_temp.chk(r, 'query_records_sem_filtro_traz_a_colecao',
                     jsonb_array_length(j->'items') = 4 and j->>'collection' = 'p2-notas' and j->'items'->0 ? 'tags' and j->'items'->0 ? 'created_at',
                     'registros de p2-notas = ' || coalesce(jsonb_array_length(j->'items')::text, '?'));

    for n in 1..5 loop
      perform painel.put_records(jsonb_build_object('collection', 'p2-pag', 'auto_create', true,
                                 'records', jsonb_build_array(jsonb_build_object('key', 'k' || n, 'data', jsonb_build_object('i', n)))));
    end loop;
    update painel.records set created_at = now() - (substr(key, 2)::int * interval '1 hour')
      where collection_id = (select id from painel.collections where slug = 'p2-pag');
    cur := null; idsvistos := '{}'; n := 0;
    loop
      j2 := pg_temp.rj('query_records', jsonb_build_object('collection', 'p2-pag', 'limit', 2, 'cursor', cur)::text);
      exit when j2 is null;
      n := n + 1;
      idsvistos := idsvistos || array(select e->>'key' from jsonb_array_elements(j2->'items') e);
      cur := j2->>'next_cursor';
      exit when cur is null;
    end loop;
    r := pg_temp.chk(r, 'P2-1_query_records_cursor_asc', n = 3 and idsvistos = array['k5', 'k4', 'k3', 'k2', 'k1'],
                     'páginas ' || n || ', ordem: ' || array_to_string(idsvistos, ','));
    cur := null; idsvistos := '{}'; n := 0;
    loop
      j2 := pg_temp.rj('query_records', jsonb_build_object('collection', 'p2-pag', 'limit', 2, 'cursor', cur, 'order', 'desc')::text);
      exit when j2 is null;
      n := n + 1;
      idsvistos := idsvistos || array(select e->>'key' from jsonb_array_elements(j2->'items') e);
      cur := j2->>'next_cursor';
      exit when cur is null;
    end loop;
    r := pg_temp.chk(r, 'query_records_cursor_desc', n = 3 and idsvistos = array['k1', 'k2', 'k3', 'k4', 'k5'],
                     'páginas ' || n || ', ordem: ' || array_to_string(idsvistos, ','));
    v := pg_temp.rpc('query_records', '{"collection":"p2-pag","order":"x"}');
    r := pg_temp.chk(r, 'query_records_order_invalido', v like 'ERR:22023|order_invalido%', v);
    v := pg_temp.rpc('query_records', '{"collection":"p2-pag","contains":[1]}');
    r := pg_temp.chk(r, 'query_records_contains_invalido', v like 'ERR:22023|contains_invalido%', v);
    v := pg_temp.rpc('query_records', '{"collection":"p2-pag","limit":201}');
    r := pg_temp.chk(r, 'query_records_limit_maximo_200', v like 'ERR:22023|limite_invalido%', v);
    v := pg_temp.rpc('query_records', '{"collection":"p2-pag","cursor":"lixo"}');
    r := pg_temp.chk(r, 'query_records_cursor_invalido', v like 'ERR:22023|cursor_invalido%', v);
    v := pg_temp.rpc('query_records', '{"collection":"p2-nao-existe"}');
    r := pg_temp.chk(r, 'query_records_colecao_inexistente', v like 'ERR:PT404|colecao_nao_encontrada%', v);
    v := pg_temp.rpc('query_records', '{}');
    r := pg_temp.chk(r, 'query_records_exige_colecao', v like 'ERR:22023|colecao_obrigatoria%', v);

    v := pg_temp.rpc('delete_record', '{"collection":"p2-pag","key":"k3"}');
    r := pg_temp.chk(r, 'P2-1_delete_record_logico',
                     pg_temp.jv(v)->>'action' = 'deleted' and (select deleted_at is not null from painel.records where key = 'k3' and collection_id = (select id from painel.collections where slug = 'p2-pag')), v);
    v := pg_temp.rpc('delete_record', '{"collection":"p2-pag","key":"k3"}');
    r := pg_temp.chk(r, 'delete_record_idempotente', pg_temp.jv(v)->>'action' = 'already_deleted', v);
    j := pg_temp.rj('query_records', '{"collection":"p2-pag"}');
    r := pg_temp.chk(r, 'query_records_oculta_apagados', jsonb_array_length(j->'items') = 4 and not exists (select 1 from jsonb_array_elements(j->'items') e where e->>'key' = 'k3'), 'itens = ' || coalesce(jsonb_array_length(j->'items')::text, '?'));
    j := pg_temp.rj('query_records', '{"collection":"p2-pag","include_deleted":true}');
    r := pg_temp.chk(r, 'query_records_include_deleted', jsonb_array_length(j->'items') = 5 and exists (select 1 from jsonb_array_elements(j->'items') e where e->>'key' = 'k3' and e->>'deleted_at' is not null), 'itens = ' || coalesce(jsonb_array_length(j->'items')::text, '?'));
    j := pg_temp.rj('list_collections', '{"slug":"p2-pag"}');
    r := pg_temp.chk(r, 'list_collections_conta_so_registros_vivos', (j->'items'->0->>'records')::int = 4, left(j::text, 200));
    v := pg_temp.rpc('put_records', '{"collection":"p2-pag","records":[{"key":"k3","data":{"i":33}}]}');
    r := pg_temp.chk(r, 'put_records_reativa_registro_apagado',
                     pg_temp.jv(v)->>'updated' = '1' and (select deleted_at is null and data = '{"i":33}'::jsonb from painel.records where key = 'k3' and collection_id = (select id from painel.collections where slug = 'p2-pag')), v);
    select r2.id into id1 from painel.records r2 where r2.key = 'k4' and r2.collection_id = (select id from painel.collections where slug = 'p2-pag');
    v := pg_temp.rpc('delete_record', format('{"collection":"p2-pag","id":"%s"}', id1));
    r := pg_temp.chk(r, 'delete_record_por_id', pg_temp.jv(v)->>'action' = 'deleted' and pg_temp.jv(v)->>'key' = 'k4', v);
    v := pg_temp.rpc('delete_record', '{"collection":"p2-pag","key":"nao-existe"}');
    r := pg_temp.chk(r, 'delete_record_inexistente', v like 'ERR:PT404|registro_nao_encontrado%', v);
    v := pg_temp.rpc('delete_record', '{"collection":"p2-pag"}');
    r := pg_temp.chk(r, 'delete_record_exige_key_ou_id', v like 'ERR:22023|key_ou_id_obrigatorio%', v);
    v := pg_temp.rpc('delete_record', '{"collection":"p2-nao-existe","key":"x"}');
    r := pg_temp.chk(r, 'delete_record_colecao_inexistente', v like 'ERR:PT404|colecao_nao_encontrada%', v);
    select count(*) into n from painel.records r2 where r2.collection_id = (select id from painel.collections where slug = 'p2-pag');
    r := pg_temp.chk(r, 'delete_record_nunca_remove_a_linha', n = 5, 'linhas físicas em p2-pag = ' || n);

    ---------------------------------------------------------------- Colab via Grok: upsert_colab_job e list_colab_jobs
    v := pg_temp.rpc('upsert_colab_job', '{"session_name":"colab-teste-1","runtime":"gpu-t4","state":"running","project":"p2-projeto","metadata":{"repo_log_path":"docs/logs/colab-1.md","requested_by":"claude-code-a","nota":"x"}}');
    j := case when v like 'ERR:%' then null else v::jsonb end;
    r := pg_temp.chk(r, 'colab_upsert_cria', j->>'action' = 'created' and j->>'state' = 'running' and j->>'session_name' = 'colab-teste-1', v);
    r := pg_temp.chk(r, 'colab_upsert_campos_gravados',
                     (select c.runtime = 'gpu-t4' and c.state = 'running' and c.started_at is not null and c.ended_at is null
                             and c.repo_log_path = 'docs/logs/colab-1.md' and c.requested_by_agent = ag_a and c.project_id = pj
                             and c.metadata->>'nota' = 'x' and c.artifacts = '[]'::jsonb
                      from painel.colab_jobs c where c.id = (j->>'id')::uuid),
                     'runtime, started_at (running), repo_log_path e requested_by vindos de metadata, projeto resolvido por slug');
    v := pg_temp.rpc('upsert_colab_job', '{"session_name":"colab-teste-1","state":"succeeded","cu_used":1.5,"artifacts":["drive:abc123"]}');
    r := pg_temp.chk(r, 'colab_upsert_mesma_sessao_atualiza', v like '%"updated"%' and (v::jsonb)->>'id' = (j->>'id'), v);
    r := pg_temp.chk(r, 'colab_upsert_estado_final',
                     (select c.state = 'succeeded' and c.ended_at is not null and c.cu_used = 1.5 and c.artifacts = '["drive:abc123"]'::jsonb
                             and c.runtime = 'gpu-t4' and c.repo_log_path = 'docs/logs/colab-1.md'
                      from painel.colab_jobs c where c.id = (j->>'id')::uuid),
                     'ended_at preenchido ao concluir; campos não enviados ficam como estavam');
    v := pg_temp.rpc('upsert_colab_job', '{"session_name":"colab-teste-1","state":"running"}');
    r := pg_temp.chk(r, 'colab_upsert_job_encerrado_nao_e_reaberto_sem_started_at', v like '%"created"%' and (v::jsonb)->>'id' <> (j->>'id'), v);
    v := pg_temp.rpc('upsert_colab_job', '{"session_name":"colab-teste-2","started_at":"2026-10-28T12:00:00Z","state":"queued"}');
    j := case when v like 'ERR:%' then null else v::jsonb end;
    v := pg_temp.rpc('upsert_colab_job', '{"session_name":"colab-teste-2","started_at":"2026-10-28T12:00:00Z","state":"running"}');
    r := pg_temp.chk(r, 'colab_upsert_session_mais_started_at_e_a_chave', v like '%"updated"%' and (v::jsonb)->>'id' = (j->>'id'), v);
    v := pg_temp.rpc('upsert_colab_job', '{"session_name":"colab-teste-2","started_at":"2026-10-28T13:00:00Z","state":"queued"}');
    r := pg_temp.chk(r, 'colab_upsert_outro_started_at_e_outro_job', v like '%"created"%' and (v::jsonb)->>'id' <> (j->>'id'), v);
    v := pg_temp.rpc('upsert_colab_job', format('{"id":"%s","state":"failed"}', j->>'id'));
    r := pg_temp.chk(r, 'colab_upsert_por_id', v like '%"updated"%' and v like '%"failed"%', v);
    v := pg_temp.rpc('upsert_colab_job', '{"session_name":"x","state":"explodiu"}');
    r := pg_temp.chk(r, 'colab_upsert_estado_invalido', v like 'ERR:22023|estado_invalido%', v);
    v := pg_temp.rpc('upsert_colab_job', '{"state":"running"}');
    r := pg_temp.chk(r, 'colab_upsert_exige_session_name', v like 'ERR:22023|session_name_obrigatorio%', v);
    v := pg_temp.rpc('upsert_colab_job', format('{"id":"%s","state":"running"}', gen_random_uuid()));
    r := pg_temp.chk(r, 'colab_upsert_id_inexistente', v like 'ERR:PT404|job_nao_encontrado%', v);
    v := pg_temp.rpc('upsert_colab_job', '{"session_name":"x","packet_code":"PKT-19990101-999"}');
    r := pg_temp.chk(r, 'colab_upsert_packet_inexistente', v like 'ERR:PT404|packet_nao_encontrado%', v);
    v := pg_temp.rpc('upsert_colab_job', '{"session_name":"x","requested_by":"agente-que-nao-existe"}');
    r := pg_temp.chk(r, 'colab_upsert_agente_inexistente', v like 'ERR:PT404|agente_nao_encontrado%', v);
    v := pg_temp.rpc('upsert_colab_job', '{"session_name":"x","started_at":"ontem"}');
    r := pg_temp.chk(r, 'colab_upsert_data_invalida', v like 'ERR:22023|data_invalida%', v);
    v := pg_temp.rpc('upsert_colab_job', '{"session_name":"x","cu_used":-1}');
    r := pg_temp.chk(r, 'colab_upsert_cu_negativo', v like 'ERR:22023|cu_used_invalido%', v);
    v := pg_temp.rpc('upsert_colab_job', '{"session_name":"x","artifacts":"drive"}');
    r := pg_temp.chk(r, 'colab_upsert_artifacts_invalido', v like 'ERR:22023|artifacts_invalido%', v);
    v := pg_temp.rpc('upsert_colab_job', '[1]');
    r := pg_temp.chk(r, 'colab_upsert_exige_objeto', v like 'ERR:22023|esperado_objeto%', v);
    j := pg_temp.rj('list_colab_jobs', '{"project":"p2-projeto"}');
    r := pg_temp.chk(r, 'colab_list_filtra_projeto_e_mostra_campos',
                     jsonb_array_length(j->'items') = 1 and j->'items'->0->>'session_name' = 'colab-teste-1'
                     and j->'items'->0->>'requested_by' = 'claude-code-a' and j->'items'->0->>'project' = 'p2-projeto'
                     and j->'items'->0->>'repo_log_path' = 'docs/logs/colab-1.md', left(j::text, 300));
    j := pg_temp.rj('list_colab_jobs', '{"state":["failed"]}');
    r := pg_temp.chk(r, 'colab_list_filtra_estado', jsonb_array_length(j->'items') = 1 and j->'items'->0->>'session_name' = 'colab-teste-2', left(j::text, 200));
    j := pg_temp.rj('list_colab_jobs', '{"session_name":"colab-teste-2","limit":1}');
    r := pg_temp.chk(r, 'colab_list_pagina_com_cursor',
                     jsonb_array_length(j->'items') = 1 and (j->>'next_cursor') is not null
                     and jsonb_array_length((pg_temp.rj('list_colab_jobs', format('{"session_name":"colab-teste-2","limit":1,"cursor":%s}', to_json(j->>'next_cursor'))))->'items') = 1, left(j::text, 200));
    v := pg_temp.rpc('list_colab_jobs', '{"since":"amanha"}');
    r := pg_temp.chk(r, 'colab_list_since_invalido', v like 'ERR:22023|data_invalida%', v);
    v := pg_temp.run('anon', $q$select painel.upsert_colab_job('{"session_name":"x"}'::jsonb)::text$q$);
    r := pg_temp.chk(r, 'colab_anon_nao_executa', v like 'ERR:42501%', v);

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
