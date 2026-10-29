-- Auditoria por usuário, usuários ativos e limite de uso do Vega por usuário (pedido do Gabriel em 2026-10-28).
--   * panel_users.role            = operator | admin. Só o admin (gabriel) vê a tela Auditoria.
--   * panel_users.focus           = foco do usuário (crm: o painel abre no CRM, o menu mostra Clientes e o Vega,
--                                   e o Vega recebe que quem escreve cuida do comercial). Null = painel inteiro.
--   * panel_users.vega_limit_*    = teto de gasto do Vega em US$ por dia (fuso de Brasília) e por mês; null = sem teto.
--   * panel_sessions.last_seen_at = última chamada da sessão (usuários ativos); last_path = tela aberta; ip e
--                                   user_agent já existiam e passam a ser gravados no login.
--   * chat_threads.user_id e chat_messages.user_id = quem abriu a conversa e quem escreveu cada pedido. O gasto do Vega
--     de um usuário = soma de llm_usage dos turnos que começaram por um pedido dele.
--   * user_activity               = tudo o que cada usuário fez no painel (uma linha por ação, com resumo legível).
-- Aditiva e idempotente.

alter table painel.panel_users add column if not exists role text not null default 'operator';
alter table painel.panel_users drop constraint if exists panel_users_role_check;
alter table painel.panel_users add constraint panel_users_role_check check (role in ('operator', 'admin'));
alter table painel.panel_users add column if not exists focus text check (focus is null or focus in ('crm'));
alter table painel.panel_users add column if not exists vega_limit_day_usd numeric(10,2) check (vega_limit_day_usd is null or vega_limit_day_usd >= 0);
alter table painel.panel_users add column if not exists vega_limit_month_usd numeric(10,2) check (vega_limit_month_usd is null or vega_limit_month_usd >= 0);

alter table painel.panel_sessions add column if not exists last_seen_at timestamptz;
alter table painel.panel_sessions add column if not exists last_path text;

alter table painel.chat_threads add column if not exists user_id uuid references painel.panel_users(id) on delete set null;
alter table painel.chat_messages add column if not exists user_id uuid references painel.panel_users(id) on delete set null;
create index if not exists chat_messages_thread_user_idx on painel.chat_messages (thread_id, created_at) where role = 'user';

create table if not exists painel.user_activity (
  id          bigint generated always as identity primary key,
  ts          timestamptz not null default now(),
  user_id     uuid references painel.panel_users(id) on delete set null,
  username    text,
  kind        text not null,                -- acesso | telas | vega | tarefas | agentes | clientes | crm | conexoes | outros
  summary     text not null,                -- frase legível ("Moveu um negócio para Em proposta")
  method      text not null,
  path        text not null,
  status      smallint,
  duration_ms integer,
  data        jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object')
);
create index if not exists user_activity_ts_idx on painel.user_activity (ts desc);
create index if not exists user_activity_user_idx on painel.user_activity (user_id, ts desc);
alter table painel.user_activity enable row level security;

-- Gabriel é o admin; o Bruno usa o painel focado no CRM e começa com teto de US$ 5 por dia e US$ 40 por mês
-- (o Gabriel muda na tela Auditoria).
update painel.panel_users set role = 'admin' where username = 'gabriel';
update painel.panel_users
   set vega_limit_day_usd = coalesce(vega_limit_day_usd, 5), vega_limit_month_usd = coalesce(vega_limit_month_usd, 40),
       focus = 'crm'
 where username = 'Bruno Sabino';
