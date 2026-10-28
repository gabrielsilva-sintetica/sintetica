-- Clientes, CRM e rotinas do Vega (migration ADITIVA; branch feat/painel-clientes-crm, pedido do Gabriel em 2026-10-28).
-- Não altera tabela nem função existente: só cria tabelas novas, a coluna projects.client_id, funções novas e gatilhos.
--
-- Modelo
--   * clients            = a empresa (cliente atual ou prospect do CRM). Contexto, escopo e pesquisa em MD, pasta do Drive,
--                          repositórios, contatos. O Vega mantém (vega_synced_at / drive_synced_at).
--   * projects.client_id = projeto (trabalho) de um cliente. As tarefas que o Vega executa para o cliente são as
--                          painel.tasks desses projetos: a tela Carteira lê dali, sem duplicar nada.
--   * crm_deals          = negócio na esteira do CRM: inbound (Entrada) -> contacted (Em contato) -> follow_up (Follow-up)
--                          -> proposal (Em proposta) -> closed (Fechado: outcome won|lost). Temperatura cold|warm|hot
--                          (frio, morno, quente), prioridade 1-5, ticket em centavos de real.
--   * client_activities  = tarefas do CRM, notas, reuniões, leituras do Drive e do repositório, pesquisas do Vega.
--                          `key` natural (única por cliente) torna a gravação do Vega idempotente.
--   * vega_routines      = rotinas que a painel-api dispara sozinha: abre uma conversa com nome e descrição (regra R12)
--                          e manda o pedido ao Vega. Horário em America/Sao_Paulo.
--
-- Segurança: mesmo padrão das outras tabelas (RLS ligada, sem policy, sem privilégio de papel). Funções SECURITY DEFINER
-- com search_path fixo e EXECUTE só para service_role (o Grok chama por RPC: POST /rest/v1/rpc/<função> {"p": {...}}).
-- Erros: "<codigo>: <texto em PT-BR>"; validação = 22023 (HTTP 400), não encontrado = PT404 (HTTP 404).

set search_path = painel, public;

