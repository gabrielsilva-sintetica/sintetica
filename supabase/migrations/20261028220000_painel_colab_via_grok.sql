-- Colab via Grok (F3, decisão do Gabriel): o Colab nunca é conectado direto ao painel. O Grok lê as execuções do Colab
-- (log no ramo logs/colab, saída dos runners em agentes/colab, ou o que os outros agentes do computador dele receberam do
-- Colab) e manda para o Supabase como DADOS, com `a2a colab job upsert` (CLI) -> `painel.upsert_colab_job`.
--
-- Aditiva: não altera nenhuma coluna que a API já lê de painel.colab_jobs (id, project_id, task_id, requested_by_agent,
-- session_name, runtime, state, repo_log_path, artifacts, cu_used, started_at, ended_at, created_at). Acrescenta `metadata`
-- (jsonb livre) e `updated_at` (quando o Grok reportou por último). Mesmo padrão e mesmas permissões das funções de uso rápido:
-- SECURITY DEFINER, parâmetro único `p jsonb`, EXECUTE só para service_role; auxiliares (prefixo `_`) sem permissão para ninguém.
set search_path = painel, public;

alter table painel.colab_jobs add column if not exists metadata   jsonb       not null default '{}'::jsonb;
alter table painel.colab_jobs add column if not exists updated_at timestamptz not null default now();

drop trigger if exists trg_colab_jobs_updated on painel.colab_jobs;
create trigger trg_colab_jobs_updated before update on painel.colab_jobs for each row execute function painel.set_updated_at();

create index if not exists colab_jobs_session_idx on painel.colab_jobs (session_name, started_at);

-- ---------------------------------------------------------------- auxiliar: data opcional do JSON
create or replace function painel._ts_opt(p jsonb, p_field text) returns timestamptz
language plpgsql immutable as $fn$
begin
  if not (p ? p_field) or jsonb_typeof(p->p_field) = 'null' then return null; end if;
  if jsonb_typeof(p->p_field) <> 'string' then
    raise exception 'data_invalida: "%" deve ser uma data/hora em texto (ex.: 2026-10-28T14:00:00Z)', p_field using errcode = '22023';
  end if;
  begin
    return (p->>p_field)::timestamptz;
  exception when others then
    raise exception 'data_invalida: "%" deve ser uma data/hora válida (ex.: 2026-10-28T14:00:00Z)', p_field using errcode = '22023';
  end;
end $fn$;

