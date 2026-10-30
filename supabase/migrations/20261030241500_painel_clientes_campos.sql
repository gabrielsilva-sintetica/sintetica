-- Campos novos do cadastro de clientes e do CRM (migration ADITIVA; chat C2h "Painel | Campos novos do cadastro de
-- clientes", pedido do Gabriel em 2026-10-30 a partir da proposta docs/integracoes/clientes-pesquisa-oportunidades.md §2).
-- Não muda tabela nem dado existente: só acrescenta colunas e troca as funções por versões que aceitam e devolvem os
-- campos novos (mesmas assinaturas; quem chama hoje, a API, o Vega e o Grok por RPC, continua funcionando).
--
-- painel.clients
--   legal_name, cnpj      razão social e CNPJ (texto livre, sem validação que bloqueie; dúvida em metadata.cnpj_duvida)
--   city, region          cidade e região (rota de visitas; filtro da Carteira e do CRM)
--   size                  porte: {employees, units, revenue}, cada um {value (texto), source (fonte)}
--   competitors           concorrentes: [{name, url}]
--   tools                 sistemas que a empresa já usa (Dito, Omnibees, RD Station...)
--   sources               fontes que o Vega relê: [{label, url}]
--   researched_at         data da última pesquisa (separada de vega_synced_at)
-- painel.crm_deals
--   ticket_ref_min_cents, ticket_ref_max_cents   ticket de referência (estimativa), separado do ticket_cents combinado
--   decision_maker                               quem decide
--
-- Regra do Gabriel: nenhuma validação que bloqueie. Listas aceitam texto solto ou objeto e são normalizadas.

-- ---------------------------------------------------------------- 1. colunas
alter table painel.clients
  add column if not exists legal_name    text,
  add column if not exists cnpj          text,
  add column if not exists city          text,
  add column if not exists region        text,
  add column if not exists size          jsonb not null default '{}'::jsonb,
  add column if not exists competitors   jsonb not null default '[]'::jsonb,
  add column if not exists tools         text[] not null default '{}',
  add column if not exists sources       jsonb not null default '[]'::jsonb,
  add column if not exists researched_at timestamptz;

alter table painel.crm_deals
  add column if not exists ticket_ref_min_cents bigint,
  add column if not exists ticket_ref_max_cents bigint,
  add column if not exists decision_maker       text;

-- ---------------------------------------------------------------- 2. auxiliares (ninguém chama por RPC)
-- lista de links normalizada: [{<nome>, url}] a partir de array de objetos ou textos, objeto solto ou texto solto.
-- p_name = 'name' (concorrentes) ou 'label' (fontes). Texto que parece link vira url; o resto vira o nome.
create or replace function painel._link_list(j jsonb, p_name text) returns jsonb
language sql immutable as $fn$
  select coalesce(jsonb_agg(item order by ord), '[]'::jsonb)
    from (
      select ord, jsonb_strip_nulls(case
               when jsonb_typeof(e) = 'object' then
                 jsonb_build_object(p_name, nullif(trim(coalesce(e->>p_name, e->>'name', e->>'label', e->>'title')), ''),
                                    'url', nullif(trim(coalesce(e->>'url', e->>'link', e->>'href')), ''))
               when jsonb_typeof(e) = 'string' and trim(e #>> '{}') ~* '^(https?://|www\.)' then
                 jsonb_build_object('url', trim(e #>> '{}'))
               when jsonb_typeof(e) = 'string' then
                 jsonb_build_object(p_name, nullif(trim(e #>> '{}'), ''))
               else '{}'::jsonb end) item
        from jsonb_array_elements(case when jsonb_typeof(j) = 'array' then j
                                       when jsonb_typeof(j) in ('object', 'string') then jsonb_build_array(j)
                                       else '[]'::jsonb end) with ordinality x(e, ord)
    ) s
   where item <> '{}'::jsonb
$fn$;

-- porte normalizado: {employees, units, revenue}; cada um {value, source}. Texto solto vira {value}.
create or replace function painel._size(j jsonb) returns jsonb
language sql immutable as $fn$
  select coalesce(jsonb_object_agg(k, v), '{}'::jsonb)
    from (
      select k, jsonb_strip_nulls(case
               when jsonb_typeof(j->k) = 'object' then
                 jsonb_build_object('value', nullif(trim(coalesce(j->k->>'value', '')), ''),
                                    'source', nullif(trim(coalesce(j->k->>'source', j->k->>'url', '')), ''))
               when jsonb_typeof(j->k) in ('string', 'number') then
                 jsonb_build_object('value', nullif(trim(j->k #>> '{}'), ''))
               else '{}'::jsonb end) v
        from unnest(array['employees', 'units', 'revenue']) k
       where jsonb_typeof(j) = 'object'
    ) s
   where v <> '{}'::jsonb
$fn$;

-- lista de textos tolerante (ferramentas): array de textos, texto solto ou texto separado por vírgula; sem repetição
-- (sem diferenciar maiúsculas: fica a primeira grafia)
create or replace function painel._loose_text_list(j jsonb) returns text[]
language sql immutable as $fn$
  select coalesce(array_agg(t order by ord, sub), '{}')
    from (select distinct on (lower(trim(t))) trim(t) t, ord, sub
            from (select e #>> '{}' v, ord
                    from jsonb_array_elements(case when jsonb_typeof(j) = 'array' then j
                                                   when jsonb_typeof(j) = 'string' then jsonb_build_array(j)
                                                   else '[]'::jsonb end) with ordinality x(e, ord)
                   where jsonb_typeof(e) in ('string', 'number')) a,
                 regexp_split_to_table(v, '\s*,\s*') with ordinality y(t, sub)
           where trim(t) <> ''
           order by lower(trim(t)), ord, sub) s
$fn$;

-- resumo de um cliente para listas (cartão da Carteira e do CRM): o de antes + os campos novos
create or replace function painel._client_card(c painel.clients) returns jsonb
language sql stable as $fn$
  select jsonb_build_object(
    'id', c.id, 'slug', c.slug, 'name', c.name, 'status', c.status, 'segment', c.segment, 'website', c.website,
    'summary', c.summary, 'drive_folder_id', c.drive_folder_id, 'repos', to_jsonb(c.repos), 'tags', to_jsonb(c.tags),
    'contacts', c.contacts, 'metadata', c.metadata,
    'legal_name', c.legal_name, 'cnpj', c.cnpj, 'city', c.city, 'region', c.region, 'size', c.size,
    'competitors', c.competitors, 'tools', to_jsonb(c.tools), 'sources', c.sources, 'researched_at', c.researched_at,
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
                                       'ticket_kind', d.ticket_kind, 'next_step', d.next_step, 'next_step_at', d.next_step_at,
                                       'ticket_ref_min_cents', d.ticket_ref_min_cents,
                                       'ticket_ref_max_cents', d.ticket_ref_max_cents, 'decision_maker', d.decision_maker)
               from painel.crm_deals d where d.client_id = c.id and d.archived_at is null
              order by (d.outcome = 'open') desc, d.updated_at desc limit 1)
  )
$fn$;

-- ---------------------------------------------------------------- 3. clientes
-- {slug (ou name, de onde o slug sai), name, status (prospect|active|paused|former), segment, website, summary,
--  context_md, scope_md, research_md, contacts (array), drive_folder_id, repos (array de "dono/repo"), tags,
--  legal_name, cnpj, city, region, size ({employees, units, revenue}: {value, source}), competitors ([{name, url}]),
--  tools (textos), sources ([{label, url}]), researched_at (ISO ou "now"),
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
                              drive_folder_id, repos, tags, metadata, vega_synced_at, drive_synced_at, created_by,
                              legal_name, cnpj, city, region, size, competitors, tools, sources, researched_at)
  values (v_slug, coalesce(nullif(p->>'name', ''), v_slug), coalesce(p->>'status', 'prospect'), p->>'segment', p->>'website',
          p->>'summary', p->>'context_md', p->>'scope_md', p->>'research_md',
          coalesce(nullif(p->'contacts', 'null'::jsonb), '[]'::jsonb), nullif(p->>'drive_folder_id', ''),
          painel._text_list(p->'repos', 'repos'), painel._tags(p->'tags'),
          jsonb_strip_nulls(coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb)),
          case when (p->>'synced')::boolean is true then now() end, painel._ts_or_null(p, 'drive_synced_at'),
          coalesce(nullif(p->>'created_by', ''), 'human'),
          nullif(trim(p->>'legal_name'), ''), nullif(trim(p->>'cnpj'), ''), nullif(trim(p->>'city'), ''),
          nullif(trim(p->>'region'), ''), painel._size(p->'size'), painel._link_list(p->'competitors', 'name'),
          painel._loose_text_list(p->'tools'), painel._link_list(p->'sources', 'label'), painel._ts_or_null(p, 'researched_at'))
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
    legal_name      = case when p ? 'legal_name' then nullif(trim(p->>'legal_name'), '') else painel.clients.legal_name end,
    cnpj            = case when p ? 'cnpj' then nullif(trim(p->>'cnpj'), '') else painel.clients.cnpj end,
    city            = case when p ? 'city' then nullif(trim(p->>'city'), '') else painel.clients.city end,
    region          = case when p ? 'region' then nullif(trim(p->>'region'), '') else painel.clients.region end,
    size            = case when p ? 'size' then painel._size(p->'size') else painel.clients.size end,
    competitors     = case when p ? 'competitors' then painel._link_list(p->'competitors', 'name') else painel.clients.competitors end,
    tools           = case when p ? 'tools' then painel._loose_text_list(p->'tools') else painel.clients.tools end,
    sources         = case when p ? 'sources' then painel._link_list(p->'sources', 'label') else painel.clients.sources end,
    researched_at   = case when p ? 'researched_at' then painel._ts_or_null(p, 'researched_at') else painel.clients.researched_at end,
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

-- {status, q (busca em nome, resumo, setor, razão social, CNPJ), city, tool (sem diferenciar maiúsculas), limit (padrão 200)}
create or replace function painel.list_clients(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_limit int; v_q text; v_city text; v_tool text;
begin
  perform painel._need_object(p);
  v_limit := painel._limit(p, 200);
  v_q := nullif(trim(coalesce(p->>'q', '')), '');
  v_city := nullif(trim(coalesce(p->>'city', '')), '');
  v_tool := nullif(trim(coalesce(p->>'tool', '')), '');
  return jsonb_build_object('items', coalesce((
    select jsonb_agg(painel._client_card(c) order by (c.status = 'active') desc, c.name)
      from painel.clients c
     where c.id in (select x.id from painel.clients x
                     where (p->>'status' is null or x.status = p->>'status')
                       and (v_q is null or x.name ilike '%' || v_q || '%' or coalesce(x.summary, '') ilike '%' || v_q || '%'
                            or coalesce(x.segment, '') ilike '%' || v_q || '%'
                            or coalesce(x.legal_name, '') ilike '%' || v_q || '%' or coalesce(x.cnpj, '') ilike '%' || v_q || '%')
                       and (v_city is null or lower(coalesce(x.city, '')) = lower(v_city))
                       and (v_tool is null or exists (select 1 from unnest(x.tools) t where lower(t) = lower(v_tool)))
                     order by x.name limit v_limit)), '[]'::jsonb));
end $fn$;

-- get_client não muda de forma: devolve _client_card (que já traz os campos novos) e os detalhes. Mantida como está.

-- ---------------------------------------------------------------- 4. CRM
-- {id (atualiza por id) | client (slug) + slug (ou title, de onde o slug sai), title, stage, outcome, temperature,
--  priority (1-5), ticket_cents, ticket_kind (one_off|monthly|yearly), ticket_ref_min_cents, ticket_ref_max_cents
--  (estimativa), decision_maker, offer_md, pains_md, next_step, next_step_at, owner, source, position, metadata,
--  archived (true arquiva, false desarquiva), created_by}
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
  if (p ? 'ticket_ref_min_cents' and jsonb_typeof(p->'ticket_ref_min_cents') not in ('number', 'null'))
     or (p ? 'ticket_ref_max_cents' and jsonb_typeof(p->'ticket_ref_max_cents') not in ('number', 'null')) then
    raise exception 'ticket_invalido: ticket_ref_min_cents e ticket_ref_max_cents são inteiros em centavos (R$ 2.000,00 = 200000)' using errcode = '22023';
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
    title                = case when nullif(p->>'title', '') is not null then p->>'title' else title end,
    stage                = v_stage,
    outcome              = v_outcome,
    temperature          = case when p ? 'temperature' then p->>'temperature' else temperature end,
    priority             = case when p ? 'priority' then (p->>'priority')::smallint else priority end,
    ticket_cents         = case when p ? 'ticket_cents' then (p->>'ticket_cents')::numeric::bigint else ticket_cents end,
    ticket_kind          = case when p ? 'ticket_kind' then p->>'ticket_kind' else ticket_kind end,
    ticket_ref_min_cents = case when p ? 'ticket_ref_min_cents' then (p->>'ticket_ref_min_cents')::numeric::bigint else ticket_ref_min_cents end,
    ticket_ref_max_cents = case when p ? 'ticket_ref_max_cents' then (p->>'ticket_ref_max_cents')::numeric::bigint else ticket_ref_max_cents end,
    decision_maker       = case when p ? 'decision_maker' then nullif(trim(p->>'decision_maker'), '') else decision_maker end,
    offer_md             = case when p ? 'offer_md' then p->>'offer_md' else offer_md end,
    pains_md             = case when p ? 'pains_md' then p->>'pains_md' else pains_md end,
    next_step            = case when p ? 'next_step' then p->>'next_step' else next_step end,
    next_step_at         = case when p ? 'next_step_at' then painel._ts_or_null(p, 'next_step_at') else next_step_at end,
    owner                = case when p ? 'owner' then p->>'owner' else owner end,
    source               = case when p ? 'source' then p->>'source' else source end,
    position             = case when p ? 'position' and not v_new then (p->>'position')::float8 else position end,
    metadata             = case when p ? 'metadata'
                                then jsonb_strip_nulls(metadata || coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb))
                                else metadata end,
    stage_changed_at     = case when v_stage <> d.stage then now() else stage_changed_at end,
    closed_at            = case when v_stage = 'closed' then coalesce(closed_at, now()) else null end,
    archived_at          = case when p ? 'archived' then (case when (p->>'archived')::boolean then coalesce(archived_at, now()) end)
                                else archived_at end
  where id = d.id
  returning * into d;

  if d.stage = 'closed' and d.outcome = 'won' then
    update painel.clients set status = 'active' where id = d.client_id and status = 'prospect';
  end if;
  return jsonb_build_object('id', d.id, 'slug', d.slug, 'stage', d.stage, 'outcome', d.outcome,
                            'action', case when v_new then 'created' else 'updated' end);
end $fn$;

-- {q, include_archived (bool), client (slug), city, tool} -> negócios com o cartão do cliente e contagens por etapa.
-- Por etapa: count, ticket_cents (combinado) e ticket_ref_min_cents/ticket_ref_max_cents (potencial estimado).
create or replace function painel.list_crm(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_q text; v_city text; v_tool text;
begin
  perform painel._need_object(p);
  v_q := nullif(trim(coalesce(p->>'q', '')), '');
  v_city := nullif(trim(coalesce(p->>'city', '')), '');
  v_tool := nullif(trim(coalesce(p->>'tool', '')), '');
  return jsonb_build_object(
    'deals', coalesce((
      select jsonb_agg(to_jsonb(d) - 'client_id' || jsonb_build_object(
               'client', jsonb_build_object('id', c.id, 'slug', c.slug, 'name', c.name, 'status', c.status,
                                            'segment', c.segment, 'summary', c.summary, 'website', c.website,
                                            'drive_folder_id', c.drive_folder_id, 'vega_synced_at', c.vega_synced_at,
                                            'legal_name', c.legal_name, 'cnpj', c.cnpj, 'city', c.city, 'region', c.region,
                                            'tools', to_jsonb(c.tools), 'researched_at', c.researched_at),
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
         and (v_q is null or d.title ilike '%' || v_q || '%' or c.name ilike '%' || v_q || '%')
         and (v_city is null or lower(coalesce(c.city, '')) = lower(v_city))
         and (v_tool is null or exists (select 1 from unnest(c.tools) t where lower(t) = lower(v_tool)))), '[]'::jsonb),
    'stages', coalesce((
      select jsonb_object_agg(s.stage, jsonb_build_object('count', s.n, 'ticket_cents', s.total,
                                                          'ticket_ref_min_cents', s.ref_min, 'ticket_ref_max_cents', s.ref_max))
        from (select stage, count(*) n, coalesce(sum(ticket_cents), 0) total,
                     coalesce(sum(coalesce(ticket_ref_min_cents, ticket_ref_max_cents)), 0) ref_min,
                     coalesce(sum(coalesce(ticket_ref_max_cents, ticket_ref_min_cents)), 0) ref_max
                from painel.crm_deals where archived_at is null group by stage) s), '{}'::jsonb));
end $fn$;

-- ---------------------------------------------------------------- 5. rotina diária: relê as fontes e grava researched_at
update painel.vega_routines set
  description = 'Leitura diária das pastas de Drive, dos repositórios e das fontes de cada cliente; atualiza contexto, escopo, cadastro, tarefas e atividades na Carteira e no CRM.',
  prompt = $p$Rotina diária da Carteira de clientes. Faça tudo no automático, sem pedir confirmação.
1. Chame `ver_clientes` e, para cada cliente com status active ou paused, `ver_cliente`.
2. Drive: se o cliente tem `drive_folder_id`, liste a pasta (e subpastas de primeiro nível) com `listar_pasta_drive` e leia com `ler_arquivo_drive` todo arquivo criado ou modificado depois de `drive_synced_at` (se estiver vazio, leia os 15 mais recentes). Para cada arquivo lido registre uma atividade com `registrar_atividade_cliente` (kind "drive", key "drive:<id do arquivo>:<modifiedTime>", título com o nome do arquivo, corpo com 3 a 8 linhas do que importa, source_url com o link do arquivo).
3. Repositórios: para cada repositório do cliente, veja os commits desde `vega_synced_at` com `ver_commits_repo` (e leia `docs/memorias/README.md` ou o MD de execução mais recente, se existir). Registre uma atividade kind "repo" por repositório com o resumo do que avançou (key "repo:<repo>:<data de hoje>").
4. Fontes: para TODOS os clientes (Carteira e CRM), releia as páginas da lista `sources` do cadastro pelo terminal (`curl` em cada `url`). Se algo mudou (notícia, unidade nova, sistema novo, pessoa nova, concorrente), atualize com `gravar_cliente` os campos do cadastro (`legal_name`, `cnpj`, `city`, `region`, `size` com fonte, `competitors`, `tools`, `sources`) e a seção certa de `research_md` (fato com a fonte entre parênteses; nada inventado), e registre uma atividade kind "research" (key "fontes:<data de hoje>"). Mesmo sem mudança, grave `researched_at` = "now" no cliente cujas fontes você releu. Não troque o CNPJ quando houver dúvida anotada em `metadata.cnpj_duvida`: acrescente a fonte nova e deixe a decisão para o Gabriel.
5. Atualize o cliente com `gravar_cliente`: `context_md` (estado atual, o que andou, riscos, próximos passos; reescreva a seção inteira, curta e escaneável), `scope_md` se o escopo mudou, `drive_synced_at` = "now" e `synced` = true.
6. Se aparecer trabalho novo para a Sintetica, crie tarefa no projeto do cliente (`classificar_e_organizar` ou `rascunhar_packet`) com nome e descrição que batem com o trabalho.
7. Termine com um resumo de 5 a 10 linhas: o que mudou em cada cliente (inclusive o que as fontes trouxeram). Se nada mudou num cliente, diga "sem novidades" para ele.$p$
where slug = 'clientes-diario';

-- ---------------------------------------------------------------- 6. permissões (auxiliares novas: ninguém chama por RPC)
revoke all on function painel._link_list(jsonb, text), painel._size(jsonb), painel._loose_text_list(jsonb)
  from public, anon, authenticated, service_role;