-- ---------------------------------------------------------------- 1. tabelas
create table if not exists painel.clients (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{0,62}$'),
  name            text not null,
  status          text not null default 'prospect' check (status in ('prospect','active','paused','former')),
  segment         text,                                   -- setor (varejo de moda, hotelaria, segurança...)
  website         text,
  summary         text,                                   -- uma ou duas frases
  context_md      text,                                   -- andamento consolidado (o Vega atualiza)
  scope_md        text,                                   -- escopo de execução: o que fazemos ou vamos fazer
  research_md     text,                                   -- pesquisa sobre a empresa (o Vega atualiza)
  contacts        jsonb not null default '[]'::jsonb check (jsonb_typeof(contacts) = 'array'),
  drive_folder_id text,
  repos           text[] not null default '{}',           -- "dono/repo" do GitHub
  tags            text[] not null default '{}',
  metadata        jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  vega_synced_at  timestamptz,                            -- última vez que o Vega revisou o cliente
  drive_synced_at timestamptz,                            -- até quando a pasta do Drive já foi lida
  created_by      text not null default 'human',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table painel.projects add column if not exists client_id uuid references painel.clients(id) on delete set null;
create index if not exists projects_client_idx on painel.projects (client_id);

create table if not exists painel.crm_deals (
  id               uuid primary key default gen_random_uuid(),
  client_id        uuid not null references painel.clients(id) on delete cascade,
  slug             text not null check (slug ~ '^[a-z0-9][a-z0-9-]{0,62}$'),
  title            text not null,
  stage            text not null default 'inbound' check (stage in ('inbound','contacted','follow_up','proposal','closed')),
  outcome          text not null default 'open' check (outcome in ('open','won','lost')),
  temperature      text not null default 'cold' check (temperature in ('cold','warm','hot')),
  priority         smallint not null default 3 check (priority between 1 and 5),
  ticket_cents     bigint check (ticket_cents is null or ticket_cents >= 0),
  ticket_kind      text not null default 'one_off' check (ticket_kind in ('one_off','monthly','yearly')),
  offer_md         text,                                  -- o que vamos oferecer
  pains_md         text,                                  -- dores do cliente
  next_step        text,
  next_step_at     timestamptz,
  owner            text,                                  -- quem conduz (Gabriel, Bruno...)
  source           text,                                  -- origem (indicação, parceria...)
  position         double precision not null default 0,   -- ordem dentro da coluna
  metadata         jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  stage_changed_at timestamptz not null default now(),
  closed_at        timestamptz,
  archived_at      timestamptz,
  created_by       text not null default 'human',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (client_id, slug)
);
create index if not exists crm_deals_stage_idx on painel.crm_deals (stage, position) where archived_at is null;

create table if not exists painel.client_activities (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references painel.clients(id) on delete cascade,
  deal_id     uuid references painel.crm_deals(id) on delete set null,
  key         text check (key is null or length(key) between 1 and 200),
  kind        text not null default 'note'
              check (kind in ('task','note','meeting','call','email','research','drive','repo','proposal','vega')),
  title       text not null,
  body_md     text,
  due_at      timestamptz,
  done_at     timestamptz,
  source_url  text,
  created_by  text not null default 'human',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz,                                -- apagado lógico
  unique (client_id, key)
);
create index if not exists client_activities_client_idx on painel.client_activities (client_id, created_at desc) where deleted_at is null;

create table if not exists painel.vega_routines (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{0,62}$'),
  title          text not null,                           -- nome da conversa que a rotina abre (R12)
  description    text not null,                           -- descrição de execução (R12)
  prompt         text not null,                           -- o pedido que o Vega recebe
  cadence        text not null default 'daily' check (cadence in ('hourly','daily','weekly')),
  at_time        time not null default '07:30',           -- horário de Brasília (no hourly vale só o minuto)
  weekday        smallint check (weekday is null or weekday between 0 and 6),   -- 0 = domingo; só no weekly
  enabled        boolean not null default true,
  next_run_at    timestamptz,
  last_run_at    timestamptz,
  last_status    text check (last_status is null or last_status in ('running','ok','error')),
  last_error     text,
  last_thread_id uuid references painel.chat_threads(id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create trigger trg_clients_updated           before update on painel.clients           for each row execute function painel.set_updated_at();
create trigger trg_crm_deals_updated         before update on painel.crm_deals         for each row execute function painel.set_updated_at();
create trigger trg_client_activities_updated before update on painel.client_activities for each row execute function painel.set_updated_at();
create trigger trg_vega_routines_updated     before update on painel.vega_routines     for each row execute function painel.set_updated_at();

-- aviso de mudança: a painel-api transforma em evento SSE "client" e as telas se atualizam sozinhas
create trigger trg_notify_clients           after insert or update on painel.clients           for each row execute function painel.notify_change();
create trigger trg_notify_crm_deals         after insert or update on painel.crm_deals         for each row execute function painel.notify_change();
create trigger trg_notify_client_activities after insert or update on painel.client_activities for each row execute function painel.notify_change();
create trigger trg_notify_vega_routines     after insert or update on painel.vega_routines     for each row execute function painel.notify_change();

alter table painel.clients           enable row level security;
alter table painel.crm_deals         enable row level security;
alter table painel.client_activities enable row level security;
alter table painel.vega_routines     enable row level security;
revoke all on painel.clients, painel.crm_deals, painel.client_activities, painel.vega_routines
  from public, anon, authenticated, service_role;

-- ---------------------------------------------------------------- 2. auxiliares (ninguém chama por RPC)
create or replace function painel._client_id(p_slug text) returns uuid
language plpgsql as $fn$
declare v uuid;
begin
  if coalesce(p_slug, '') = '' then
    raise exception 'cliente_obrigatorio: informe o slug do cliente no campo "client"' using errcode = '22023';
  end if;
  select id into v from painel.clients where slug = p_slug;
  if v is null then
    raise exception 'cliente_nao_encontrado: o cliente "%" não existe; crie com upsert_client', p_slug using errcode = 'PT404';
  end if;
  return v;
end $fn$;

-- texto opcional do JSON como timestamptz ("now" vale agora; null ou "" limpam)
create or replace function painel._ts_or_null(p jsonb, p_field text) returns timestamptz
language plpgsql stable as $fn$
begin
  if not (p ? p_field) or jsonb_typeof(p->p_field) = 'null' or coalesce(p->>p_field, '') = '' then return null; end if;
  if p->>p_field = 'now' then return now(); end if;
  begin
    return (p->>p_field)::timestamptz;
  exception when others then
    raise exception 'data_invalida: "%" deve ser uma data ISO 8601 (ex.: 2026-10-29T10:00:00-03:00)', p_field using errcode = '22023';
  end;
end $fn$;

-- lista de textos de um array JSON (repos), sem repetição
create or replace function painel._text_list(j jsonb, p_field text) returns text[]
language plpgsql immutable as $fn$
begin
  if j is null or jsonb_typeof(j) = 'null' then return '{}'; end if;
  if jsonb_typeof(j) <> 'array' or exists (select 1 from jsonb_array_elements(j) e where jsonb_typeof(e) <> 'string') then
    raise exception 'lista_invalida: "%" deve ser um array de textos', p_field using errcode = '22023';
  end if;
  return coalesce((select array_agg(t order by ord) from (
    select trim(e) t, min(ord) ord from jsonb_array_elements_text(j) with ordinality x(e, ord)
    where trim(e) <> '' group by trim(e)) s), '{}');
end $fn$;

-- próxima execução de uma rotina depois de p_from, no horário de Brasília
create or replace function painel._next_run(p_cadence text, p_at time, p_weekday smallint, p_from timestamptz default now())
returns timestamptz
language plpgsql stable as $fn$
declare v_local timestamp := p_from at time zone 'America/Sao_Paulo'; v_cand timestamp;
begin
  if p_cadence = 'hourly' then
    v_cand := date_trunc('hour', v_local) + make_interval(mins => extract(minute from p_at)::int);
    if v_cand <= v_local then v_cand := v_cand + interval '1 hour'; end if;
  elsif p_cadence = 'weekly' then
    v_cand := date_trunc('day', v_local) + p_at::interval;
    v_cand := v_cand + make_interval(days => ((coalesce(p_weekday, 1) - extract(dow from v_cand)::int + 7) % 7));
    if v_cand <= v_local then v_cand := v_cand + interval '7 days'; end if;
  else
    v_cand := date_trunc('day', v_local) + p_at::interval;
    if v_cand <= v_local then v_cand := v_cand + interval '1 day'; end if;
  end if;
  return v_cand at time zone 'America/Sao_Paulo';
end $fn$;

-- resumo de um cliente para listas (cartão da Carteira e do CRM)
create or replace function painel._client_card(c painel.clients) returns jsonb
language sql stable as $fn$
  select jsonb_build_object(
    'id', c.id, 'slug', c.slug, 'name', c.name, 'status', c.status, 'segment', c.segment, 'website', c.website,
    'summary', c.summary, 'drive_folder_id', c.drive_folder_id, 'repos', to_jsonb(c.repos), 'tags', to_jsonb(c.tags),
    'contacts', c.contacts, 'metadata', c.metadata,
    'vega_synced_at', c.vega_synced_at, 'drive_synced_at', c.drive_synced_at,
    'created_at', c.created_at, 'updated_at', c.updated_at,
    'projects', coalesce((select jsonb_agg(jsonb_build_object('slug', p.slug, 'name', p.name, 'status', p.status) order by p.name)
                            from painel.projects p where p.client_id = c.id), '[]'::jsonb),
    'tasks', (select jsonb_build_object(
                'total',   count(*) filter (where t.status <> 'canceled'),
                'done',    count(*) filter (where t.status = 'done'),
                'running', count(*) filter (where t.status = 'running'),
                'review',  count(*) filter (where t.status = 'review'),
                'blocked', count(*) filter (where t.status in ('blocked','failed')),
                'open',    count(*) filter (where t.status in ('backlog','ready')),
                'progress', coalesce(round(avg(case when t.status = 'done' then 100 else t.progress end)
                                           filter (where t.status <> 'canceled')), 0),
                'last_update', max(t.updated_at))
              from painel.tasks t join painel.projects p on p.id = t.project_id where p.client_id = c.id),
    'open_tasks', (select count(*) from painel.client_activities a
                    where a.client_id = c.id and a.kind = 'task' and a.done_at is null and a.deleted_at is null),
    'last_activity', (select jsonb_build_object('id', a.id, 'kind', a.kind, 'title', a.title, 'created_at', a.created_at,
                                                'created_by', a.created_by)
                        from painel.client_activities a where a.client_id = c.id and a.deleted_at is null
                       order by a.created_at desc limit 1),
    'deal', (select jsonb_build_object('id', d.id, 'slug', d.slug, 'title', d.title, 'stage', d.stage, 'outcome', d.outcome,
                                       'temperature', d.temperature, 'priority', d.priority, 'ticket_cents', d.ticket_cents,
                                       'ticket_kind', d.ticket_kind, 'next_step', d.next_step, 'next_step_at', d.next_step_at)
               from painel.crm_deals d where d.client_id = c.id and d.archived_at is null
              order by (d.outcome = 'open') desc, d.updated_at desc limit 1)
  )
$fn$;

-- ---------------------------------------------------------------- 3. clientes
-- {slug (ou name, de onde o slug sai), name, status (prospect|active|paused|former), segment, website, summary,
--  context_md, scope_md, research_md, contacts (array), drive_folder_id, repos (array de "dono/repo"), tags,
--  metadata (mesclada; chave null remove), synced (true = o Vega acabou de revisar: vega_synced_at = agora),
--  drive_synced_at (ISO ou "now"), created_by}. Só os campos enviados mudam.
create or replace function painel.upsert_client(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_slug text; v_id uuid; v_new boolean;
begin
  perform painel._need_object(p);
  v_slug := coalesce(nullif(p->>'slug', ''), painel._slugify(p->>'name'));
  if not painel._slug_ok(v_slug) then
    raise exception 'slug_invalido: informe "slug" em kebab-case ou um "name" de onde ele saia' using errcode = '22023';
  end if;
  if p ? 'status' and not (coalesce(p->>'status', '') = any (array['prospect','active','paused','former'])) then
    raise exception 'status_invalido: cliente aceita prospect, active, paused ou former' using errcode = '22023';
  end if;
  if p ? 'contacts' and jsonb_typeof(p->'contacts') not in ('array', 'null') then
    raise exception 'contatos_invalidos: "contacts" deve ser um array de objetos {name, role, email, phone, notes}' using errcode = '22023';
  end if;
  perform painel._need_meta(p->'metadata');

  insert into painel.clients (slug, name, status, segment, website, summary, context_md, scope_md, research_md, contacts,
                              drive_folder_id, repos, tags, metadata, vega_synced_at, drive_synced_at, created_by)
  values (v_slug, coalesce(nullif(p->>'name', ''), v_slug), coalesce(p->>'status', 'prospect'), p->>'segment', p->>'website',
          p->>'summary', p->>'context_md', p->>'scope_md', p->>'research_md',
          coalesce(nullif(p->'contacts', 'null'::jsonb), '[]'::jsonb), nullif(p->>'drive_folder_id', ''),
          painel._text_list(p->'repos', 'repos'), painel._tags(p->'tags'),
          jsonb_strip_nulls(coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb)),
          case when (p->>'synced')::boolean is true then now() end, painel._ts_or_null(p, 'drive_synced_at'),
          coalesce(nullif(p->>'created_by', ''), 'human'))
  on conflict (slug) do update set
    name            = case when nullif(p->>'name', '') is not null then p->>'name' else painel.clients.name end,
    status          = case when p ? 'status' then p->>'status' else painel.clients.status end,
    segment         = case when p ? 'segment' then p->>'segment' else painel.clients.segment end,
    website         = case when p ? 'website' then p->>'website' else painel.clients.website end,
    summary         = case when p ? 'summary' then p->>'summary' else painel.clients.summary end,
    context_md      = case when p ? 'context_md' then p->>'context_md' else painel.clients.context_md end,
    scope_md        = case when p ? 'scope_md' then p->>'scope_md' else painel.clients.scope_md end,
    research_md     = case when p ? 'research_md' then p->>'research_md' else painel.clients.research_md end,
    contacts        = case when p ? 'contacts' then coalesce(nullif(p->'contacts', 'null'::jsonb), '[]'::jsonb) else painel.clients.contacts end,
    drive_folder_id = case when p ? 'drive_folder_id' then nullif(p->>'drive_folder_id', '') else painel.clients.drive_folder_id end,
    repos           = case when p ? 'repos' then painel._text_list(p->'repos', 'repos') else painel.clients.repos end,
    tags            = case when p ? 'tags' then painel._tags(p->'tags') else painel.clients.tags end,
    metadata        = case when p ? 'metadata'
                           then jsonb_strip_nulls(painel.clients.metadata || coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb))
                           else painel.clients.metadata end,
    vega_synced_at  = case when (p->>'synced')::boolean is true then now() else painel.clients.vega_synced_at end,
    drive_synced_at = case when p ? 'drive_synced_at' then painel._ts_or_null(p, 'drive_synced_at') else painel.clients.drive_synced_at end
  returning id, (xmax = 0) into v_id, v_new;

  -- projetos ligados: {"projects": ["slug-a", "slug-b"]} liga projetos existentes a este cliente
  if p ? 'projects' then
    update painel.projects set client_id = v_id
     where slug = any (painel._text_list(p->'projects', 'projects'));
  end if;
  return jsonb_build_object('id', v_id, 'slug', v_slug, 'action', case when v_new then 'created' else 'updated' end);
end $fn$;

-- {status, q (busca em nome, resumo, setor), limit (padrão 200)}
create or replace function painel.list_clients(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_limit int; v_q text;
begin
  perform painel._need_object(p);
  v_limit := painel._limit(p, 200);
  v_q := nullif(trim(coalesce(p->>'q', '')), '');
  return jsonb_build_object('items', coalesce((
    select jsonb_agg(painel._client_card(c) order by (c.status = 'active') desc, c.name)
      from painel.clients c
     where c.id in (select x.id from painel.clients x
                     where (p->>'status' is null or x.status = p->>'status')
                       and (v_q is null or x.name ilike '%' || v_q || '%' or coalesce(x.summary, '') ilike '%' || v_q || '%'
                            or coalesce(x.segment, '') ilike '%' || v_q || '%')
                     order by x.name limit v_limit)), '[]'::jsonb));
end $fn$;

-- {slug} -> cliente completo: campos, projetos, negócios, atividades, tarefas, demandas, execuções e eventos recentes
create or replace function painel.get_client(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare c painel.clients; v_proj uuid[];
begin
  perform painel._need_object(p);
  select * into c from painel.clients where slug = p->>'slug';
  if c.id is null then
    raise exception 'cliente_nao_encontrado: o cliente "%" não existe', coalesce(p->>'slug', '') using errcode = 'PT404';
  end if;
  select coalesce(array_agg(id), '{}') into v_proj from painel.projects where client_id = c.id;
  return painel._client_card(c) || jsonb_build_object(
    'context_md', c.context_md, 'scope_md', c.scope_md, 'research_md', c.research_md,
    'deals', coalesce((select jsonb_agg(to_jsonb(d) - 'client_id' order by d.outcome = 'open' desc, d.updated_at desc)
                         from painel.crm_deals d where d.client_id = c.id and d.archived_at is null), '[]'::jsonb),
    'activities', coalesce((select jsonb_agg(jsonb_build_object(
                              'id', a.id, 'deal_id', a.deal_id, 'key', a.key, 'kind', a.kind, 'title', a.title,
                              'body_md', a.body_md, 'due_at', a.due_at, 'done_at', a.done_at, 'source_url', a.source_url,
                              'created_by', a.created_by, 'created_at', a.created_at, 'updated_at', a.updated_at)
                              order by a.created_at desc)
                              from (select * from painel.client_activities a
                                     where a.client_id = c.id and a.deleted_at is null
                                     order by a.created_at desc limit 150) a), '[]'::jsonb),
    'task_list', coalesce((select jsonb_agg(jsonb_build_object(
                             'id', t.id, 'slug', t.slug, 'title', t.title, 'status', t.status, 'priority', t.priority,
                             'progress', t.progress, 'project', pr.slug, 'demand_id', t.demand_id,
                             'assignee', ag.display_name, 'branch', t.branch, 'tags', to_jsonb(t.tags),
                             'description_md', left(t.description_md, 600),
                             'created_at', t.created_at, 'updated_at', t.updated_at, 'completed_at', t.completed_at)
                             order by t.updated_at desc)
                             from (select * from painel.tasks where project_id = any (v_proj)
                                   order by updated_at desc limit 300) t
                             join painel.projects pr on pr.id = t.project_id
                             left join painel.agents ag on ag.id = t.assignee_agent_id), '[]'::jsonb),
    'demands', coalesce((select jsonb_agg(jsonb_build_object(
                           'id', d.id, 'title', d.title, 'concept', d.concept, 'status', d.status, 'priority', d.priority,
                           'project', pr.slug, 'updated_at', d.updated_at) order by d.priority, d.updated_at desc)
                           from painel.demands d join painel.projects pr on pr.id = d.project_id
                          where d.project_id = any (v_proj)), '[]'::jsonb),
    'runs', coalesce((select jsonb_agg(jsonb_build_object(
                        'id', r.id, 'tool', r.tool, 'state', r.state, 'summary', r.summary, 'branch', r.branch,
                        'started_at', r.started_at, 'last_event_at', r.last_event_at, 'ended_at', r.ended_at)
                        order by r.started_at desc)
                        from (select * from painel.runs where project_id = any (v_proj)
                              order by started_at desc limit 20) r), '[]'::jsonb),
    'events', coalesce((select jsonb_agg(jsonb_build_object(
                          'id', e.id, 'type', e.type, 'severity', e.severity, 'summary', e.summary,
                          'occurred_at', e.occurred_at) order by e.occurred_at desc)
                          from (select * from painel.events where project_id = any (v_proj)
                                order by occurred_at desc limit 30) e), '[]'::jsonb)
  );
end $fn$;

-- ---------------------------------------------------------------- 4. CRM
-- {id (atualiza por id) | client (slug) + slug (ou title, de onde o slug sai), title, stage, outcome, temperature,
--  priority (1-5), ticket_cents, ticket_kind (one_off|monthly|yearly), offer_md, pains_md, next_step, next_step_at,
--  owner, source, position, metadata, archived (true arquiva, false desarquiva), created_by}
-- Ao entrar em "closed": closed_at = agora e, se não vier outcome, outcome = won; ganho promove o cliente prospect a active.
create or replace function painel.upsert_crm_deal(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare d painel.crm_deals; v_client uuid; v_slug text; v_new boolean := false; v_stage text; v_outcome text;
begin
  perform painel._need_object(p);
  if p ? 'stage' and not (coalesce(p->>'stage', '') = any (array['inbound','contacted','follow_up','proposal','closed'])) then
    raise exception 'etapa_invalida: stage aceita inbound, contacted, follow_up, proposal ou closed' using errcode = '22023';
  end if;
  if p ? 'outcome' and not (coalesce(p->>'outcome', '') = any (array['open','won','lost'])) then
    raise exception 'resultado_invalido: outcome aceita open, won ou lost' using errcode = '22023';
  end if;
  if p ? 'temperature' and not (coalesce(p->>'temperature', '') = any (array['cold','warm','hot'])) then
    raise exception 'temperatura_invalida: temperature aceita cold (frio), warm (morno) ou hot (quente)' using errcode = '22023';
  end if;
  if p ? 'ticket_kind' and not (coalesce(p->>'ticket_kind', '') = any (array['one_off','monthly','yearly'])) then
    raise exception 'ticket_invalido: ticket_kind aceita one_off, monthly ou yearly' using errcode = '22023';
  end if;
  if p ? 'ticket_cents' and jsonb_typeof(p->'ticket_cents') not in ('number', 'null') then
    raise exception 'ticket_invalido: ticket_cents é um inteiro em centavos (R$ 1.500,00 = 150000)' using errcode = '22023';
  end if;
  perform painel._need_int(p, 'priority', 1, 5);
  perform painel._need_meta(p->'metadata');

  if nullif(p->>'id', '') is not null then
    select * into d from painel.crm_deals where id = (p->>'id')::uuid for update;
    if d.id is null then
      raise exception 'negocio_nao_encontrado: o negócio "%" não existe', p->>'id' using errcode = 'PT404';
    end if;
  else
    v_client := painel._client_id(p->>'client');
    v_slug := coalesce(nullif(p->>'slug', ''), painel._slugify(p->>'title'));
    if not painel._slug_ok(v_slug) then
      raise exception 'slug_invalido: informe "slug" em kebab-case ou um "title" de onde ele saia' using errcode = '22023';
    end if;
    select * into d from painel.crm_deals where client_id = v_client and slug = v_slug for update;
    if d.id is null then
      v_new := true;
      v_stage := coalesce(p->>'stage', 'inbound');
      insert into painel.crm_deals (client_id, slug, title, stage, temperature, priority, position, created_by)
      values (v_client, v_slug, coalesce(nullif(p->>'title', ''), v_slug), v_stage,
              coalesce(p->>'temperature', 'cold'), coalesce((p->>'priority')::smallint, 3),
              coalesce((p->>'position')::float8,
                       (select coalesce(max(position), 0) + 1 from painel.crm_deals where stage = v_stage and archived_at is null)),
              coalesce(nullif(p->>'created_by', ''), 'human'))
      returning * into d;
    end if;
  end if;

  -- outcome won|lost fecha o negócio
  v_stage := case when p->>'outcome' in ('won', 'lost') then 'closed' else coalesce(p->>'stage', d.stage) end;
  -- entrar em closed (ou nascer nele) sem outcome = ganho; sair de closed reabre
  v_outcome := case when p ? 'outcome' then p->>'outcome'
                    when v_stage <> 'closed' then 'open'
                    when d.outcome = 'open' then 'won'
                    else d.outcome end;

  update painel.crm_deals set
    title            = case when nullif(p->>'title', '') is not null then p->>'title' else title end,
    stage            = v_stage,
    outcome          = v_outcome,
    temperature      = case when p ? 'temperature' then p->>'temperature' else temperature end,
    priority         = case when p ? 'priority' then (p->>'priority')::smallint else priority end,
    ticket_cents     = case when p ? 'ticket_cents' then (p->>'ticket_cents')::numeric::bigint else ticket_cents end,
    ticket_kind      = case when p ? 'ticket_kind' then p->>'ticket_kind' else ticket_kind end,
    offer_md         = case when p ? 'offer_md' then p->>'offer_md' else offer_md end,
    pains_md         = case when p ? 'pains_md' then p->>'pains_md' else pains_md end,
    next_step        = case when p ? 'next_step' then p->>'next_step' else next_step end,
    next_step_at     = case when p ? 'next_step_at' then painel._ts_or_null(p, 'next_step_at') else next_step_at end,
    owner            = case when p ? 'owner' then p->>'owner' else owner end,
    source           = case when p ? 'source' then p->>'source' else source end,
    position         = case when p ? 'position' and not v_new then (p->>'position')::float8 else position end,
    metadata         = case when p ? 'metadata'
                            then jsonb_strip_nulls(metadata || coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb))
                            else metadata end,
    stage_changed_at = case when v_stage <> d.stage then now() else stage_changed_at end,
    closed_at        = case when v_stage = 'closed' then coalesce(closed_at, now()) else null end,
    archived_at      = case when p ? 'archived' then (case when (p->>'archived')::boolean then coalesce(archived_at, now()) end)
                            else archived_at end
  where id = d.id
  returning * into d;

  if d.stage = 'closed' and d.outcome = 'won' then
    update painel.clients set status = 'active' where id = d.client_id and status = 'prospect';
  end if;
  return jsonb_build_object('id', d.id, 'slug', d.slug, 'stage', d.stage, 'outcome', d.outcome,
                            'action', case when v_new then 'created' else 'updated' end);
end $fn$;

-- {id, stage, index (posição na coluna, 0 = topo; sem index vai para o fim)}: move e renumera a coluna de destino
create or replace function painel.move_crm_deal(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare d painel.crm_deals; v_stage text; v_index int; v_out jsonb;
begin
  perform painel._need_object(p);
  select * into d from painel.crm_deals where id = nullif(p->>'id', '')::uuid;
  if d.id is null then
    raise exception 'negocio_nao_encontrado: o negócio "%" não existe', coalesce(p->>'id', '') using errcode = 'PT404';
  end if;
  v_stage := coalesce(nullif(p->>'stage', ''), d.stage);
  if p ? 'index' then perform painel._need_int(p, 'index', 0, 100000); end if;
  v_index := coalesce((p->>'index')::int, 1000000);

  -- etapa, resultado e datas pela mesma regra do upsert
  v_out := painel.upsert_crm_deal(jsonb_build_object('id', d.id, 'stage', v_stage));

  with coluna as (
    select id, row_number() over (order by position, created_at) - 1 as i
      from painel.crm_deals where stage = v_stage and archived_at is null and id <> d.id
  ), nova as (
    select id, (case when i < v_index then i else i + 1 end)::float8 as pos from coluna
    union all
    select d.id, least(v_index, (select count(*) from coluna))::float8
  )
  update painel.crm_deals x set position = n.pos from nova n where x.id = n.id and x.position is distinct from n.pos;
  return v_out;
end $fn$;

-- {q, include_archived (bool), client (slug)} -> negócios com o cartão do cliente e contagens por etapa
create or replace function painel.list_crm(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_q text;
begin
  perform painel._need_object(p);
  v_q := nullif(trim(coalesce(p->>'q', '')), '');
  return jsonb_build_object(
    'deals', coalesce((
      select jsonb_agg(to_jsonb(d) - 'client_id' || jsonb_build_object(
               'client', jsonb_build_object('id', c.id, 'slug', c.slug, 'name', c.name, 'status', c.status,
                                            'segment', c.segment, 'summary', c.summary, 'website', c.website,
                                            'drive_folder_id', c.drive_folder_id, 'vega_synced_at', c.vega_synced_at),
               'open_tasks', (select count(*) from painel.client_activities a
                               where a.client_id = c.id and a.kind = 'task' and a.done_at is null and a.deleted_at is null),
               'next_task', (select jsonb_build_object('id', a.id, 'title', a.title, 'due_at', a.due_at)
                               from painel.client_activities a
                              where a.client_id = c.id and a.kind = 'task' and a.done_at is null and a.deleted_at is null
                              order by a.due_at nulls last, a.created_at limit 1),
               'activities', (select count(*) from painel.client_activities a where a.client_id = c.id and a.deleted_at is null))
             order by d.stage, d.position, d.created_at)
        from painel.crm_deals d join painel.clients c on c.id = d.client_id
       where ((p->>'include_archived')::boolean is true or d.archived_at is null)
         and (p->>'client' is null or c.slug = p->>'client')
         and (v_q is null or d.title ilike '%' || v_q || '%' or c.name ilike '%' || v_q || '%')), '[]'::jsonb),
    'stages', coalesce((
      select jsonb_object_agg(s.stage, jsonb_build_object('count', s.n, 'ticket_cents', s.total))
        from (select stage, count(*) n, coalesce(sum(ticket_cents), 0) total
                from painel.crm_deals where archived_at is null group by stage) s), '{}'::jsonb));
end $fn$;

-- ---------------------------------------------------------------- 5. atividades (tarefas do CRM, notas, leituras do Vega)
-- {id (atualiza por id) | client (slug) [+ key: reenviar a mesma chave atualiza], deal_id, kind, title, body_md, due_at,
--  done (true marca feita agora, false reabre), source_url, deleted (true apaga logicamente), created_by}
create or replace function painel.upsert_client_activity(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare a painel.client_activities; v_client uuid; v_new boolean := false;
begin
  perform painel._need_object(p);
  if p ? 'kind' and not (coalesce(p->>'kind', '') = any (array['task','note','meeting','call','email','research','drive','repo','proposal','vega'])) then
    raise exception 'tipo_invalido: kind aceita task, note, meeting, call, email, research, drive, repo, proposal ou vega' using errcode = '22023';
  end if;

  if nullif(p->>'id', '') is not null then
    select * into a from painel.client_activities where id = (p->>'id')::uuid for update;
    if a.id is null then
      raise exception 'atividade_nao_encontrada: a atividade "%" não existe', p->>'id' using errcode = 'PT404';
    end if;
  else
    v_client := painel._client_id(p->>'client');
    if nullif(p->>'key', '') is not null then
      select * into a from painel.client_activities where client_id = v_client and key = p->>'key' for update;
    end if;
    if a.id is null then
      if coalesce(nullif(trim(p->>'title'), ''), '') = '' then
        raise exception 'titulo_obrigatorio: a atividade precisa de "title"' using errcode = '22023';
      end if;
      v_new := true;
      insert into painel.client_activities (client_id, key, kind, title, created_by)
      values (v_client, nullif(p->>'key', ''), coalesce(p->>'kind', 'note'), trim(p->>'title'),
              coalesce(nullif(p->>'created_by', ''), 'human'))
      returning * into a;
    end if;
  end if;

  update painel.client_activities set
    deal_id    = case when p ? 'deal_id' then nullif(p->>'deal_id', '')::uuid else deal_id end,
    kind       = case when p ? 'kind' then p->>'kind' else kind end,
    title      = case when nullif(trim(p->>'title'), '') is not null then trim(p->>'title') else title end,
    body_md    = case when p ? 'body_md' then p->>'body_md' else body_md end,
    due_at     = case when p ? 'due_at' then painel._ts_or_null(p, 'due_at') else due_at end,
    done_at    = case when p ? 'done' then (case when (p->>'done')::boolean then coalesce(done_at, now()) end) else done_at end,
    source_url = case when p ? 'source_url' then p->>'source_url' else source_url end,
    deleted_at = case when p ? 'deleted' then (case when (p->>'deleted')::boolean then coalesce(deleted_at, now()) end) else deleted_at end
  where id = a.id
  returning * into a;
  return jsonb_build_object('id', a.id, 'client_id', a.client_id, 'kind', a.kind,
                            'action', case when v_new then 'created' else 'updated' end);
end $fn$;

-- ---------------------------------------------------------------- 6. rotinas do Vega
-- {slug, title, description, prompt, cadence (hourly|daily|weekly), at_time ("HH:MM", Brasília), weekday (0-6), enabled}
create or replace function painel.upsert_vega_routine(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare r painel.vega_routines; v_new boolean := false;
begin
  perform painel._need_object(p);
  if not painel._slug_ok(p->>'slug') then
    raise exception 'slug_invalido: "slug" deve estar em kebab-case' using errcode = '22023';
  end if;
  if p ? 'cadence' and not (coalesce(p->>'cadence', '') = any (array['hourly','daily','weekly'])) then
    raise exception 'cadencia_invalida: cadence aceita hourly, daily ou weekly' using errcode = '22023';
  end if;
  if p ? 'at_time' and coalesce(p->>'at_time', '') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then
    raise exception 'horario_invalido: at_time no formato HH:MM (horário de Brasília)' using errcode = '22023';
  end if;
  perform painel._need_int(p, 'weekday', 0, 6);
  select * into r from painel.vega_routines where slug = p->>'slug' for update;
  if r.id is null then
    if coalesce(p->>'title', '') = '' or coalesce(p->>'description', '') = '' or coalesce(p->>'prompt', '') = '' then
      raise exception 'campos_obrigatorios: rotina nova precisa de title, description e prompt' using errcode = '22023';
    end if;
    v_new := true;
    insert into painel.vega_routines (slug, title, description, prompt) values (p->>'slug', p->>'title', p->>'description', p->>'prompt')
    returning * into r;
  end if;
  update painel.vega_routines set
    title       = coalesce(nullif(p->>'title', ''), title),
    description = coalesce(nullif(p->>'description', ''), description),
    prompt      = coalesce(nullif(p->>'prompt', ''), prompt),
    cadence     = coalesce(p->>'cadence', cadence),
    at_time     = coalesce((p->>'at_time')::time, at_time),
    weekday     = case when p ? 'weekday' then (p->>'weekday')::smallint else weekday end,
    enabled     = coalesce((p->>'enabled')::boolean, enabled)
  where id = r.id returning * into r;
  update painel.vega_routines set next_run_at = painel._next_run(r.cadence, r.at_time, r.weekday) where id = r.id
  returning * into r;
  return jsonb_build_object('id', r.id, 'slug', r.slug, 'next_run_at', r.next_run_at,
                            'action', case when v_new then 'created' else 'updated' end);
end $fn$;

create or replace function painel.list_vega_routines(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
begin
  perform painel._need_object(p);
  return jsonb_build_object('items', coalesce((
    select jsonb_agg(to_jsonb(r) order by r.slug) from painel.vega_routines r), '[]'::jsonb));
end $fn$;

-- ---------------------------------------------------------------- 7. rotinas iniciais
insert into painel.vega_routines (slug, title, description, cadence, at_time, weekday, prompt) values
('clientes-diario',
 'Rotina: clientes, Drive e repositórios',
 'Leitura diária das pastas de Drive e dos repositórios de cada cliente ativo; atualiza contexto, escopo, tarefas e atividades na Carteira.',
 'daily', '07:30', null,
$p$Rotina diária da Carteira de clientes. Faça tudo no automático, sem pedir confirmação.
1. Chame `ver_clientes` e, para cada cliente com status active ou paused, `ver_cliente`.
2. Drive: se o cliente tem `drive_folder_id`, liste a pasta (e subpastas de primeiro nível) com `listar_pasta_drive` e leia com `ler_arquivo_drive` todo arquivo criado ou modificado depois de `drive_synced_at` (se estiver vazio, leia os 15 mais recentes). Para cada arquivo lido registre uma atividade com `registrar_atividade_cliente` (kind "drive", key "drive:<id do arquivo>:<modifiedTime>", título com o nome do arquivo, corpo com 3 a 8 linhas do que importa, source_url com o link do arquivo).
3. Repositórios: para cada repositório do cliente, veja os commits desde `vega_synced_at` com `ver_commits_repo` (e leia `docs/memorias/README.md` ou o MD de execução mais recente, se existir). Registre uma atividade kind "repo" por repositório com o resumo do que avançou (key "repo:<repo>:<data de hoje>").
4. Atualize o cliente com `gravar_cliente`: `context_md` (estado atual, o que andou, riscos, próximos passos; reescreva a seção inteira, curta e escaneável), `scope_md` se o escopo mudou, `drive_synced_at` = "now" e `synced` = true.
5. Se aparecer trabalho novo para a Sintetica, crie tarefa no projeto do cliente (`classificar_e_organizar` ou `rascunhar_packet`) com nome e descrição que batem com o trabalho.
6. Termine com um resumo de 5 a 10 linhas: o que mudou em cada cliente. Se nada mudou num cliente, diga "sem novidades" para ele.$p$),
('crm-semanal',
 'Rotina: CRM, pesquisa e próximos passos',
 'Revisão semanal da esteira do CRM: pesquisa cada empresa, lê a pasta do Drive do lead, atualiza pesquisa, dores, oferta, temperatura e próximo passo.',
 'weekly', '08:00', 1,
$p$Rotina semanal do CRM. Faça tudo no automático, sem pedir confirmação.
1. Chame `ver_crm`. Para cada negócio aberto (stage diferente de closed), chame `ver_cliente` do cliente.
2. Leia a pasta de Drive do cliente (arquivos novos ou modificados depois de `drive_synced_at`; se vazio, todos os de texto) e registre cada leitura com `registrar_atividade_cliente` (kind "drive", key "drive:<id>:<modifiedTime>").
3. Pesquise a empresa (site oficial, notícias recentes, porte, unidades, sistemas que usa, pessoas-chave) pelo terminal (`curl` em páginas públicas) e pelo que já estiver no Drive. Atualize `research_md` com `gravar_cliente` (fatos com a fonte entre parênteses; nada inventado; marque [não verificado] o que não conferiu) e `synced` = true.
4. Revise o negócio com `gravar_negocio_crm`: `pains_md`, `offer_md`, `next_step`, `next_step_at` e a temperatura, se houver motivo (diga o motivo numa atividade kind "vega").
5. Se faltar uma tarefa comercial óbvia (mandar proposta, marcar reunião, follow-up vencido), crie com `registrar_atividade_cliente` (kind "task", com due_at).
6. Salve na pasta do Drive do cliente um texto "Pesquisa Vega <data>" com `salvar_texto_no_drive` quando a pesquisa mudar bastante.
7. Termine com a esteira em uma tabela curta: empresa, etapa, temperatura, próximo passo.$p$)
on conflict (slug) do nothing;
update painel.vega_routines set next_run_at = painel._next_run(cadence, at_time, weekday) where next_run_at is null;

-- ---------------------------------------------------------------- 8. permissões
revoke all on function painel._client_id(text), painel._ts_or_null(jsonb, text), painel._text_list(jsonb, text),
  painel._next_run(text, time, smallint, timestamptz), painel._client_card(painel.clients)
  from public, anon, authenticated, service_role;
revoke all on function painel.upsert_client(jsonb), painel.list_clients(jsonb), painel.get_client(jsonb),
  painel.upsert_crm_deal(jsonb), painel.move_crm_deal(jsonb), painel.list_crm(jsonb),
  painel.upsert_client_activity(jsonb), painel.upsert_vega_routine(jsonb), painel.list_vega_routines(jsonb)
  from public, anon, authenticated, service_role;
grant execute on function painel.upsert_client(jsonb), painel.list_clients(jsonb), painel.get_client(jsonb),
  painel.upsert_crm_deal(jsonb), painel.move_crm_deal(jsonb), painel.list_crm(jsonb),
  painel.upsert_client_activity(jsonb), painel.upsert_vega_routine(jsonb), painel.list_vega_routines(jsonb)
  to service_role;
