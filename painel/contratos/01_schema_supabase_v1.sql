-- CONTRATO v1 do banco do painel A2A (Supabase / Postgres).
-- Fonte da branch feat/painel-supabase. Não aplicar em banco nenhum fora dessa branch.
-- Parte b (funções de ingestão por RPC, gatilhos de aviso e permissões): 01b_funcoes_ingestao_v1.sql.
--
-- Convenções
--   * Tabelas, colunas e VALORES de enum em inglês snake_case; texto humano (title, summary, notes) em PT-BR.
--   * Tabelas: acesso direto SOMENTE pela painel-api. RLS ligada em todas e SEM policy: anon e authenticated não
--     leem nem escrevem nada. Os agentes externos (Grok) entram só pelas funções da parte b, com a chave de serviço.
--   * Segredos nunca em coluna comum. O valor fica no Supabase Vault; a tabela guarda só o NOME (secret_name).
--   * Dado de cliente não mora aqui (o painel é da Sintetica). projects.kind = 'client' guarda só ponteiro e status.
--   * Datas sempre timestamptz (UTC). IDs uuid, exceto códigos humanos (packets.code).

create schema if not exists painel;
set search_path = painel, public;

create or replace function painel.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------- organização do trabalho
create table painel.projects (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  name            text not null,
  kind            text not null check (kind in ('internal','product','client')),
  status          text not null default 'active' check (status in ('active','paused','archived')),
  summary         text,
  repo_url        text,
  drive_folder_id text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table painel.demands (
  id           uuid primary key default gen_random_uuid(),
  project_id   uuid not null references painel.projects(id) on delete restrict,
  title        text not null,
  concept      text,                                   -- conceito: infra, front, agentes, dados, conteúdo...
  description_md text,
  status       text not null default 'open'
               check (status in ('open','in_progress','blocked','done','canceled')),
  priority     smallint not null default 3 check (priority between 1 and 5),
  created_by   text not null default 'human',          -- human | panel_agent | <agent slug>
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table painel.agents (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,                  -- ex.: grok-bot-1, claude-code-a, cursor-cloud, colab-vm
  kind          text not null check (kind in
                ('grok_bot','claude_code','antigravity','gpt','cursor_cloud','colab','sim_studio','panel_agent')),
  display_name  text not null,
  host          text,
  status        text not null default 'offline'
                check (status in ('online','idle','busy','offline','error')),
  last_seen_at  timestamptz,
  capabilities  jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table painel.ai_accounts (                      -- rótulo e estado; o acesso fica em painel.acessos (cofre)
  id               uuid primary key default gen_random_uuid(),
  provider         text not null check (provider in ('claude','antigravity','gpt','cursor','grok','colab')),
  label            text not null unique,               -- ex.: claude-max-1, claude-max-2
  tier             text,
  state            text not null default 'active'
                   check (state in ('active','limit_reached','disabled')),
  limit_resets_at  timestamptz,
  failover_order   smallint not null default 1,
  notes            text,
  updated_at       timestamptz not null default now()
);

create table painel.tasks (
  id                uuid primary key default gen_random_uuid(),
  project_id        uuid not null references painel.projects(id) on delete restrict,
  demand_id         uuid references painel.demands(id) on delete set null,
  parent_id         uuid references painel.tasks(id) on delete set null,
  title             text not null,
  description_md    text,
  status            text not null default 'backlog'
                    check (status in ('backlog','ready','running','blocked','review','done','failed','canceled')),
  priority          smallint not null default 3 check (priority between 1 and 5),
  assignee_agent_id uuid references painel.agents(id) on delete set null,
  branch            text,
  ref_commit        text,
  acceptance        jsonb not null default '[]'::jsonb,
  budget_hint       jsonb not null default '{}'::jsonb,
  tags              text[] not null default '{}',
  source            text not null default 'manual' check (source in ('chat','manual','packet','system')),
  progress          smallint not null default 0 check (progress between 0 and 100),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  started_at        timestamptz,
  completed_at      timestamptz
);

create table painel.packets (                          -- Task Packets (corpo validado por 04_task_packet.schema.json)
  id                uuid primary key default gen_random_uuid(),
  code              text not null unique,              -- ex.: PKT-20261028-001
  task_id           uuid not null references painel.tasks(id) on delete cascade,
  body              jsonb not null,
  status            text not null default 'draft'
                    check (status in ('draft','dispatched','claimed','completed','failed','canceled')),
  assignee_agent_id uuid references painel.agents(id) on delete set null,
  evidence          jsonb,
  created_at        timestamptz not null default now(),
  dispatched_at     timestamptz,
  claimed_at        timestamptz,
  completed_at      timestamptz
);

-- ---------------------------------------------------------------- execução ao vivo
create table painel.runs (                             -- uma sessão de um agente numa tarefa
  id            uuid primary key,                      -- gerado pelo reporter (idempotente)
  agent_id      uuid references painel.agents(id) on delete set null,
  account_id    uuid references painel.ai_accounts(id) on delete set null,
  project_id    uuid references painel.projects(id) on delete set null,
  task_id       uuid references painel.tasks(id) on delete set null,
  packet_id     uuid references painel.packets(id) on delete set null,
  tool          text not null check (tool in
                ('claude_code','antigravity','gpt','cursor_cloud','colab','grok_bot','shell','sim_studio')),
  host          text,
  worktree      text,
  branch        text,
  state         text not null default 'started'
                check (state in ('started','working','waiting','blocked','limit_reached','error','finished')),
  summary       text,
  started_at    timestamptz not null default now(),
  last_event_at timestamptz,
  ended_at      timestamptz
);

create table painel.events (                           -- fluxo append-only; contrato 02_evento.schema.json
  id                uuid primary key default gen_random_uuid(),
  seq               bigint generated always as identity,
  occurred_at       timestamptz not null,
  received_at       timestamptz not null default now(),
  reporter_agent_id uuid references painel.agents(id) on delete set null,   -- quem ENVIOU o evento (ex.: Grok)
  agent_id          uuid references painel.agents(id) on delete set null,   -- quem EXECUTA (agente observado)
  run_id            uuid references painel.runs(id) on delete set null,
  project_id        uuid references painel.projects(id) on delete set null,
  task_id           uuid references painel.tasks(id) on delete set null,
  type              text not null,
  severity          text not null default 'info' check (severity in ('info','warning','error','critical')),
  summary           text not null,
  data              jsonb not null default '{}'::jsonb,
  idempotency_key   text not null unique
);

create table painel.chat_threads (
  id          uuid primary key default gen_random_uuid(),
  title       text,
  project_id  uuid references painel.projects(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table painel.commands (                         -- caixa de saída painel -> agentes; contrato 03_comando.schema.json
  id                    uuid primary key default gen_random_uuid(),
  seq                   bigint generated always as identity,
  target_agent_id       uuid not null references painel.agents(id) on delete cascade,
  target_run_id         uuid references painel.runs(id) on delete set null,
  target_tool           text check (target_tool in ('claude_code','antigravity','gpt','cursor_cloud','colab','shell')),
  kind                  text not null check (kind in
                        ('start_task','send_message','pause','resume','stop','switch_account',
                         'run_colab_job','delegate_cursor','sync_repo','save_continuity')),
  payload               jsonb not null default '{}'::jsonb,
  status                text not null default 'pending'
                        check (status in ('awaiting_confirmation','pending','delivered','acked','done','failed','expired')),
  requires_confirmation boolean not null default true,
  confirmed_at          timestamptz,
  created_by            text not null,                  -- human | panel_agent
  thread_id             uuid references painel.chat_threads(id) on delete set null,
  created_at            timestamptz not null default now(),
  expires_at            timestamptz,
  delivered_at          timestamptz,
  acked_at              timestamptz,
  finished_at           timestamptz,
  result                jsonb
);

create table painel.continuity_docs (                   -- espelho estruturado dos MDs de continuidade; contrato 05
  id             uuid primary key default gen_random_uuid(),
  project_id     uuid references painel.projects(id) on delete set null,
  repo           text not null,
  path           text not null,
  kind           text not null check (kind in
                 ('session_md','execution_md','ritual','log','colab_log','report')),
  commit_sha     text,
  content_hash   text not null,
  content_md     text,
  structured     jsonb not null default '{}'::jsonb,
  saved_by_agent uuid references painel.agents(id) on delete set null,
  created_at     timestamptz not null default now(),
  unique (repo, path, content_hash)
);

create table painel.colab_jobs (
  id                 uuid primary key default gen_random_uuid(),
  project_id         uuid references painel.projects(id) on delete set null,
  task_id            uuid references painel.tasks(id) on delete set null,
  requested_by_agent uuid references painel.agents(id) on delete set null,
  session_name       text not null,
  runtime            text,                               -- cpu | gpu-t4 | gpu-a100 ...
  state              text not null default 'queued'
                     check (state in ('queued','running','succeeded','failed','canceled')),
  repo_log_path      text,
  artifacts          jsonb not null default '[]'::jsonb, -- ids/links do Drive; nunca o binário
  cu_used            numeric(10,2),
  started_at         timestamptz,
  ended_at           timestamptz,
  created_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------- conexões, chat, custo
create table painel.connections (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique,
  kind              text not null check (kind in ('api','mcp','cli','webhook')),
  name              text not null,
  base_url          text,
  doc_path          text,                                -- MD da conexão no repositório (regra: toda conexão tem MD)
  secret_name       text,                                -- nome no Vault (o valor fica no Vault)
  status            text not null default 'unknown' check (status in ('unknown','ok','degraded','down')),
  last_check_at     timestamptz,
  last_check_result jsonb,
  notes             text,
  updated_at        timestamptz not null default now()
);

create table painel.chat_messages (
  id          uuid primary key default gen_random_uuid(),
  thread_id   uuid not null references painel.chat_threads(id) on delete cascade,
  role        text not null check (role in ('user','assistant','tool')),
  content     jsonb not null,                            -- blocos no formato da API do Claude
  layer       text check (layer in ('scout','worker','manager')),
  model       text,
  created_at  timestamptz not null default now()
);

create table painel.pending_actions (                   -- ações do agente que esperam confirmação humana
  id          uuid primary key default gen_random_uuid(),
  thread_id   uuid not null references painel.chat_threads(id) on delete cascade,
  tool_name   text not null,
  args        jsonb not null,
  summary     text not null,                              -- frase curta, PT-BR, para o botão de confirmar
  status      text not null default 'pending'
              check (status in ('pending','approved','rejected','executed','failed','expired')),
  result      jsonb,
  created_at  timestamptz not null default now(),
  decided_at  timestamptz
);

create table painel.llm_usage (
  id                 uuid primary key default gen_random_uuid(),
  thread_id          uuid references painel.chat_threads(id) on delete set null,
  task_id            uuid references painel.tasks(id) on delete set null,
  layer              text not null check (layer in ('scout','worker','manager')),
  model              text not null,
  input_tokens       integer not null default 0,
  output_tokens      integer not null default 0,
  cache_write_tokens integer not null default 0,
  cache_read_tokens  integer not null default 0,
  cost_usd           numeric(12,6) not null default 0,
  tool_names         text[] not null default '{}',
  request_id         text unique,                                         -- id da requisição ao provedor: torna o registro idempotente
  purpose            text,                                                -- chat | delegar_leitura | plano ...
  created_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------- acesso e auditoria
create table painel.panel_users (                       -- login e senha únicos (sem Google, sem e-mail)
  id            uuid primary key default gen_random_uuid(),
  username      text not null unique,
  password_hash text not null,                           -- argon2id
  created_at    timestamptz not null default now(),
  last_login_at timestamptz
);

create table painel.panel_sessions (
  id          text primary key,                          -- hash (sha256) do token do cookie; o token não é guardado
  user_id     uuid not null references painel.panel_users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null,
  ip          inet,
  user_agent  text
);

create table painel.agent_tokens (                      -- um token por agente externo, escopo mínimo, revogável
  id           uuid primary key default gen_random_uuid(),
  agent_id     uuid not null references painel.agents(id) on delete cascade,
  token_hash   text not null unique,                      -- sha256; o valor aparece uma única vez, na criação
  scopes       text[] not null,                           -- ingest:events, ingest:continuity, commands:read, packets:claim
  created_at   timestamptz not null default now(),
  expires_at   timestamptz,
  revoked_at   timestamptz,
  last_used_at timestamptz
);

create table painel.audit_log (
  id      bigint generated always as identity primary key,
  ts      timestamptz not null default now(),
  actor   text not null,                                   -- human | panel_agent | <agent slug> | system
  action  text not null,
  target  text,
  data    jsonb not null default '{}'::jsonb
);

-- ---------------------------------------------------------------- índices
create index on painel.demands (project_id, status);
create index on painel.tasks (project_id, status);
create index on painel.tasks (demand_id);
create index on painel.tasks (assignee_agent_id) where status in ('ready','running','blocked');
create index on painel.packets (task_id);
create index on painel.packets (status);
create index on painel.runs (state, last_event_at desc);
create index on painel.runs (task_id);
create index on painel.events (project_id, seq desc);
create index on painel.events (run_id, seq desc);
create index on painel.events (type, seq desc);
create index on painel.commands (target_agent_id, seq) where status in ('pending','delivered');
create index on painel.continuity_docs (project_id, created_at desc);
create index on painel.chat_messages (thread_id, created_at);
create index on painel.llm_usage (created_at desc);
create index on painel.panel_sessions (expires_at);
create index on painel.audit_log (ts desc);

-- ---------------------------------------------------------------- updated_at
create trigger trg_projects_updated before update on painel.projects for each row execute function painel.set_updated_at();
create trigger trg_demands_updated  before update on painel.demands  for each row execute function painel.set_updated_at();
create trigger trg_agents_updated   before update on painel.agents   for each row execute function painel.set_updated_at();
create trigger trg_accounts_updated before update on painel.ai_accounts for each row execute function painel.set_updated_at();
create trigger trg_tasks_updated    before update on painel.tasks    for each row execute function painel.set_updated_at();
create trigger trg_threads_updated  before update on painel.chat_threads for each row execute function painel.set_updated_at();
create trigger trg_connections_updated before update on painel.connections for each row execute function painel.set_updated_at();

-- ---------------------------------------------------------------- RLS: ligada, sem policy (negado a anon/authenticated)
alter table painel.projects          enable row level security;
alter table painel.demands           enable row level security;
alter table painel.agents            enable row level security;
alter table painel.ai_accounts       enable row level security;
alter table painel.tasks             enable row level security;
alter table painel.packets           enable row level security;
alter table painel.runs              enable row level security;
alter table painel.events            enable row level security;
alter table painel.chat_threads      enable row level security;
alter table painel.commands          enable row level security;
alter table painel.continuity_docs   enable row level security;
alter table painel.colab_jobs        enable row level security;
alter table painel.connections       enable row level security;
alter table painel.chat_messages     enable row level security;
alter table painel.pending_actions   enable row level security;
alter table painel.llm_usage         enable row level security;
alter table painel.panel_users       enable row level security;
alter table painel.panel_sessions    enable row level security;
alter table painel.agent_tokens      enable row level security;
alter table painel.audit_log         enable row level security;

revoke all on schema painel from anon, authenticated;
revoke all on all tables in schema painel from anon, authenticated;
