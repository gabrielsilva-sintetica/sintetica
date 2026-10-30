-- Edwin (migration ADITIVA; pedido do Gabriel em 2026-10-30): o agente de captura. O Gabriel escolhe um cliente, projeto
-- ou demanda (ou nenhum), grava áudio longo (até 1 h, em partes de 20 s no Storage), escreve um texto ou anexa arquivos.
-- O pedido vai a um Diretor (Grok Bot) com o contexto; o Diretor usa Workers para transcrever e entrega a transcrição
-- aqui (edwin_deliver). O Edwin (o Vega na pele do Edwin) planeja e grava blocos de ação; o Gabriel escolhe os blocos e
-- o painel executa: cria tarefa, demanda, atividade e negócio do CRM direto, ou abre conversa do Vega que delega aos
-- Diretores (efeito dominó).
--
-- Tabelas: edwin_requests (o pedido e a linha do tempo) e edwin_blocks (as ações propostas).
-- Funções (EXECUTE só para service_role; o Grok chama por RPC): edwin_upsert, edwin_get, edwin_list, edwin_deliver,
-- edwin_step, edwin_blocks_put, edwin_block_update. Sem regra que bloqueie: listas e textos são aceitos como vierem.

-- ---------------------------------------------------------------- 1. tabelas
create table if not exists painel.edwin_requests (
  id              uuid primary key default gen_random_uuid(),
  title           text not null default 'Gravação do Edwin',
  status          text not null default 'gravando'
                  check (status in ('gravando','enviado','no_diretor','transcrevendo','transcrito','planejando','pronto','erro')),
  origin          text not null default 'pagina',          -- pagina | flutuante | cliente | crm | chat | projeto | demanda
  context         jsonb not null default '{}'::jsonb,       -- {clients: [slug], projects: [slug], demands: [{id, title, project}], deal_id, thread_id}
  text_md         text,                                     -- o que o Gabriel escreveu junto
  attachments     jsonb not null default '[]'::jsonb,       -- [{url, nome, tipo, tamanho}]
  audio_parts     jsonb not null default '[]'::jsonb,       -- [{n, url, bytes, ms, mime}], na ordem de n
  audio_ms        bigint not null default 0,
  director        text,                                     -- slug do Diretor que recebeu
  command_id      uuid,
  thread_id       uuid references painel.chat_threads(id) on delete set null,   -- conversa do envio ao Diretor
  plan_thread_id  uuid references painel.chat_threads(id) on delete set null,   -- conversa em que o Edwin planejou
  transcript_md   text,
  transcript_url  text,
  summary_md      text,
  steps           jsonb not null default '[]'::jsonb,       -- linha do tempo [{at, step, note, by}]
  error           text,
  created_by      text not null default 'human',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  delivered_at    timestamptz,
  planned_at      timestamptz
);
create index if not exists edwin_requests_status_idx on painel.edwin_requests (status, created_at desc);

