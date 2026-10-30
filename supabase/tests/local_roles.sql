-- Só para o teste LOCAL em Postgres puro: cria os papéis que o Supabase já traz no projeto remoto.
-- Nunca aplicar no remoto.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin noinherit; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin noinherit; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin noinherit bypassrls; end if;
end $$;

-- o Supabase traz o schema "extensions" (onde mora a vector da migration 20261030150000)
create schema if not exists extensions;
