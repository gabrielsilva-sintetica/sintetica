-- Uso rápido do banco pelos agentes (migration ADITIVA; não altera os contratos 01 e 01b).
-- Objetivo: o Grok (chave de serviço, só por RPC) e o agente do chat (pela painel-api) organizam projetos, demandas,
-- tarefas e dados sem DDL: campo novo em `metadata`, "tabela" nova como COLEÇÃO de registros jsonb.
-- Coluna ou tabela de verdade continua sendo migration (supabase/scripts/nova-migration.mjs).
--
-- Segurança: mesmo padrão das outras tabelas. RLS ligada, nenhuma policy, nenhum privilégio de anon, authenticated ou
-- service_role nas tabelas. As funções são SECURITY DEFINER com search_path fixo e EXECUTE só para service_role.
-- Chamada: POST /rest/v1/rpc/<função> com corpo {"p": <json>} (sem o cabeçalho Prefer: params=single-object).
-- Erros: mensagem no formato "<codigo>: <texto em PT-BR>". Validação = SQLSTATE 22023 (HTTP 400); "não encontrado" = PT404
-- (HTTP 404). O P0002 usado nas funções do 01b o PostgREST devolve como HTTP 500, por isso aqui não se usa.

set search_path = painel, public;

-- ---------------------------------------------------------------- 1. colunas novas nas tabelas de organização
alter table painel.projects add column if not exists metadata jsonb not null default '{}'::jsonb;
alter table painel.demands  add column if not exists metadata jsonb not null default '{}'::jsonb;
alter table painel.tasks    add column if not exists metadata jsonb not null default '{}'::jsonb;

-- chave natural (kebab-case) para demandas e tarefas: é o que torna o upsert idempotente. Nula em linhas antigas.
alter table painel.demands add column if not exists slug text check (slug is null or slug ~ '^[a-z0-9][a-z0-9-]{0,62}$');
alter table painel.tasks   add column if not exists slug text check (slug is null or slug ~ '^[a-z0-9][a-z0-9-]{0,62}$');
create unique index if not exists demands_project_slug_key on painel.demands (project_id, slug);
create unique index if not exists tasks_project_slug_key   on painel.tasks   (project_id, slug);

