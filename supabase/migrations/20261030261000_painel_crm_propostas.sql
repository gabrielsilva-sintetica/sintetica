-- Área "Proposta" no negócio do CRM (migration ADITIVA; chat C4 "Painel | Propostas e contratos da Sintetica", pedido do
-- Gabriel em 2026-10-30: "uma área dentro do CRM, no card do cliente, a depender da fase da esteira que ele estiver,
-- onde preenchemos os campos que precisamos para a proposta, mandamos mais um texto ou áudio ou documento, e aí ele monta
-- a proposta com todo o contexto, escopo, etc."). Método e campos: docs/comercial/propostas-e-contratos.md.
-- Não muda tabela nem função existente.
--
-- painel.crm_proposals          a proposta em preparo de cada negócio (uma por negócio): tipo, campos e entradas
--   kind                        facilitada | contrato
--   fields                      campos do método (objeto livre; a tela e o Vega conhecem as chaves, ex.: execucoes)
--   inputs                      entradas extras: [{id, kind: text|audio|document, text, url, nome, tipo, created_at}]
-- painel.crm_proposal_versions  cada geração: número (SIN-P/C-AAAA-NNN), versão, retrato dos campos e entradas, o que
--                               o Vega montou (content), arquivos no Drive (.docx e Google Doc), conversa e estado
-- painel.crm_proposal_counters  sequência dos números por prefixo e ano (SIN-P-2026 começa em 3: P-001 a P-003 já
--                               foram usados nos rascunhos à mão de 30/10; SIN-C-2026 em 1)
--
-- Regra do Gabriel: nenhuma validação que bloqueie além do essencial (negócio existe, tipo conhecido).

-- ---------------------------------------------------------------- 1. tabelas
create table if not exists painel.crm_proposals (
  id         uuid primary key default gen_random_uuid(),
  deal_id    uuid not null unique references painel.crm_deals(id) on delete cascade,
  client_id  uuid not null references painel.clients(id) on delete cascade,
  kind       text not null default 'facilitada' check (kind in ('facilitada','contrato')),
  fields     jsonb not null default '{}'::jsonb check (jsonb_typeof(fields) = 'object'),
  inputs     jsonb not null default '[]'::jsonb check (jsonb_typeof(inputs) = 'array'),
  created_by text not null default 'human',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists painel.crm_proposal_versions (
  id           uuid primary key default gen_random_uuid(),
  proposal_id  uuid not null references painel.crm_proposals(id) on delete cascade,
  version      integer not null check (version >= 1),
  kind         text not null check (kind in ('facilitada','contrato')),
  number       text not null,
  status       text not null default 'generating' check (status in ('generating','ready','error')),
  stage        text,
  fields       jsonb not null default '{}'::jsonb,
  inputs       jsonb not null default '[]'::jsonb,
  content      jsonb,
  title        text,
  summary      text,
  folder_id    text,
  docx_file_id text,
  gdoc_id      text,
  thread_id    uuid references painel.chat_threads(id) on delete set null,
  error        text,
  created_by   text not null default 'human',
  created_at   timestamptz not null default now(),
  finished_at  timestamptz,
  unique (proposal_id, version)
);
create index if not exists crm_proposal_versions_proposal_idx on painel.crm_proposal_versions (proposal_id, version desc);

create table if not exists painel.crm_proposal_counters (
  prefix text primary key,
  last   integer not null default 0
);
insert into painel.crm_proposal_counters (prefix, last) values ('SIN-P-2026', 3), ('SIN-C-2026', 1)
on conflict (prefix) do nothing;

create trigger trg_crm_proposals_updated before update on painel.crm_proposals for each row execute function painel.set_updated_at();
-- aviso de mudança: a tela da gaveta recarrega quando a geração termina
create trigger trg_notify_crm_proposals         after insert or update on painel.crm_proposals         for each row execute function painel.notify_change();
create trigger trg_notify_crm_proposal_versions after insert or update on painel.crm_proposal_versions for each row execute function painel.notify_change();

alter table painel.crm_proposals         enable row level security;
alter table painel.crm_proposal_versions enable row level security;
alter table painel.crm_proposal_counters enable row level security;
revoke all on painel.crm_proposals, painel.crm_proposal_versions, painel.crm_proposal_counters
  from public, anon, authenticated, service_role;

-- ---------------------------------------------------------------- 2. auxiliares (ninguém chama por RPC)
create or replace function painel._deal_for_proposal(p jsonb) returns painel.crm_deals
language plpgsql as $fn$
declare d painel.crm_deals;
begin
  if coalesce(p->>'deal_id', '') = '' then
    raise exception 'negocio_obrigatorio: informe "deal_id"' using errcode = '22023';
  end if;
  select * into d from painel.crm_deals where id = (p->>'deal_id')::uuid;
  if d.id is null then
    raise exception 'negocio_nao_encontrado: o negócio "%" não existe', p->>'deal_id' using errcode = 'PT404';
  end if;
  return d;
end $fn$;

create or replace function painel._proposal_version_json(v painel.crm_proposal_versions) returns jsonb
language sql stable as $fn$
  select jsonb_build_object(
    'id', v.id, 'version', v.version, 'kind', v.kind, 'number', v.number, 'status', v.status, 'stage', v.stage,
    'fields', v.fields, 'inputs', v.inputs, 'content', v.content, 'title', v.title, 'summary', v.summary,
    'folder_id', v.folder_id, 'docx_file_id', v.docx_file_id, 'gdoc_id', v.gdoc_id,
    'docx_url', case when v.docx_file_id is not null then 'https://drive.google.com/file/d/' || v.docx_file_id || '/view' end,
    'gdoc_url', case when v.gdoc_id is not null then 'https://docs.google.com/document/d/' || v.gdoc_id || '/edit' end,
    'thread_id', v.thread_id, 'error', v.error, 'created_by', v.created_by, 'created_at', v.created_at,
    'finished_at', v.finished_at);
$fn$;

-- tudo o que a gaveta precisa: a proposta (ou o padrão, se ainda não existe), as versões, o negócio e o cliente
create or replace function painel._proposal_bundle(d painel.crm_deals) returns jsonb
language plpgsql stable as $fn$
declare pr painel.crm_proposals; c painel.clients;
begin
  select * into pr from painel.crm_proposals where deal_id = d.id;
  select * into c from painel.clients where id = d.client_id;
  return jsonb_build_object(
    'proposal', case when pr.id is null then jsonb_build_object(
        'id', null, 'deal_id', d.id,
        'kind', case when d.outcome = 'won' then 'contrato' else 'facilitada' end,
        'fields', '{}'::jsonb, 'inputs', '[]'::jsonb, 'updated_at', null)
      else jsonb_build_object('id', pr.id, 'deal_id', pr.deal_id, 'kind', pr.kind, 'fields', pr.fields,
        'inputs', pr.inputs, 'updated_at', pr.updated_at) end,
    'versions', coalesce((select jsonb_agg(painel._proposal_version_json(v) order by v.version desc)
                            from painel.crm_proposal_versions v where v.proposal_id = pr.id), '[]'::jsonb),
    'deal', jsonb_build_object('id', d.id, 'title', d.title, 'stage', d.stage, 'outcome', d.outcome,
      'ticket_cents', d.ticket_cents, 'ticket_kind', d.ticket_kind, 'ticket_ref_min_cents', d.ticket_ref_min_cents,
      'ticket_ref_max_cents', d.ticket_ref_max_cents, 'decision_maker', d.decision_maker, 'pains_md', d.pains_md,
      'offer_md', d.offer_md, 'next_step', d.next_step),
    'client', jsonb_build_object('id', c.id, 'slug', c.slug, 'name', c.name, 'legal_name', c.legal_name, 'cnpj', c.cnpj,
      'city', c.city, 'region', c.region, 'segment', c.segment, 'website', c.website, 'contacts', c.contacts,
      'drive_folder_id', c.drive_folder_id, 'summary', c.summary, 'context_md', c.context_md, 'research_md', c.research_md,
      'scope_md', c.scope_md, 'metadata', c.metadata));
end $fn$;

-- ---------------------------------------------------------------- 3. leitura
-- {deal_id}
create or replace function painel.get_crm_proposal(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
begin
  perform painel._need_object(p);
  return painel._proposal_bundle(painel._deal_for_proposal(p));
end $fn$;

-- {id} da versão: a versão, a proposta em preparo e o contexto do negócio e do cliente (para o Vega montar)
create or replace function painel.get_crm_proposal_version(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v painel.crm_proposal_versions; d painel.crm_deals;
begin
  perform painel._need_object(p);
  select * into v from painel.crm_proposal_versions where id = nullif(p->>'id', '')::uuid;
  if v.id is null then
    raise exception 'versao_nao_encontrada: a versão de proposta "%" não existe', p->>'id' using errcode = 'PT404';
  end if;
  select dd.* into d from painel.crm_deals dd join painel.crm_proposals pr on pr.deal_id = dd.id where pr.id = v.proposal_id;
  return painel._proposal_bundle(d) || jsonb_build_object('current', painel._proposal_version_json(v));
end $fn$;

-- ---------------------------------------------------------------- 4. escrita da proposta em preparo
-- {deal_id, kind, fields (substitui o objeto inteiro), inputs (substitui a lista), add_input {kind, text, url, nome, tipo},
--  remove_input (id), created_by}
create or replace function painel.upsert_crm_proposal(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare d painel.crm_deals; pr painel.crm_proposals; v_input jsonb;
begin
  perform painel._need_object(p);
  d := painel._deal_for_proposal(p);
  if p ? 'kind' and not (coalesce(p->>'kind', '') = any (array['facilitada','contrato'])) then
    raise exception 'tipo_invalido: kind aceita facilitada ou contrato' using errcode = '22023';
  end if;
  if p ? 'fields' and jsonb_typeof(p->'fields') <> 'object' then
    raise exception 'campos_invalidos: "fields" deve ser um objeto' using errcode = '22023';
  end if;
  if p ? 'inputs' and jsonb_typeof(p->'inputs') <> 'array' then
    raise exception 'entradas_invalidas: "inputs" deve ser uma lista' using errcode = '22023';
  end if;

  insert into painel.crm_proposals (deal_id, client_id, kind, created_by)
  values (d.id, d.client_id, case when d.outcome = 'won' then 'contrato' else 'facilitada' end,
          coalesce(nullif(p->>'created_by', ''), 'human'))
  on conflict (deal_id) do nothing;
  select * into pr from painel.crm_proposals where deal_id = d.id for update;

  if p ? 'add_input' then
    if jsonb_typeof(p->'add_input') <> 'object' or not (coalesce(p->'add_input'->>'kind', '') = any (array['text','audio','document'])) then
      raise exception 'entrada_invalida: add_input precisa de kind text, audio ou document' using errcode = '22023';
    end if;
    v_input := (p->'add_input') || jsonb_build_object('id', gen_random_uuid(), 'created_at', now());
  end if;

  update painel.crm_proposals set
    kind   = case when p ? 'kind' then p->>'kind' else kind end,
    fields = case when p ? 'fields' then p->'fields' else fields end,
    inputs = (case when p ? 'inputs' then p->'inputs' else inputs end)
             || case when v_input is not null then jsonb_build_array(v_input) else '[]'::jsonb end
  where id = pr.id;

  if coalesce(p->>'remove_input', '') <> '' then
    update painel.crm_proposals set inputs = coalesce((
      select jsonb_agg(e) from jsonb_array_elements(inputs) e where e->>'id' is distinct from p->>'remove_input'), '[]'::jsonb)
    where id = pr.id;
  end if;

  return painel._proposal_bundle(d);
end $fn$;

-- ---------------------------------------------------------------- 5. versões (geração)
-- {deal_id, created_by}: abre a versão seguinte com o retrato dos campos e das entradas. O número é o mesmo das versões
-- anteriores do mesmo tipo (v2, v3 do mesmo documento); tipo novo ganha número novo.
create or replace function painel.start_crm_proposal_version(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare d painel.crm_deals; pr painel.crm_proposals; v painel.crm_proposal_versions; v_num text; v_prefix text; v_n integer;
begin
  perform painel._need_object(p);
  d := painel._deal_for_proposal(p);
  perform painel.upsert_crm_proposal(jsonb_build_object('deal_id', d.id, 'created_by', coalesce(nullif(p->>'created_by', ''), 'human')));
  select * into pr from painel.crm_proposals where deal_id = d.id for update;

  select number into v_num from painel.crm_proposal_versions
   where proposal_id = pr.id and kind = pr.kind order by version desc limit 1;
  if v_num is null then
    v_prefix := 'SIN-' || case when pr.kind = 'contrato' then 'C' else 'P' end || '-' || to_char(now() at time zone 'America/Sao_Paulo', 'YYYY');
    insert into painel.crm_proposal_counters (prefix, last) values (v_prefix, 1)
    on conflict (prefix) do update set last = painel.crm_proposal_counters.last + 1
    returning last into v_n;
    v_num := v_prefix || '-' || lpad(v_n::text, 3, '0');
  end if;

  insert into painel.crm_proposal_versions (proposal_id, version, kind, number, stage, fields, inputs, created_by)
  values (pr.id, coalesce((select max(version) from painel.crm_proposal_versions where proposal_id = pr.id), 0) + 1,
          pr.kind, v_num, d.stage, pr.fields, pr.inputs, coalesce(nullif(p->>'created_by', ''), 'human'))
  returning * into v;
  return painel._proposal_version_json(v) || jsonb_build_object('deal_id', d.id, 'client_slug',
    (select slug from painel.clients where id = d.client_id));
end $fn$;

-- {id, status (generating|ready|error), content, title, summary, folder_id, docx_file_id, gdoc_id, thread_id, error}
-- Ao ficar pronta pela primeira vez, registra a atividade "proposal" no cliente, ligada ao negócio, com o link.
create or replace function painel.update_crm_proposal_version(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v painel.crm_proposal_versions; v_antes text; d painel.crm_deals; c painel.clients;
begin
  perform painel._need_object(p);
  select * into v from painel.crm_proposal_versions where id = nullif(p->>'id', '')::uuid for update;
  if v.id is null then
    raise exception 'versao_nao_encontrada: a versão de proposta "%" não existe', p->>'id' using errcode = 'PT404';
  end if;
  if p ? 'status' and not (coalesce(p->>'status', '') = any (array['generating','ready','error'])) then
    raise exception 'estado_invalido: status aceita generating, ready ou error' using errcode = '22023';
  end if;
  v_antes := v.status;
  update painel.crm_proposal_versions set
    status       = case when p ? 'status' then p->>'status' else status end,
    content      = case when p ? 'content' then p->'content' else content end,
    title        = case when p ? 'title' then p->>'title' else title end,
    summary      = case when p ? 'summary' then p->>'summary' else summary end,
    folder_id    = case when p ? 'folder_id' then p->>'folder_id' else folder_id end,
    docx_file_id = case when p ? 'docx_file_id' then p->>'docx_file_id' else docx_file_id end,
    gdoc_id      = case when p ? 'gdoc_id' then p->>'gdoc_id' else gdoc_id end,
    thread_id    = case when p ? 'thread_id' then nullif(p->>'thread_id', '')::uuid else thread_id end,
    error        = case when p ? 'error' then p->>'error' when p->>'status' = 'ready' then null else error end,
    finished_at  = case when coalesce(p->>'status', status) in ('ready','error') then coalesce(finished_at, now()) else finished_at end
  where id = v.id
  returning * into v;

  if v.status = 'ready' and v_antes <> 'ready' then
    select dd.* into d from painel.crm_deals dd join painel.crm_proposals pr on pr.deal_id = dd.id where pr.id = v.proposal_id;
    select * into c from painel.clients where id = d.client_id;
    perform painel.upsert_client_activity(jsonb_build_object(
      'client', c.slug, 'key', 'proposta:' || v.number || ':v' || v.version, 'deal_id', d.id, 'kind', 'proposal',
      'title', (case when v.kind = 'contrato' then 'Contrato ' else 'Proposta ' end) || v.number || ' v' || v.version
               || coalesce(': ' || nullif(v.title, ''), ''),
      'body_md', coalesce(nullif(v.summary, ''), 'Gerada pelo Vega na área Proposta do CRM.')
               || E'\n\nRascunho: nada foi enviado ao cliente.',
      'source_url', case when v.gdoc_id is not null then 'https://docs.google.com/document/d/' || v.gdoc_id || '/edit' end,
      'created_by', 'panel_agent'));
  end if;
  return painel._proposal_version_json(v);
end $fn$;

-- ---------------------------------------------------------------- 6. permissões
revoke all on function painel._deal_for_proposal(jsonb), painel._proposal_version_json(painel.crm_proposal_versions),
  painel._proposal_bundle(painel.crm_deals)
  from public, anon, authenticated, service_role;
revoke all on function painel.get_crm_proposal(jsonb), painel.get_crm_proposal_version(jsonb), painel.upsert_crm_proposal(jsonb),
  painel.start_crm_proposal_version(jsonb), painel.update_crm_proposal_version(jsonb)
  from public, anon, authenticated, service_role;
grant execute on function painel.get_crm_proposal(jsonb), painel.get_crm_proposal_version(jsonb), painel.upsert_crm_proposal(jsonb),
  painel.start_crm_proposal_version(jsonb), painel.update_crm_proposal_version(jsonb)
  to service_role;
