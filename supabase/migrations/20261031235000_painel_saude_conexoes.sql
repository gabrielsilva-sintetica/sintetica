-- Vigilância do pool do banco (31/10). Pedido do Gabriel: "o pool nunca pode sobrecarregar". Incidente do dia: o pooler em
-- modo sessão (15 vagas) lotou com a painel-api do Fly e da VPS segurando conexões e as leituras do mapa do Spider em rajada;
-- o painel passou a cancelar por tempo. `saude_conexoes` conta as conexões por origem e estado e as transações paradas; a
-- checagem `pool-do-banco` do Spider avisa antes de lotar. Só leitura; nada trava (R10, R13). Aditiva e idempotente.
create or replace function painel.saude_conexoes() returns jsonb
language sql stable security definer set search_path = painel, public as $$
  with a as (
    select coalesce(nullif(application_name, ''), usename::text, '?') app, coalesce(state, '?') estado,
           coalesce(host(client_addr), 'local') ip, now() - coalesce(state_change, backend_start) parado
      from pg_stat_activity where datname = current_database() and pid <> pg_backend_pid()
  )
  select jsonb_build_object(
    'medido_em', now(),
    'total', (select count(*) from a),
    'pooler', (select count(*) from a where app = 'Supavisor'),
    'pooler_ativas', (select count(*) from a where app = 'Supavisor' and estado = 'active'),
    'diretas', (select count(*) from a where app not in ('Supavisor') and app not like 'PostgREST%' and app not like 'Supabase%' and app not like 'pg_%' and app not like 'postgres_exporter%' and app <> 'pgbouncer'),
    'transacoes_paradas', (select count(*) from a where estado like 'idle in transaction%' and parado > interval '20 seconds'),
    'por_origem', coalesce((select jsonb_object_agg(k, n) from (select app || ' · ' || estado k, count(*) n from a group by 1) x), '{}'::jsonb),
    'max_connections', current_setting('max_connections')::int
  )
$$;
revoke all on function painel.saude_conexoes() from public, anon, authenticated;
grant execute on function painel.saude_conexoes() to service_role;