-- ---------------------------------------------------------------- upsert_colab_job
-- {id (uuid; atualiza por id), session_name (obrigatório para criar), state (queued|running|succeeded|failed|canceled),
--  runtime (cpu | gpu-t4 ...), cu_used (número >= 0), artifacts (lista: ids/links do Drive), started_at, ended_at,
--  project (slug), task_id (uuid) ou packet_code (PKT-...), repo_log_path, requested_by (slug do agente), metadata (objeto;
--  repo_log_path e requested_by também valem dentro dele)}.
-- Quem é o mesmo job: o `id`, ou session_name + started_at; sem `started_at`, o job mais recente da sessão que ainda está
-- queued/running; se não houver, cria. Só os campos enviados mudam.
create or replace function painel.upsert_colab_job(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_id uuid; v_new boolean := false; v_project uuid; v_task uuid; v_agent uuid;
  v_session text := nullif(btrim(coalesce(p->>'session_name', '')), '');
  v_state text := nullif(p->>'state', '');
  v_started timestamptz; v_ended timestamptz;
  v_log text; v_req text; v_cu numeric; v_final text;
begin
  perform painel._need_object(p);
  perform painel._need_meta(p->'metadata');
  if v_state is not null and not (v_state = any (array['queued', 'running', 'succeeded', 'failed', 'canceled'])) then
    raise exception 'estado_invalido: state aceita queued, running, succeeded, failed ou canceled' using errcode = '22023';
  end if;
  if p ? 'cu_used' and jsonb_typeof(p->'cu_used') <> 'null' then
    if jsonb_typeof(p->'cu_used') <> 'number' or (p->>'cu_used')::numeric < 0 then
      raise exception 'cu_used_invalido: cu_used deve ser um número maior ou igual a zero' using errcode = '22023';
    end if;
    v_cu := (p->>'cu_used')::numeric;
  end if;
  if p ? 'artifacts' and jsonb_typeof(p->'artifacts') <> 'array' then
    raise exception 'artifacts_invalido: artifacts deve ser uma lista (ids ou links do Drive)' using errcode = '22023';
  end if;
  v_started := painel._ts_opt(p, 'started_at');
  v_ended := painel._ts_opt(p, 'ended_at');
  v_log := coalesce(nullif(p->>'repo_log_path', ''), nullif(p->'metadata'->>'repo_log_path', ''));
  v_req := coalesce(nullif(p->>'requested_by', ''), nullif(p->'metadata'->>'requested_by', ''));

  if nullif(p->>'project', '') is not null then v_project := painel._project_id(p->>'project'); end if;
  if nullif(p->>'task_id', '') is not null then
    begin
      v_task := (p->>'task_id')::uuid;
    exception when others then
      raise exception 'id_invalido: "task_id" deve ser um UUID' using errcode = '22023';
    end;
    if not exists (select 1 from painel.tasks where id = v_task) then
      raise exception 'tarefa_nao_encontrada: não há tarefa com o id %', v_task using errcode = 'PT404';
    end if;
  elsif nullif(p->>'packet_code', '') is not null then
    select pk.task_id into v_task from painel.packets pk where pk.code = p->>'packet_code';
    if v_task is null then
      raise exception 'packet_nao_encontrado: o packet "%" não existe', p->>'packet_code' using errcode = 'PT404';
    end if;
  end if;
  if v_req is not null then
    select a.id into v_agent from painel.agents a where a.slug = v_req;
    if v_agent is null then
      raise exception 'agente_nao_encontrado: o agente "%" não existe', v_req using errcode = 'PT404';
    end if;
  end if;

  if nullif(p->>'id', '') is not null then
    begin
      v_id := (p->>'id')::uuid;
    exception when others then
      raise exception 'id_invalido: "id" deve ser um UUID' using errcode = '22023';
    end;
    if not exists (select 1 from painel.colab_jobs where id = v_id) then
      raise exception 'job_nao_encontrado: não há job do Colab com o id %', v_id using errcode = 'PT404';
    end if;
  else
    if v_session is null then
      raise exception 'session_name_obrigatorio: informe "session_name" (ou o "id" do job)' using errcode = '22023';
    end if;
    if v_started is not null then
      select j.id into v_id from painel.colab_jobs j
       where j.session_name = v_session and j.started_at = v_started order by j.created_at desc limit 1;
    else
      select j.id into v_id from painel.colab_jobs j
       where j.session_name = v_session and j.state in ('queued', 'running') order by j.created_at desc limit 1;
    end if;
  end if;

  if v_id is null then
    v_new := true;
    v_final := coalesce(v_state, 'queued');
    insert into painel.colab_jobs (project_id, task_id, requested_by_agent, session_name, runtime, state, repo_log_path,
                                   artifacts, cu_used, started_at, ended_at, metadata)
    values (v_project, v_task, v_agent, v_session, nullif(p->>'runtime', ''), v_final, v_log,
            coalesce(p->'artifacts', '[]'::jsonb), v_cu,
            coalesce(v_started, case when v_final = 'running' then now() end),
            coalesce(v_ended, case when v_final in ('succeeded', 'failed', 'canceled') then now() end),
            jsonb_strip_nulls(coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb)))
    returning id into v_id;
  else
    update painel.colab_jobs set
      project_id         = case when p ? 'project' then v_project else project_id end,
      task_id            = case when p ? 'task_id' or p ? 'packet_code' then v_task else task_id end,
      requested_by_agent = case when v_req is not null then v_agent else requested_by_agent end,
      session_name       = coalesce(v_session, session_name),
      runtime            = case when p ? 'runtime' then nullif(p->>'runtime', '') else runtime end,
      state              = coalesce(v_state, state),
      repo_log_path      = case when v_log is not null then v_log else repo_log_path end,
      artifacts          = case when p ? 'artifacts' then p->'artifacts' else artifacts end,
      cu_used            = case when p ? 'cu_used' then v_cu else cu_used end,
      started_at         = case when v_started is not null then v_started
                               when coalesce(v_state, state) = 'running' then coalesce(started_at, now())
                               else started_at end,
      ended_at           = case when v_ended is not null then v_ended
                               when coalesce(v_state, state) in ('succeeded', 'failed', 'canceled') then coalesce(ended_at, now())
                               else ended_at end,
      metadata           = case when p ? 'metadata'
                                then jsonb_strip_nulls(metadata || coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb))
                                else metadata end
    where id = v_id;
  end if;
  select j.state into v_final from painel.colab_jobs j where j.id = v_id;
  return jsonb_build_object('id', v_id, 'session_name', (select j.session_name from painel.colab_jobs j where j.id = v_id),
                            'state', v_final, 'action', case when v_new then 'created' else 'updated' end);
