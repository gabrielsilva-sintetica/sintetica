-- CONTRATO v1 (parte b): entrada e saída dos agentes direto no Supabase, por funções (RPC via PostgREST).
-- Fonte da branch feat/painel-supabase, aplicada DEPOIS de 01_schema_supabase_v1.sql.
--
-- Decisão do Gabriel (2026-10-28): o Grok Bot guarda a chave de serviço do projeto e escreve/lê direto no Supabase.
-- Desenho: o papel service_role NÃO recebe permissão nas tabelas de `painel`; só EXECUTE nestas funções
-- (security definer, search_path fixo). Assim a chave só faz o que as funções permitem (ingerir, puxar os
-- próprios comandos, confirmar, reivindicar/fechar packets, ler contas), e não lê hash de senha nem sessões.
-- Chamada: POST {SUPABASE_URL}/rest/v1/rpc/<função>  com os cabeçalhos
--   apikey: <chave>, Authorization: Bearer <chave>, Content-Profile: painel, Accept-Profile: painel,
--   Content-Type: application/json. Corpo: um objeto com o nome do parâmetro. Nas funções de um único parâmetro jsonb (`p`) o corpo é {"p": <json>}
--   (objeto ou, em ingest_events, array). NÃO usar Prefer: params=single-object: com parâmetro nomeado o PostgREST responde PGRST202 (404).
--   Corrigido no merge da onda A, depois de teste contra PostgREST real.
-- A validação completa do JSON (schemas 02 a 05) é feita pelo CLI `a2a` ANTES de enviar; aqui há só o mínimo.
-- A branch pode ajustar o corpo das funções ao testar, nunca nomes, parâmetros e formato de retorno.

set search_path = painel, public;

-- ---------------------------------------------------------------- aviso de mudança (a painel-api escuta e alimenta o SSE)
create or replace function painel.notify_change() returns trigger
language plpgsql as $$
begin
  perform pg_notify('painel_changes',
    json_build_object('t', tg_table_name, 'op', tg_op, 'id', new.id::text)::text);
  return new;
end $$;

create trigger trg_notify_events         after insert            on painel.events          for each row execute function painel.notify_change();
create trigger trg_notify_runs           after insert or update  on painel.runs            for each row execute function painel.notify_change();
create trigger trg_notify_tasks          after insert or update  on painel.tasks           for each row execute function painel.notify_change();
create trigger trg_notify_commands       after insert or update  on painel.commands        for each row execute function painel.notify_change();
create trigger trg_notify_agents         after insert or update  on painel.agents          for each row execute function painel.notify_change();
create trigger trg_notify_packets        after insert or update  on painel.packets         for each row execute function painel.notify_change();
create trigger trg_notify_pending        after insert or update  on painel.pending_actions for each row execute function painel.notify_change();
create trigger trg_notify_colab          after insert or update  on painel.colab_jobs      for each row execute function painel.notify_change();

