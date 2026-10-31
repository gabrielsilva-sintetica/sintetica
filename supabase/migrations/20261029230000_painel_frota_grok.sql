-- Frota do Grok (migration ADITIVA; branch feat/frota-grok-banco, pedido do Gabriel em 2026-10-29).
--
-- Antes: um Grok Bot só (grok-bot-1) recebia tudo e o banco não sabia quais chats, sessões e máquinas ele operava.
-- Agora:
--   * Cada Grok Bot é uma linha própria em `agents` (kind grok_bot) com papel (`role`): os 4 centrais da seção
--     "Painel de Controle VEGA" (machine, task_giver, vega_chat, vega_retro), os bots de tarefa criados pelo Task
--     Giver (task_bot) e o antigo (legacy). Cada bot usa o próprio slug no CLI e só puxa os comandos dele.
--   * Tudo o que um bot opera (chat do Claude, sessão do Antigravity, Cloud Agent do Cursor, VM do Colab, Gemini,
--     ChatGPT, Grok e Claude no navegador, terminal) também é uma linha em `agents`, com `parent_agent_id` = o bot
--     que hospeda, `surface` (onde roda), `provider`, `external_ref` (link ou id real do chat/sessão/máquina) e
--     `project_id`. O painel manda tudo ao bot pai, com o foco no agente filho.
--   * `agent_messages` = conversa do painel com um agente (ida e volta), ligada à conversa do Vega (`thread_id`).
--     Fica fora de `chat_messages` para não mexer no histórico no formato da API do Claude.
--   * `chat_threads.focus_agent_id` = conversa do Vega focada num agente (aberta pelo clique no agente, ou ligada
--     ao bot de tarefa que o Task Giver criou a partir dela).
--   * `system_notices` = avisos do painel inteiro (VEGA Retro: "atualização em andamento", "deploy virou, atualize").
--   * `commands.focus_agent_id` e `commands.reply_thread_id` = para quem, dentro do bot, o comando vai, e onde cai a
--     resposta. O comando continua `send_message` (contrato 03 v1, campos novos opcionais no payload).
--
-- Funções novas (SECURITY DEFINER, EXECUTE só para service_role; o Grok chama por RPC {"p": {...}}):
--   register_grok_bot, upsert_hosted_agent, list_fleet, talk_to_agent, post_agent_message, list_agent_messages,
--   focus_thread, post_system_notice, list_system_notices.
-- Erros: "<codigo>: <texto em PT-BR>"; validação = 22023 (HTTP 400), não encontrado = PT404 (HTTP 404).
-- Idempotente.

set search_path = painel, public;

-- ---------------------------------------------------------------- 1. tipos novos de agente e de ferramenta
alter table painel.agents drop constraint if exists agents_kind_check;
alter table painel.agents add constraint agents_kind_check check (kind in (
  'grok_bot','claude_code','antigravity','gpt','cursor_cloud','colab','sim_studio','panel_agent',
  'claude_web','chatgpt_web','gemini_web','grok_web','cloud_vm','terminal','other'));

alter table painel.commands drop constraint if exists commands_target_tool_check;
alter table painel.commands add constraint commands_target_tool_check check (target_tool in (
  'claude_code','antigravity','gpt','cursor_cloud','colab','shell',
  'claude_web','chatgpt_web','gemini_web','grok_web','cloud_vm','terminal','grok_bot','other'));

alter table painel.runs drop constraint if exists runs_tool_check;
alter table painel.runs add constraint runs_tool_check check (tool in (
  'claude_code','antigravity','gpt','cursor_cloud','colab','grok_bot','shell','sim_studio',
  'claude_web','chatgpt_web','gemini_web','grok_web','cloud_vm','terminal','other'));

alter table painel.ai_accounts drop constraint if exists ai_accounts_provider_check;
alter table painel.ai_accounts add constraint ai_accounts_provider_check check (provider in (
  'claude','antigravity','gpt','cursor','grok','colab','gemini','github','google','vercel','supabase','fly','other'));

-- ---------------------------------------------------------------- 2. colunas da frota
alter table painel.agents add column if not exists parent_agent_id  uuid references painel.agents(id) on delete set null;
alter table painel.agents add column if not exists role             text;
alter table painel.agents add column if not exists surface          text;
alter table painel.agents add column if not exists provider         text;
alter table painel.agents add column if not exists project_id       uuid references painel.projects(id) on delete set null;
alter table painel.agents add column if not exists grok_section     text;
alter table painel.agents add column if not exists external_ref     text;
alter table painel.agents add column if not exists account_label    text;
alter table painel.agents add column if not exists description      text;
alter table painel.agents add column if not exists origin_thread_id uuid references painel.chat_threads(id) on delete set null;
alter table painel.agents add column if not exists retired_at       timestamptz;
alter table painel.agents add column if not exists metadata         jsonb not null default '{}'::jsonb;

alter table painel.agents drop constraint if exists agents_role_check;
alter table painel.agents add constraint agents_role_check check (role is null or role in
  ('machine','task_giver','vega_chat','vega_retro','task_bot','legacy','hosted'));
alter table painel.agents drop constraint if exists agents_surface_check;
alter table painel.agents add constraint agents_surface_check check (surface is null or surface in
  ('grok_bot','desktop_app','cli','browser','cloud_vm','colab_vm','api','panel'));
alter table painel.agents drop constraint if exists agents_metadata_object;
alter table painel.agents add constraint agents_metadata_object check (jsonb_typeof(metadata) = 'object');

