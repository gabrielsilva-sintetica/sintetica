-- Migration 20261031220000: seções dos projetos (galáxia viva, frente 2: projetos dentro dos planetas)
-- Pedido do Gabriel (31/10): cada planeta mostra os projetos reais que tem dentro ("Tudo de todo projeto tá nos
-- repositórios"): K2CON com o Sistema de Parcerias, IOCUS com Admin, WebApp e Site. Cada execução da frota diz em que
-- seção age (o Distilla no Admin do IOCUS fica marcado no Admin).
--
-- O que muda (aditiva; nenhuma função existente muda de assinatura):
--   1. tabela `project_sections`: a seção de um projeto do painel, com `porque` e a origem (repositório e pastas, ou o
--      MD de contexto quando a frente ainda não tem código). Quem preenche é a varredura `scripts/galaxia/varrer_secoes.py`.
--   2. colunas `section_id` em `agents`, `runs` e `events`. Retrocompatível: quem não manda nada continua igual.
--      * agente: `metadata.section` (slug da seção, ou "projeto/secao") no `upsert_hosted_agent`/`register_grok_bot`;
--      * execução: `data.section` em qualquer evento do `ingest_event` (marca o evento, a execução e o agente).
--   3. funções `upsert_project_section` e `list_project_sections` (só service_role); o cartão da frota
--      (`_agent_card`) e a execução atual do `list_fleet` passam a trazer a seção.

set search_path = painel, public;

-- ---------------------------------------------------------------- 1. tabela
create table if not exists painel.project_sections (
  id             uuid primary key default gen_random_uuid(),
  project_id     uuid not null references painel.projects(id) on delete cascade,
  slug           text not null,
  name           text not null,
  kind           text not null check (kind in ('admin','app','site','api','portal','module','agent','package','infra')),
  status         text not null default 'active' check (status in ('active','idle','planned','archived')),
  summary        text,
  porque         text not null,
  source_kind    text not null default 'repo' check (source_kind in ('repo','context')),
  repo_url       text,
  repo_paths     text[] not null default '{}',
  source_doc     text,
  files          int,
  commits        int,
  commits_30d    int,
  last_commit_at timestamptz,
  deploy         jsonb not null default '{}'::jsonb,
  metadata       jsonb not null default '{}'::jsonb,
  scanned_at     timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (project_id, slug)
);
alter table painel.project_sections enable row level security;
revoke all on painel.project_sections from public, anon, authenticated;

alter table painel.agents add column if not exists section_id uuid references painel.project_sections(id) on delete set null;
alter table painel.runs   add column if not exists section_id uuid references painel.project_sections(id) on delete set null;
alter table painel.events add column if not exists section_id uuid references painel.project_sections(id) on delete set null;
create index if not exists agents_section_idx on painel.agents (section_id) where section_id is not null;
create index if not exists runs_section_idx   on painel.runs (section_id) where section_id is not null;

-- ---------------------------------------------------------------- 2. resolver "secao" ou "projeto/secao"
create or replace function painel._section_id(p_project uuid, p_ref text) returns uuid
language plpgsql stable security definer set search_path = painel, public as $$
declare v_ref text := nullif(btrim(p_ref), ''); v_out uuid; v_n int;
begin
  if v_ref is null then return null; end if;
  if position('/' in v_ref) > 0 then
    select s.id into v_out from painel.project_sections s join painel.projects p on p.id = s.project_id
     where p.slug = split_part(v_ref, '/', 1) and s.slug = split_part(v_ref, '/', 2);
    return v_out;
  end if;
  if p_project is not null then
    select id into v_out from painel.project_sections where project_id = p_project and slug = v_ref;
    return v_out;
  end if;
  select count(*), min(id::text)::uuid into v_n, v_out from painel.project_sections where slug = v_ref;
  return case when v_n = 1 then v_out end;
end $$;

-- agente: metadata.section -> section_id (só quando a chave muda; null limpa)
create or replace function painel._agente_secao() returns trigger
language plpgsql security definer set search_path = painel, public as $$
begin
  if tg_op = 'INSERT' or (new.metadata -> 'section') is distinct from (old.metadata -> 'section') then
    if new.metadata ? 'section' then
      new.section_id := painel._section_id(new.project_id, new.metadata ->> 'section');
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_agents_secao on painel.agents;
create trigger trg_agents_secao before insert or update on painel.agents
  for each row execute function painel._agente_secao();

-- evento: data.section -> section_id do evento, da execução e do agente que executa
create or replace function painel._evento_secao() returns trigger
language plpgsql security definer set search_path = painel, public as $$
declare v_proj uuid;
begin
  if new.data ? 'section' then
    v_proj := coalesce(new.project_id, (select project_id from painel.runs where id = new.run_id),
                       (select project_id from painel.agents where id = new.agent_id));
    new.section_id := painel._section_id(v_proj, new.data ->> 'section');
  elsif new.run_id is not null then
    new.section_id := (select section_id from painel.runs where id = new.run_id);
  end if;
  return new;
end $$;
drop trigger if exists trg_events_secao on painel.events;
create trigger trg_events_secao before insert on painel.events
  for each row execute function painel._evento_secao();

create or replace function painel._evento_secao_propagar() returns trigger
language plpgsql security definer set search_path = painel, public as $$
begin
  if new.section_id is not null and new.data ? 'section' then
    if new.run_id is not null then
      update painel.runs set section_id = new.section_id where id = new.run_id and section_id is distinct from new.section_id;
    end if;
    if new.agent_id is not null then
      update painel.agents set section_id = new.section_id where id = new.agent_id and section_id is distinct from new.section_id;
    end if;
  end if;
  return null;
end $$;
drop trigger if exists trg_events_secao_propagar on painel.events;
create trigger trg_events_secao_propagar after insert on painel.events
  for each row execute function painel._evento_secao_propagar();

-- ---------------------------------------------------------------- 3. funções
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
    'runs_open', (select count(*) from painel.runs r where r.section_id = s.id and r.ended_at is null and r.state <> 'finished')))