-- ---------------------------------------------------------------- agentes
create or replace function painel.register_agent(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $$
declare v_id uuid;
begin
  if coalesce(p->>'slug', '') = '' or coalesce(p->>'kind', '') = '' then
    raise exception 'campos_obrigatorios_ausentes' using errcode = '22023';
  end if;
  insert into painel.agents (slug, kind, display_name, host, capabilities, status, last_seen_at)
  values (p->>'slug', p->>'kind', coalesce(p->>'display_name', p->>'slug'), p->>'host',
          coalesce(p->'capabilities', '{}'::jsonb), 'online', now())
  on conflict (slug) do update set
    host         = coalesce(excluded.host, painel.agents.host),
    capabilities = painel.agents.capabilities || excluded.capabilities,
    status       = case when painel.agents.status = 'busy' then 'busy' else 'online' end,
    last_seen_at = now()
  returning id into v_id;
  return jsonb_build_object('agent_id', v_id);
end $$;

-- ---------------------------------------------------------------- eventos (contrato 02)
create or replace function painel.ingest_event(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $$
declare
  v_type    text        := p->>'type';
  v_data    jsonb       := coalesce(p->'data', '{}'::jsonb);
  v_when    timestamptz := coalesce((p->>'occurred_at')::timestamptz, now());
  v_reporter uuid; v_exec uuid; v_project uuid; v_run uuid; v_task uuid; v_account uuid;
  v_state   text;
  v_id      uuid;
begin
  if p->>'schema' is distinct from 'a2a.event.v1' then
    raise exception 'schema_invalido' using errcode = '22023';
  end if;
  if coalesce(p->>'idempotency_key', '') = '' or coalesce(p->>'summary', '') = '' or v_type is null then
    raise exception 'campos_obrigatorios_ausentes' using errcode = '22023';
  end if;

  select id into v_id from painel.events where idempotency_key = p->>'idempotency_key';
  if v_id is not null then
    return jsonb_build_object('status', 'duplicated', 'event_id', v_id);
  end if;

  select id into v_reporter from painel.agents where slug = p #>> '{reporter,agent}';
  if v_reporter is null then
    raise exception 'agente_desconhecido' using errcode = '22023';
  end if;
  -- agente observado (quem executa); se omitido, é o próprio reporter
  select id into v_exec from painel.agents where slug = p->>'agent';
  v_exec := coalesce(v_exec, v_reporter);

  select id into v_project from painel.projects where slug = p->>'project';
  select id into v_account from painel.ai_accounts where label = v_data->>'account';
  v_task := nullif(p->>'task_id', '')::uuid;
  v_run  := nullif(p->>'run_id', '')::uuid;

  v_state := case v_type
    when 'run_started'           then 'started'
    when 'run_ended'             then 'finished'
    when 'blocked'               then 'blocked'
    when 'error'                 then 'error'
    when 'account_limit_reached' then 'limit_reached'
    when 'progress' then case v_data->>'state'
                           when 'idle' then 'waiting'
                           when 'waiting' then 'waiting'
                           when 'blocked' then 'blocked'
                           when 'limit_reached' then 'limit_reached'
                           when 'error' then 'error'
                           else 'working' end
    else null end;

  if v_run is not null then
    insert into painel.runs (id, agent_id, account_id, project_id, task_id, tool, host, worktree, branch,
                             state, summary, started_at, last_event_at)
    values (v_run, v_exec, v_account, v_project, v_task,
            coalesce(nullif(v_data->>'tool', ''), 'shell'), p #>> '{reporter,host}',
            v_data->>'worktree', v_data->>'branch',
            coalesce(v_state, 'working'), left(p->>'summary', 280), v_when, now())
    on conflict (id) do update set
      account_id    = coalesce(excluded.account_id, painel.runs.account_id),
      project_id    = coalesce(painel.runs.project_id, excluded.project_id),
      task_id       = coalesce(painel.runs.task_id, excluded.task_id),
      worktree      = coalesce(excluded.worktree, painel.runs.worktree),
      branch        = coalesce(excluded.branch, painel.runs.branch),
      state         = coalesce(v_state, painel.runs.state),
      summary       = excluded.summary,
      last_event_at = now(),
      ended_at      = case when v_type = 'run_ended' then now() else painel.runs.ended_at end;
  end if;

  begin
    insert into painel.events (occurred_at, reporter_agent_id, agent_id, run_id, project_id, task_id,
                               type, severity, summary, data, idempotency_key)
    values (v_when, v_reporter, v_exec, v_run, v_project, v_task,
            v_type, coalesce(p->>'severity', 'info'), left(p->>'summary', 280), v_data, p->>'idempotency_key')
    returning id into v_id;
  exception when unique_violation then
    return jsonb_build_object('status', 'duplicated');
  end;

  update painel.agents set last_seen_at = now() where id = v_reporter;
  update painel.agents set
    last_seen_at = now(),
    status = case when v_type in ('progress', 'run_started') then 'busy'
                  when v_type = 'run_ended' then 'idle'
                  when v_type = 'error' then 'error'
                  else status end
  where id = v_exec;

  if v_task is not null and v_type = 'progress' then
    update painel.tasks set
      progress   = coalesce((v_data->>'percent')::smallint, progress),
      status     = case when status in ('backlog', 'ready') then 'running' else status end,
      started_at = coalesce(started_at, now())
    where id = v_task;
  end if;

  if v_type = 'account_limit_reached' then
    update painel.ai_accounts set
      state = 'limit_reached',
      limit_resets_at = nullif(v_data->>'resets_at', '')::timestamptz,
      updated_at = now()
    where label = v_data->>'account';
  elsif v_type = 'account_switched' then
    update painel.ai_accounts set state = 'active', updated_at = now()
    where label = v_data->>'to_account' and state = 'limit_reached' and limit_resets_at < now();
  end if;

  return jsonb_build_object('status', 'accepted', 'event_id', v_id);
end $$;

-- lote de até 50 eventos: corpo = array JSON
create or replace function painel.ingest_events(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $$
declare
  v_item jsonb; v_res jsonb; v_idx int := 0; v_acc int := 0; v_dup int := 0; v_rej jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(p) is distinct from 'array' then
    raise exception 'esperado_array' using errcode = '22023';
  end if;
  if jsonb_array_length(p) > 50 then
    raise exception 'lote_grande_demais' using errcode = '22023';
  end if;
  for v_item in select value from jsonb_array_elements(p) loop
    begin
      v_res := painel.ingest_event(v_item);
      if v_res->>'status' = 'duplicated' then v_dup := v_dup + 1; else v_acc := v_acc + 1; end if;
    exception when others then
      v_rej := v_rej || jsonb_build_array(jsonb_build_object('index', v_idx, 'reason', sqlerrm));
    end;
    v_idx := v_idx + 1;
  end loop;
  return jsonb_build_object('accepted', v_acc, 'duplicated', v_dup, 'rejected', v_rej);
end $$;

-- ---------------------------------------------------------------- continuidade (contrato 05)
create or replace function painel.ingest_continuity(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $$
declare v_agent uuid; v_project uuid; v_id uuid;
begin
  if p->>'schema' is distinct from 'a2a.continuity.v1' then
    raise exception 'schema_invalido' using errcode = '22023';
  end if;
  select id into v_agent from painel.agents where slug = p->>'saved_by';
  select id into v_project from painel.projects where slug = p->>'project';
  insert into painel.continuity_docs (project_id, repo, path, kind, commit_sha, content_hash,
                                      content_md, structured, saved_by_agent)
  values (v_project, p->>'repo', p->>'path', p->>'kind', p->>'commit_sha', p->>'content_hash',
          p->>'content_md', coalesce(p->'structured', '{}'::jsonb), v_agent)
  on conflict (repo, path, content_hash) do nothing
  returning id into v_id;
  if v_id is null then
    return jsonb_build_object('status', 'duplicated');
  end if;
  return jsonb_build_object('status', 'accepted', 'id', v_id);
end $$;

-- ---------------------------------------------------------------- comandos (contrato 03)
-- Entrega os comandos `pending` do agente com seq > p_after_seq e reentrega os `delivered` sem ack há mais de 5 min.
create or replace function painel.pull_commands(p_agent text, p_after_seq bigint default 0, p_limit int default 20)
returns jsonb
language plpgsql security definer set search_path = painel, public as $$
declare v_agent uuid; v_out jsonb;
begin
  select id into v_agent from painel.agents where slug = p_agent;
  if v_agent is null then
    raise exception 'agente_desconhecido' using errcode = '22023';
  end if;

  update painel.commands set status = 'expired', finished_at = now()
  where target_agent_id = v_agent and status in ('pending', 'delivered')
    and expires_at is not null and expires_at < now();

  with picked as (
    select id from painel.commands
    where target_agent_id = v_agent
      and ((status = 'pending' and seq > p_after_seq)
           or (status = 'delivered' and delivered_at < now() - interval '5 minutes'))
    order by seq
    limit least(greatest(p_limit, 1), 100)
    for update skip locked
  ), upd as (
    update painel.commands c set status = 'delivered', delivered_at = now()
    from picked where c.id = picked.id
    returning c.*
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'schema', 'a2a.command.v1', 'id', upd.id, 'seq', upd.seq,
           'created_at', upd.created_at, 'expires_at', upd.expires_at,
           'target', jsonb_strip_nulls(jsonb_build_object(
                       'agent', p_agent, 'run_id', upd.target_run_id, 'tool', upd.target_tool)),
           'kind', upd.kind, 'payload', upd.payload, 'created_by', upd.created_by
         ) order by upd.seq), '[]'::jsonb)
  into v_out from upd;

  update painel.agents set last_seen_at = now() where id = v_agent;
  return v_out;
end $$;

create or replace function painel.ack_command(p_id uuid, p_status text, p_result jsonb default null, p_error text default null)
returns jsonb
language plpgsql security definer set search_path = painel, public as $$
begin
  if p_status not in ('acked', 'done', 'failed') then
    raise exception 'status_invalido' using errcode = '22023';
  end if;
  update painel.commands set
    status      = p_status,
    acked_at    = coalesce(acked_at, now()),
    finished_at = case when p_status in ('done', 'failed') then now() else finished_at end,
    result      = case when p_error is not null
                       then coalesce(p_result, '{}'::jsonb) || jsonb_build_object('error', p_error)
                       else coalesce(p_result, result) end
  where id = p_id and status in ('pending', 'delivered', 'acked');
  if not found then
    raise exception 'comando_nao_encontrado_ou_encerrado' using errcode = 'P0002';
  end if;
  return jsonb_build_object('status', p_status);
end $$;

-- ---------------------------------------------------------------- packets (contrato 04)
create or replace function painel.get_packet(p_code text) returns jsonb
language plpgsql security definer set search_path = painel, public as $$
declare v_out jsonb;
begin
  select jsonb_build_object('code', code, 'status', status, 'packet', body) into v_out
  from painel.packets where code = p_code;
  if v_out is null then
    raise exception 'packet_nao_encontrado' using errcode = 'P0002';
  end if;
  return v_out;
end $$;

create or replace function painel.claim_packet(p_code text, p_agent text) returns jsonb
language plpgsql security definer set search_path = painel, public as $$
declare v_agent uuid; v_task uuid;
begin
  select id into v_agent from painel.agents where slug = p_agent;
  if v_agent is null then raise exception 'agente_desconhecido' using errcode = '22023'; end if;
  update painel.packets set status = 'claimed', assignee_agent_id = v_agent, claimed_at = now()
  where code = p_code and status = 'dispatched'
  returning task_id into v_task;
  if v_task is null then
    raise exception 'packet_indisponivel' using errcode = 'P0001';
  end if;
  update painel.tasks set status = 'running', assignee_agent_id = v_agent, started_at = coalesce(started_at, now())
  where id = v_task;
  return jsonb_build_object('status', 'claimed', 'code', p_code);
end $$;

create or replace function painel.complete_packet(p_code text, p_agent text, p_evidence jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $$
declare v_agent uuid; v_task uuid;
begin
  if p_evidence is null or jsonb_typeof(p_evidence) <> 'object' then
    raise exception 'evidencia_obrigatoria' using errcode = '22023';
  end if;
  select id into v_agent from painel.agents where slug = p_agent;
  update painel.packets set status = 'completed', evidence = p_evidence, completed_at = now()
  where code = p_code and status = 'claimed' and assignee_agent_id = v_agent
  returning task_id into v_task;
  if v_task is null then
    raise exception 'packet_nao_reivindicado_por_este_agente' using errcode = 'P0001';
  end if;
  update painel.tasks set status = 'review', progress = 100 where id = v_task;
  return jsonb_build_object('status', 'completed', 'code', p_code);
end $$;

create or replace function painel.fail_packet(p_code text, p_agent text, p_evidence jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $$
declare v_agent uuid; v_task uuid;
begin
  select id into v_agent from painel.agents where slug = p_agent;
  update painel.packets set status = 'failed', evidence = coalesce(p_evidence, '{}'::jsonb), completed_at = now()
  where code = p_code and status = 'claimed' and assignee_agent_id = v_agent
  returning task_id into v_task;
  if v_task is null then
    raise exception 'packet_nao_reivindicado_por_este_agente' using errcode = 'P0001';
  end if;
  update painel.tasks set status = 'failed' where id = v_task;
  return jsonb_build_object('status', 'failed', 'code', p_code);
end $$;

-- ---------------------------------------------------------------- contas de IA (rodízio)
create or replace function painel.list_accounts() returns jsonb
language sql security definer set search_path = painel, public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'label', label, 'provider', provider, 'tier', tier, 'state', state,
           'limit_resets_at', limit_resets_at, 'failover_order', failover_order
         ) order by provider, failover_order), '[]'::jsonb)
  from painel.ai_accounts
$$;

create or replace function painel.set_account_state(p_label text, p_state text, p_resets_at timestamptz default null)
returns jsonb
language plpgsql security definer set search_path = painel, public as $$
begin
  if p_state not in ('active', 'limit_reached', 'disabled') then
    raise exception 'estado_invalido' using errcode = '22023';
  end if;
  update painel.ai_accounts set state = p_state, limit_resets_at = p_resets_at, updated_at = now()
  where label = p_label;
  if not found then
    raise exception 'conta_nao_encontrada' using errcode = 'P0002';
  end if;
  return jsonb_build_object('label', p_label, 'state', p_state);
end $$;

-- ---------------------------------------------------------------- permissões: o papel de serviço só executa estas funções
revoke all on all functions in schema painel from public, anon, authenticated, service_role;
grant usage on schema painel to service_role;
grant execute on function
  painel.register_agent(jsonb), painel.ingest_event(jsonb), painel.ingest_events(jsonb),
  painel.ingest_continuity(jsonb), painel.pull_commands(text, bigint, int),
  painel.ack_command(uuid, text, jsonb, text), painel.get_packet(text),
  painel.claim_packet(text, text), painel.complete_packet(text, text, jsonb),
  painel.fail_packet(text, text, jsonb), painel.list_accounts(),
  painel.set_account_state(text, text, timestamptz)
to service_role;
-- (nenhuma permissão em tabelas para service_role: a leitura/escrita direta é só da painel-api, pelo papel dono da conexão)