end $fn$;

-- ---------------------------------------------------------------- list_colab_jobs
-- {project (slug), state (texto ou lista), session_name, since (data/hora: jobs mexidos desde então), limit (1-200, padrão 50),
--  cursor}. Os mais recentes primeiro.
create or replace function painel.list_colab_jobs(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_limit int; v_ts timestamptz; v_cid uuid; v_out jsonb; v_project uuid; v_status text[];
  v_session text := nullif(p->>'session_name', ''); v_since timestamptz;
begin
  perform painel._need_object(p);
  v_limit := painel._limit(p);
  select c.ts, c.id into v_ts, v_cid from painel._cursor_parse(p->>'cursor') c;
  if nullif(p->>'project', '') is not null then v_project := painel._project_id(p->>'project'); end if;
  v_since := painel._ts_opt(p, 'since');
  v_status := case jsonb_typeof(p->'state')
                when 'string' then array[p->>'state']
                when 'array' then array(select jsonb_array_elements_text(p->'state')) end;
  with page as (
    select j.* from painel.colab_jobs j
    where (v_project is null or j.project_id = v_project)
      and (v_status is null or j.state = any (v_status))
      and (v_session is null or j.session_name = v_session)
      and (v_since is null or greatest(j.created_at, j.updated_at) >= v_since)
      and (v_ts is null or (j.created_at, j.id) < (v_ts, v_cid))
    order by j.created_at desc, j.id desc
    limit v_limit + 1
  ), numbered as (
    select page.*, row_number() over (order by page.created_at desc, page.id desc) as rn from page
  )
  select jsonb_build_object(
    'items', coalesce(jsonb_agg(jsonb_build_object(
        'id', n.id, 'session_name', n.session_name, 'project', pr.slug, 'task_id', n.task_id, 'runtime', n.runtime,
        'state', n.state, 'cu_used', n.cu_used, 'artifacts', n.artifacts, 'repo_log_path', n.repo_log_path,
        'requested_by', ag.slug, 'metadata', n.metadata, 'started_at', n.started_at, 'ended_at', n.ended_at,
        'created_at', n.created_at, 'updated_at', n.updated_at) order by n.rn) filter (where n.rn <= v_limit), '[]'::jsonb),
    'next_cursor', (select painel._cursor_make(x.created_at, x.id) from numbered x
                    where x.rn = v_limit and (select count(*) from numbered) > v_limit))
  into v_out
  from numbered n
  left join painel.projects pr on pr.id = n.project_id
  left join painel.agents ag on ag.id = n.requested_by_agent;
  return v_out;
end $fn$;

-- ---------------------------------------------------------------- permissões (mesmo padrão das funções de uso rápido)
revoke all on function painel._ts_opt(jsonb, text) from public, anon, authenticated, service_role;
revoke all on function painel.upsert_colab_job(jsonb), painel.list_colab_jobs(jsonb) from public, anon, authenticated, service_role;
grant execute on function painel.upsert_colab_job(jsonb), painel.list_colab_jobs(jsonb) to service_role;
