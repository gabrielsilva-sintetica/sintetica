-- Cache leve das leituras pesadas do painel (31/10). Pedido do Gabriel: "o pool nunca pode sobrecarregar pois ele precisa ser
-- capaz de executar muitos, muitos muitos agentes e conexões ... ir salvando as informações em dados estruturados leves".
-- Medido no mesmo dia (pg_stat_statements): spider_teia 89 min de banco (3.389 chamadas, 1,6 s cada, até 31 s na contenção),
-- list_fleet 31 min (8.730 × 214 ms), metricas_de_velocidade 13 min (684 ms), list_project_sections 8 min (432 ms); com o
-- pooler em modo sessão (15 vagas) as telas que repetem essas leituras lotavam o pool e o resto cancelava por tempo.
-- Como funciona: a função original vira `_<nome>_calc`; a de mesmo nome passa a devolver a cópia guardada em
-- `painel.cache_leve` enquanto ela tiver menos de N segundos; vencida, um só recalcula (trava consultiva) e os outros recebem
-- a última cópia. A gravação no cache nunca derruba a leitura (transação só de leitura, por exemplo: ela só pula o cache).
-- Se outra migration recriar uma dessas funções com o mesmo nome, o cache dela some e nada quebra.
-- Aditiva e idempotente.

create table if not exists painel.cache_leve (
  chave      text primary key,
  valor      jsonb not null,
  gerado_em  timestamptz not null default now(),
  ms_calculo integer
);
alter table painel.cache_leve enable row level security;
revoke all on painel.cache_leve from public, anon, authenticated;
grant select on painel.cache_leve to service_role;

-- Lê a cópia válida; null se não houver ou se venceu.
create or replace function painel._cache_ler(p_chave text, p_ttl_s integer) returns jsonb
language sql volatile security definer set search_path = painel, public as $$
  select valor from painel.cache_leve where chave = p_chave and gerado_em > clock_timestamp() - make_interval(secs => p_ttl_s)
$$;

-- Última cópia, vencida ou não (para quem chega enquanto outro recalcula).
create or replace function painel._cache_ultima(p_chave text) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  select valor from painel.cache_leve where chave = p_chave
$$;

create or replace function painel._cache_gravar(p_chave text, p_valor jsonb, p_ms integer) returns void
language plpgsql security definer set search_path = painel, public as $$
begin
  -- clock_timestamp(): a hora de agora, não a do começo da transação (um cálculo de 40 s nasceria vencido com now())
  insert into painel.cache_leve (chave, valor, gerado_em, ms_calculo) values (p_chave, p_valor, clock_timestamp(), p_ms)
  on conflict (chave) do update set valor = excluded.valor, gerado_em = excluded.gerado_em, ms_calculo = excluded.ms_calculo;
  -- limpeza sem pg_cron (o banco não tem a extensão): de vez em quando, a própria gravação apaga as cópias de mais de 1 dia
  if random() < 0.01 then delete from painel.cache_leve where gerado_em < now() - interval '1 day'; end if;
exception when others then
  null; -- transação só de leitura (GET do PostgREST) ou outra falha: a leitura segue sem cache
end $$;

-- Renomeia a original para _<nome>_calc (uma vez só).
do $$
declare f record;
begin
  for f in select * from (values ('spider_teia', 'p_horas integer'), ('list_fleet', 'p jsonb'), ('metricas_de_velocidade', 'dias integer'),
                                 ('list_project_sections', 'p jsonb'), ('list_system_notices', 'p jsonb')) t(nome, args) loop
    if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'painel' and p.proname = '_' || f.nome || '_calc') then
      execute format('alter function painel.%I(%s) rename to %I', f.nome, f.args, '_' || f.nome || '_calc');
    end if;
  end loop;
end $$;

-- Molde de cada função com cache: chave = nome + parâmetros.
create or replace function painel.spider_teia(p_horas integer default 24) returns jsonb
language plpgsql volatile security definer set search_path = painel, public as $$
declare k text := 'spider_teia:' || coalesce(p_horas, 24); v jsonb; t timestamptz;
begin
  v := painel._cache_ler(k, 30); if v is not null then return v; end if;
  if not pg_try_advisory_xact_lock(hashtextextended(k, 0)) then v := painel._cache_ultima(k); if v is not null then return v; end if; end if;
  t := clock_timestamp(); v := painel._spider_teia_calc(p_horas);
  perform painel._cache_gravar(k, v, (extract(epoch from clock_timestamp() - t) * 1000)::int);
  return v;
