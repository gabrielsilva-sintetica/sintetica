-- WhatsApp dos sócios no comercial (C3, pedido do Gabriel em 2026-10-30; branch claude/whatsapp-comercial-backend).
-- Migration ADITIVA: só cria tabelas, funções e gatilhos novos (e um ramo novo no aviso de mudança via tabela nova).
--
-- Modelo
--   * whatsapp_accounts = número de WhatsApp conectado de um sócio (Periskope, agentes do Zombee, webhook) ou só o rótulo
--                         de importação. Nenhum segredo aqui: chaves ficam no env (WHATSAPP_INGEST_KEY, só o nome).
--   * whatsapp_chats    = conversa (individual ou grupo) ligada a um cliente e/ou projeto. Contagens e o resumo ficam
--                         aqui para as telas não varrerem mensagens.
--   * whatsapp_messages = mensagem; `hash` único por conversa (minuto + lado + tipo + texto + anexo + ordem) torna a
--                         reimportação e a ingestão ao vivo idempotentes, e casa a mesma mensagem vinda de fontes diferentes.
--   * whatsapp_imports  = cada arquivo importado (quem, quando, contagens).
--   * whatsapp_events   = evento bruto da ingestão ao vivo (para reprocessar se o formato do provedor mudar).
--
-- Segurança: mesmo padrão do C2 (RLS ligada, sem policy, sem privilégio de papel; funções SECURITY DEFINER com search_path
-- fixo e EXECUTE só para service_role). Erros: validação = 22023 (HTTP 400), não encontrado = PT404 (HTTP 404).
-- Contrato: docs/integracoes/painel-whatsapp.md

set search_path = painel, public;