create index if not exists agents_parent_idx  on painel.agents (parent_agent_id) where retired_at is null;
create index if not exists agents_project_idx on painel.agents (project_id) where retired_at is null;
-- Um bot central por papel (os de tarefa e os hospedados podem ser muitos).
create unique index if not exists agents_papel_central_uidx on painel.agents (role)
  where role in ('machine','task_giver','vega_chat','vega_retro') and retired_at is null;

alter table painel.chat_threads add column if not exists focus_agent_id uuid references painel.agents(id) on delete set null;

alter table painel.commands add column if not exists focus_agent_id  uuid references painel.agents(id) on delete set null;
alter table painel.commands add column if not exists reply_thread_id uuid references painel.chat_threads(id) on delete set null;
create index if not exists commands_focus_idx on painel.commands (focus_agent_id, seq desc) where focus_agent_id is not null;

-- ---------------------------------------------------------------- 3. tabelas novas
create table if not exists painel.agent_messages (
  id             uuid primary key default gen_random_uuid(),
  seq            bigint generated always as identity,
  thread_id      uuid references painel.chat_threads(id) on delete cascade,     -- conversa do Vega (pode faltar)
  bot_agent_id   uuid not null references painel.agents(id) on delete cascade,  -- Grok Bot que leva e traz
  focus_agent_id uuid references painel.agents(id) on delete set null,          -- chat, sessão ou máquina em foco
  direction      text not null check (direction in ('to_agent','from_agent')),
  command_id     uuid references painel.commands(id) on delete set null,
  author         text not null,                                                 -- gabriel | vega | <slug do bot>
  text           text not null check (length(text) between 1 and 20000),
  data           jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  created_at     timestamptz not null default now()
);
create index if not exists agent_messages_thread_idx on painel.agent_messages (thread_id, seq);
create index if not exists agent_messages_focus_idx  on painel.agent_messages (focus_agent_id, seq desc);
create index if not exists agent_messages_bot_idx    on painel.agent_messages (bot_agent_id, seq desc);
alter table painel.agent_messages enable row level security;

create table if not exists painel.system_notices (
  id              uuid primary key default gen_random_uuid(),
  kind            text not null check (kind in ('update_started','update_done','update_failed','info')),
  scope           text not null default 'panel' check (scope in ('panel','vega','grok','agents')),
  title           text not null check (length(title) between 1 and 160),
  body            text,
  requires_reload boolean not null default false,
  created_by      text not null,                                                -- grok-vega-retro | vega | gabriel
  data            jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  created_at      timestamptz not null default now(),
  ends_at         timestamptz
);
create index if not exists system_notices_recentes_idx on painel.system_notices (created_at desc);
alter table painel.system_notices enable row level security;

drop trigger if exists trg_notify_agent_messages on painel.agent_messages;
create trigger trg_notify_agent_messages after insert on painel.agent_messages for each row execute function painel.notify_change();
drop trigger if exists trg_notify_system_notices on painel.system_notices;
create trigger trg_notify_system_notices after insert or update on painel.system_notices for each row execute function painel.notify_change();

-- ---------------------------------------------------------------- 4. os 4 bots centrais e o antigo
insert into painel.agents (slug, kind, display_name, role, surface, provider, grok_section, description, status)
values
  ('grok-machine',    'grok_bot', 'Grok Machine', 'machine',    'grok_bot', 'xai', 'Painel de Controle VEGA',
   'Cuida da máquina do Grok: atualiza programas, extensões, MCPs e CLIs todo dia, confere e religa os logins de todos os serviços e recebe logins, downloads e atualizações novas.', 'offline'),
  ('grok-task-giver', 'grok_bot', 'Task Giver',   'task_giver', 'grok_bot', 'xai', 'Painel de Controle VEGA',
   'Cria os Grok Bots de tarefa a partir do pedido do Vega, com Supabase, conexões e contexto, e salva cada um na seção do projeto.', 'offline'),
  ('grok-vega-chat',  'grok_bot', 'VEGA Chat',    'vega_chat',  'grok_bot', 'xai', 'Painel de Controle VEGA',
   'Agente secundário do Vega dentro da máquina do Grok: lê execuções, terminais e os outros bots e responde o que o Vega perguntar.', 'offline'),
  ('grok-vega-retro', 'grok_bot', 'VEGA Retro',   'vega_retro', 'grok_bot', 'xai', 'Painel de Controle VEGA',
   'Faz o Vega editar a si mesmo, o painel, o Grok e a configuração dos agentes; avisa todos durante a atualização e quando o deploy virou.', 'offline')
on conflict (slug) do update set
  role = excluded.role, surface = excluded.surface, provider = excluded.provider,
  grok_section = excluded.grok_section, description = excluded.description, display_name = excluded.display_name;

update painel.agents
   set role = 'legacy', surface = 'grok_bot', provider = 'xai', display_name = 'Grok Bot 1 (antigo)',
       description = 'Primeiro Grok Bot, de antes da frota. Recebe os comandos enquanto o bot central do papel não se registrar.'
 where slug = 'grok-bot-1';

update painel.agents set role = 'hosted', surface = 'panel', provider = 'anthropic',
       description = 'O Vega: agente do chat do painel (API do Claude).'
 where kind = 'panel_agent' and role is null;