$$;

-- Grava uma seção (idempotente por projeto + slug). Campos: project (slug), slug, name, kind, status, summary, porque,
-- source_kind, repo_url, repo_paths (lista), source_doc, files, commits, commits_30d, last_commit_at, deploy (objeto),
-- metadata (mescla), scanned_at. Só os enviados mudam.
create or replace function painel.upsert_project_section(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_proj uuid; v_slug text; v_id uuid; v_novo boolean;
begin
  perform painel._need_object(p);
  select id into v_proj from painel.projects where slug = p->>'project';
  if v_proj is null then raise exception 'projeto_nao_encontrado: "%"', p->>'project' using errcode = 'PT404'; end if;
  v_slug := coalesce(nullif(p->>'slug', ''), painel._slugify(p->>'name'));
  if not painel._slug_ok(v_slug) then raise exception 'slug_invalido: "%"', v_slug using errcode = '22023'; end if;
  if p ? 'metadata' then perform painel._need_meta(p->'metadata'); end if;
  select id into v_id from painel.project_sections where project_id = v_proj and slug = v_slug;
  v_novo := v_id is null;
  if v_novo then
    if nullif(p->>'name', '') is null or nullif(p->>'kind', '') is null or nullif(p->>'porque', '') is null then
      raise exception 'campos_obrigatorios: seção nova precisa de name, kind e porque' using errcode = '22023';
    end if;
    insert into painel.project_sections (project_id, slug, name, kind, porque) values (v_proj, v_slug, p->>'name', p->>'kind', p->>'porque')
    returning id into v_id;
  end if;
  update painel.project_sections set
    name           = coalesce(nullif(p->>'name', ''), name),
    kind           = coalesce(nullif(p->>'kind', ''), kind),
    status         = coalesce(nullif(p->>'status', ''), status),
    summary        = case when p ? 'summary' then nullif(p->>'summary', '') else summary end,
    porque         = coalesce(nullif(p->>'porque', ''), porque),
    source_kind    = coalesce(nullif(p->>'source_kind', ''), source_kind),
    repo_url       = case when p ? 'repo_url' then nullif(p->>'repo_url', '') else repo_url end,
    repo_paths     = case when jsonb_typeof(p->'repo_paths') = 'array'
                          then array(select jsonb_array_elements_text(p->'repo_paths')) else repo_paths end,
    source_doc     = case when p ? 'source_doc' then nullif(p->>'source_doc', '') else source_doc end,
    files          = case when p ? 'files' then (p->>'files')::int else files end,
    commits        = case when p ? 'commits' then (p->>'commits')::int else commits end,
    commits_30d    = case when p ? 'commits_30d' then (p->>'commits_30d')::int else commits_30d end,
    last_commit_at = case when p ? 'last_commit_at' then nullif(p->>'last_commit_at', '')::timestamptz else last_commit_at end,
    deploy         = case when jsonb_typeof(p->'deploy') = 'object' then p->'deploy' else deploy end,
    metadata       = jsonb_strip_nulls(metadata || coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb)),
    scanned_at     = coalesce(nullif(p->>'scanned_at', '')::timestamptz, scanned_at),
    updated_at     = now()
  where id = v_id;
  return jsonb_build_object('id', v_id, 'slug', v_slug, 'project', p->>'project', 'action', case when v_novo then 'created' else 'updated' end);