create table if not exists painel.edwin_blocks (
  id          uuid primary key default gen_random_uuid(),
  request_id  uuid not null references painel.edwin_requests(id) on delete cascade,
  position    int not null default 0,
  kind        text not null default 'nota'
              check (kind in ('tarefa','demanda','crm','cliente','proposta','drive','chat','diretor','nota')),
  title       text not null,
  body_md     text,
  payload     jsonb not null default '{}'::jsonb,          -- dados para executar (project, client, deal, due_at, role...)
  target      text,                                        -- quem executa: painel | vega | <slug do Diretor>
  status      text not null default 'proposto' check (status in ('proposto','executando','feito','descartado','erro')),
  result      jsonb not null default '{}'::jsonb,
  thread_id   uuid references painel.chat_threads(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists edwin_blocks_request_idx on painel.edwin_blocks (request_id, position);

create trigger trg_edwin_requests_updated before update on painel.edwin_requests for each row execute function painel.set_updated_at();
create trigger trg_edwin_blocks_updated   before update on painel.edwin_blocks   for each row execute function painel.set_updated_at();

alter table painel.edwin_requests enable row level security;
alter table painel.edwin_blocks enable row level security;
revoke all on painel.edwin_requests, painel.edwin_blocks from public, anon, authenticated, service_role;

-- ---------------------------------------------------------------- 2. auxiliar: pedido completo (com o contexto legível)
create or replace function painel._edwin_card(r painel.edwin_requests, p_full boolean default true) returns jsonb
language sql stable as $fn$
  select jsonb_strip_nulls(jsonb_build_object(
    'id', r.id, 'title', r.title, 'status', r.status, 'origin', r.origin, 'context', r.context,
    'text_md', r.text_md, 'attachments', r.attachments,
    'audio_parts', case when p_full then r.audio_parts end,
    'audio_count', jsonb_array_length(r.audio_parts), 'audio_ms', r.audio_ms,
    'director', r.director, 'command_id', r.command_id, 'thread_id', r.thread_id, 'plan_thread_id', r.plan_thread_id,
    'transcript_md', case when p_full then r.transcript_md end,
    'has_transcript', r.transcript_md is not null, 'transcript_url', r.transcript_url, 'summary_md', r.summary_md,
    'steps', r.steps, 'error', r.error, 'created_by', r.created_by,
    'created_at', r.created_at, 'updated_at', r.updated_at, 'delivered_at', r.delivered_at, 'planned_at', r.planned_at,
    'clients', (select jsonb_agg(jsonb_build_object('slug', c.slug, 'name', c.name, 'status', c.status,
                                                    'drive_folder_id', c.drive_folder_id, 'summary', c.summary))
                  from painel.clients c
                 where c.slug in (select jsonb_array_elements_text(coalesce(r.context->'clients', '[]'::jsonb)))),
    'projects', (select jsonb_agg(jsonb_build_object('slug', pr.slug, 'name', pr.name, 'summary', pr.summary,
                                                     'drive_folder_id', pr.drive_folder_id, 'repo_url', pr.repo_url))
                   from painel.projects pr
                  where pr.slug in (select jsonb_array_elements_text(coalesce(r.context->'projects', '[]'::jsonb)))),
    'blocks', coalesce((select jsonb_agg(to_jsonb(b) - 'request_id' order by b.position, b.created_at)
                          from painel.edwin_blocks b where b.request_id = r.id), '[]'::jsonb),
    'block_counts', (select jsonb_build_object(
                       'total', count(*), 'proposto', count(*) filter (where b.status = 'proposto'),
                       'feito', count(*) filter (where b.status = 'feito'),
                       'executando', count(*) filter (where b.status = 'executando'))
                       from painel.edwin_blocks b where b.request_id = r.id)
  ))
$fn$;

-- etapa da linha do tempo
create or replace function painel._edwin_passo(p_step text, p_note text, p_by text) returns jsonb
language sql stable as $fn$
  select jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('at', now(), 'step', p_step, 'note', nullif(p_note, ''),
                                                                'by', coalesce(nullif(p_by, ''), 'painel'))))
$fn$;