-- Os agentes cadastrados antes da frota ficam pendurados no Grok antigo, com superfície e provedor.
update painel.agents a
   set parent_agent_id = (select id from painel.agents where slug = 'grok-bot-1'),
       role = coalesce(a.role, 'hosted'),
       surface = coalesce(a.surface, case a.kind when 'claude_code' then 'cli' when 'antigravity' then 'desktop_app'
                                                  when 'gpt' then 'browser' when 'cursor_cloud' then 'cloud_vm'
                                                  when 'colab' then 'colab_vm' else 'cli' end),
       provider = coalesce(a.provider, case a.kind when 'claude_code' then 'anthropic' when 'antigravity' then 'google'
                                                    when 'gpt' then 'openai' when 'cursor_cloud' then 'cursor'
                                                    when 'colab' then 'google' else null end)
 where a.kind in ('claude_code','antigravity','gpt','cursor_cloud','colab')
   and a.parent_agent_id is null
   and exists (select 1 from painel.agents where slug = 'grok-bot-1');

-- ---------------------------------------------------------------- 5. auxiliares
create or replace function painel._agent_id(p_slug text) returns uuid
language sql stable security definer set search_path = painel, public as $$
  select id from painel.agents where slug = p_slug
$$;

-- Bot que leva a mensagem a um agente: ele mesmo se for Grok Bot; senão o pai; sem pai, o central do papel
-- `task_giver`; sem ele, o antigo `grok-bot-1`.
create or replace function painel._host_bot(p_agent uuid) returns uuid
language plpgsql stable security definer set search_path = painel, public as $$
declare v_kind text; v_parent uuid; v_out uuid;
begin
  select kind, parent_agent_id into v_kind, v_parent from painel.agents where id = p_agent;
  if v_kind = 'grok_bot' then return p_agent; end if;
  if v_parent is not null then return painel._host_bot(v_parent); end if;
  select id into v_out from painel.agents where role = 'task_giver' and retired_at is null and last_seen_at is not null;
  if v_out is null then select id into v_out from painel.agents where slug = 'grok-bot-1'; end if;
  return v_out;
end $$;

-- Bot central de um papel; se ele ainda não se registrou (nunca puxou comando), o antigo `grok-bot-1`.
create or replace function painel._central_bot(p_role text) returns uuid
language plpgsql stable security definer set search_path = painel, public as $$
declare v_out uuid;
begin
  select id into v_out from painel.agents where role = p_role and retired_at is null and last_seen_at is not null;
  if v_out is null then select id into v_out from painel.agents where slug = 'grok-bot-1'; end if;
  if v_out is null then select id into v_out from painel.agents where role = p_role and retired_at is null; end if;
  return v_out;
end $$;

create or replace function painel._agent_card(a painel.agents) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'id', a.id, 'slug', a.slug, 'kind', a.kind, 'name', a.display_name, 'role', a.role, 'surface', a.surface,
    'provider', a.provider, 'status', a.status, 'last_seen_at', a.last_seen_at, 'host', a.host,
    'grok_section', a.grok_section, 'external_ref', a.external_ref, 'account_label', a.account_label,
    'description', a.description, 'retired_at', a.retired_at, 'created_at', a.created_at,
    'parent', (select jsonb_build_object('slug', b.slug, 'name', b.display_name, 'role', b.role)
                 from painel.agents b where b.id = a.parent_agent_id),
    'project', (select jsonb_build_object('slug', pr.slug, 'name', pr.name) from painel.projects pr where pr.id = a.project_id),
    'origin_thread_id', a.origin_thread_id,
    'capabilities', nullif(a.capabilities, '{}'::jsonb),
    'metadata', nullif(a.metadata, '{}'::jsonb)))
$$;

-- Pré-prompt que vai na frente de toda mensagem do painel para um agente: o bot sabe a quem levar e como responder.
create or replace function painel._pre_prompt(p_bot painel.agents, p_focus painel.agents, p_role_intent text) returns text
language plpgsql stable security definer set search_path = painel, public as $$
declare v_proj text; v_alvo text;
begin
  select slug into v_proj from painel.projects where id = coalesce(p_focus.project_id, p_bot.project_id);
  if p_focus.id = p_bot.id then
    v_alvo := 'Para você mesmo (' || p_bot.display_name || ', papel ' || coalesce(p_bot.role, '-') || ').';
  else
    v_alvo := 'Leve esta mensagem ao agente em foco, sem mudar o sentido: ' || p_focus.display_name
           || ' (slug ' || p_focus.slug || ', tipo ' || p_focus.kind || ', onde roda ' || coalesce(p_focus.surface, '-')
           || coalesce(', provedor ' || p_focus.provider, '')
           || coalesce(', ref ' || p_focus.external_ref, '')
           || coalesce(', conta ' || p_focus.account_label, '') || ').'
           || ' Se esse chat, sessão ou máquina não existir mais, recrie no mesmo projeto, atualize com'
           || ' `a2a bot agente upsert` e diga o ref novo na resposta.';
  end if;
  return '[Painel A2A → ' || p_bot.display_name || ' (' || p_bot.slug || ')' || coalesce(' · projeto ' || v_proj, '')
      || coalesce(' · intenção ' || p_role_intent, '') || ']' || E'\n'
      || v_alvo || E'\n'
      || 'Responda no painel com `a2a responder --comando <id deste comando> --texto "..."`'
      || ' (a resposta cai na conversa do Vega) e confirme com `a2a ack`.';
end $$;

