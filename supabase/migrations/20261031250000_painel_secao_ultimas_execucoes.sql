-- Galáxia viva, a seção abre o projeto (31/10/2026). Pedido do Gabriel: "Ao clicar numa seção dentro do planeta tem que
-- mostrar aquele projeto!". O painel da seção mostra as últimas execuções dela; o cartão da seção (`_section_card`, que vai
-- no `list_project_sections` e no `GET fleet`) passa a trazer `recent_runs`: as 6 últimas execuções marcadas na seção
-- (`runs.section_id`), da mais recente, com o agente, o estado, o resumo e a branch. Mesma assinatura e permissões.

set search_path = painel, public;

create or replace function painel._section_card(s painel.project_sections) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'id', s.id, 'slug', s.slug, 'name', s.name, 'kind', s.kind, 'status', s.status, 'summary', s.summary,
    'porque', s.porque, 'source_kind', s.source_kind, 'repo_url', s.repo_url, 'repo_paths', to_jsonb(s.repo_paths),
    'source_doc', s.source_doc, 'files', s.files, 'commits', s.commits, 'commits_30d', s.commits_30d,
    'last_commit_at', s.last_commit_at, 'deploy', nullif(s.deploy, '{}'::jsonb), 'metadata', nullif(s.metadata, '{}'::jsonb),
    'scanned_at', s.scanned_at, 'updated_at', s.updated_at,
    'project', (select jsonb_build_object('slug', p.slug, 'name', p.name, 'kind', p.kind) from painel.projects p where p.id = s.project_id),
    'agents_busy', (select count(*) from painel.agents a where a.section_id = s.id and a.retired_at is null and a.status = 'busy'),
    'agents', (select count(*) from painel.agents a where a.section_id = s.id and a.retired_at is null),
    'runs_open', (select count(*) from painel.runs r where r.section_id = s.id and r.ended_at is null and r.state <> 'finished'),
    'recent_runs', (select jsonb_agg(x.j order by x.quando desc) from (
        select coalesce(r.last_event_at, r.started_at) as quando,
               jsonb_strip_nulls(jsonb_build_object(
                 'id', r.id, 'state', r.state, 'summary', r.summary, 'branch', r.branch, 'tool', r.tool,
                 'started_at', r.started_at, 'last_event_at', r.last_event_at, 'ended_at', r.ended_at,
                 'agent', (select jsonb_build_object('slug', a.slug, 'name', a.display_name, 'kind', a.kind) from painel.agents a where a.id = r.agent_id))) as j
          from painel.runs r where r.section_id = s.id
         order by coalesce(r.last_event_at, r.started_at) desc limit 6) x)))
$$;

revoke all on function painel._section_card(painel.project_sections) from public, anon, authenticated;
