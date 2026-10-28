-- Sem regra de aceite (decisão do Gabriel, 2026-10-28). O campo `acceptance` é só DADO opcional (texto livre ou lista, vazio vale)
-- e nenhuma função exige aceite ou evidência para criar, mover ou concluir tarefa ou packet.
--
-- 1. painel.upsert_task: deixa de recusar `acceptance` que não seja array (texto livre também vale). O corpo é o da migration
--    20261028141500_painel_uso_rapido.sql sem a verificação; `create or replace` mantém as permissões (EXECUTE só para service_role).
-- 2. painel.complete_packet: deixa de exigir evidência (`evidencia_obrigatoria`). Sem evidência (nula ou JSON null), grava `{}`; evidência de qualquer
--    forma (objeto, texto, lista) é guardada como veio.
-- A coluna painel.tasks.acceptance é jsonb: guarda texto ou lista (o padrão continua '[]').
set search_path = painel, public;

create or replace function painel.upsert_task(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_project uuid; v_id uuid; v_slug text; v_new boolean := false;
  v_demand uuid; v_parent uuid; v_assignee uuid; v_status text := p->>'status'; v_tags text[];
begin
  perform painel._need_object(p);
  if p ? 'status' and not (coalesce(v_status, '') = any (array['backlog', 'ready', 'running', 'blocked', 'review', 'done', 'failed', 'canceled'])) then
    raise exception 'status_invalido: tarefa aceita backlog, ready, running, blocked, review, done, failed ou canceled' using errcode = '22023';
  end if;
  if p ? 'source' and not (coalesce(p->>'source', '') = any (array['chat', 'manual', 'packet', 'system'])) then
    raise exception 'source_invalida: source aceita chat, manual, packet ou system' using errcode = '22023';
  end if;
  perform painel._need_int(p, 'priority', 1, 5);
  perform painel._need_int(p, 'progress', 0, 100);
  perform painel._need_meta(p->'metadata');
  if p ? 'budget_hint' and jsonb_typeof(p->'budget_hint') <> 'object' then
    raise exception 'budget_hint_invalido: budget_hint deve ser um objeto' using errcode = '22023';
  end if;
  if p ? 'tags' then v_tags := painel._tags(p->'tags'); end if;

  if nullif(p->>'id', '') is not null then
    begin
      v_id := (p->>'id')::uuid;
    exception when others then
      raise exception 'id_invalido: "id" deve ser um UUID' using errcode = '22023';
    end;
    select t.project_id, t.slug into v_project, v_slug from painel.tasks t where t.id = v_id;
    if v_project is null then
      raise exception 'tarefa_nao_encontrada: não há tarefa com o id %', v_id using errcode = 'PT404';
    end if;
  else
    v_project := painel._project_id(p->>'project');
    v_slug := coalesce(nullif(p->>'slug', ''), painel._slugify(p->>'title'));
    if v_slug is null then
      raise exception 'titulo_ou_slug_obrigatorio: informe "title" ou "slug"' using errcode = '22023';
    end if;
    if not painel._slug_ok(v_slug) then
      raise exception 'slug_invalido: "slug" deve estar em kebab-case (a-z, 0-9 e hífen, até 63 caracteres)' using errcode = '22023';
    end if;
    select t.id into v_id from painel.tasks t where t.project_id = v_project and t.slug = v_slug;
  end if;

  -- referências por slug dentro do projeto
  if p ? 'demand_id' then
    v_demand := nullif(p->>'demand_id', '')::uuid;
  elsif nullif(p->>'demand', '') is not null then
    select d.id into v_demand from painel.demands d where d.project_id = v_project and d.slug = p->>'demand';
    if v_demand is null then
      raise exception 'demanda_nao_encontrada: a demanda "%" não existe no projeto; crie com upsert_demand', p->>'demand' using errcode = 'PT404';
    end if;
  end if;
  if p ? 'parent_id' then
    v_parent := nullif(p->>'parent_id', '')::uuid;
  elsif nullif(p->>'parent', '') is not null then
    select t.id into v_parent from painel.tasks t where t.project_id = v_project and t.slug = p->>'parent';
    if v_parent is null then
      raise exception 'tarefa_pai_nao_encontrada: a tarefa "%" não existe no projeto', p->>'parent' using errcode = 'PT404';
    end if;
  end if;
  if nullif(p->>'assignee', '') is not null then
    select a.id into v_assignee from painel.agents a where a.slug = p->>'assignee';
    if v_assignee is null then
      raise exception 'agente_nao_encontrado: o agente "%" não existe', p->>'assignee' using errcode = 'PT404';
    end if;
  end if;

  if v_id is null then
    if coalesce(p->>'title', '') = '' then
      raise exception 'titulo_obrigatorio: ao criar uma tarefa, informe "title"' using errcode = '22023';
    end if;
    insert into painel.tasks (project_id, demand_id, parent_id, slug, title, description_md, status, priority, assignee_agent_id,
                              branch, ref_commit, acceptance, budget_hint, tags, source, progress, metadata, started_at, completed_at)
    values (v_project, v_demand, v_parent, v_slug, p->>'title', p->>'description_md', coalesce(v_status, 'backlog'),
            coalesce((p->>'priority')::smallint, 3), v_assignee, p->>'branch', p->>'ref_commit',
            coalesce(p->'acceptance', '[]'::jsonb), coalesce(p->'budget_hint', '{}'::jsonb), coalesce(v_tags, '{}'),
            coalesce(p->>'source', 'system'), coalesce((p->>'progress')::smallint, 0),
            jsonb_strip_nulls(coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb)),
            case when v_status = 'running' then now() end,
            case when v_status in ('done', 'failed', 'canceled') then now() end)
    on conflict (project_id, slug) do nothing
    returning id into v_id;
    v_new := v_id is not null;
    if v_id is null then
      select t.id into v_id from painel.tasks t where t.project_id = v_project and t.slug = v_slug;
    end if;
  end if;

  if not v_new then
    update painel.tasks set
      demand_id         = case when p ? 'demand' or p ? 'demand_id' then v_demand else demand_id end,
      parent_id         = case when p ? 'parent' or p ? 'parent_id' then v_parent else parent_id end,
      title             = case when nullif(p->>'title', '') is not null then p->>'title' else title end,
      description_md    = case when p ? 'description_md' then p->>'description_md' else description_md end,
      status            = case when p ? 'status' then v_status else status end,
      priority          = case when p ? 'priority' then (p->>'priority')::smallint else priority end,
      assignee_agent_id = case when p ? 'assignee' then v_assignee else assignee_agent_id end,
      branch            = case when p ? 'branch' then p->>'branch' else branch end,
      ref_commit        = case when p ? 'ref_commit' then p->>'ref_commit' else ref_commit end,
      acceptance        = case when p ? 'acceptance' then p->'acceptance' else acceptance end,
      budget_hint       = case when p ? 'budget_hint' then p->'budget_hint' else budget_hint end,
      tags              = case when p ? 'tags' then v_tags else tags end,
      source            = case when p ? 'source' then p->>'source' else source end,
      progress          = case when p ? 'progress' then (p->>'progress')::smallint else progress end,
      metadata          = case when p ? 'metadata'
                               then jsonb_strip_nulls(metadata || coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb))
                               else metadata end,
      started_at        = case when v_status = 'running' then coalesce(started_at, now()) else started_at end,
      completed_at      = case when v_status in ('done', 'failed', 'canceled') then coalesce(completed_at, now())
                               when p ? 'status' then null
                               else completed_at end
    where id = v_id;
  end if;
  return jsonb_build_object('id', v_id, 'slug', v_slug, 'action', case when v_new then 'created' else 'updated' end);
end $fn$;

create or replace function painel.complete_packet(p_code text, p_agent text, p_evidence jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $$
declare v_agent uuid; v_task uuid;
begin
  select id into v_agent from painel.agents where slug = p_agent;
  update painel.packets set status = 'completed', evidence = case when p_evidence is null or jsonb_typeof(p_evidence) = 'null' then '{}'::jsonb else p_evidence end, completed_at = now()
  where code = p_code and status = 'claimed' and assignee_agent_id = v_agent
  returning task_id into v_task;
  if v_task is null then
    raise exception 'packet_nao_reivindicado_por_este_agente' using errcode = 'P0001';
  end if;
  update painel.tasks set status = 'review', progress = 100 where id = v_task;
  return jsonb_build_object('status', 'completed', 'code', p_code);
end $$;