-- ---------------------------------------------------------------- 6. funções da frota
-- Um Grok Bot se registra (os centrais e os de tarefa). Com `origin_thread_id`, a conversa do Vega de onde o pedido
-- saiu passa a falar com este bot (foco da conversa) e recebe uma mensagem de "bot criado".
create or replace function painel.register_grok_bot(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_slug text; v_role text; v_id uuid; v_parent uuid; v_proj uuid; v_thread uuid; v_nome text;
begin
  perform painel._need_object(p);
  v_slug := coalesce(nullif(p->>'slug', ''), painel._slugify(p->>'name'));
  if not painel._slug_ok(v_slug) then
    raise exception 'slug_invalido: informe "slug" em kebab-case ou um "name" de onde ele saia' using errcode = '22023';
  end if;
  v_role := coalesce(nullif(p->>'role', ''), 'task_bot');
  if v_role not in ('machine','task_giver','vega_chat','vega_retro','task_bot','legacy') then
    raise exception 'papel_invalido: role aceita machine, task_giver, vega_chat, vega_retro, task_bot ou legacy' using errcode = '22023';
  end if;
  if nullif(p->>'parent', '') is not null then
    v_parent := painel._agent_id(p->>'parent');
    if v_parent is null then raise exception 'agente_nao_encontrado: bot pai "%" não existe', p->>'parent' using errcode = 'PT404'; end if;
  end if;
  if nullif(p->>'project', '') is not null then
    v_proj := painel._project_id(p->>'project');
    if v_proj is null then raise exception 'projeto_nao_encontrado: "%"', p->>'project' using errcode = 'PT404'; end if;
  end if;
  if nullif(p->>'origin_thread_id', '') is not null then
    select id into v_thread from painel.chat_threads where id = (p->>'origin_thread_id')::uuid;
    if v_thread is null then raise exception 'conversa_nao_encontrada: "%"', p->>'origin_thread_id' using errcode = 'PT404'; end if;
  end if;
  perform painel._need_meta(p->'metadata');
  v_nome := coalesce(nullif(p->>'name', ''), v_slug);

  insert into painel.agents (slug, kind, display_name, role, surface, provider, parent_agent_id, project_id, grok_section,
                             external_ref, account_label, description, origin_thread_id, host, capabilities, metadata,
                             status, last_seen_at)
  values (v_slug, 'grok_bot', v_nome, v_role, 'grok_bot', 'xai', v_parent, v_proj, nullif(p->>'section', ''),
          nullif(p->>'external_ref', ''), nullif(p->>'account_label', ''), nullif(p->>'description', ''), v_thread,
          nullif(p->>'host', ''), coalesce(nullif(p->'capabilities', 'null'::jsonb), '{}'::jsonb),
          coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb), 'online', now())
  on conflict (slug) do update set
    kind             = 'grok_bot',
    display_name     = case when nullif(p->>'name', '') is not null then p->>'name' else painel.agents.display_name end,
    role             = case when p ? 'role' then v_role else coalesce(painel.agents.role, v_role) end,
    surface          = 'grok_bot',
    provider         = coalesce(painel.agents.provider, 'xai'),
    parent_agent_id  = coalesce(v_parent, painel.agents.parent_agent_id),
    project_id       = coalesce(v_proj, painel.agents.project_id),
    grok_section     = coalesce(nullif(p->>'section', ''), painel.agents.grok_section),
    external_ref     = coalesce(nullif(p->>'external_ref', ''), painel.agents.external_ref),
    account_label    = coalesce(nullif(p->>'account_label', ''), painel.agents.account_label),
    description      = coalesce(nullif(p->>'description', ''), painel.agents.description),
    origin_thread_id = coalesce(v_thread, painel.agents.origin_thread_id),
    host             = coalesce(nullif(p->>'host', ''), painel.agents.host),
    capabilities     = painel.agents.capabilities || coalesce(nullif(p->'capabilities', 'null'::jsonb), '{}'::jsonb),
    metadata         = painel.agents.metadata || coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb),
    retired_at       = null,
    status           = case when painel.agents.status = 'busy' then 'busy' else 'online' end,
    last_seen_at     = now()
  returning id into v_id;

  if v_thread is not null then
    update painel.chat_threads set focus_agent_id = v_id, updated_at = now() where id = v_thread;
    insert into painel.agent_messages (thread_id, bot_agent_id, focus_agent_id, direction, author, text, data)
    values (v_thread, v_id, v_id, 'from_agent', v_slug,
            'Bot ' || v_nome || ' criado e registrado' || coalesce(' no projeto ' || (p->>'project'), '')
            || coalesce(', seção "' || nullif(p->>'section', '') || '"', '') || '. Esta conversa agora fala com ele.',
            jsonb_build_object('kind', 'bot_registered', 'slug', v_slug, 'parent', p->>'parent'));
  end if;

  insert into painel.audit_log (actor, action, target, data)
  values (v_slug, 'register_grok_bot', v_slug, jsonb_strip_nulls(jsonb_build_object('role', v_role, 'parent', p->>'parent',
          'project', p->>'project', 'thread_id', v_thread)));
  return jsonb_build_object('agent_id', v_id, 'slug', v_slug, 'role', v_role, 'thread_id', v_thread);
end $fn$;

