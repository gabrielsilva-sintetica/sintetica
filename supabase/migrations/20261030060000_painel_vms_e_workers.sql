-- Dados reais para as páginas "VMs" e "Workers" do painel (pedido do Gabriel, 2026-10-30). Contrato:
-- docs/integracoes/painel-vms-e-workers.md.
--
-- `painel.list_compute(p)` devolve, a partir da frota (`agents`), das execuções (`runs`) e dos jobs do Colab:
--   vms:            máquinas que executam código: a máquina do Grok (cloud_vm), Cloud Agents do Cursor (cursor_cloud,
--                   inclusive o chat do Origin, metadata.via = 'origin'), VMs do Colab (colab) e terminais/CLI locais
--                   (terminal, como o `agent` do Cursor numa worktree). Com provedor, estado, máquina, GPU, repositório,
--                   branch e a última execução.
--   colab_sessions: a última execução de cada sessão do Colab (runtime, GPU, unidades de computação, estado).
--   workers:        chats em guias de navegador (Claude, ChatGPT, Gemini e Grok na web, e qualquer agente com
--                   surface = browser): navegador, host, guia/URL, conta, bot pai.
-- Filtros: kind ('vms' | 'workers' | null = tudo), project (slug), include_retired (bool).
-- Os bots preenchem `metadata` pelo `a2a bot agente upsert --metadados '{...}'` (nomes de campo no contrato).
-- SECURITY DEFINER, EXECUTE só para service_role. Aditiva e idempotente.

set search_path = painel, public;

create or replace function painel._link_ou_nulo(p text) returns text
language sql immutable as $$
  select case when p ~* '^https?://' then p end
$$;

create or replace function painel.list_compute(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_tipo text; v_proj uuid; v_aposentados boolean; v_vms jsonb := '[]'; v_workers jsonb := '[]'; v_colab jsonb := '[]';
begin
  p := coalesce(p, '{}'::jsonb);
  v_tipo := nullif(p->>'kind', '');
  if v_tipo is not null and v_tipo not in ('vms', 'workers') then
    raise exception 'tipo_invalido: kind aceita vms ou workers' using errcode = '22023';
  end if;
  if nullif(p->>'project', '') is not null then v_proj := painel._project_id(p->>'project'); end if;
  v_aposentados := coalesce((p->>'include_retired')::boolean, false);

  if v_tipo is null or v_tipo = 'vms' then
    select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
             'slug', a.slug, 'name', a.display_name, 'kind', a.kind, 'provider', a.provider, 'surface', a.surface,
             'via', coalesce(a.metadata->>'via', case a.kind when 'cloud_vm' then 'grok' when 'colab' then 'colab'
                                                            when 'terminal' then 'cli' when 'cursor_cloud' then 'api' end),
             'status', a.status, 'last_seen_at', a.last_seen_at, 'retired_at', a.retired_at,
             'external_ref', a.external_ref, 'link', coalesce(painel._link_ou_nulo(a.metadata->>'url'), painel._link_ou_nulo(a.external_ref)),
             'host', coalesce(a.host, a.metadata->>'host'),
             'machine', a.metadata->>'machine', 'gpu', a.metadata->>'gpu',
             'repo', a.metadata->>'repo', 'branch', coalesce(r.branch, a.metadata->>'branch'),
             'account_label', a.account_label,
             'parent', (select jsonb_build_object('slug', b.slug, 'name', b.display_name, 'role', b.role)
                          from painel.agents b where b.id = a.parent_agent_id),
             'project', (select jsonb_build_object('slug', pr.slug, 'name', pr.name) from painel.projects pr where pr.id = a.project_id),
             'last_run', case when r.id is not null then jsonb_strip_nulls(jsonb_build_object(
                           'id', r.id, 'tool', r.tool, 'state', r.state, 'summary', left(r.summary, 200), 'branch', r.branch,
                           'started_at', r.started_at, 'ended_at', r.ended_at, 'last_event_at', r.last_event_at,
                           'duration_min', painel._minutos(r.started_at, coalesce(r.ended_at, r.last_event_at)))) end
           )) order by (a.retired_at is not null), a.last_seen_at desc nulls last, a.display_name), '[]'::jsonb)
      into v_vms
      from painel.agents a
      left join lateral (select * from painel.runs x where x.agent_id = a.id
                          order by x.last_event_at desc nulls last, x.started_at desc limit 1) r on true
     where a.kind in ('cloud_vm', 'cursor_cloud', 'colab', 'terminal')
       and (v_aposentados or a.retired_at is null)
       and (v_proj is null or a.project_id = v_proj);

    select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
             'session_name', j.session_name, 'runtime', j.runtime,
             'gpu', case when j.runtime ~* 'gpu|t4|a100|l4|v100|tpu' then j.runtime end,
             'state', j.state, 'cu_used', j.cu_used, 'started_at', j.started_at, 'ended_at', j.ended_at,
             'duration_min', painel._minutos(j.started_at, coalesce(j.ended_at, j.updated_at)),
             'repo_log_path', j.repo_log_path,
             'requested_by', (select slug from painel.agents where id = j.requested_by_agent),
             'project', (select jsonb_build_object('slug', pr.slug, 'name', pr.name) from painel.projects pr where pr.id = j.project_id)
           )) order by j.created_at desc), '[]'::jsonb)
      into v_colab
      from (select distinct on (session_name) * from painel.colab_jobs
             where (v_proj is null or project_id = v_proj)
             order by session_name, created_at desc) j;
  end if;

  if v_tipo is null or v_tipo = 'workers' then
    select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
             'slug', a.slug, 'name', a.display_name, 'kind', a.kind, 'provider', a.provider,
             'status', a.status, 'last_seen_at', a.last_seen_at, 'retired_at', a.retired_at,
             'browser', coalesce(a.metadata->>'browser', case when b.kind = 'grok_bot' then 'navegador do Grok' end),
             'host', coalesce(a.metadata->>'host', a.host, b.host),
             'tab_url', coalesce(painel._link_ou_nulo(a.metadata->>'tab_url'), painel._link_ou_nulo(a.external_ref)),
             'external_ref', a.external_ref, 'account_label', a.account_label,
             'parent', case when b.id is not null then jsonb_build_object('slug', b.slug, 'name', b.display_name, 'role', b.role) end,
             'project', (select jsonb_build_object('slug', pr.slug, 'name', pr.name) from painel.projects pr where pr.id = a.project_id),
             'last_message', (select jsonb_build_object('direction', m.direction, 'text', left(m.text, 240), 'at', m.created_at)
                                from painel.agent_messages m where m.focus_agent_id = a.id order by m.seq desc limit 1)
           )) order by (a.retired_at is not null), a.last_seen_at desc nulls last, a.display_name), '[]'::jsonb)
      into v_workers
      from painel.agents a
      left join painel.agents b on b.id = a.parent_agent_id
     where (a.kind in ('claude_web', 'chatgpt_web', 'gemini_web', 'grok_web')
            or (a.surface = 'browser' and a.kind not in ('cloud_vm', 'cursor_cloud', 'colab', 'terminal', 'grok_bot')))
       and (v_aposentados or a.retired_at is null)
       and (v_proj is null or a.project_id = v_proj);
  end if;

  return jsonb_build_object('generated_at', now(), 'vms', v_vms, 'colab_sessions', v_colab, 'workers', v_workers);
end $fn$;

revoke all on function painel._link_ou_nulo(text) from public, anon, authenticated;
revoke all on function painel.list_compute(jsonb) from public, anon, authenticated;
grant execute on function painel.list_compute(jsonb), painel._link_ou_nulo(text) to service_role;