-- ---------------------------------------------------------------- 2. coleções e registros (tabelas flexíveis)
create table painel.collections (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{0,62}$'),
  title       text not null,
  description text,
  json_schema jsonb check (json_schema is null or jsonb_typeof(json_schema) = 'object'),   -- validação leve: type, required, properties.*.type
  project_id  uuid references painel.projects(id) on delete set null,
  created_by  text not null default 'agent',            -- human | panel_agent | <agent slug>
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table painel.records (
  id            uuid primary key default gen_random_uuid(),
  collection_id uuid not null references painel.collections(id) on delete cascade,
  key           text check (key is null or length(key) between 1 and 200),   -- chave natural opcional; única por coleção
  data          jsonb not null default '{}'::jsonb,
  tags          text[] not null default '{}',
  created_by    text not null default 'agent',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  deleted_at    timestamptz,                                                  -- apagado lógico; nunca DELETE
  unique (collection_id, key)
);

create index records_collection_created_idx on painel.records (collection_id, created_at, id);
create index records_data_idx on painel.records using gin (data jsonb_path_ops);
create index records_tags_idx on painel.records using gin (tags);
create index collections_project_idx on painel.collections (project_id);

create trigger trg_collections_updated before update on painel.collections for each row execute function painel.set_updated_at();
create trigger trg_records_updated     before update on painel.records     for each row execute function painel.set_updated_at();

alter table painel.collections enable row level security;
alter table painel.records     enable row level security;
revoke all on painel.collections, painel.records from public, anon, authenticated, service_role;

-- ---------------------------------------------------------------- 3. auxiliares internos (ninguém chama por RPC)
create or replace function painel._need_object(p jsonb) returns void
language plpgsql immutable as $fn$
begin
  if jsonb_typeof(p) is distinct from 'object' then
    raise exception 'esperado_objeto: o parâmetro p deve ser um objeto JSON' using errcode = '22023';
  end if;
end $fn$;

create or replace function painel._slug_ok(t text) returns boolean
language sql immutable as $fn$
  select coalesce(t, '') ~ '^[a-z0-9][a-z0-9-]{0,62}$'
$fn$;

-- título -> kebab-case sem acento (até 63 caracteres); nulo se não sobrar nada
create or replace function painel._slugify(t text) returns text
language sql immutable as $fn$
  select nullif(trim(both '-' from left(trim(both '-' from regexp_replace(lower(translate(coalesce(t, ''),
    'áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ',
    'aaaaaeeeeiiiiooooouuuucnaaaaaeeeeiiiiooooouuuucn')), '[^a-z0-9]+', '-', 'g')), 63)), '')
$fn$;

create or replace function painel._project_id(p_slug text) returns uuid
language plpgsql as $fn$
declare v uuid;
begin
  if coalesce(p_slug, '') = '' then
    raise exception 'projeto_obrigatorio: informe o slug do projeto no campo "project"' using errcode = '22023';
  end if;
  select id into v from painel.projects where slug = p_slug;
  if v is null then
    raise exception 'projeto_nao_encontrado: o projeto "%" não existe; crie com upsert_project', p_slug using errcode = 'PT404';
  end if;
  return v;
end $fn$;

-- limite de página: padrão 50, de 1 a 200
create or replace function painel._limit(p jsonb, p_default int default 50) returns int
language plpgsql immutable as $fn$
declare v numeric;
begin
  if not (p ? 'limit') or jsonb_typeof(p->'limit') = 'null' then return p_default; end if;
  if jsonb_typeof(p->'limit') <> 'number' then
    raise exception 'limite_invalido: "limit" deve ser um inteiro de 1 a 200' using errcode = '22023';
  end if;
  v := (p->>'limit')::numeric;
  if v <> trunc(v) or v < 1 or v > 200 then
    raise exception 'limite_invalido: "limit" deve ser um inteiro de 1 a 200' using errcode = '22023';
  end if;
  return v::int;
end $fn$;

-- cursor de paginação: "<created_at UTC>|<id>" (opaco para quem chama; use o next_cursor devolvido)
create or replace function painel._cursor_make(p_ts timestamptz, p_id uuid) returns text
language sql immutable as $fn$
  select to_char(p_ts at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') || '|' || p_id::text
$fn$;

create or replace function painel._cursor_parse(c text, out ts timestamptz, out id uuid)
language plpgsql stable as $fn$
begin
  if c is null or c = '' then return; end if;
  begin
    ts := split_part(c, '|', 1)::timestamptz;
    id := split_part(c, '|', 2)::uuid;
  exception when others then
    raise exception 'cursor_invalido: use o valor de next_cursor devolvido pela chamada anterior' using errcode = '22023';
  end;
end $fn$;

-- lista de textos (tags): array JSON de strings, até 20 itens de até 60 caracteres, sem repetição, na ordem recebida
create or replace function painel._tags(j jsonb) returns text[]
language plpgsql immutable as $fn$
declare v text[];
begin
  if j is null or jsonb_typeof(j) = 'null' then return '{}'; end if;
  if jsonb_typeof(j) <> 'array' or exists (select 1 from jsonb_array_elements(j) e where jsonb_typeof(e) <> 'string') then
    raise exception 'tags_invalidas: tags deve ser um array de textos' using errcode = '22023';
  end if;
  if jsonb_array_length(j) > 20 then
    raise exception 'tags_demais: no máximo 20 tags' using errcode = '22023';
  end if;
  select coalesce(array_agg(t order by ord), '{}') into v
  from (select trim(e) as t, min(ord) as ord from jsonb_array_elements_text(j) with ordinality x(e, ord)
        where trim(e) <> '' group by trim(e)) s;
  if exists (select 1 from unnest(v) u where length(u) > 60) then
    raise exception 'tags_invalidas: cada tag tem no máximo 60 caracteres' using errcode = '22023';
  end if;
  return v;
end $fn$;

create or replace function painel._need_meta(j jsonb) returns void
language plpgsql immutable as $fn$
begin
  if j is not null and jsonb_typeof(j) not in ('object', 'null') then
    raise exception 'metadata_invalido: metadata deve ser um objeto JSON (chave com valor null remove a chave)' using errcode = '22023';
  end if;
end $fn$;

-- inteiro entre a e b em campo opcional do JSON
create or replace function painel._need_int(p jsonb, p_field text, p_min int, p_max int) returns void
language plpgsql immutable as $fn$
declare v numeric;
begin
  if not (p ? p_field) then return; end if;
  if jsonb_typeof(p->p_field) <> 'number' then
    raise exception 'valor_invalido: "%" deve ser um inteiro de % a %', p_field, p_min, p_max using errcode = '22023';
  end if;
  v := (p->>p_field)::numeric;
  if v <> trunc(v) or v < p_min or v > p_max then
    raise exception 'valor_invalido: "%" deve ser um inteiro de % a %', p_field, p_min, p_max using errcode = '22023';
  end if;
end $fn$;

-- o valor JSON tem o tipo pedido? t = "string" ou ["string","null"] (tipos: object array string number integer boolean null)
create or replace function painel._json_has_type(v jsonb, t jsonb) returns boolean
language plpgsql immutable as $fn$
declare ty text; vt text := jsonb_typeof(v);
begin
  if t is null then return true; end if;
  for ty in select jsonb_array_elements_text(case when jsonb_typeof(t) = 'array' then t else jsonb_build_array(t) end) loop
    if ty = vt then return true; end if;
    if ty = 'integer' and vt = 'number' then
      if (v #>> '{}')::numeric = trunc((v #>> '{}')::numeric) then return true; end if;
    end if;
  end loop;
  return false;
end $fn$;

create or replace function painel._valid_type(t jsonb) returns boolean
language plpgsql immutable as $fn$
declare x text;
begin
  if jsonb_typeof(t) = 'string' then
    return (t #>> '{}') = any (array['object','array','string','number','integer','boolean','null']);
  elsif jsonb_typeof(t) = 'array' and jsonb_array_length(t) > 0 then
    for x in select jsonb_array_elements(t)::text loop
      if not painel._valid_type(x::jsonb) then return false; end if;
    end loop;
    return true;
  end if;
  return false;
end $fn$;

-- forma do json_schema aceito pela coleção. Devolve a mensagem de erro, ou nulo se estiver ok.
create or replace function painel._check_schema_shape(s jsonb) returns text
language plpgsql immutable as $fn$
declare k text; prop jsonb;
begin
  if s is null or jsonb_typeof(s) = 'null' then return null; end if;
  if jsonb_typeof(s) <> 'object' then return 'json_schema deve ser um objeto JSON'; end if;
  if s ? 'type' and not painel._valid_type(s->'type') then
    return 'json_schema.type deve ser object, array, string, number, integer, boolean ou null (ou uma lista desses)';
  end if;
  if s ? 'required' then
    if jsonb_typeof(s->'required') <> 'array' or exists (select 1 from jsonb_array_elements(s->'required') e where jsonb_typeof(e) <> 'string') then
      return 'json_schema.required deve ser um array de nomes de campo';
    end if;
  end if;
  if s ? 'properties' then
    if jsonb_typeof(s->'properties') <> 'object' then return 'json_schema.properties deve ser um objeto'; end if;
    for k, prop in select key, value from jsonb_each(s->'properties') loop
      if jsonb_typeof(prop) <> 'object' then return format('json_schema.properties.%s deve ser um objeto', k); end if;
      if prop ? 'type' and not painel._valid_type(prop->'type') then
        return format('json_schema.properties.%s.type é inválido', k);
      end if;
    end loop;
  end if;
  return null;
end $fn$;

-- validação leve do registro: type e required do topo + type de cada property presente. Devolve o erro, ou nulo.
create or replace function painel._check_data(s jsonb, d jsonb) returns text
language plpgsql immutable as $fn$
declare k text; prop jsonb;
begin
  if s is null or jsonb_typeof(s) <> 'object' then return null; end if;
  if s ? 'type' and not painel._json_has_type(d, s->'type') then
    return format('o registro deve ser do tipo %s (recebido: %s)', s->>'type', jsonb_typeof(d));
  end if;
  if jsonb_typeof(d) = 'object' then
    if s ? 'required' then
      for k in select jsonb_array_elements_text(s->'required') loop
        if not (d ? k) then return format('campo obrigatório ausente: "%s"', k); end if;
      end loop;
    end if;
    if jsonb_typeof(s->'properties') = 'object' then
      for k, prop in select key, value from jsonb_each(s->'properties') loop
        if (d ? k) and (prop ? 'type') and not painel._json_has_type(d->k, prop->'type') then
          return format('o campo "%s" deve ser do tipo %s (recebido: %s)', k, prop->>'type', jsonb_typeof(d->k));
        end if;
      end loop;
    end if;
  end if;
  return null;
end $fn$;

-- ---------------------------------------------------------------- 4. projetos
-- {slug (obrigatório), name, kind (internal|product|client), status (active|paused|archived), summary, repo_url,
--  drive_folder_id, metadata}. Cria ou atualiza só os campos enviados. metadata é mesclada (chave null remove).
create or replace function painel.upsert_project(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_slug text := p->>'slug'; v_id uuid; v_new boolean;
begin
  perform painel._need_object(p);
  if not painel._slug_ok(v_slug) then
    raise exception 'slug_invalido: "slug" deve estar em kebab-case (a-z, 0-9 e hífen, até 63 caracteres)' using errcode = '22023';
  end if;
  if p ? 'kind' and not (coalesce(p->>'kind', '') = any (array['internal', 'product', 'client'])) then
    raise exception 'kind_invalido: projeto aceita internal, product ou client' using errcode = '22023';
  end if;
  if p ? 'status' and not (coalesce(p->>'status', '') = any (array['active', 'paused', 'archived'])) then
    raise exception 'status_invalido: projeto aceita active, paused ou archived' using errcode = '22023';
  end if;
  perform painel._need_meta(p->'metadata');

  insert into painel.projects (slug, name, kind, status, summary, repo_url, drive_folder_id, metadata)
  values (v_slug, coalesce(nullif(p->>'name', ''), v_slug), coalesce(p->>'kind', 'internal'), coalesce(p->>'status', 'active'),
          p->>'summary', p->>'repo_url', p->>'drive_folder_id',
          jsonb_strip_nulls(coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb)))
  on conflict (slug) do update set
    name            = case when nullif(p->>'name', '') is not null then p->>'name' else painel.projects.name end,
    kind            = case when p ? 'kind' then p->>'kind' else painel.projects.kind end,
    status          = case when p ? 'status' then p->>'status' else painel.projects.status end,
    summary         = case when p ? 'summary' then p->>'summary' else painel.projects.summary end,
    repo_url        = case when p ? 'repo_url' then p->>'repo_url' else painel.projects.repo_url end,
    drive_folder_id = case when p ? 'drive_folder_id' then p->>'drive_folder_id' else painel.projects.drive_folder_id end,
    metadata        = case when p ? 'metadata'
                           then jsonb_strip_nulls(painel.projects.metadata || coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb))
                           else painel.projects.metadata end
  returning id, (xmax = 0) into v_id, v_new;
  return jsonb_build_object('id', v_id, 'slug', v_slug, 'action', case when v_new then 'created' else 'updated' end);
end $fn$;

-- {status, kind, limit (1-200, padrão 50), cursor}
create or replace function painel.list_projects(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_limit int; v_ts timestamptz; v_cid uuid; v_out jsonb;
begin
  perform painel._need_object(p);
  v_limit := painel._limit(p);
  select c.ts, c.id into v_ts, v_cid from painel._cursor_parse(p->>'cursor') c;
  with page as (
    select pr.* from painel.projects pr
    where (p->>'status' is null or pr.status = p->>'status')
      and (p->>'kind' is null or pr.kind = p->>'kind')
      and (v_ts is null or (pr.created_at, pr.id) > (v_ts, v_cid))
    order by pr.created_at, pr.id
    limit v_limit + 1
  ), numbered as (
    select page.*, row_number() over (order by page.created_at, page.id) as rn from page
  )
  select jsonb_build_object(
    'items', coalesce(jsonb_agg(jsonb_build_object(
        'id', n.id, 'slug', n.slug, 'name', n.name, 'kind', n.kind, 'status', n.status, 'summary', n.summary,
        'repo_url', n.repo_url, 'drive_folder_id', n.drive_folder_id, 'metadata', n.metadata,
        'created_at', n.created_at, 'updated_at', n.updated_at) order by n.rn) filter (where n.rn <= v_limit), '[]'::jsonb),
    'next_cursor', (select painel._cursor_make(x.created_at, x.id) from numbered x
                    where x.rn = v_limit and (select count(*) from numbered) > v_limit))
  into v_out from numbered n;
  return v_out;
end $fn$;

-- ---------------------------------------------------------------- 5. demandas
-- {project (slug), slug (opcional: se faltar, vem do título), id (atualiza por id), title, concept, description_md,
--  status (open|in_progress|blocked|done|canceled), priority (1-5), created_by, metadata}
create or replace function painel.upsert_demand(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_project uuid; v_id uuid; v_slug text; v_new boolean := false;
begin
  perform painel._need_object(p);
  if p ? 'status' and not (coalesce(p->>'status', '') = any (array['open', 'in_progress', 'blocked', 'done', 'canceled'])) then
    raise exception 'status_invalido: demanda aceita open, in_progress, blocked, done ou canceled' using errcode = '22023';
  end if;
  perform painel._need_int(p, 'priority', 1, 5);
  perform painel._need_meta(p->'metadata');

  if nullif(p->>'id', '') is not null then
    begin
      v_id := (p->>'id')::uuid;
    exception when others then
      raise exception 'id_invalido: "id" deve ser um UUID' using errcode = '22023';
    end;
    select d.project_id, d.slug into v_project, v_slug from painel.demands d where d.id = v_id;
    if v_project is null then
      raise exception 'demanda_nao_encontrada: não há demanda com o id %', v_id using errcode = 'PT404';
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
    select d.id into v_id from painel.demands d where d.project_id = v_project and d.slug = v_slug;
  end if;

  if v_id is null then
    if coalesce(p->>'title', '') = '' then
      raise exception 'titulo_obrigatorio: ao criar uma demanda, informe "title"' using errcode = '22023';
    end if;
    insert into painel.demands (project_id, slug, title, concept, description_md, status, priority, created_by, metadata)
    values (v_project, v_slug, p->>'title', p->>'concept', p->>'description_md', coalesce(p->>'status', 'open'),
            coalesce((p->>'priority')::smallint, 3), coalesce(nullif(p->>'created_by', ''), 'agent'),
            jsonb_strip_nulls(coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb)))
    on conflict (project_id, slug) do nothing
    returning id into v_id;
    v_new := v_id is not null;
    if v_id is null then
      select d.id into v_id from painel.demands d where d.project_id = v_project and d.slug = v_slug;
    end if;
  end if;

  if not v_new then
    update painel.demands set
      title          = case when nullif(p->>'title', '') is not null then p->>'title' else title end,
      concept        = case when p ? 'concept' then p->>'concept' else concept end,
      description_md = case when p ? 'description_md' then p->>'description_md' else description_md end,
      status         = case when p ? 'status' then p->>'status' else status end,
      priority       = case when p ? 'priority' then (p->>'priority')::smallint else priority end,
      metadata       = case when p ? 'metadata'
                            then jsonb_strip_nulls(metadata || coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb))
                            else metadata end
    where id = v_id;
  end if;
  return jsonb_build_object('id', v_id, 'slug', v_slug, 'action', case when v_new then 'created' else 'updated' end);
end $fn$;

-- {project (slug), status (texto ou lista), limit, cursor}
create or replace function painel.list_demands(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_limit int; v_ts timestamptz; v_cid uuid; v_out jsonb; v_project uuid; v_status text[];
begin
  perform painel._need_object(p);
  v_limit := painel._limit(p);
  select c.ts, c.id into v_ts, v_cid from painel._cursor_parse(p->>'cursor') c;
  if nullif(p->>'project', '') is not null then v_project := painel._project_id(p->>'project'); end if;
  v_status := case jsonb_typeof(p->'status')
                when 'string' then array[p->>'status']
                when 'array' then array(select jsonb_array_elements_text(p->'status')) end;
  with page as (
    select d.* from painel.demands d
    where (v_project is null or d.project_id = v_project)
      and (v_status is null or d.status = any (v_status))
      and (v_ts is null or (d.created_at, d.id) > (v_ts, v_cid))
    order by d.created_at, d.id
    limit v_limit + 1
  ), numbered as (
    select page.*, row_number() over (order by page.created_at, page.id) as rn from page
  )
  select jsonb_build_object(
    'items', coalesce(jsonb_agg(jsonb_build_object(
        'id', n.id, 'slug', n.slug, 'project', pr.slug, 'title', n.title, 'concept', n.concept,
        'description_md', n.description_md, 'status', n.status, 'priority', n.priority, 'created_by', n.created_by,
        'metadata', n.metadata, 'created_at', n.created_at, 'updated_at', n.updated_at) order by n.rn) filter (where n.rn <= v_limit), '[]'::jsonb),
    'next_cursor', (select painel._cursor_make(x.created_at, x.id) from numbered x
                    where x.rn = v_limit and (select count(*) from numbered) > v_limit))
  into v_out from numbered n join painel.projects pr on pr.id = n.project_id;
  return v_out;
end $fn$;

-- ---------------------------------------------------------------- 6. tarefas
-- {project (slug), slug (opcional: se faltar, vem do título), id (atualiza por id), demand (slug da demanda) ou demand_id,
--  parent (slug de outra tarefa do projeto) ou parent_id, title, description_md, status, priority (1-5),
--  assignee (slug do agente), branch, ref_commit, acceptance (array), budget_hint (objeto), tags (array), source,
--  progress (0-100), metadata}. Título igual no mesmo projeto = mesma tarefa (quando não há slug).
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
  if p ? 'acceptance' and jsonb_typeof(p->'acceptance') <> 'array' then
    raise exception 'acceptance_invalido: acceptance deve ser um array' using errcode = '22023';
  end if;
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

-- {project (slug), demand (slug), status (texto ou lista), assignee (slug do agente), tag, q (texto no título),
--  limit (1-200, padrão 50), cursor}
create or replace function painel.list_tasks(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_limit int; v_ts timestamptz; v_cid uuid; v_out jsonb;
  v_project uuid; v_demand uuid; v_assignee uuid; v_status text[]; v_tag text := nullif(p->>'tag', ''); v_q text := nullif(p->>'q', '');
begin
  perform painel._need_object(p);
  v_limit := painel._limit(p);
  select c.ts, c.id into v_ts, v_cid from painel._cursor_parse(p->>'cursor') c;
  if nullif(p->>'project', '') is not null then v_project := painel._project_id(p->>'project'); end if;
  if nullif(p->>'demand', '') is not null then
    if v_project is null then
      raise exception 'projeto_obrigatorio: para filtrar por demanda, informe também "project"' using errcode = '22023';
    end if;
    select d.id into v_demand from painel.demands d where d.project_id = v_project and d.slug = p->>'demand';
    if v_demand is null then
      raise exception 'demanda_nao_encontrada: a demanda "%" não existe no projeto', p->>'demand' using errcode = 'PT404';
    end if;
  end if;
  if nullif(p->>'assignee', '') is not null then
    select a.id into v_assignee from painel.agents a where a.slug = p->>'assignee';
    if v_assignee is null then
      raise exception 'agente_nao_encontrado: o agente "%" não existe', p->>'assignee' using errcode = 'PT404';
    end if;
  end if;
  v_status := case jsonb_typeof(p->'status')
                when 'string' then array[p->>'status']
                when 'array' then array(select jsonb_array_elements_text(p->'status')) end;
  with page as (
    select t.* from painel.tasks t
    where (v_project is null or t.project_id = v_project)
      and (v_demand is null or t.demand_id = v_demand)
      and (v_assignee is null or t.assignee_agent_id = v_assignee)
      and (v_status is null or t.status = any (v_status))
      and (v_tag is null or t.tags @> array[v_tag])
      and (v_q is null or t.title ilike '%' || replace(replace(v_q, '%', ''), '_', '') || '%')
      and (v_ts is null or (t.created_at, t.id) > (v_ts, v_cid))
    order by t.created_at, t.id
    limit v_limit + 1
  ), numbered as (
    select page.*, row_number() over (order by page.created_at, page.id) as rn from page
  )
  select jsonb_build_object(
    'items', coalesce(jsonb_agg(jsonb_build_object(
        'id', n.id, 'slug', n.slug, 'project', pr.slug, 'demand', dm.slug, 'demand_id', n.demand_id, 'parent_id', n.parent_id,
        'title', n.title, 'description_md', n.description_md, 'status', n.status, 'priority', n.priority,
        'assignee', ag.slug, 'branch', n.branch, 'ref_commit', n.ref_commit, 'acceptance', n.acceptance,
        'budget_hint', n.budget_hint, 'tags', to_jsonb(n.tags), 'source', n.source, 'progress', n.progress,
        'metadata', n.metadata, 'created_at', n.created_at, 'updated_at', n.updated_at,
        'started_at', n.started_at, 'completed_at', n.completed_at) order by n.rn) filter (where n.rn <= v_limit), '[]'::jsonb),
    'next_cursor', (select painel._cursor_make(x.created_at, x.id) from numbered x
                    where x.rn = v_limit and (select count(*) from numbered) > v_limit))
  into v_out
  from numbered n
  join painel.projects pr on pr.id = n.project_id
  left join painel.demands dm on dm.id = n.demand_id
  left join painel.agents ag on ag.id = n.assignee_agent_id;
  return v_out;
end $fn$;

-- ---------------------------------------------------------------- 7. coleções (tabelas flexíveis)
-- {slug (kebab-case, obrigatório), title, description, json_schema (objeto; null remove), project (slug; null desliga),
--  created_by}. json_schema leve: type, required e properties.*.type. Registros já gravados não são revalidados.
create or replace function painel.upsert_collection(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_slug text := p->>'slug'; v_project uuid; v_msg text; v_id uuid; v_new boolean;
begin
  perform painel._need_object(p);
  if not painel._slug_ok(v_slug) then
    raise exception 'slug_invalido: "slug" deve estar em kebab-case (a-z, 0-9 e hífen, até 63 caracteres)' using errcode = '22023';
  end if;
  if p ? 'json_schema' then
    v_msg := painel._check_schema_shape(p->'json_schema');
    if v_msg is not null then
      raise exception 'json_schema_invalido: %', v_msg using errcode = '22023';
    end if;
  end if;
  if nullif(p->>'project', '') is not null then v_project := painel._project_id(p->>'project'); end if;

  insert into painel.collections (slug, title, description, json_schema, project_id, created_by)
  values (v_slug, coalesce(nullif(p->>'title', ''), v_slug), p->>'description',
          nullif(p->'json_schema', 'null'::jsonb), v_project, coalesce(nullif(p->>'created_by', ''), 'agent'))
  on conflict (slug) do update set
    title       = case when nullif(p->>'title', '') is not null then p->>'title' else painel.collections.title end,
    description = case when p ? 'description' then p->>'description' else painel.collections.description end,
    json_schema = case when p ? 'json_schema' then nullif(p->'json_schema', 'null'::jsonb) else painel.collections.json_schema end,
    project_id  = case when p ? 'project' then v_project else painel.collections.project_id end
  returning id, (xmax = 0) into v_id, v_new;
  return jsonb_build_object('id', v_id, 'slug', v_slug, 'action', case when v_new then 'created' else 'updated' end);
end $fn$;

-- {slug, project (slug), limit, cursor}
create or replace function painel.list_collections(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_limit int; v_ts timestamptz; v_cid uuid; v_out jsonb; v_project uuid; v_slug text := nullif(p->>'slug', '');
begin
  perform painel._need_object(p);
  v_limit := painel._limit(p);
  select c.ts, c.id into v_ts, v_cid from painel._cursor_parse(p->>'cursor') c;
  if nullif(p->>'project', '') is not null then v_project := painel._project_id(p->>'project'); end if;
  with page as (
    select c.* from painel.collections c
    where (v_project is null or c.project_id = v_project)
      and (v_slug is null or c.slug = v_slug)
      and (v_ts is null or (c.created_at, c.id) > (v_ts, v_cid))
    order by c.created_at, c.id
    limit v_limit + 1
  ), numbered as (
    select page.*, row_number() over (order by page.created_at, page.id) as rn from page
  )
  select jsonb_build_object(
    'items', coalesce(jsonb_agg(jsonb_build_object(
        'id', n.id, 'slug', n.slug, 'title', n.title, 'description', n.description, 'json_schema', n.json_schema,
        'project', pr.slug, 'created_by', n.created_by,
        'records', (select count(*) from painel.records r where r.collection_id = n.id and r.deleted_at is null),
        'created_at', n.created_at, 'updated_at', n.updated_at) order by n.rn) filter (where n.rn <= v_limit), '[]'::jsonb),
    'next_cursor', (select painel._cursor_make(x.created_at, x.id) from numbered x
                    where x.rn = v_limit and (select count(*) from numbered) > v_limit))
  into v_out from numbered n left join painel.projects pr on pr.id = n.project_id;
  return v_out;
end $fn$;

-- ---------------------------------------------------------------- 8. registros
-- {collection (slug), records: [{key?, data, tags?}] (até 200), merge (padrão false: data substitui; true: mescla no topo),
--  auto_create (cria a coleção se faltar), created_by}. Com key: upsert por (coleção, key) e reativa registro apagado.
-- Sem key: sempre insere. Cada item é aceito ou recusado sozinho (como ingest_events).
create or replace function painel.put_records(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_slug text := p->>'collection'; v_coll uuid; v_schema jsonb; v_by text; v_merge boolean := false;
  v_item jsonb; v_idx int := 0; v_key text; v_data jsonb; v_tags text[]; v_final jsonb; v_msg text;
  v_old_id uuid; v_old_data jsonb; v_id uuid; v_action text;
  v_created int := 0; v_updated int := 0; v_rej jsonb := '[]'::jsonb; v_items jsonb := '[]'::jsonb;
begin
  perform painel._need_object(p);
  if not painel._slug_ok(v_slug) then
    raise exception 'colecao_obrigatoria: informe o slug da coleção no campo "collection"' using errcode = '22023';
  end if;
  if jsonb_typeof(p->'records') is distinct from 'array' then
    raise exception 'esperado_array: "records" deve ser um array de {key?, data, tags?}' using errcode = '22023';
  end if;
  if jsonb_array_length(p->'records') > 200 then
    raise exception 'lote_grande_demais: no máximo 200 registros por chamada' using errcode = '22023';
  end if;
  if p ? 'merge' then
    if jsonb_typeof(p->'merge') <> 'boolean' then
      raise exception 'merge_invalido: "merge" deve ser true ou false' using errcode = '22023';
    end if;
    v_merge := (p->>'merge')::boolean;
  end if;
  v_by := coalesce(nullif(p->>'created_by', ''), 'agent');

  select c.id, c.json_schema into v_coll, v_schema from painel.collections c where c.slug = v_slug;
  if v_coll is null then
    if p ? 'auto_create' and jsonb_typeof(p->'auto_create') = 'boolean' and (p->>'auto_create')::boolean then
      insert into painel.collections (slug, title, created_by) values (v_slug, v_slug, v_by)
      on conflict (slug) do update set slug = excluded.slug
      returning id, json_schema into v_coll, v_schema;
    else
      raise exception 'colecao_nao_encontrada: a coleção "%" não existe; crie com upsert_collection (ou envie auto_create: true)', v_slug using errcode = 'PT404';
    end if;
  end if;

  for v_item in select value from jsonb_array_elements(p->'records') loop
    v_key := null; v_old_id := null; v_old_data := null; v_action := null;
    begin
      if jsonb_typeof(v_item) <> 'object' then
        raise exception 'registro_invalido: cada item deve ser um objeto {key?, data, tags?}';
      end if;
      if v_item ? 'key' and jsonb_typeof(v_item->'key') <> 'null' then
        if jsonb_typeof(v_item->'key') <> 'string' or length(v_item->>'key') not between 1 and 200 then
          raise exception 'key_invalida: "key" deve ser um texto de 1 a 200 caracteres';
        end if;
        v_key := v_item->>'key';
      end if;
      v_data := v_item->'data';
      if v_data is null or jsonb_typeof(v_data) = 'null' then
        raise exception 'data_obrigatorio: informe "data" em cada registro';
      end if;
      if length(v_data::text) > 1000000 then
        raise exception 'data_grande_demais: máximo de 1 MB por registro (arquivo vai para bucket; mídia pesada, para o Drive)';
      end if;
      v_tags := case when v_item ? 'tags' then painel._tags(v_item->'tags') end;

      if v_key is not null then
        select r.id, r.data into v_old_id, v_old_data from painel.records r
        where r.collection_id = v_coll and r.key = v_key for update;
      end if;
      v_final := case when v_merge and v_old_id is not null and jsonb_typeof(v_old_data) = 'object' and jsonb_typeof(v_data) = 'object'
                       then v_old_data || v_data else v_data end;
      v_msg := painel._check_data(v_schema, v_final);
      if v_msg is not null then
        raise exception 'data_invalido: %', v_msg;
      end if;

      if v_old_id is null then
        insert into painel.records (collection_id, key, data, tags, created_by)
        values (v_coll, v_key, v_final, coalesce(v_tags, '{}'), v_by) returning id into v_id;
        v_action := 'created';
      else
        update painel.records set data = v_final, tags = coalesce(v_tags, tags), deleted_at = null where id = v_old_id;
        v_id := v_old_id;
        v_action := 'updated';
      end if;
      if v_action = 'created' then v_created := v_created + 1; else v_updated := v_updated + 1; end if;
      v_items := v_items || jsonb_build_array(jsonb_build_object('index', v_idx, 'id', v_id, 'key', v_key, 'action', v_action));
    exception when others then
      v_rej := v_rej || jsonb_build_array(jsonb_build_object('index', v_idx, 'key', v_key, 'reason', sqlerrm));
    end;
    v_idx := v_idx + 1;
  end loop;
  return jsonb_build_object('accepted', v_created + v_updated, 'created', v_created, 'updated', v_updated,
                            'rejected', v_rej, 'items', v_items);
end $fn$;

-- {collection (slug), key, tags (todas), contains (objeto: data @> contains), include_deleted, order (asc|desc),
--  limit (1-200, padrão 50), cursor}. Ordena por criação. Sem key nem filtro: página da coleção toda.
create or replace function painel.query_records(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_slug text := p->>'collection'; v_coll uuid; v_limit int; v_ts timestamptz; v_cid uuid; v_desc boolean;
  v_tags text[]; v_contains jsonb; v_key text := nullif(p->>'key', ''); v_incl boolean := false; v_out jsonb;
  v_op text; v_dir text;
begin
  perform painel._need_object(p);
  if not painel._slug_ok(v_slug) then
    raise exception 'colecao_obrigatoria: informe o slug da coleção no campo "collection"' using errcode = '22023';
  end if;
  select c.id into v_coll from painel.collections c where c.slug = v_slug;
  if v_coll is null then
    raise exception 'colecao_nao_encontrada: a coleção "%" não existe', v_slug using errcode = 'PT404';
  end if;
  v_limit := painel._limit(p);
  select c.ts, c.id into v_ts, v_cid from painel._cursor_parse(p->>'cursor') c;
  if p ? 'order' and not (lower(coalesce(p->>'order', '')) = any (array['asc', 'desc'])) then
    raise exception 'order_invalido: order deve ser asc ou desc' using errcode = '22023';
  end if;
  v_desc := lower(coalesce(p->>'order', 'asc')) = 'desc';
  if p ? 'tags' then v_tags := painel._tags(p->'tags'); end if;
  if p ? 'contains' then
    if jsonb_typeof(p->'contains') <> 'object' then
      raise exception 'contains_invalido: contains deve ser um objeto JSON' using errcode = '22023';
    end if;
    v_contains := p->'contains';
  end if;
  if p ? 'include_deleted' then
    if jsonb_typeof(p->'include_deleted') <> 'boolean' then
      raise exception 'include_deleted_invalido: deve ser true ou false' using errcode = '22023';
    end if;
    v_incl := (p->>'include_deleted')::boolean;
  end if;
  v_op := case when v_desc then '<' else '>' end;
  v_dir := case when v_desc then 'desc' else 'asc' end;

  execute format($q$
    with page as (
      select r.id, r.key, r.data, r.tags, r.created_by, r.created_at, r.updated_at, r.deleted_at
      from painel.records r
      where r.collection_id = $1
        and ($2 or r.deleted_at is null)
        and ($3::text is null or r.key = $3)
        and ($4::text[] is null or r.tags @> $4)
        and ($5::jsonb is null or r.data @> $5)
        and ($6::timestamptz is null or (r.created_at, r.id) %1$s ($6, $7))
      order by r.created_at %2$s, r.id %2$s
      limit $8 + 1
    ), numbered as (
      select page.*, row_number() over (order by page.created_at %2$s, page.id %2$s) as rn from page
    )
    select jsonb_build_object(
      'collection', $9::text,
      'items', coalesce(jsonb_agg(jsonb_build_object(
          'id', n.id, 'key', n.key, 'data', n.data, 'tags', to_jsonb(n.tags), 'created_by', n.created_by,
          'created_at', n.created_at, 'updated_at', n.updated_at, 'deleted_at', n.deleted_at) order by n.rn)
          filter (where n.rn <= $8), '[]'::jsonb),
      'next_cursor', (select painel._cursor_make(x.created_at, x.id) from numbered x
                      where x.rn = $8 and (select count(*) from numbered) > $8))
    from numbered n$q$, v_op, v_dir)
  into v_out using v_coll, v_incl, v_key, v_tags, v_contains, v_ts, v_cid, v_limit, v_slug;
  return v_out;
end $fn$;

-- {collection (slug), key ou id}. Apagado lógico e idempotente: devolve action = deleted ou already_deleted.
create or replace function painel.delete_record(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_slug text := p->>'collection'; v_coll uuid; v_key text := nullif(p->>'key', ''); v_rid uuid;
  v_id uuid; v_found_key text; v_deleted timestamptz;
begin
  perform painel._need_object(p);
  if not painel._slug_ok(v_slug) then
    raise exception 'colecao_obrigatoria: informe o slug da coleção no campo "collection"' using errcode = '22023';
  end if;
  if v_key is null and nullif(p->>'id', '') is null then
    raise exception 'key_ou_id_obrigatorio: informe "key" ou "id" do registro' using errcode = '22023';
  end if;
  if nullif(p->>'id', '') is not null then
    begin
      v_rid := (p->>'id')::uuid;
    exception when others then
      raise exception 'id_invalido: "id" deve ser um UUID' using errcode = '22023';
    end;
  end if;
  select c.id into v_coll from painel.collections c where c.slug = v_slug;
  if v_coll is null then
    raise exception 'colecao_nao_encontrada: a coleção "%" não existe', v_slug using errcode = 'PT404';
  end if;
  select r.id, r.key, r.deleted_at into v_id, v_found_key, v_deleted from painel.records r
  where r.collection_id = v_coll and ((v_rid is not null and r.id = v_rid) or (v_rid is null and r.key = v_key)) for update;
  if v_id is null then
    raise exception 'registro_nao_encontrado: não há registro com essa chave ou id na coleção "%"', v_slug using errcode = 'PT404';
  end if;
  if v_deleted is not null then
    return jsonb_build_object('id', v_id, 'key', v_found_key, 'action', 'already_deleted');
  end if;
  update painel.records set deleted_at = now() where id = v_id;
  return jsonb_build_object('id', v_id, 'key', v_found_key, 'action', 'deleted');
end $fn$;

-- ---------------------------------------------------------------- 9. permissões
-- Auxiliares: só o dono executa (as funções SECURITY DEFINER acima rodam como dono).
do $perm$
declare f record;
begin
  for f in select p.oid::regprocedure as sig
           from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'painel' and p.proname like E'\\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role', f.sig);
  end loop;
end $perm$;

-- Funções de uso rápido: só service_role executa. (Não se usa "revoke ... on all functions": isso tiraria os grants do 01b.)
revoke all on function
  painel.upsert_project(jsonb), painel.list_projects(jsonb),
  painel.upsert_demand(jsonb), painel.list_demands(jsonb),
  painel.upsert_task(jsonb), painel.list_tasks(jsonb),
  painel.upsert_collection(jsonb), painel.list_collections(jsonb),
  painel.put_records(jsonb), painel.query_records(jsonb), painel.delete_record(jsonb)
from public, anon, authenticated, service_role;
grant execute on function
  painel.upsert_project(jsonb), painel.list_projects(jsonb),
  painel.upsert_demand(jsonb), painel.list_demands(jsonb),
  painel.upsert_task(jsonb), painel.list_tasks(jsonb),
  painel.upsert_collection(jsonb), painel.list_collections(jsonb),
  painel.put_records(jsonb), painel.query_records(jsonb), painel.delete_record(jsonb)
to service_role;