-- Um bot registra (ou atualiza) um agente que ele opera: chat do Claude, sessão do Antigravity, Cloud Agent do
-- Cursor, VM, Gemini/ChatGPT/Grok/Claude no navegador, terminal. Slug padrão: <bot>--<kind>--<nome>.
create or replace function painel.upsert_hosted_agent(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_bot uuid; v_bot_slug text; v_kind text; v_slug text; v_nome text; v_proj uuid; v_id uuid; v_status text; v_surface text;
begin
  perform painel._need_object(p);
  v_bot_slug := nullif(p->>'bot', '');
  v_bot := painel._agent_id(v_bot_slug);
  if v_bot is null or not exists (select 1 from painel.agents where id = v_bot and kind = 'grok_bot') then
    raise exception 'bot_nao_encontrado: "bot" tem de ser o slug de um Grok Bot registrado' using errcode = 'PT404';
  end if;
  v_kind := coalesce(nullif(p->>'kind', ''), 'other');
  if v_kind not in ('claude_code','antigravity','gpt','cursor_cloud','colab','claude_web','chatgpt_web','gemini_web',
                    'grok_web','cloud_vm','terminal','sim_studio','other') then
    raise exception 'tipo_invalido: kind aceita claude_code, antigravity, gpt, cursor_cloud, colab, claude_web, chatgpt_web, gemini_web, grok_web, cloud_vm, terminal ou other' using errcode = '22023';
  end if;
  v_nome := nullif(p->>'name', '');
  if v_nome is null then raise exception 'nome_obrigatorio: "name" diz o que é (ex.: "Claude Code · K2CON · API de pagamentos")' using errcode = '22023'; end if;
  v_slug := coalesce(nullif(p->>'slug', ''), left(v_bot_slug || '--' || replace(v_kind, '_', '-') || '--' || painel._slugify(v_nome), 120));
  v_status := coalesce(nullif(p->>'status', ''), 'online');
  if v_status not in ('online','idle','busy','offline','error') then
    raise exception 'status_invalido: status aceita online, idle, busy, offline ou error' using errcode = '22023';
  end if;
  v_surface := nullif(p->>'surface', '');
  if v_surface is not null and v_surface not in ('desktop_app','cli','browser','cloud_vm','colab_vm','api') then
    raise exception 'superficie_invalida: surface aceita desktop_app, cli, browser, cloud_vm, colab_vm ou api' using errcode = '22023';
  end if;
  if nullif(p->>'project', '') is not null then
    v_proj := painel._project_id(p->>'project');
    if v_proj is null then raise exception 'projeto_nao_encontrado: "%"', p->>'project' using errcode = 'PT404'; end if;
  end if;
  perform painel._need_meta(p->'metadata');

  insert into painel.agents (slug, kind, display_name, role, surface, provider, parent_agent_id, project_id, external_ref,
                             account_label, description, status, last_seen_at, metadata, retired_at)
  values (v_slug, v_kind, v_nome, 'hosted',
          coalesce(v_surface, case when v_kind like '%_web' then 'browser' when v_kind in ('cursor_cloud','cloud_vm') then 'cloud_vm'
                                   when v_kind = 'colab' then 'colab_vm' when v_kind = 'antigravity' then 'desktop_app' else 'cli' end),
          coalesce(nullif(p->>'provider', ''), case v_kind when 'claude_code' then 'anthropic' when 'claude_web' then 'anthropic'
                                   when 'antigravity' then 'google' when 'gemini_web' then 'google' when 'colab' then 'google'
                                   when 'gpt' then 'openai' when 'chatgpt_web' then 'openai' when 'grok_web' then 'xai'
                                   when 'cursor_cloud' then 'cursor' else null end),
          v_bot, v_proj, nullif(p->>'external_ref', ''), nullif(p->>'account_label', ''), nullif(p->>'description', ''),
          v_status, now(), coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb),
          case when (p->>'retired')::boolean is true then now() end)
  on conflict (slug) do update set
    display_name    = v_nome,
    kind            = v_kind,
    parent_agent_id = v_bot,
    surface         = coalesce(v_surface, painel.agents.surface),
    provider        = coalesce(nullif(p->>'provider', ''), painel.agents.provider),
    project_id      = coalesce(v_proj, painel.agents.project_id),
    external_ref    = coalesce(nullif(p->>'external_ref', ''), painel.agents.external_ref),
    account_label   = coalesce(nullif(p->>'account_label', ''), painel.agents.account_label),
    description     = coalesce(nullif(p->>'description', ''), painel.agents.description),
    status          = v_status,
    last_seen_at    = now(),
    metadata        = painel.agents.metadata || coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb),
    retired_at      = case when (p->>'retired')::boolean is true then coalesce(painel.agents.retired_at, now())
                           when (p->>'retired')::boolean is false then null else painel.agents.retired_at end
  returning id into v_id;

  update painel.agents set last_seen_at = now() where id = v_bot;
  return jsonb_build_object('agent_id', v_id, 'slug', v_slug, 'bot', v_bot_slug);
end $fn$;