-- ---------------------------------------------------------------- 1. tabelas
create table if not exists painel.whatsapp_accounts (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{0,62}$'),
  owner         text,                                   -- sócio dono do número (gabriel, bruno…)
  label         text,
  phone         text,                                   -- E.164 com + (só dígitos depois do +)
  provider      text not null default 'import' check (provider in ('import','periskope','zombee','webhook')),
  external_id   text,                                   -- id do número no provedor
  status        text not null default 'pending' check (status in ('pending','connected','disconnected')),
  config        jsonb not null default '{}'::jsonb check (jsonb_typeof(config) = 'object'),   -- nunca segredo
  last_event_at timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create unique index if not exists whatsapp_accounts_phone_idx on painel.whatsapp_accounts (provider, phone) where phone is not null;

create table if not exists painel.whatsapp_chats (
  id               uuid primary key default gen_random_uuid(),
  source           text not null check (source in ('import','periskope','zombee','webhook')),
  account_id       uuid references painel.whatsapp_accounts(id) on delete set null,
  owner            text,                                -- de qual sócio é a conversa
  external_id      text not null,                       -- conta|id do provedor, ou import:<sócio>:<título>
  title            text not null,
  is_group         boolean not null default false,
  contact_name     text,
  contact_phone    text,
  client_id        uuid references painel.clients(id) on delete set null,
  project_id       uuid references painel.projects(id) on delete set null,
  our_authors      text[] not null default '{}',        -- nomes que contam como "nós" (from_us) nesta conversa
  message_count    integer not null default 0,          -- sem as de sistema
  first_message_at timestamptz,
  last_message_at  timestamptz,
  last_from_us     boolean,
  summary          text,
  summary_source   text check (summary_source is null or summary_source in ('gemini','dados','vega')),
  summary_at       timestamptz,
  metadata         jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (source, external_id)
);
create index if not exists whatsapp_chats_client_idx  on painel.whatsapp_chats (client_id, last_message_at desc);
create index if not exists whatsapp_chats_project_idx on painel.whatsapp_chats (project_id, last_message_at desc);

create table if not exists painel.whatsapp_imports (
  id           uuid primary key default gen_random_uuid(),
  chat_id      uuid not null references painel.whatsapp_chats(id) on delete cascade,
  filename     text,
  format       text,                                     -- android | ios
  parsed       integer not null default 0,
  inserted     integer not null default 0,
  duplicates   integer not null default 0,
  period_from  timestamptz,
  period_to    timestamptz,
  created_by   text not null default 'human',
  created_at   timestamptz not null default now()
);
create index if not exists whatsapp_imports_chat_idx on painel.whatsapp_imports (chat_id, created_at desc);

create table if not exists painel.whatsapp_messages (
  id           uuid primary key default gen_random_uuid(),
  chat_id      uuid not null references painel.whatsapp_chats(id) on delete cascade,
  sent_at      timestamptz not null,
  author_name  text,
  author_phone text,
  from_us      boolean not null default false,
  kind         text not null default 'text' check (kind in ('text','media','system','deleted')),
  body         text,
  media        jsonb check (media is null or jsonb_typeof(media) = 'object'),   -- só referência: nome, tipo, link
  edited       boolean not null default false,
  external_id  text,
  hash         text not null,
  source       text not null,
  import_id    uuid references painel.whatsapp_imports(id) on delete set null,
  tsv          tsvector generated always as (to_tsvector('portuguese', coalesce(body, ''))) stored,
  created_at   timestamptz not null default now(),
  unique (chat_id, hash)
);
create index if not exists whatsapp_messages_chat_idx on painel.whatsapp_messages (chat_id, sent_at desc);
create index if not exists whatsapp_messages_tsv_idx  on painel.whatsapp_messages using gin (tsv);
create unique index if not exists whatsapp_messages_ext_idx on painel.whatsapp_messages (chat_id, external_id) where external_id is not null;

create table if not exists painel.whatsapp_events (
  id          uuid primary key default gen_random_uuid(),
  provider    text not null,
  account_id  uuid references painel.whatsapp_accounts(id) on delete set null,
  chat_id     uuid references painel.whatsapp_chats(id) on delete set null,
  payload     jsonb not null,
  status      text not null default 'received' check (status in ('received','processed','ignored','error')),
  error       text,
  inserted    integer not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists whatsapp_events_created_idx on painel.whatsapp_events (created_at desc);

create trigger trg_whatsapp_accounts_updated before update on painel.whatsapp_accounts for each row execute function painel.set_updated_at();
create trigger trg_whatsapp_chats_updated    before update on painel.whatsapp_chats    for each row execute function painel.set_updated_at();
-- aviso de mudança: a painel-api transforma em evento SSE "whatsapp" (uma por conversa, não por mensagem)
create trigger trg_notify_whatsapp_chats after insert or update on painel.whatsapp_chats for each row execute function painel.notify_change();

alter table painel.whatsapp_accounts enable row level security;
alter table painel.whatsapp_chats    enable row level security;
alter table painel.whatsapp_imports  enable row level security;
alter table painel.whatsapp_messages enable row level security;
alter table painel.whatsapp_events   enable row level security;
revoke all on painel.whatsapp_accounts, painel.whatsapp_chats, painel.whatsapp_imports, painel.whatsapp_messages,
  painel.whatsapp_events from public, anon, authenticated, service_role;

-- ---------------------------------------------------------------- 2. auxiliares (ninguém chama por RPC)
-- só dígitos (telefone para comparar)
create or replace function painel._wa_digitos(p text) returns text
language sql immutable as $fn$ select nullif(regexp_replace(coalesce(p, ''), '\D', '', 'g'), '') $fn$;

-- recalcula contagens, primeira/última mensagem e quem falou por último
create or replace function painel._wa_recalcular(p_chat uuid) returns void
language plpgsql as $fn$
begin
  update painel.whatsapp_chats c set
    message_count    = s.n,
    first_message_at = s.primeira,
    last_message_at  = s.ultima,
    last_from_us     = (select m.from_us from painel.whatsapp_messages m
                         where m.chat_id = p_chat and m.kind <> 'system' order by m.sent_at desc, m.created_at desc limit 1)
  from (select count(*)::int as n, min(sent_at) as primeira, max(sent_at) as ultima
          from painel.whatsapp_messages where chat_id = p_chat and kind <> 'system') s
  where c.id = p_chat;
end $fn$;

-- mensagem no formato das telas
create or replace function painel._wa_msg(m painel.whatsapp_messages) returns jsonb
language sql stable as $fn$
  select jsonb_build_object('id', m.id, 'sent_at', m.sent_at, 'author', m.author_name, 'author_phone', m.author_phone,
                            'from_us', m.from_us, 'kind', m.kind, 'body', m.body, 'media', m.media, 'edited', m.edited)
$fn$;

-- conversa no formato das telas (item da lista)
create or replace function painel._wa_chat(p_chat uuid) returns jsonb
language sql stable as $fn$
  select jsonb_build_object(
    'id', c.id, 'title', c.title, 'is_group', c.is_group, 'source', c.source, 'owner', c.owner,
    'account', case when a.id is null then null else jsonb_build_object('slug', a.slug, 'phone', a.phone) end,
    'contact', jsonb_build_object('name', c.contact_name, 'phone', c.contact_phone),
    'client',  case when cl.id is null then null else jsonb_build_object('slug', cl.slug, 'name', cl.name) end,
    'project', case when pr.id is null then null else jsonb_build_object('slug', pr.slug, 'name', pr.name) end,
    'message_count', c.message_count, 'first_message_at', c.first_message_at, 'last_message_at', c.last_message_at,
    'last_from', case when c.last_from_us is null then null when c.last_from_us then 'us' else 'them' end,
    'last_message', (select jsonb_build_object('author', m.author_name, 'body', left(m.body, 300), 'sent_at', m.sent_at, 'from_us', m.from_us)
                       from painel.whatsapp_messages m where m.chat_id = c.id and m.kind <> 'system'
                      order by m.sent_at desc, m.created_at desc limit 1),
    'our_authors', to_jsonb(c.our_authors),
    'summary', c.summary, 'summary_source', c.summary_source, 'summary_at', c.summary_at,
    'imports', (select count(*) from painel.whatsapp_imports i where i.chat_id = c.id),
    'created_at', c.created_at)
  from painel.whatsapp_chats c
  left join painel.whatsapp_accounts a on a.id = c.account_id
  left join painel.clients cl on cl.id = c.client_id
  left join painel.projects pr on pr.id = c.project_id
  where c.id = p_chat
$fn$;

-- conversas de um cliente (diretas ou pelos projetos dele) ou de um projeto; sem filtro, nenhuma
create or replace function painel._wa_chats_de(p_client uuid, p_project uuid) returns uuid[]
language sql stable as $fn$
  select coalesce(array_agg(c.id), '{}')
    from painel.whatsapp_chats c
    left join painel.projects pr on pr.id = c.project_id
   where (p_project is not null and c.project_id = p_project)
      or (p_project is null and p_client is not null and (c.client_id = p_client or pr.client_id = p_client))
$fn$;

-- ---------------------------------------------------------------- 3. ingestão (importação e ao vivo)
-- p = { source, owner?, timezone?, account?: {slug?, phone?, owner?, label?, external_id?},
--       chat: {external_id, title, is_group?, contact_name?, contact_phone?, client?, project?, our_authors?},
--       messages: [{sent_at? | local_at?, author_name?, author_phone?, from_us?, kind?, body?, media?, edited?, external_id?}],
--       import?: {filename, format, created_by} }
create or replace function painel.whatsapp_ingest(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_source  text := coalesce(nullif(p->>'source', ''), 'import');
  v_tz      text := coalesce(nullif(p->>'timezone', ''), 'America/Sao_Paulo');
  v_acc     jsonb := case when jsonb_typeof(p->'account') = 'object' then p->'account' end;
  v_chat    jsonb := coalesce(p->'chat', '{}'::jsonb);
  v_acc_id  uuid;
  v_acc_slug text;
  v_client  uuid;
  v_project uuid;
  v_ext     text;
  v_chat_id uuid;
  v_import  uuid;
  v_phone   text;
  m         jsonb;
  v_hash    text;
  v_n       int;
  v_exist   record;
  v_ins     int := 0;
  v_dup     int := 0;
  v_min     timestamptz;
  v_max     timestamptz;
begin
  if v_source not in ('import','periskope','zombee','webhook') then
    raise exception 'origem_invalida: source deve ser import, periskope, zombee ou webhook' using errcode = '22023';
  end if;
  if coalesce(nullif(trim(v_chat->>'external_id'), ''), '') = '' then
    raise exception 'conversa_sem_id: chat.external_id é obrigatório' using errcode = '22023';
  end if;
  if jsonb_typeof(coalesce(p->'messages', '[]'::jsonb)) <> 'array' then
    raise exception 'mensagens_invalidas: messages deve ser uma lista' using errcode = '22023';
  end if;

  -- conta (número conectado): por slug, ou por provedor + telefone (nasce sozinha no primeiro evento ao vivo)
  if v_acc is not null then
    v_phone := case when painel._wa_digitos(v_acc->>'phone') is not null then '+' || painel._wa_digitos(v_acc->>'phone') end;
    if nullif(v_acc->>'slug', '') is not null then
      select id, slug into v_acc_id, v_acc_slug from painel.whatsapp_accounts where slug = v_acc->>'slug';
    elsif v_phone is not null then
      select id, slug into v_acc_id, v_acc_slug from painel.whatsapp_accounts
       where phone = v_phone and provider = case when v_source = 'import' then provider else v_source end
       order by (provider = v_source) desc limit 1;
    end if;
    if v_acc_id is null and (v_phone is not null or nullif(v_acc->>'slug', '') is not null) then
      v_acc_slug := coalesce(nullif(v_acc->>'slug', ''),
                             left(coalesce(nullif(lower(v_acc->>'owner'), ''), 'socio') || '-' || v_source || '-' || right(coalesce(painel._wa_digitos(v_phone), 'x'), 4), 60));
      v_acc_slug := regexp_replace(v_acc_slug, '[^a-z0-9-]', '-', 'g');
      insert into painel.whatsapp_accounts (slug, owner, label, phone, provider, external_id, status, last_event_at)
      values (v_acc_slug, nullif(lower(v_acc->>'owner'), ''), nullif(v_acc->>'label', ''), v_phone,
              case when v_source = 'import' then 'import' else v_source end, nullif(v_acc->>'external_id', ''),
              case when v_source = 'import' then 'pending' else 'connected' end,
              case when v_source = 'import' then null else now() end)
      on conflict (slug) do update set last_event_at = excluded.last_event_at
      returning id into v_acc_id;
    elsif v_acc_id is not null and v_source <> 'import' then
      update painel.whatsapp_accounts set status = 'connected', last_event_at = now() where id = v_acc_id;
    end if;
  end if;

  -- destino: cliente e/ou projeto (projeto sem cliente herda o cliente do projeto)
  if nullif(v_chat->>'client', '') is not null then
    v_client := painel._client_id(v_chat->>'client');
  end if;
  if nullif(v_chat->>'project', '') is not null then
    select id, coalesce(v_client, client_id) into v_project, v_client from painel.projects where slug = v_chat->>'project';
    if v_project is null then
      raise exception 'projeto_nao_encontrado: o projeto "%" não existe', v_chat->>'project' using errcode = 'PT404';
    end if;
  end if;

  v_ext := case when v_source = 'import' then trim(v_chat->>'external_id')
                else coalesce(v_acc_slug, '-') || '|' || trim(v_chat->>'external_id') end;

  insert into painel.whatsapp_chats (source, account_id, owner, external_id, title, is_group, contact_name, contact_phone,
                                     client_id, project_id, our_authors)
  values (v_source, v_acc_id, coalesce(nullif(lower(p->>'owner'), ''), nullif(lower(v_acc->>'owner'), '')), v_ext,
          coalesce(nullif(trim(v_chat->>'title'), ''), nullif(v_chat->>'contact_name', ''), trim(v_chat->>'external_id')),
          coalesce((v_chat->>'is_group')::boolean, false), nullif(v_chat->>'contact_name', ''),
          case when painel._wa_digitos(v_chat->>'contact_phone') is not null then '+' || painel._wa_digitos(v_chat->>'contact_phone') end,
          v_client, v_project,
          coalesce((select array_agg(x) from jsonb_array_elements_text(case when jsonb_typeof(v_chat->'our_authors') = 'array' then v_chat->'our_authors' else '[]'::jsonb end) x), '{}'))
  on conflict (source, external_id) do update set
    account_id    = coalesce(excluded.account_id, painel.whatsapp_chats.account_id),
    owner         = coalesce(excluded.owner, painel.whatsapp_chats.owner),
    title         = case when v_source = 'import' or nullif(trim(v_chat->>'title'), '') is not null then excluded.title else painel.whatsapp_chats.title end,
    is_group      = excluded.is_group or painel.whatsapp_chats.is_group,
    contact_name  = coalesce(excluded.contact_name, painel.whatsapp_chats.contact_name),
    contact_phone = coalesce(excluded.contact_phone, painel.whatsapp_chats.contact_phone),
    client_id     = coalesce(excluded.client_id, painel.whatsapp_chats.client_id),
    project_id    = coalesce(excluded.project_id, painel.whatsapp_chats.project_id),
    our_authors   = (select coalesce(array_agg(distinct x), '{}') from unnest(painel.whatsapp_chats.our_authors || excluded.our_authors) x)
  returning id, client_id into v_chat_id, v_client;

  -- sem cliente: liga sozinho pelo telefone de um contato de cliente (últimos 8 dígitos)
  if v_client is null then
    select cl.id into v_client
      from painel.whatsapp_chats c, painel.clients cl, jsonb_array_elements(cl.contacts) ct
     where c.id = v_chat_id and length(painel._wa_digitos(c.contact_phone)) >= 8
       and right(painel._wa_digitos(ct->>'phone'), 8) = right(painel._wa_digitos(c.contact_phone), 8)
     limit 1;
    if v_client is not null then
      update painel.whatsapp_chats set client_id = v_client where id = v_chat_id;
    end if;
  end if;

  if jsonb_typeof(p->'import') = 'object' then
    insert into painel.whatsapp_imports (chat_id, filename, format, parsed, created_by)
    values (v_chat_id, p->'import'->>'filename', p->'import'->>'format', jsonb_array_length(coalesce(p->'messages', '[]'::jsonb)),
            coalesce(nullif(p->'import'->>'created_by', ''), 'human'))
    returning id into v_import;
  end if;

  -- Mensagens em lote: cada uma ganha a assinatura (minuto + lado + tipo + texto + anexo) e a ordem dentro do lote
  -- (dois "ok" no mesmo minuto continuam dois). Assinatura nova entra; repetida é duplicata (e ganha o id do provedor
  -- se a que existe não tinha). Só a colisão de duas mensagens ao vivo diferentes (ids diferentes) passa pelo laço.
  begin
    create temp table if not exists _wa_lote (
      i bigint, sent timestamptz, author_name text, author_phone text, from_us boolean, kind text, body text,
      media jsonb, edited boolean, ext text, base text, hash text, existe_id uuid, existe_ext text, ext_existe boolean
    ) on commit drop;
    truncate _wa_lote;
    insert into _wa_lote (i, sent, author_name, author_phone, from_us, kind, body, media, edited, ext, base)
    select t.i, s.sent,
           coalesce(nullif(t.x->>'author_name', ''),
                    case when s.kind = 'system' then null
                         when s.from_us then initcap(coalesce(nullif(p->>'owner', ''), nullif(v_acc->>'owner', '')))
                         when not coalesce((v_chat->>'is_group')::boolean, false) then nullif(v_chat->>'contact_name', '') end),
           case when painel._wa_digitos(t.x->>'author_phone') is not null then '+' || painel._wa_digitos(t.x->>'author_phone') end,
           s.from_us, s.kind, nullif(t.x->>'body', ''),
           case when jsonb_typeof(t.x->'media') = 'object' then t.x->'media' end,
           coalesce((t.x->>'edited')::boolean, false), nullif(t.x->>'external_id', ''),
           encode(sha256(convert_to(
             to_char(date_trunc('minute', s.sent) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI') || '|' || s.from_us::text || '|' ||
             s.kind || '|' || regexp_replace(btrim(coalesce(t.x->>'body', '')), '\s+', ' ', 'g') || '|' || coalesce(t.x->'media'->>'filename', ''),
             'UTF8')), 'hex')
      from jsonb_array_elements(coalesce(p->'messages', '[]'::jsonb)) with ordinality t(x, i)
      cross join lateral (
        select case when nullif(t.x->>'sent_at', '') is not null then (t.x->>'sent_at')::timestamptz
                    when nullif(t.x->>'local_at', '') is not null then ((t.x->>'local_at')::timestamp at time zone v_tz) end as sent,
               k.kind,
               case when k.kind = 'system' then false else coalesce((t.x->>'from_us')::boolean, false) end as from_us
          from (select case when coalesce(nullif(t.x->>'kind', ''), 'text') in ('text','media','system','deleted')
                            then coalesce(nullif(t.x->>'kind', ''), 'text') else 'text' end as kind) k
      ) s;
  exception
    when invalid_datetime_format or datetime_field_overflow or invalid_text_representation then
      raise exception 'data_invalida: alguma mensagem tem data que não é ISO 8601 (%)', sqlerrm using errcode = '22023';
  end;
  if exists (select 1 from _wa_lote where sent is null) then
    raise exception 'mensagem_sem_data: cada mensagem precisa de sent_at (ISO com fuso) ou local_at' using errcode = '22023';
  end if;
  select min(sent), max(sent) into v_min, v_max from _wa_lote;

  update _wa_lote l set hash = left(l.base, 40) || ':' || (o.n - 1)
    from (select i, row_number() over (partition by base order by i) as n from _wa_lote) o where o.i = l.i;
  update _wa_lote l set ext_existe = exists (select 1 from painel.whatsapp_messages x where x.chat_id = v_chat_id and x.external_id = l.ext)
   where l.ext is not null;
  update _wa_lote l set existe_id = x.id, existe_ext = x.external_id
    from painel.whatsapp_messages x where x.chat_id = v_chat_id and x.hash = l.hash;

  -- assinaturas novas
  with ins as (
    insert into painel.whatsapp_messages (chat_id, sent_at, author_name, author_phone, from_us, kind, body, media, edited,
                                          external_id, hash, source, import_id)
    select v_chat_id, sent, author_name, author_phone, from_us, kind, body, media, edited, ext, hash, v_source, v_import
      from _wa_lote
     where existe_id is null and not coalesce(ext_existe, false)
     order by i
    on conflict do nothing
    returning 1
  )
  select count(*) into v_ins from ins;
  -- a mesma mensagem vinda de outra fonte: guarda o id do provedor
  update painel.whatsapp_messages x set external_id = l.ext
    from _wa_lote l
   where x.id = l.existe_id and l.ext is not null and x.external_id is null and not coalesce(l.ext_existe, false);
  -- colisão rara: mesma assinatura, ids de provedor diferentes = outra mensagem; procura a próxima ordem livre
  for m in select to_jsonb(l) from _wa_lote l
            where l.existe_id is not null and l.ext is not null and l.existe_ext is not null
              and l.existe_ext <> l.ext and not coalesce(l.ext_existe, false) order by l.i loop
    v_n := split_part(m->>'hash', ':', 2)::int + 1;
    loop
      v_hash := left(m->>'base', 40) || ':' || v_n;
      select id, external_id into v_exist from painel.whatsapp_messages where chat_id = v_chat_id and hash = v_hash;
      if not found then
        insert into painel.whatsapp_messages (chat_id, sent_at, author_name, author_phone, from_us, kind, body, media, edited,
                                              external_id, hash, source, import_id)
        values (v_chat_id, (m->>'sent')::timestamptz, m->>'author_name', m->>'author_phone', (m->>'from_us')::boolean,
                m->>'kind', m->>'body', m->'media', (m->>'edited')::boolean, m->>'ext', v_hash, v_source, v_import);
        v_ins := v_ins + 1;
        exit;
      elsif v_exist.external_id is null or v_exist.external_id = m->>'ext' then
        exit;
      end if;
      v_n := v_n + 1;
    end loop;
  end loop;
  v_dup := (select count(*) from _wa_lote)::int - v_ins;
  truncate _wa_lote;

  perform painel._wa_recalcular(v_chat_id);
  if v_import is not null then
    update painel.whatsapp_imports set inserted = v_ins, duplicates = v_dup, period_from = v_min, period_to = v_max where id = v_import;
  end if;

  return jsonb_build_object('chat_id', v_chat_id, 'import_id', v_import, 'account_id', v_acc_id,
                            'inserted', v_ins, 'duplicates', v_dup,
                            'client', (select slug from painel.clients where id = v_client),
                            'project', (select slug from painel.projects where id = v_project));
end $fn$;

-- ---------------------------------------------------------------- 4. leituras
-- p = {client?, project?, owner?, account?, q?, limit?}
create or replace function painel.whatsapp_list_chats(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare
  v_client  uuid;
  v_project uuid;
  v_limit   int := least(greatest(coalesce((p->>'limit')::int, 50), 1), 500);
  v_q       text := nullif(trim(p->>'q'), '');
  v_ids     uuid[];
begin
  if nullif(p->>'client', '') is not null then v_client := painel._client_id(p->>'client'); end if;
  if nullif(p->>'project', '') is not null then
    select id into v_project from painel.projects where slug = p->>'project';
    if v_project is null then
      raise exception 'projeto_nao_encontrado: o projeto "%" não existe', p->>'project' using errcode = 'PT404';
    end if;
  end if;
  select coalesce(array_agg(c.id order by c.last_message_at desc nulls last, c.created_at desc), '{}') into v_ids
    from painel.whatsapp_chats c
    left join painel.projects pr on pr.id = c.project_id
    left join painel.whatsapp_accounts a on a.id = c.account_id
   where (v_project is null or c.project_id = v_project)
     and (v_client is null or c.client_id = v_client or pr.client_id = v_client)
     and (nullif(p->>'owner', '') is null or c.owner = lower(p->>'owner'))
     and (nullif(p->>'account', '') is null or a.slug = p->>'account')
     and (v_q is null or c.title ilike '%' || v_q || '%' or c.contact_name ilike '%' || v_q || '%'
          or c.contact_phone like '%' || coalesce(painel._wa_digitos(v_q), '§') || '%');
  return jsonb_build_object(
    'items', coalesce((select jsonb_agg(painel._wa_chat(x) order by o) from unnest(v_ids[1:v_limit]) with ordinality u(x, o)), '[]'::jsonb),
    'total', coalesce(array_length(v_ids, 1), 0));
end $fn$;

-- p = {id, before?, limit?, q?}
create or replace function painel.whatsapp_get_chat(p jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare
  v_id     uuid;
  v_limit  int := least(greatest(coalesce((p->>'limit')::int, 200), 1), 1000);
  v_before timestamptz := nullif(p->>'before', '')::timestamptz;
  v_q      tsquery := case when nullif(trim(p->>'q'), '') is not null then websearch_to_tsquery('portuguese', p->>'q') end;
  v_chat   jsonb;
  v_msgs   jsonb;
  v_mais   boolean;
begin
  begin
    v_id := (p->>'id')::uuid;
  exception when others then
    raise exception 'conversa_nao_encontrada: id inválido' using errcode = 'PT404';
  end;
  v_chat := painel._wa_chat(v_id);
  if v_chat is null then
    raise exception 'conversa_nao_encontrada: a conversa "%" não existe', p->>'id' using errcode = 'PT404';
  end if;
  v_chat := v_chat || jsonb_build_object('participants', coalesce((
    select jsonb_agg(jsonb_build_object('name', autor, 'messages', n, 'from_us', nos) order by n desc)
      from (select coalesce(author_name, '?') as autor, count(*) as n, bool_or(from_us) as nos
              from painel.whatsapp_messages where chat_id = v_id and kind <> 'system' group by 1) s), '[]'::jsonb));
  with pagina as (
    select m.id, row_number() over (order by m.sent_at desc, m.created_at desc) as rn
      from painel.whatsapp_messages m
     where m.chat_id = v_id and (v_before is null or m.sent_at < v_before) and (v_q is null or m.tsv @@ v_q)
     order by m.sent_at desc, m.created_at desc
     limit v_limit + 1
  )
  select coalesce(jsonb_agg(painel._wa_msg(x) order by x.sent_at, x.created_at) filter (where pg.rn <= v_limit), '[]'::jsonb),
         count(*) > v_limit
    into v_msgs, v_mais
    from pagina pg join painel.whatsapp_messages x on x.id = pg.id;
  return jsonb_build_object('chat', v_chat, 'messages', v_msgs, 'has_more', coalesce(v_mais, false));
end $fn$;

-- p = {id, client?: slug|null, project?: slug|null, title?, owner?, our_authors?: [..]}
create or replace function painel.whatsapp_update_chat(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_id      uuid;
  v_client  uuid;
  v_project uuid;
  v_autores text[];
begin
  begin
    v_id := (p->>'id')::uuid;
  exception when others then
    raise exception 'conversa_nao_encontrada: id inválido' using errcode = 'PT404';
  end;
  if not exists (select 1 from painel.whatsapp_chats where id = v_id) then
    raise exception 'conversa_nao_encontrada: a conversa "%" não existe', p->>'id' using errcode = 'PT404';
  end if;
  if p ? 'client' and nullif(p->>'client', '') is not null then v_client := painel._client_id(p->>'client'); end if;
  if p ? 'project' and nullif(p->>'project', '') is not null then
    select id into v_project from painel.projects where slug = p->>'project';
    if v_project is null then
      raise exception 'projeto_nao_encontrado: o projeto "%" não existe', p->>'project' using errcode = 'PT404';
    end if;
  end if;
  if jsonb_typeof(p->'our_authors') = 'array' then
    select coalesce(array_agg(trim(x)), '{}') into v_autores from jsonb_array_elements_text(p->'our_authors') x where trim(x) <> '';
  end if;
  update painel.whatsapp_chats set
    client_id   = case when p ? 'client' then v_client else client_id end,
    project_id  = case when p ? 'project' then v_project else project_id end,
    title       = coalesce(nullif(trim(p->>'title'), ''), title),
    owner       = case when p ? 'owner' then nullif(lower(p->>'owner'), '') else owner end,
    our_authors = coalesce(v_autores, our_authors)
  where id = v_id;
  if v_autores is not null then
    update painel.whatsapp_messages set from_us = lower(coalesce(author_name, '')) = any (select lower(a) from unnest(v_autores) a)
     where chat_id = v_id and kind <> 'system';
    perform painel._wa_recalcular(v_id);
  end if;
  return painel._wa_chat(v_id);
end $fn$;

-- p = {id}: apaga a conversa, as mensagens, o resumo da memória e a atividade do cliente
create or replace function painel.whatsapp_delete_chat(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_id uuid;
begin
  begin
    v_id := (p->>'id')::uuid;
  exception when others then
    raise exception 'conversa_nao_encontrada: id inválido' using errcode = 'PT404';
  end;
  delete from painel.whatsapp_chats where id = v_id;
  if not found then
    raise exception 'conversa_nao_encontrada: a conversa "%" não existe', p->>'id' using errcode = 'PT404';
  end if;
  delete from painel.memoria where fonte = 'whatsapp' and chave = 'whatsapp:' || v_id;
  update painel.client_activities set deleted_at = now() where key = 'whatsapp:' || v_id and deleted_at is null;
  return jsonb_build_object('deleted', true, 'id', v_id);
end $fn$;

-- p = {q, client?, project?, chat?, limit?}
create or replace function painel.whatsapp_search(p jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare
  v_q      tsquery;
  v_client uuid;
  v_project uuid;
  v_limit  int := least(greatest(coalesce((p->>'limit')::int, 30), 1), 200);
  v_chats  uuid[];
begin
  if coalesce(trim(p->>'q'), '') = '' then
    raise exception 'busca_vazia: informe q' using errcode = '22023';
  end if;
  v_q := websearch_to_tsquery('portuguese', p->>'q');
  if nullif(p->>'client', '') is not null then v_client := painel._client_id(p->>'client'); end if;
  if nullif(p->>'project', '') is not null then
    select id into v_project from painel.projects where slug = p->>'project';
    if v_project is null then
      raise exception 'projeto_nao_encontrado: o projeto "%" não existe', p->>'project' using errcode = 'PT404';
    end if;
  end if;
  if v_client is not null or v_project is not null then v_chats := painel._wa_chats_de(v_client, v_project); end if;
  return jsonb_build_object('items', coalesce((
    select jsonb_agg(jsonb_build_object(
             'message', painel._wa_msg(m),
             'chat', jsonb_build_object('id', c.id, 'title', c.title,
                       'client', (select slug from painel.clients where id = c.client_id),
                       'project', (select slug from painel.projects where id = c.project_id)))
           order by m.sent_at desc)
      from (select x.id from painel.whatsapp_messages x
             where x.tsv @@ v_q
               and (v_chats is null or x.chat_id = any (v_chats))
               and (nullif(p->>'chat', '') is null or x.chat_id::text = p->>'chat')
             order by ts_rank_cd(x.tsv, v_q) desc, x.sent_at desc
             limit v_limit) s
      join painel.whatsapp_messages m on m.id = s.id
      join painel.whatsapp_chats c on c.id = m.chat_id), '[]'::jsonb));
end $fn$;

-- métricas de um conjunto de conversas
create or replace function painel._wa_metricas(p_chats uuid[]) returns jsonb
language sql stable as $fn$
  with m as (
    select chat_id, sent_at, from_us, author_name, body
      from painel.whatsapp_messages where chat_id = any (p_chats) and kind <> 'system'
  ),
  ultima as (select * from m order by sent_at desc limit 1),
  -- por conversa: se eles falaram por último, desde quando esperam (primeiro recado depois da nossa última)
  espera as (
    select min(t.desde) as desde from (
      select c.id, (select min(x.sent_at) from m x
                     where x.chat_id = c.id and not x.from_us
                       and x.sent_at > coalesce((select max(y.sent_at) from m y where y.chat_id = c.id and y.from_us), '-infinity')) as desde
        from painel.whatsapp_chats c where c.id = any (p_chats) and c.last_from_us = false
    ) t
  ),
  semanas as (
    select gs::date as week_start
      from generate_series(date_trunc('week', (now() at time zone 'America/Sao_Paulo')) - interval '7 weeks',
                           date_trunc('week', (now() at time zone 'America/Sao_Paulo')), interval '1 week') gs
  ),
  janela as (
    select date_trunc('week', sent_at at time zone 'America/Sao_Paulo')::date as week_start,
           (sent_at at time zone 'America/Sao_Paulo')::date as dia, from_us
      from m where sent_at >= (date_trunc('week', (now() at time zone 'America/Sao_Paulo')) - interval '7 weeks') at time zone 'America/Sao_Paulo'
  ),
  -- turnos: a primeira mensagem de cada sequência de um lado; resposta = início do turno - início do turno anterior
  turnos as (
    select chat_id, sent_at, from_us from (
      select chat_id, sent_at, from_us, lag(from_us) over (partition by chat_id order by sent_at) as antes
        from m where sent_at > now() - interval '90 days'
    ) t where antes is null or antes <> from_us
  ),
  respostas as (
    select from_us, extract(epoch from (sent_at - lag(sent_at) over (partition by chat_id order by sent_at))) / 60.0 as minutos,
           lag(from_us) over (partition by chat_id order by sent_at) as antes
      from turnos
  )
  select jsonb_build_object(
    'chats', coalesce(array_length(p_chats, 1), 0),
    'messages', (select count(*) from m),
    'last_interaction_at', (select sent_at from ultima),
    'last_from', (select case when from_us then 'us' else 'them' end from ultima),
    'last_message', (select jsonb_build_object('author', author_name, 'body', left(body, 300), 'sent_at', sent_at, 'from_us', from_us) from ultima),
    'waiting_reply_since', (select desde from espera),
    'messages_per_week', (select round(count(*) / 8.0, 1) from janela),
    'active_days_per_week', (select round(count(distinct dia) / 8.0, 1) from janela),
    'weeks', (select jsonb_agg(jsonb_build_object('week_start', s.week_start,
                       'from_us', (select count(*) from janela j where j.week_start = s.week_start and j.from_us),
                       'from_them', (select count(*) from janela j where j.week_start = s.week_start and not j.from_us))
                     order by s.week_start) from semanas s),
    'response_time_min', jsonb_build_object(
       'us',   (select round(percentile_cont(0.5) within group (order by minutos)::numeric, 1) from respostas
                 where from_us and antes = false and minutos < 30 * 24 * 60),
       'them', (select round(percentile_cont(0.5) within group (order by minutos)::numeric, 1) from respostas
                 where not from_us and antes = true and minutos < 30 * 24 * 60)))
$fn$;

-- negócio aberto principal, tarefas abertas e última atividade do cliente
create or replace function painel._wa_crm(p_client uuid) returns jsonb
language sql stable as $fn$
  select case when p_client is null then null else jsonb_build_object(
    'deal', (select jsonb_build_object('id', d.id, 'title', d.title, 'stage', d.stage, 'outcome', d.outcome,
                                       'temperature', d.temperature, 'next_step', d.next_step, 'next_step_at', d.next_step_at)
               from painel.crm_deals d where d.client_id = p_client and d.archived_at is null
              order by (d.outcome = 'open') desc, d.priority, d.updated_at desc limit 1),
    'open_tasks', (select count(*) from painel.client_activities a
                    where a.client_id = p_client and a.kind = 'task' and a.done_at is null and a.deleted_at is null),
    'last_activity_at', (select max(a.created_at) from painel.client_activities a where a.client_id = p_client and a.deleted_at is null))
  end
$fn$;

-- p = {client?, project?}: sem filtro, todos os clientes com conversa ou negócio aberto
create or replace function painel.whatsapp_metrics(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare
  v_client  uuid;
  v_project uuid;
  pr        record;
begin
  if nullif(p->>'project', '') is not null then
    select * into pr from painel.projects where slug = p->>'project';
    if pr.id is null then
      raise exception 'projeto_nao_encontrado: o projeto "%" não existe', p->>'project' using errcode = 'PT404';
    end if;
    return jsonb_build_object('items', jsonb_build_array(
      painel._wa_metricas(painel._wa_chats_de(null, pr.id)) || jsonb_build_object(
        'client', (select jsonb_build_object('slug', c.slug, 'name', c.name, 'status', c.status) from painel.clients c where c.id = pr.client_id),
        'project', jsonb_build_object('slug', pr.slug, 'name', pr.name),
        'crm', painel._wa_crm(pr.client_id))));
  end if;
  if nullif(p->>'client', '') is not null then v_client := painel._client_id(p->>'client'); end if;
  return jsonb_build_object('items', coalesce((
    select jsonb_agg(x.item order by x.ultima desc nulls last, x.nome)
      from (
        select painel._wa_metricas(painel._wa_chats_de(c.id, null)) || jsonb_build_object(
                 'client', jsonb_build_object('slug', c.slug, 'name', c.name, 'status', c.status),
                 'project', null,
                 'crm', painel._wa_crm(c.id)) as item,
               (select max(ch.last_message_at) from painel.whatsapp_chats ch where ch.id = any (painel._wa_chats_de(c.id, null))) as ultima,
               c.name as nome
          from painel.clients c
         where (v_client is not null and c.id = v_client)
            or (v_client is null and (
                  exists (select 1 from painel.whatsapp_chats ch left join painel.projects pj on pj.id = ch.project_id
                           where ch.client_id = c.id or pj.client_id = c.id)
               or exists (select 1 from painel.crm_deals d where d.client_id = c.id and d.outcome = 'open' and d.archived_at is null)))
      ) x), '[]'::jsonb));
end $fn$;

-- pacote do comercial para o Vega: métricas + CRM + conversas com resumo + últimas mensagens (compactas)
-- p = {client? | project?, recent?}
create or replace function painel.whatsapp_commercial(p jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare
  v_client  uuid;
  v_project uuid;
  v_chats   uuid[];
  v_n       int := least(greatest(coalesce((p->>'recent')::int, 40), 0), 200);
begin
  if nullif(p->>'client', '') is null and nullif(p->>'project', '') is null then
    raise exception 'destino_obrigatorio: informe client ou project' using errcode = '22023';
  end if;
  if nullif(p->>'project', '') is not null then
    select id into v_project from painel.projects where slug = p->>'project';
    if v_project is null then
      raise exception 'projeto_nao_encontrado: o projeto "%" não existe', p->>'project' using errcode = 'PT404';
    end if;
  else
    v_client := painel._client_id(p->>'client');
  end if;
  v_chats := painel._wa_chats_de(v_client, v_project);
  return jsonb_build_object(
    'metrics', painel.whatsapp_metrics(jsonb_strip_nulls(jsonb_build_object('client', p->>'client', 'project', p->>'project')))->'items'->0,
    'chats', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'title', c.title, 'owner', c.owner, 'source', c.source,
                                          'messages', c.message_count, 'last_message_at', c.last_message_at,
                                          'summary', c.summary) order by c.last_message_at desc nulls last)
                         from painel.whatsapp_chats c where c.id = any (v_chats)), '[]'::jsonb),
    'recent', coalesce((select jsonb_agg(r.linha order by r.sent_at)
                          from (select m.sent_at,
                                       to_char(m.sent_at at time zone 'America/Sao_Paulo', 'DD/MM HH24:MI') || ' ' ||
                                       case when m.from_us then '[nós] ' else '' end || coalesce(m.author_name, '?') || ': ' ||
                                       coalesce(left(m.body, 400), '(' || m.kind || ')') as linha
                                  from painel.whatsapp_messages m
                                 where m.chat_id = any (v_chats) and m.kind <> 'system'
                                 order by m.sent_at desc limit v_n) r), '[]'::jsonb));
end $fn$;

-- ---------------------------------------------------------------- 5. contas
-- p = {slug? , owner?, label?, phone?, provider?, external_id?, status?, config?}
create or replace function painel.whatsapp_upsert_account(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_prov  text := coalesce(nullif(p->>'provider', ''), 'import');
  v_phone text := case when painel._wa_digitos(p->>'phone') is not null then '+' || painel._wa_digitos(p->>'phone') end;
  v_slug  text := nullif(p->>'slug', '');
  v_id    uuid;
begin
  if v_prov not in ('import','periskope','zombee','webhook') then
    raise exception 'provedor_invalido: provider deve ser import, periskope, zombee ou webhook' using errcode = '22023';
  end if;
  if coalesce(p->>'status', 'pending') not in ('pending','connected','disconnected') then
    raise exception 'estado_invalido: status deve ser pending, connected ou disconnected' using errcode = '22023';
  end if;
  if v_slug is null and v_phone is not null then
    select slug into v_slug from painel.whatsapp_accounts where provider = v_prov and phone = v_phone;
  end if;
  if v_slug is null then
    v_slug := regexp_replace(left(coalesce(nullif(lower(p->>'owner'), ''), 'socio') || '-' || v_prov ||
                coalesce('-' || right(painel._wa_digitos(v_phone), 4), ''), 60), '[^a-z0-9-]', '-', 'g');
  end if;
  if v_slug !~ '^[a-z0-9][a-z0-9-]{0,62}$' then
    raise exception 'slug_invalido: use kebab-case (ex.: bruno-periskope)' using errcode = '22023';
  end if;
  insert into painel.whatsapp_accounts (slug, owner, label, phone, provider, external_id, status, config)
  values (v_slug, nullif(lower(p->>'owner'), ''), nullif(p->>'label', ''), v_phone, v_prov, nullif(p->>'external_id', ''),
          coalesce(nullif(p->>'status', ''), 'pending'), case when jsonb_typeof(p->'config') = 'object' then p->'config' else '{}'::jsonb end)
  on conflict (slug) do update set
    owner       = case when p ? 'owner' then excluded.owner else painel.whatsapp_accounts.owner end,
    label       = case when p ? 'label' then excluded.label else painel.whatsapp_accounts.label end,
    phone       = case when p ? 'phone' then excluded.phone else painel.whatsapp_accounts.phone end,
    provider    = case when p ? 'provider' then excluded.provider else painel.whatsapp_accounts.provider end,
    external_id = case when p ? 'external_id' then excluded.external_id else painel.whatsapp_accounts.external_id end,
    status      = case when p ? 'status' then excluded.status else painel.whatsapp_accounts.status end,
    config      = case when p ? 'config' then excluded.config else painel.whatsapp_accounts.config end
  returning id into v_id;
  return (select x from jsonb_array_elements(painel.whatsapp_list_accounts('{}'::jsonb)->'items') x where x->>'id' = v_id::text);
end $fn$;

create or replace function painel.whatsapp_list_accounts(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select jsonb_build_object('items', coalesce(jsonb_agg(jsonb_build_object(
           'id', a.id, 'slug', a.slug, 'owner', a.owner, 'label', a.label, 'phone', a.phone, 'provider', a.provider,
           'external_id', a.external_id, 'status', a.status, 'config', a.config, 'last_event_at', a.last_event_at,
           'chats', (select count(*) from painel.whatsapp_chats c where c.account_id = a.id),
           'messages', (select coalesce(sum(c.message_count), 0) from painel.whatsapp_chats c where c.account_id = a.id),
           'created_at', a.created_at) order by a.owner nulls last, a.slug), '[]'::jsonb))
    from painel.whatsapp_accounts a
$fn$;

-- ---------------------------------------------------------------- 6. permissões
revoke all on function painel._wa_digitos(text), painel._wa_recalcular(uuid), painel._wa_msg(painel.whatsapp_messages),
  painel._wa_chat(uuid), painel._wa_chats_de(uuid, uuid), painel._wa_metricas(uuid[]), painel._wa_crm(uuid)
  from public, anon, authenticated, service_role;
revoke all on function painel.whatsapp_ingest(jsonb), painel.whatsapp_list_chats(jsonb), painel.whatsapp_get_chat(jsonb),
  painel.whatsapp_update_chat(jsonb), painel.whatsapp_delete_chat(jsonb), painel.whatsapp_search(jsonb),
  painel.whatsapp_metrics(jsonb), painel.whatsapp_commercial(jsonb), painel.whatsapp_upsert_account(jsonb),
  painel.whatsapp_list_accounts(jsonb)
  from public, anon, authenticated, service_role;
grant execute on function painel.whatsapp_ingest(jsonb), painel.whatsapp_list_chats(jsonb), painel.whatsapp_get_chat(jsonb),
  painel.whatsapp_update_chat(jsonb), painel.whatsapp_delete_chat(jsonb), painel.whatsapp_search(jsonb),
  painel.whatsapp_metrics(jsonb), painel.whatsapp_commercial(jsonb), painel.whatsapp_upsert_account(jsonb),
  painel.whatsapp_list_accounts(jsonb)
  to service_role;