end $$;

create or replace function painel.list_fleet(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql volatile security definer set search_path = painel, public as $$
declare k text := 'list_fleet:' || md5(coalesce(p, '{}'::jsonb)::text); v jsonb; t timestamptz;
begin
  v := painel._cache_ler(k, 10); if v is not null then return v; end if;
  if not pg_try_advisory_xact_lock(hashtextextended(k, 0)) then v := painel._cache_ultima(k); if v is not null then return v; end if; end if;
  t := clock_timestamp(); v := painel._list_fleet_calc(p);
  perform painel._cache_gravar(k, v, (extract(epoch from clock_timestamp() - t) * 1000)::int);
  return v;
end $$;

create or replace function painel.metricas_de_velocidade(dias integer default 7) returns jsonb
language plpgsql volatile security definer set search_path = painel, public as $$
declare k text := 'metricas_de_velocidade:' || coalesce(dias, 7); v jsonb; t timestamptz;
begin
  v := painel._cache_ler(k, 60); if v is not null then return v; end if;
  if not pg_try_advisory_xact_lock(hashtextextended(k, 0)) then v := painel._cache_ultima(k); if v is not null then return v; end if; end if;
  t := clock_timestamp(); v := painel._metricas_de_velocidade_calc(dias);
  perform painel._cache_gravar(k, v, (extract(epoch from clock_timestamp() - t) * 1000)::int);
  return v;
end $$;

create or replace function painel.list_project_sections(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql volatile security definer set search_path = painel, public as $$
declare k text := 'list_project_sections:' || md5(coalesce(p, '{}'::jsonb)::text); v jsonb; t timestamptz;
begin
  v := painel._cache_ler(k, 20); if v is not null then return v; end if;
  if not pg_try_advisory_xact_lock(hashtextextended(k, 0)) then v := painel._cache_ultima(k); if v is not null then return v; end if; end if;
  t := clock_timestamp(); v := painel._list_project_sections_calc(p);
  perform painel._cache_gravar(k, v, (extract(epoch from clock_timestamp() - t) * 1000)::int);
  return v;
end $$;

create or replace function painel.list_system_notices(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql volatile security definer set search_path = painel, public as $$
declare k text := 'list_system_notices:' || md5(coalesce(p, '{}'::jsonb)::text); v jsonb; t timestamptz;
begin
  v := painel._cache_ler(k, 10); if v is not null then return v; end if;
  if not pg_try_advisory_xact_lock(hashtextextended(k, 0)) then v := painel._cache_ultima(k); if v is not null then return v; end if; end if;
  t := clock_timestamp(); v := painel._list_system_notices_calc(p);
  perform painel._cache_gravar(k, v, (extract(epoch from clock_timestamp() - t) * 1000)::int);
  return v;
end $$;

-- Mesmas permissões das originais (só o service_role chama).
do $$
declare s text;
begin
  foreach s in array array['spider_teia(integer)', 'list_fleet(jsonb)', 'metricas_de_velocidade(integer)', 'list_project_sections(jsonb)', 'list_system_notices(jsonb)',
                           '_cache_ler(text,integer)', '_cache_ultima(text)', '_cache_gravar(text,jsonb,integer)'] loop
    execute format('revoke all on function painel.%s from public, anon, authenticated', s);
    execute format('grant execute on function painel.%s to service_role', s);
  end loop;
end $$;

-- Limpeza: cópias com mais de 1 dia saem (as chaves com parâmetros variados não crescem para sempre).
create or replace function painel.cache_leve_limpar() returns integer
language sql security definer set search_path = painel, public as $$
  with d as (delete from painel.cache_leve where gerado_em < now() - interval '1 day' returning 1) select count(*)::int from d
$$;
revoke all on function painel.cache_leve_limpar() from public, anon, authenticated;
grant execute on function painel.cache_leve_limpar() to service_role;

do $$
begin
  perform cron.schedule('painel-cache-leve-limpar', '17 * * * *', 'select painel.cache_leve_limpar()');
exception when others then
  raise notice 'pg_cron indisponível: limpeza do cache leve fica para o Spider (%).', sqlerrm;
end $$;