-- A frota inteira: bots e o que cada um opera, por projeto. Filtros: project, bot, include_retired.
create or replace function painel.list_fleet(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_proj uuid; v_bot uuid; v_out jsonb;
begin
  p := coalesce(p, '{}'::jsonb);
  if nullif(p->>'project', '') is not null then v_proj := painel._project_id(p->>'project'); end if;
  if nullif(p->>'bot', '') is not null then v_bot := painel._agent_id(p->>'bot'); end if;
  select coalesce(jsonb_agg(painel._agent_card(a) || jsonb_strip_nulls(jsonb_build_object(
           'current_run', (select jsonb_build_object('id', r.id, 'tool', r.tool, 'state', r.state, 'summary', left(r.summary, 200),
                                                     'branch', r.branch, 'last_event_at', r.last_event_at)
                             from painel.runs r where r.agent_id = a.id and r.ended_at is null and r.state <> 'finished'
                            order by r.last_event_at desc nulls last limit 1),
           'last_message', (select jsonb_build_object('direction', m.direction, 'text', left(m.text, 240), 'at', m.created_at)
                              from painel.agent_messages m where m.focus_agent_id = a.id order by m.seq desc limit 1),
           'children', (select count(*) from painel.agents c where c.parent_agent_id = a.id and c.retired_at is null)))
         order by case a.role when 'machine' then 1 when 'task_giver' then 2 when 'vega_chat' then 3 when 'vega_retro' then 4
                              when 'legacy' then 5 when 'task_bot' then 6 else 7 end, a.display_name), '[]'::jsonb)
    into v_out
    from painel.agents a
   where (coalesce((p->>'include_retired')::boolean, false) or a.retired_at is null)
     and (v_proj is null or a.project_id = v_proj
          or exists (select 1 from painel.agents c where c.parent_agent_id = a.id and c.project_id = v_proj))
     and (v_bot is null or a.id = v_bot or a.parent_agent_id = v_bot);
  return jsonb_build_object('items', v_out);
end $fn$;

-- Fala com um agente (ou com um bot central pelo papel). Grava o comando para o bot que hospeda, com o pré-prompt e o
-- foco, e a mensagem de ida em agent_messages. Campos: agent (slug) ou role; text; thread_id; author (gabriel|vega);
-- intent (message|ask|create_bot|machine_job|self_update|notice); context (objeto livre: projeto, repos, conexões...).
create or replace function painel.talk_to_agent(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_focus painel.agents; v_bot painel.agents; v_thread uuid; v_intent text; v_texto text; v_cmd uuid; v_seq bigint;
        v_payload jsonb; v_autor text; v_proj text; v_aviso text;
begin
  perform painel._need_object(p);
  v_texto := nullif(btrim(p->>'text'), '');
  if v_texto is null then raise exception 'texto_obrigatorio: "text" é a mensagem' using errcode = '22023'; end if;
  if length(v_texto) > 12000 then raise exception 'texto_longo: até 12000 caracteres' using errcode = '22023'; end if;
  v_intent := coalesce(nullif(p->>'intent', ''), 'message');
  if v_intent not in ('message','ask','create_bot','machine_job','self_update','notice') then
    raise exception 'intencao_invalida: intent aceita message, ask, create_bot, machine_job, self_update ou notice' using errcode = '22023';
  end if;
  if nullif(p->>'agent', '') is not null then
    select * into v_focus from painel.agents where slug = p->>'agent';
    if v_focus.id is null then raise exception 'agente_nao_encontrado: "%"', p->>'agent' using errcode = 'PT404'; end if;
    select * into v_bot from painel.agents where id = painel._host_bot(v_focus.id);
  elsif nullif(p->>'role', '') is not null then
    if p->>'role' not in ('machine','task_giver','vega_chat','vega_retro') then
      raise exception 'papel_invalido: role aceita machine, task_giver, vega_chat ou vega_retro' using errcode = '22023';
    end if;
    select * into v_bot from painel.agents where id = painel._central_bot(p->>'role');
    v_focus := v_bot;
    if v_bot.role is distinct from p->>'role' then
      v_aviso := 'O bot central "' || (p->>'role') || '" ainda não se registrou: faça o papel dele nesta mensagem.' || E'\n';
    end if;
  else
    raise exception 'destino_obrigatorio: informe "agent" (slug) ou "role"' using errcode = '22023';
  end if;
  if v_bot.id is null then raise exception 'sem_bot: nenhum Grok Bot registrado para levar a mensagem' using errcode = 'PT404'; end if;
  if nullif(p->>'thread_id', '') is not null then
    select id into v_thread from painel.chat_threads where id = (p->>'thread_id')::uuid;
    if v_thread is null then raise exception 'conversa_nao_encontrada: "%"', p->>'thread_id' using errcode = 'PT404'; end if;
  end if;
  if p ? 'context' and jsonb_typeof(p->'context') <> 'object' then
    raise exception 'contexto_invalido: "context" deve ser um objeto' using errcode = '22023';
  end if;
  v_autor := coalesce(nullif(p->>'author', ''), 'vega');
  select slug into v_proj from painel.projects where id = coalesce(v_focus.project_id, v_bot.project_id);

  v_cmd := gen_random_uuid();
  v_payload := jsonb_strip_nulls(jsonb_build_object(
    'text', replace(painel._pre_prompt(v_bot, v_focus, v_intent), '<id deste comando>', v_cmd::text) || E'\n' || coalesce(v_aviso, '') || E'\n' || v_texto,
    'intent', v_intent,
    'focus', jsonb_strip_nulls(jsonb_build_object('agent', v_focus.slug, 'name', v_focus.display_name, 'kind', v_focus.kind,
              'surface', v_focus.surface, 'provider', v_focus.provider, 'external_ref', v_focus.external_ref,
              'account_label', v_focus.account_label, 'project', v_proj)),
    'reply_to', case when v_thread is not null then jsonb_build_object('thread_id', v_thread) end,
    'context', nullif(p->'context', 'null'::jsonb)));

  insert into painel.commands (id, target_agent_id, target_tool, kind, payload, status, requires_confirmation, confirmed_at,
                               created_by, thread_id, focus_agent_id, reply_thread_id, expires_at)
  values (v_cmd, v_bot.id, case when v_focus.id <> v_bot.id and v_focus.kind in ('claude_code','antigravity','gpt','cursor_cloud','colab',
                                'claude_web','chatgpt_web','gemini_web','grok_web','cloud_vm','terminal') then v_focus.kind end,
          'send_message', v_payload, 'pending', false, now(),
          case when v_autor = 'gabriel' then 'human' else 'panel_agent' end, v_thread, v_focus.id, v_thread, null)
  returning seq into v_seq;

  insert into painel.agent_messages (thread_id, bot_agent_id, focus_agent_id, direction, command_id, author, text, data)
  values (v_thread, v_bot.id, v_focus.id, 'to_agent', v_cmd, v_autor, v_texto,
          jsonb_strip_nulls(jsonb_build_object('intent', v_intent, 'context', nullif(p->'context', 'null'::jsonb))));

  return jsonb_build_object('command_id', v_cmd, 'seq', v_seq, 'bot', v_bot.slug, 'bot_name', v_bot.display_name,
                            'focus', v_focus.slug, 'focus_name', v_focus.display_name, 'thread_id', v_thread,
                            'intent', v_intent, 'bot_seen', v_bot.last_seen_at is not null);
end $fn$;

-- Resposta de um bot (ou do agente que ele opera) ao painel. Com `command`, a conversa e o foco saem do comando.
create or replace function painel.post_agent_message(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_bot uuid; v_focus uuid; v_thread uuid; v_cmd uuid; v_texto text; v_id uuid; v_seq bigint;
begin
  perform painel._need_object(p);
  v_bot := painel._agent_id(p->>'bot');
  if v_bot is null then raise exception 'bot_nao_encontrado: "bot" é o slug de quem responde' using errcode = 'PT404'; end if;
  v_texto := nullif(btrim(p->>'text'), '');
  if v_texto is null then raise exception 'texto_obrigatorio: "text" é a resposta' using errcode = '22023'; end if;
  if nullif(p->>'command', '') is not null then
    select id, coalesce(reply_thread_id, thread_id), focus_agent_id into v_cmd, v_thread, v_focus
      from painel.commands where id = (p->>'command')::uuid;
    if v_cmd is null then raise exception 'comando_nao_encontrado: "%"', p->>'command' using errcode = 'PT404'; end if;
  end if;
  if nullif(p->>'focus', '') is not null then v_focus := coalesce(painel._agent_id(p->>'focus'), v_focus); end if;
  if nullif(p->>'thread_id', '') is not null then v_thread := (p->>'thread_id')::uuid; end if;
  if v_thread is null then select origin_thread_id into v_thread from painel.agents where id = v_bot; end if;
  perform painel._need_meta(p->'data');

  insert into painel.agent_messages (thread_id, bot_agent_id, focus_agent_id, direction, command_id, author, text, data)
  values (v_thread, v_bot, coalesce(v_focus, v_bot), 'from_agent', v_cmd, coalesce(nullif(p->>'author', ''), p->>'bot'), v_texto,
          coalesce(nullif(p->'data', 'null'::jsonb), '{}'::jsonb))
  returning id, seq into v_id, v_seq;
  update painel.agents set last_seen_at = now() where id = v_bot;
  return jsonb_build_object('id', v_id, 'seq', v_seq, 'thread_id', v_thread);
end $fn$;

-- Conversa com agentes: por conversa do Vega (thread_id), por agente em foco (agent) ou por bot (bot).
create or replace function painel.list_agent_messages(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_focus uuid; v_bot uuid; v_thread uuid; v_after bigint; v_lim int; v_out jsonb;
begin
  p := coalesce(p, '{}'::jsonb);
  if nullif(p->>'agent', '') is not null then v_focus := painel._agent_id(p->>'agent'); end if;
  if nullif(p->>'bot', '') is not null then v_bot := painel._agent_id(p->>'bot'); end if;
  if nullif(p->>'thread_id', '') is not null then v_thread := (p->>'thread_id')::uuid; end if;
  v_after := coalesce((p->>'after_seq')::bigint, 0);
  v_lim := least(greatest(coalesce((p->>'limit')::int, 50), 1), 200);
  select coalesce(jsonb_agg(x order by (x->>'seq')::bigint), '[]'::jsonb) into v_out from (
    select jsonb_strip_nulls(jsonb_build_object('id', m.id, 'seq', m.seq, 'thread_id', m.thread_id, 'direction', m.direction,
             'author', m.author, 'text', m.text, 'data', nullif(m.data, '{}'::jsonb), 'created_at', m.created_at,
             'command_id', m.command_id,
             'command_status', (select c.status from painel.commands c where c.id = m.command_id),
             'bot', (select slug from painel.agents where id = m.bot_agent_id),
             'focus', (select slug from painel.agents where id = m.focus_agent_id))) as x
      from painel.agent_messages m
     where m.seq > v_after
       and (v_focus is null or m.focus_agent_id = v_focus)
       and (v_bot is null or m.bot_agent_id = v_bot)
       and (v_thread is null or m.thread_id = v_thread)
     order by m.seq desc limit v_lim) t;
  return jsonb_build_object('items', v_out);
end $fn$;

-- Liga (ou solta, com agent null) uma conversa do Vega a um agente.
create or replace function painel.focus_thread(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_thread uuid; v_agent uuid;
begin
  perform painel._need_object(p);
  select id into v_thread from painel.chat_threads where id = nullif(p->>'thread_id', '')::uuid;
  if v_thread is null then raise exception 'conversa_nao_encontrada: "%"', p->>'thread_id' using errcode = 'PT404'; end if;
  if nullif(p->>'agent', '') is not null then
    v_agent := painel._agent_id(p->>'agent');
    if v_agent is null then raise exception 'agente_nao_encontrado: "%"', p->>'agent' using errcode = 'PT404'; end if;
  end if;
  update painel.chat_threads set focus_agent_id = v_agent, updated_at = now() where id = v_thread;
  return jsonb_build_object('thread_id', v_thread, 'agent', p->>'agent');
end $fn$;

-- Aviso para o painel inteiro (VEGA Retro). update_started avisa todos os Grok Bots ativos por comando;
-- update_done pede para atualizar a página (requires_reload) e avisa os bots que o deploy virou.
create or replace function painel.post_system_notice(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_kind text; v_id uuid; v_by text; v_bots int := 0; v_title text; r record;
begin
  perform painel._need_object(p);
  v_kind := coalesce(nullif(p->>'kind', ''), 'info');
  if v_kind not in ('update_started','update_done','update_failed','info') then
    raise exception 'tipo_invalido: kind aceita update_started, update_done, update_failed ou info' using errcode = '22023';
  end if;
  v_title := coalesce(nullif(p->>'title', ''), case v_kind
    when 'update_started' then 'Atualização do painel em andamento'
    when 'update_done' then 'Atualização publicada: recarregue o painel'
    when 'update_failed' then 'A atualização do painel falhou; nada mudou'
    else 'Aviso do painel' end);
  v_by := coalesce(nullif(p->>'by', ''), 'grok-vega-retro');
  perform painel._need_meta(p->'data');
  if v_kind <> 'update_started' then
    update painel.system_notices set ends_at = now() where ends_at is null and kind = 'update_started';
  end if;
  insert into painel.system_notices (kind, scope, title, body, requires_reload, created_by, data, ends_at)
  values (v_kind, coalesce(nullif(p->>'scope', ''), 'panel'), v_title, nullif(p->>'body', ''),
          coalesce((p->>'requires_reload')::boolean, v_kind = 'update_done'), v_by,
          coalesce(nullif(p->'data', 'null'::jsonb), '{}'::jsonb),
          case when v_kind = 'info' then now() + interval '1 day' when v_kind in ('update_done','update_failed') then now() + interval '2 hours' end)
  returning id into v_id;

  if coalesce((p->>'broadcast')::boolean, v_kind <> 'info') then
    for r in select id from painel.agents
              where kind = 'grok_bot' and retired_at is null and last_seen_at > now() - interval '7 days' and slug <> v_by loop
      insert into painel.commands (target_agent_id, kind, payload, status, requires_confirmation, confirmed_at, created_by, expires_at)
      values (r.id, 'send_message', jsonb_build_object('text',
                '[Painel A2A → aviso geral] ' || v_title || coalesce(E'\n' || nullif(p->>'body', ''), '') || E'\n' ||
                case v_kind when 'update_started' then 'Salve o que estiver fazendo (a2a fila ver, continuidade) e não mande nada ao painel até o aviso de pronto.'
                            when 'update_done' then 'Pode voltar a mandar: reenvie a fila (a2a fila reenviar) e siga.'
                            else 'Só para saber.' end,
                'intent', 'notice', 'context', jsonb_build_object('notice_id', v_id, 'kind', v_kind)),
              'pending', false, now(), 'panel_agent', now() + interval '6 hours');
      v_bots := v_bots + 1;
    end loop;
  end if;
  return jsonb_build_object('id', v_id, 'kind', v_kind, 'bots_avisados', v_bots);
end $fn$;

create or replace function painel.list_system_notices(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select jsonb_build_object('items', coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
           'id', n.id, 'kind', n.kind, 'scope', n.scope, 'title', n.title, 'body', n.body,
           'requires_reload', n.requires_reload, 'created_by', n.created_by, 'created_at', n.created_at, 'ends_at', n.ends_at,
           'active', n.ends_at is null or n.ends_at > now())) order by n.created_at desc), '[]'::jsonb))
    from (select * from painel.system_notices
           where created_at > now() - make_interval(hours => least(greatest(coalesce((p->>'hours')::int, 24), 1), 720))
           order by created_at desc limit 50) n
$fn$;

-- ---------------------------------------------------------------- 7. permissões (mesmo padrão: só service_role executa)
revoke all on function painel._agent_id(text), painel._host_bot(uuid), painel._central_bot(text),
  painel._agent_card(painel.agents), painel._pre_prompt(painel.agents, painel.agents, text)
  from public, anon, authenticated, service_role;
revoke all on function painel.register_grok_bot(jsonb), painel.upsert_hosted_agent(jsonb), painel.list_fleet(jsonb),
  painel.talk_to_agent(jsonb), painel.post_agent_message(jsonb), painel.list_agent_messages(jsonb), painel.focus_thread(jsonb),
  painel.post_system_notice(jsonb), painel.list_system_notices(jsonb)
  from public, anon, authenticated;
grant execute on function painel.register_grok_bot(jsonb), painel.upsert_hosted_agent(jsonb), painel.list_fleet(jsonb),
  painel.talk_to_agent(jsonb), painel.post_agent_message(jsonb), painel.list_agent_messages(jsonb), painel.focus_thread(jsonb),
  painel.post_system_notice(jsonb), painel.list_system_notices(jsonb)
  to service_role;
revoke all on painel.agent_messages, painel.system_notices from public, anon, authenticated, service_role;
