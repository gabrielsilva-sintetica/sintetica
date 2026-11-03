-- Seção Notificações do painel (pedido do Gabriel, 03/11/2026): quando o Atlas (ou o Spider, ou qualquer agente) precisa de uma
-- execução manual dele, grava aqui uma notificação marcada como URGENTE, com os passos exatos; a tela /notificacoes e a faixa do
-- topo do painel mostram o que está aberto. Dedupe por `chave`: a mesma pendência não vira dez linhas, só `ocorrencias` sobe.
--   painel.notificacoes            a tabela (RLS ligada, sem privilégio de papel; só as funções abaixo)
--   painel.notificacao_criar(p)    {titulo, corpo?, urgencia?, origem?, chave?, passos?[], link?, metadata?}
--   painel.notificacoes_listar(p)  {estado?: abertas|resolvidas|todas, urgencia?, limit?} -> {itens, abertas, urgentes}
--   painel.notificacao_marcar(p)   {id, estado: aberta|vista|resolvida, por?}
--   painel.notificacao_resolver_chave(p)  {chave, por?}  (o agente resolve quando a condição some)
-- Aditiva e idempotente.
set search_path = painel, public;

create table if not exists painel.notificacoes (
  id             uuid primary key default gen_random_uuid(),
  chave          text,
  urgencia       text not null default 'normal' check (urgencia in ('urgente', 'alta', 'normal', 'info')),
  titulo         text not null check (length(btrim(titulo)) > 0),
  corpo          text,
  origem         text not null default 'atlas',
  passos         jsonb not null default '[]'::jsonb check (jsonb_typeof(passos) = 'array'),
  link           text,
  estado         text not null default 'aberta' check (estado in ('aberta', 'vista', 'resolvida')),
  ocorrencias    int not null default 1,
  criada_em      timestamptz not null default now(),
  atualizada_em  timestamptz not null default now(),
  vista_em       timestamptz,
  resolvida_em   timestamptz,
  resolvida_por  text,
  metadata       jsonb not null default '{}'::jsonb
);
create unique index if not exists notificacoes_chave_aberta_uidx on painel.notificacoes (chave) where chave is not null and estado <> 'resolvida';
create index if not exists notificacoes_estado_idx on painel.notificacoes (estado, atualizada_em desc);
alter table painel.notificacoes enable row level security;
revoke all on painel.notificacoes from public, anon, authenticated, service_role;
comment on table painel.notificacoes is 'Notificações do painel: pendências que pedem uma ação manual do Gabriel (urgente), avisos e resultados dos agentes. Dedupe por chave.';

drop trigger if exists trg_notify_notificacoes on painel.notificacoes;
create trigger trg_notify_notificacoes after insert or update on painel.notificacoes for each row execute function painel._notifica_mudanca();

create or replace function painel._rank_urgencia(u text) returns int language sql immutable as $$
  select case u when 'urgente' then 0 when 'alta' then 1 when 'normal' then 2 else 3 end
$$;

create or replace function painel.notificacao_criar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_titulo text := nullif(btrim(p->>'titulo'), '');
  v_urg    text := coalesce(nullif(p->>'urgencia', ''), 'normal');
  v_chave  text := nullif(btrim(p->>'chave'), '');
  v_passos jsonb := coalesce(p->'passos', '[]'::jsonb);
  v_row    painel.notificacoes;
  v_nova   boolean := true;