-- ---------------------------------------------------------------- 3. pedidos
-- {id (atualiza) | sem id (cria), title, status, origin, context, text_md, attachments, director, command_id, thread_id,
--  plan_thread_id, summary_md, error, audio_part {n, url, bytes, ms, mime} (acrescenta, sem repetir n), step + note + by
--  (acrescenta na linha do tempo), created_by}
create or replace function painel.edwin_upsert(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare r painel.edwin_requests; v_new boolean := false;
begin
  perform painel._need_object(p);
  if p ? 'status' and not (coalesce(p->>'status', '') = any (array['gravando','enviado','no_diretor','transcrevendo','transcrito','planejando','pronto','erro'])) then
    raise exception 'status_invalido: gravando, enviado, no_diretor, transcrevendo, transcrito, planejando, pronto ou erro' using errcode = '22023';
  end if;
  if nullif(p->>'id', '') is not null then
    select * into r from painel.edwin_requests where id = (p->>'id')::uuid for update;
    if r.id is null then raise exception 'pedido_nao_encontrado: "%"', p->>'id' using errcode = 'PT404'; end if;
  else
    v_new := true;
    insert into painel.edwin_requests (title, origin, created_by, steps)
    values (coalesce(nullif(trim(p->>'title'), ''), 'Gravação do Edwin'), coalesce(nullif(p->>'origin', ''), 'pagina'),
            coalesce(nullif(p->>'created_by', ''), 'human'), painel._edwin_passo('criado', null, p->>'created_by'))
    returning * into r;
  end if;

  update painel.edwin_requests set
    title          = case when nullif(trim(p->>'title'), '') is not null then trim(p->>'title') else title end,
    status         = case when p ? 'status' then p->>'status' else status end,
    origin         = case when nullif(p->>'origin', '') is not null then p->>'origin' else origin end,
    context        = case when jsonb_typeof(p->'context') = 'object' then p->'context' else context end,
    text_md        = case when p ? 'text_md' then nullif(p->>'text_md', '') else text_md end,
    attachments    = case when jsonb_typeof(p->'attachments') = 'array' then p->'attachments' else attachments end,
    director       = case when p ? 'director' then nullif(p->>'director', '') else director end,
    command_id     = case when nullif(p->>'command_id', '') is not null then (p->>'command_id')::uuid else command_id end,
    thread_id      = case when nullif(p->>'thread_id', '') is not null then (p->>'thread_id')::uuid else thread_id end,
    plan_thread_id = case when nullif(p->>'plan_thread_id', '') is not null then (p->>'plan_thread_id')::uuid else plan_thread_id end,
    summary_md     = case when p ? 'summary_md' then nullif(p->>'summary_md', '') else summary_md end,
    error          = case when p ? 'error' then nullif(p->>'error', '') else error end,
    planned_at     = case when p->>'status' = 'pronto' then coalesce(planned_at, now()) else planned_at end,
    audio_parts    = case when jsonb_typeof(p->'audio_part') = 'object'
                          then (select coalesce(jsonb_agg(x order by (x->>'n')::int), '[]'::jsonb)
                                  from (select x from jsonb_array_elements(audio_parts) x
                                         where (x->>'n')::int is distinct from (p->'audio_part'->>'n')::int
                                        union all select p->'audio_part') s)
                          else audio_parts end,
    steps          = case when nullif(p->>'step', '') is not null and not v_new
                          then steps || painel._edwin_passo(p->>'step', p->>'note', p->>'by') else steps end
  where id = r.id
  returning * into r;
  update painel.edwin_requests set audio_ms = coalesce((select sum(coalesce((x->>'ms')::bigint, 0)) from jsonb_array_elements(r.audio_parts) x), 0)
   where id = r.id and jsonb_typeof(p->'audio_part') = 'object';
  return jsonb_build_object('id', r.id, 'status', r.status, 'audio_count', jsonb_array_length(r.audio_parts),
                            'action', case when v_new then 'created' else 'updated' end);
end $fn$;

-- {id} -> pedido completo com blocos, contexto legível, partes do áudio e transcrição
create or replace function painel.edwin_get(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare r painel.edwin_requests;
begin
  perform painel._need_object(p);
  select * into r from painel.edwin_requests where id = nullif(p->>'id', '')::uuid;
  if r.id is null then raise exception 'pedido_nao_encontrado: "%"', coalesce(p->>'id', '') using errcode = 'PT404'; end if;
  return painel._edwin_card(r, true);
end $fn$;

-- {status, limit (padrão 60)} -> pedidos mais recentes primeiro, sem a transcrição e sem as partes
create or replace function painel.edwin_list(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
begin
  perform painel._need_object(p);
  return jsonb_build_object('items', coalesce((
    select jsonb_agg(painel._edwin_card(r, false) order by r.created_at desc)
      from (select * from painel.edwin_requests
             where (p->>'status' is null or status = p->>'status')
             order by created_at desc limit painel._limit(p, 60)) r), '[]'::jsonb));
end $fn$;

-- O Diretor entrega a transcrição: {id, transcript_md, transcript_url, summary_md, by}. Passa a "transcrito"; a painel-api
-- acorda o Edwin para planejar os blocos.
create or replace function painel.edwin_deliver(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare r painel.edwin_requests;
begin
  perform painel._need_object(p);
  if coalesce(nullif(trim(p->>'transcript_md'), ''), nullif(trim(p->>'transcript_url'), '')) is null then
    raise exception 'transcricao_obrigatoria: mande "transcript_md" (o texto) ou "transcript_url" (o link do Doc)' using errcode = '22023';
  end if;
  update painel.edwin_requests set
    transcript_md  = coalesce(nullif(p->>'transcript_md', ''), transcript_md),
    transcript_url = coalesce(nullif(p->>'transcript_url', ''), transcript_url),
    summary_md     = coalesce(nullif(p->>'summary_md', ''), summary_md),
    status         = 'transcrito', delivered_at = now(), error = null,
    steps          = steps || painel._edwin_passo('transcrito', p->>'note', p->>'by')
   where id = nullif(p->>'id', '')::uuid
  returning * into r;
  if r.id is null then raise exception 'pedido_nao_encontrado: "%"', coalesce(p->>'id', '') using errcode = 'PT404'; end if;
  return jsonb_build_object('id', r.id, 'status', r.status);
end $fn$;

-- Etapa do Diretor ou do Worker: {id, step (texto curto), note, by, status (opcional: no_diretor|transcrevendo|erro)}
create or replace function painel.edwin_step(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
begin
  perform painel._need_object(p);
  if nullif(trim(p->>'step'), '') is null then
    raise exception 'etapa_obrigatoria: "step" é o nome curto da etapa' using errcode = '22023';
  end if;
  return painel.edwin_upsert(jsonb_strip_nulls(jsonb_build_object('id', p->>'id', 'step', p->>'step', 'note', p->>'note',
                                                                    'by', p->>'by', 'status', p->>'status',
                                                                    'error', case when p->>'status' = 'erro' then p->>'note' end)));
end $fn$;

-- ---------------------------------------------------------------- 4. blocos
-- O Edwin grava os blocos: {request, replace (true = troca os propostos), summary_md, blocks: [{kind, title, body_md,
-- payload, target}]}. O pedido passa a "pronto".
create or replace function painel.edwin_blocks_put(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_req uuid; v_n int; v_base int;
begin
  perform painel._need_object(p);
  v_req := nullif(p->>'request', '')::uuid;
  if not exists (select 1 from painel.edwin_requests where id = v_req) then
    raise exception 'pedido_nao_encontrado: "%"', coalesce(p->>'request', '') using errcode = 'PT404';
  end if;
  if jsonb_typeof(p->'blocks') is distinct from 'array' then
    raise exception 'blocos_obrigatorios: "blocks" é uma lista de {kind, title, body_md, payload, target}' using errcode = '22023';
  end if;
  if (p->>'replace')::boolean is true then
    delete from painel.edwin_blocks where request_id = v_req and status = 'proposto';
  end if;
  select coalesce(max(position), -1) + 1 into v_base from painel.edwin_blocks where request_id = v_req;
  insert into painel.edwin_blocks (request_id, position, kind, title, body_md, payload, target)
  select v_req, v_base + (ord - 1)::int,
         case when b->>'kind' = any (array['tarefa','demanda','crm','cliente','proposta','drive','chat','diretor','nota'])
              then b->>'kind' else 'nota' end,
         coalesce(nullif(trim(b->>'title'), ''), 'Bloco sem título'), nullif(b->>'body_md', ''),
         case when jsonb_typeof(b->'payload') = 'object' then b->'payload' else '{}'::jsonb end,
         nullif(b->>'target', '')
    from jsonb_array_elements(p->'blocks') with ordinality x(b, ord)
   where jsonb_typeof(b) = 'object';
  get diagnostics v_n = row_count;
  update painel.edwin_requests set status = 'pronto', planned_at = now(),
         summary_md = coalesce(nullif(p->>'summary_md', ''), summary_md),
         steps = steps || painel._edwin_passo('planejado', v_n || ' blocos', coalesce(p->>'by', 'edwin'))
   where id = v_req;
  return jsonb_build_object('request', v_req, 'inserted', v_n);
end $fn$;

-- {id, status, result (mesclado), thread_id, title, body_md, payload (mesclado)}
create or replace function painel.edwin_block_update(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare b painel.edwin_blocks;
begin
  perform painel._need_object(p);
  if p ? 'status' and not (coalesce(p->>'status', '') = any (array['proposto','executando','feito','descartado','erro'])) then
    raise exception 'status_invalido: proposto, executando, feito, descartado ou erro' using errcode = '22023';
  end if;
  update painel.edwin_blocks set
    status    = case when p ? 'status' then p->>'status' else status end,
    result    = case when jsonb_typeof(p->'result') = 'object' then result || p->'result' else result end,
    thread_id = case when nullif(p->>'thread_id', '') is not null then (p->>'thread_id')::uuid else thread_id end,
    title     = case when nullif(trim(p->>'title'), '') is not null then trim(p->>'title') else title end,
    body_md   = case when p ? 'body_md' then nullif(p->>'body_md', '') else body_md end,
    payload   = case when jsonb_typeof(p->'payload') = 'object' then payload || p->'payload' else payload end
   where id = nullif(p->>'id', '')::uuid
  returning * into b;
  if b.id is null then raise exception 'bloco_nao_encontrado: "%"', coalesce(p->>'id', '') using errcode = 'PT404'; end if;
  return to_jsonb(b);
end $fn$;

-- ---------------------------------------------------------------- 5. permissões
revoke all on function painel._edwin_card(painel.edwin_requests, boolean), painel._edwin_passo(text, text, text)
  from public, anon, authenticated, service_role;
revoke all on function painel.edwin_upsert(jsonb), painel.edwin_get(jsonb), painel.edwin_list(jsonb), painel.edwin_deliver(jsonb),
  painel.edwin_step(jsonb), painel.edwin_blocks_put(jsonb), painel.edwin_block_update(jsonb)
  from public, anon, authenticated, service_role;
grant execute on function painel.edwin_upsert(jsonb), painel.edwin_get(jsonb), painel.edwin_list(jsonb), painel.edwin_deliver(jsonb),
  painel.edwin_step(jsonb), painel.edwin_blocks_put(jsonb), painel.edwin_block_update(jsonb)
  to service_role;