end $fn$;

-- Lista as seções. Filtros: project (slug), kind, status, include_archived (bool). Ordem: projeto, depois commits (o
-- maior primeiro) e nome. Devolve {items: [...]} com o cartão de cada seção.
create or replace function painel.list_project_sections(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select jsonb_build_object('items', coalesce(jsonb_agg(painel._section_card(s) order by pr.slug, s.commits desc nulls last, s.name), '[]'::jsonb))
    from painel.project_sections s join painel.projects pr on pr.id = s.project_id
   where (nullif(coalesce(p, '{}'::jsonb)->>'project', '') is null or pr.slug = p->>'project')
     and (nullif(coalesce(p, '{}'::jsonb)->>'kind', '') is null or s.kind = p->>'kind')
     and (nullif(coalesce(p, '{}'::jsonb)->>'status', '') is null or s.status = p->>'status')
     and (coalesce((p->>'include_archived')::boolean, false) or s.status <> 'archived')
$fn$;

revoke all on function painel.upsert_project_section(jsonb), painel.list_project_sections(jsonb),
  painel._section_id(uuid, text), painel._section_card(painel.project_sections) from public, anon, authenticated;
grant execute on function painel.upsert_project_section(jsonb), painel.list_project_sections(jsonb) to service_role;

-- ---------------------------------------------------------------- 4. cartão da frota e execução atual trazem a seção
do $$
declare v text; v0 text;
begin
  v := pg_get_functiondef('painel._agent_card(painel.agents)'::regprocedure);
  if position('project_sections' in v) = 0 then
    v0 := v;
    v := replace(v, $a$'origin_thread_id', a.origin_thread_id,$a$,
                    $a$'section', (select jsonb_build_object('slug', s.slug, 'name', s.name, 'kind', s.kind) from painel.project_sections s where s.id = a.section_id),
    'origin_thread_id', a.origin_thread_id,$a$);
    if v = v0 then raise exception '_agent_card sem o texto esperado'; end if;
    execute v;
  end if;

  v := pg_get_functiondef('painel.list_fleet(jsonb)'::regprocedure);
  if position('project_sections' in v) = 0 then
    v0 := v;
    v := replace(v, $a$'branch', r.branch, 'last_event_at', r.last_event_at)$a$,
                    $a$'branch', r.branch, 'last_event_at', r.last_event_at,
                                                     'section', (select s.slug from painel.project_sections s where s.id = r.section_id))$a$);
    if v = v0 then raise exception 'list_fleet sem o texto esperado'; end if;
    execute v;
  end if;
end $$;