begin
  if v_titulo is null then raise exception 'titulo_obrigatorio' using errcode = '22023'; end if;
  if v_urg not in ('urgente', 'alta', 'normal', 'info') then raise exception 'urgencia_invalida: %', v_urg using errcode = '22023'; end if;
  if jsonb_typeof(v_passos) <> 'array' then raise exception 'passos_deve_ser_lista' using errcode = '22023'; end if;
  if v_chave is not null then
    update painel.notificacoes n set
           titulo = v_titulo, corpo = coalesce(p->>'corpo', n.corpo), passos = case when jsonb_array_length(v_passos) > 0 then v_passos else n.passos end,
           link = coalesce(p->>'link', n.link),
           urgencia = case when painel._rank_urgencia(v_urg) < painel._rank_urgencia(n.urgencia) then v_urg else n.urgencia end,
           -- a pendência voltou a pedir atenção: uma notificação já vista reabre quando a urgência sobe
           estado = case when n.estado = 'vista' and painel._rank_urgencia(v_urg) < painel._rank_urgencia(n.urgencia) then 'aberta' else n.estado end,
           ocorrencias = n.ocorrencias + 1, atualizada_em = now(), metadata = n.metadata || coalesce(p->'metadata', '{}'::jsonb)
     where n.chave = v_chave and n.estado <> 'resolvida'
    returning * into v_row;
    v_nova := v_row.id is null;
  end if;
  if v_nova then
    insert into painel.notificacoes (chave, urgencia, titulo, corpo, origem, passos, link, metadata)
    values (v_chave, v_urg, v_titulo, p->>'corpo', coalesce(nullif(p->>'origem', ''), 'atlas'), v_passos, p->>'link', coalesce(p->'metadata', '{}'::jsonb))
    returning * into v_row;
  end if;
  return to_jsonb(v_row) || jsonb_build_object('repetida', not v_nova);
end $fn$;

create or replace function painel.notificacoes_listar(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare
  v_est text := coalesce(nullif(p->>'estado', ''), 'abertas');
  v_lim int := least(greatest(coalesce((p->>'limit')::int, 100), 1), 500);
  v_itens jsonb;
begin
  select coalesce(jsonb_agg((to_jsonb(x) - 'rk') order by x.rk, x.atualizada_em desc), '[]'::jsonb) into v_itens from (
    select n.*, painel._rank_urgencia(n.urgencia) as rk
      from painel.notificacoes n
     where (v_est = 'todas' or (v_est = 'abertas' and n.estado <> 'resolvida') or (v_est = 'resolvidas' and n.estado = 'resolvida'))
       and (nullif(p->>'urgencia', '') is null or n.urgencia = p->>'urgencia')
     order by painel._rank_urgencia(n.urgencia), n.atualizada_em desc
     limit v_lim
  ) x;
  return jsonb_build_object('itens', v_itens,
    'abertas', (select count(*) from painel.notificacoes where estado <> 'resolvida'),
    'urgentes', (select count(*) from painel.notificacoes where estado <> 'resolvida' and urgencia = 'urgente'),
    'novas', (select count(*) from painel.notificacoes where estado = 'aberta'));
end $fn$;

create or replace function painel.notificacao_marcar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_est text := p->>'estado'; v_row painel.notificacoes;
begin
  if v_est not in ('aberta', 'vista', 'resolvida') then raise exception 'estado_invalido: %', coalesce(v_est, 'null') using errcode = '22023'; end if;
  update painel.notificacoes n set
         estado = v_est, atualizada_em = now(),
         vista_em = case when v_est = 'aberta' then null when n.vista_em is null then now() else n.vista_em end,
         resolvida_em = case when v_est = 'resolvida' then now() else null end,
         resolvida_por = case when v_est = 'resolvida' then coalesce(nullif(p->>'por', ''), 'painel') else null end
   where n.id = (p->>'id')::uuid
  returning * into v_row;
  if v_row.id is null then raise exception 'notificacao_nao_encontrada' using errcode = 'P0002'; end if;
  return to_jsonb(v_row);
end $fn$;

create or replace function painel.notificacao_resolver_chave(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare n int;
begin
  update painel.notificacoes set estado = 'resolvida', resolvida_em = now(), atualizada_em = now(), resolvida_por = coalesce(nullif(p->>'por', ''), 'atlas')
   where chave = p->>'chave' and estado <> 'resolvida';
  get diagnostics n = row_count;
  return jsonb_build_object('resolvidas', n);
end $fn$;

revoke all on function painel._rank_urgencia(text) from public, anon, authenticated;
revoke all on function painel.notificacao_criar(jsonb), painel.notificacoes_listar(jsonb), painel.notificacao_marcar(jsonb), painel.notificacao_resolver_chave(jsonb) from public, anon, authenticated;
grant execute on function painel.notificacao_criar(jsonb), painel.notificacoes_listar(jsonb), painel.notificacao_marcar(jsonb), painel.notificacao_resolver_chave(jsonb) to service_role;
