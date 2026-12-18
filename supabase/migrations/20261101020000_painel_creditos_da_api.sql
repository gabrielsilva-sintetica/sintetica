-- Créditos da API do Claude (tela /creditos, só para quem tem `acesso_creditos`: Gabriel e Fernando).
-- A Anthropic não tem API de saldo nem de compra de crédito: a compra é no Console (ou pela recarga automática dele).
-- Por isso o painel guarda as recargas que a pessoa registra e estima o saldo = recargas − gasto da API desde a 1ª recarga
-- (o gasto vem de `painel.llm_usage.cost_usd`, a estimativa do próprio painel; o saldo real é o do Console).

alter table painel.panel_users add column if not exists acesso_creditos boolean not null default false;
comment on column painel.panel_users.acesso_creditos is 'Vê e registra recargas na tela Créditos da API (o admin sempre vê).';
update painel.panel_users set acesso_creditos = true where username in ('gabriel', 'Fernando');

create table if not exists painel.api_creditos (
  id           uuid primary key default gen_random_uuid(),
  valor_usd    numeric(10,2) not null check (valor_usd > 0 and valor_usd <= 100000),
  carregado_em date not null default ((now() at time zone 'America/Sao_Paulo')::date),
  nota         text check (nota is null or length(nota) <= 300),
  por          uuid references painel.panel_users(id) on delete set null,
  criado_em    timestamptz not null default now()
);
create index if not exists api_creditos_data_idx on painel.api_creditos (carregado_em desc, criado_em desc);

create table if not exists painel.api_creditos_config (
  id               boolean primary key default true check (id),
  alerta_saldo_usd numeric(10,2) not null default 10 check (alerta_saldo_usd >= 0),
  alerta_dias      numeric(5,1)  not null default 3  check (alerta_dias >= 0)
);
insert into painel.api_creditos_config (id) values (true) on conflict do nothing;

alter table painel.api_creditos enable row level security;
alter table painel.api_creditos_config enable row level security;
revoke all on painel.api_creditos, painel.api_creditos_config from public, anon, authenticated;
grant select, insert, update, delete on painel.api_creditos, painel.api_creditos_config to service_role;

-- O que a tela mostra, numa chamada só (dia no fuso de São Paulo).
create or replace function painel.creditos_resumo() returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_primeira date; v_total numeric; v_gasto_desde numeric; v_saldo numeric; v_media numeric; v_cfg record;
begin
  select min(carregado_em), coalesce(sum(valor_usd), 0) into v_primeira, v_total from painel.api_creditos;
  select * into v_cfg from painel.api_creditos_config where id;
  select coalesce(sum(cost_usd), 0) into v_gasto_desde from painel.llm_usage
   where v_primeira is not null and (created_at at time zone 'America/Sao_Paulo')::date >= v_primeira;
  v_saldo := case when v_primeira is null then null else round(v_total - v_gasto_desde, 2) end;
  select coalesce(sum(cost_usd), 0) / 7 into v_media from painel.llm_usage where created_at > now() - interval '7 days';

  return jsonb_build_object(
    'gerado_em', now(),
    'config', jsonb_build_object('alerta_saldo_usd', v_cfg.alerta_saldo_usd, 'alerta_dias', v_cfg.alerta_dias),
    'recargas', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'valor_usd', c.valor_usd, 'carregado_em', c.carregado_em,
                   'nota', c.nota, 'por', (select u.username from painel.panel_users u where u.id = c.por))
                   order by c.carregado_em desc, c.criado_em desc), '[]'::jsonb) from painel.api_creditos c),
    'total_carregado_usd', v_total,
    'primeira_recarga', v_primeira,
    'gasto_desde_primeira_usd', round(v_gasto_desde, 2),
    'saldo_estimado_usd', v_saldo,
    'media_diaria_7d_usd', round(v_media, 2),
    'dias_restantes', case when v_saldo is not null and v_media > 0 then round(v_saldo / v_media, 1) end,
    'gasto_hoje_usd', (select round(coalesce(sum(cost_usd), 0), 2) from painel.llm_usage
                        where (created_at at time zone 'America/Sao_Paulo')::date = v_hoje),
    'gasto_mes_usd', (select round(coalesce(sum(cost_usd), 0), 2) from painel.llm_usage
                       where date_trunc('month', created_at at time zone 'America/Sao_Paulo') = date_trunc('month', v_hoje::timestamp)),
    'por_dia', (select jsonb_agg(jsonb_build_object('dia', d.dia, 'usd', round(coalesce(g.usd, 0), 2)) order by d.dia)
                  from generate_series(v_hoje - 29, v_hoje, interval '1 day') as d(dia)
                  left join (select (created_at at time zone 'America/Sao_Paulo')::date as dia, sum(cost_usd) as usd
                               from painel.llm_usage where created_at > now() - interval '31 days' group by 1) g on g.dia = d.dia::date),
    'por_finalidade', (select coalesce(jsonb_agg(x order by (x->>'usd')::numeric desc), '[]'::jsonb) from (
                         select jsonb_build_object('nome', coalesce(purpose, '(sem finalidade)'), 'usd', round(sum(cost_usd), 2), 'chamadas', count(*)) as x
                           from painel.llm_usage where created_at > now() - interval '30 days' and cost_usd > 0
                          group by purpose order by sum(cost_usd) desc limit 6) t),
    'por_modelo', (select coalesce(jsonb_agg(x order by (x->>'usd')::numeric desc), '[]'::jsonb) from (
                     select jsonb_build_object('nome', coalesce(model, '(sem modelo)'), 'usd', round(sum(cost_usd), 2), 'chamadas', count(*)) as x
                       from painel.llm_usage where created_at > now() - interval '30 days' and cost_usd > 0
                      group by model order by sum(cost_usd) desc limit 6) t)
  );
end $fn$;
revoke all on function painel.creditos_resumo() from public, anon, authenticated;
grant execute on function painel.creditos_resumo() to service_role;
