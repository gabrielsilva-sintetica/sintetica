-- Central de Comando viva (pedido do Gabriel, 2026-10-30): a página /comando lê UMA função (`central_resumo`) e as
-- tarefas recorrentes que a mantêm viva rodam por código e pelos Grok Machines, sem gastar IA do Vega.
--
--   * painel.central_pulsos   = uma linha por tarefa recorrente (nome, descrição R12, quem executa, intervalo, última vez, resumo)
--   * painel.central_amostras = série no tempo (fila, agentes por camada, latência por Diretor, custo e cache do dia...)
--   * painel.central_amostrar(p)  = SQL puro: mede o agora, grava as amostras e bate o pulso 'central-amostra'
--   * painel.central_pulso(p)     = qualquer executor registra que fez a sua tarefa (a nota do dia do Grok usa isto)
--   * painel.central_resumo(p)    = tudo que a tela precisa, num jsonb só (o agora calcula na hora; o histórico vem das amostras)
--
-- Funções do chat "Método de eficiência" (`saude_varredura()` e `spider_teia(horas)`, ambas devolvem jsonb) só são
-- embutidas se existirem; aqui nada delas é recriado. Aditiva e idempotente; nada se apaga.

set search_path = painel, public;

-- ---------------------------------------------------------------- tabelas
create table if not exists painel.central_pulsos (
  slug          text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{0,62}$'),
  titulo        text not null,                       -- nome da tarefa (R12: bate com o que faz)
  descricao     text not null,                       -- descrição de execução (R12)
  executor      text not null default 'codigo' check (executor in ('codigo', 'grok_machine', 'vega')),
  intervalo_min integer not null default 15 check (intervalo_min between 1 and 10080),
  ultima_em     timestamptz,
  ultimo_ok     boolean,
  ultimo_erro   text,
  resumo        text,                                -- o que a última execução produziu, em uma ou duas frases
  dados         jsonb not null default '{}'::jsonb,
  execucoes     bigint not null default 0,
  atualizado_em timestamptz not null default now()
);

create table if not exists painel.central_amostras (
  id     bigint generated always as identity primary key,
  em     timestamptz not null default now(),
  metrica text not null,
  chave  text not null default '',
  valor  double precision not null
);
create index if not exists central_amostras_idx on painel.central_amostras (metrica, chave, em desc);
create index if not exists central_amostras_em_idx on painel.central_amostras (em);

alter table painel.central_pulsos   enable row level security;
alter table painel.central_amostras enable row level security;
revoke all on painel.central_pulsos, painel.central_amostras from public, anon, authenticated;

-- ---------------------------------------------------------------- as tarefas recorrentes conhecidas
insert into painel.central_pulsos (slug, titulo, descricao, executor, intervalo_min) values
  ('central-amostra',
   'Amostra da Central de Comando',
   'Mede a fila de comandos, os agentes por camada, a latência por Diretor, o custo e o cache do Vega e as rotinas, e grava a série que a Central de Comando desenha. SQL puro, sem IA: o Grok Machine instala o cron na máquina e vigia; quem roda é código.',
   'grok_machine', 5),
  ('central-nota-do-dia',
   'Nota do dia da Central',
   'O Grok Machine lê o resumo da Central (números reais) e escreve, em linguagem simples, o que mudou e o que merece atenção. Gasta a cota do Grok, nunca a do Vega.',
   'grok_machine', 240)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------- uso interno: bater o pulso de uma tarefa
create or replace function painel._central_bater(p_slug text, p_ok boolean, p_resumo text, p_dados jsonb, p_erro text)
returns void language plpgsql security definer set search_path = painel, public as $fn$
begin
  insert into painel.central_pulsos (slug, titulo, descricao, ultima_em, ultimo_ok, ultimo_erro, resumo, dados, execucoes)
  values (p_slug, p_slug, 'Tarefa recorrente registrada sem descrição.', now(), p_ok, p_erro, p_resumo, coalesce(p_dados, '{}'), 1)
  on conflict (slug) do update set
    ultima_em = now(), ultimo_ok = p_ok, ultimo_erro = p_erro,
    resumo = coalesce(p_resumo, painel.central_pulsos.resumo),
    dados = coalesce(p_dados, painel.central_pulsos.dados),
    execucoes = painel.central_pulsos.execucoes + 1, atualizado_em = now();
end $fn$;

-- Qualquer executor (Grok Machine, script, Vega) registra o que fez: {slug, ok?, resumo?, dados?, erro?, titulo?, descricao?, executor?, intervalo_min?}
create or replace function painel.central_pulso(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_slug text; v_ok boolean;
begin
  perform painel._need_object(p);
  v_slug := lower(nullif(btrim(p->>'slug'), ''));
  if v_slug is null then raise exception 'slug_obrigatorio: "slug" da tarefa recorrente' using errcode = '22023'; end if;
  v_ok := coalesce((p->>'ok')::boolean, nullif(p->>'erro', '') is null);
  if (p ? 'titulo' or p ? 'descricao' or p ? 'executor' or p ? 'intervalo_min') then
    insert into painel.central_pulsos (slug, titulo, descricao, executor, intervalo_min)
    values (v_slug, coalesce(nullif(p->>'titulo', ''), v_slug), coalesce(nullif(p->>'descricao', ''), 'Tarefa recorrente.'),
            coalesce(nullif(p->>'executor', ''), 'codigo'), coalesce((p->>'intervalo_min')::int, 15))
    on conflict (slug) do update set
      titulo = coalesce(nullif(p->>'titulo', ''), painel.central_pulsos.titulo),
      descricao = coalesce(nullif(p->>'descricao', ''), painel.central_pulsos.descricao),
      executor = coalesce(nullif(p->>'executor', ''), painel.central_pulsos.executor),
      intervalo_min = coalesce((p->>'intervalo_min')::int, painel.central_pulsos.intervalo_min);
  end if;
  perform painel._central_bater(v_slug, v_ok, nullif(p->>'resumo', ''), case when jsonb_typeof(p->'dados') = 'object' then p->'dados' end, nullif(p->>'erro', ''));
  return (select to_jsonb(c) - 'dados' from painel.central_pulsos c where c.slug = v_slug);
end $fn$;

-- ---------------------------------------------------------------- medir o agora e gravar a série (SQL puro, sem IA)
create or replace function painel.central_amostrar(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_agora timestamptz := now();
  v_dia_ini timestamptz := (date_trunc('day', v_agora at time zone 'America/Sao_Paulo')) at time zone 'America/Sao_Paulo';
  v_n int := 0; r record; v_custo numeric; v_cache numeric; v_frias int; v_atrasadas int; v_achados int;
  v_busy_sem_sinal int; v_fila int; v_velho numeric;
begin
  -- fila de comandos
  select count(*) into v_fila from painel.commands where status in ('pending', 'delivered', 'acked');
  insert into painel.central_amostras (metrica, valor) values ('fila_pendente', v_fila); v_n := v_n + 1;
  insert into painel.central_amostras (metrica, valor)
    select 'fila_aguardando_aval', count(*) from painel.commands where status = 'awaiting_confirmation';
  select coalesce(max(extract(epoch from (v_agora - created_at)) / 60), 0) into v_velho
    from painel.commands where status in ('pending', 'delivered') and created_at > v_agora - interval '3 days';
  insert into painel.central_amostras (metrica, valor) values ('fila_mais_antigo_min', round(v_velho, 1)); v_n := v_n + 2;

  -- agentes por camada e estado
  for r in
    select coalesce(camada, 'agente') as camada,
           count(*) filter (where status in ('online', 'idle', 'busy')) as online,
           count(*) filter (where status = 'busy') as busy,
           count(*) filter (where status = 'error') as erro
      from painel.agents where retired_at is null group by 1
  loop
    insert into painel.central_amostras (metrica, chave, valor) values
      ('agentes_online', r.camada, r.online), ('agentes_busy', r.camada, r.busy), ('agentes_erro', r.camada, r.erro);
    v_n := v_n + 3;
  end loop;
  select count(*) into v_busy_sem_sinal from painel.agents
    where retired_at is null and status = 'busy' and coalesce(last_seen_at, 'epoch') < v_agora - interval '2 hours';
  insert into painel.central_amostras (metrica, valor) values ('agentes_busy_sem_sinal_2h', v_busy_sem_sinal); v_n := v_n + 1;

  -- latência por Diretor (pedido → concluído), últimas 24 h
  for r in
    select a.slug,
           percentile_cont(0.5) within group (order by extract(epoch from (c.finished_at - c.created_at)) / 60) as p50
      from painel.commands c join painel.agents a on a.id = c.target_agent_id
     where a.camada = 'diretor' and c.status = 'done' and c.finished_at > v_agora - interval '24 hours' and c.finished_at >= c.created_at
     group by a.slug
  loop
    insert into painel.central_amostras (metrica, chave, valor) values ('latencia_diretor_p50_min', r.slug, round(r.p50::numeric, 1));
    v_n := v_n + 1;
  end loop;

  -- custo e cache do Vega no dia (horário de Brasília)
  select coalesce(sum(cost_usd), 0),
         coalesce(round(100.0 * sum(cache_read_tokens) / nullif(sum(input_tokens + cache_read_tokens + cache_write_tokens), 0), 1), 0),
         count(*) filter (where cache_write_tokens > 100000)
    into v_custo, v_cache, v_frias from painel.llm_usage where created_at >= v_dia_ini;
  insert into painel.central_amostras (metrica, valor) values ('custo_hoje_usd', v_custo), ('cache_pct_hoje', v_cache), ('chamadas_frias_hoje', v_frias);
  v_n := v_n + 3;

  -- rotinas do Vega atrasadas (deviam ter rodado há mais de 15 min)
  select count(*) into v_atrasadas from painel.vega_routines where enabled and next_run_at < v_agora - interval '15 minutes';
  insert into painel.central_amostras (metrica, valor) values ('rotinas_atrasadas', v_atrasadas); v_n := v_n + 1;

  -- achados da varredura de saúde (`saude_varredura`, do chat "Método de eficiência"): conta os de gravidade alerta e aviso
  v_achados := null;
  if to_regprocedure('painel.saude_varredura()') is not null then
    begin
      execute $q$select coalesce((v->'resumo'->>'alerta')::int, 0) + coalesce((v->'resumo'->>'aviso')::int, 0) from (select painel.saude_varredura() v) s$q$ into v_achados;
    exception when others then v_achados := null; end;
    if v_achados is not null then
      insert into painel.central_amostras (metrica, valor) values ('saude_achados', v_achados); v_n := v_n + 1;
    end if;
  end if;

  -- a série guarda 14 dias
  delete from painel.central_amostras where em < v_agora - interval '14 days';

  perform painel._central_bater('central-amostra', true,
    format('Fila %s (mais antigo %s min) · custo do dia US$ %s · cache %s%% · %s chamadas frias · %s rotinas atrasadas',
           v_fila, round(v_velho), round(v_custo, 2), v_cache, v_frias, v_atrasadas),
    jsonb_build_object('amostras', v_n, 'por', coalesce(nullif(p->>'por', ''), 'desconhecido')), null);
  return jsonb_build_object('amostras', v_n, 'fila', v_fila, 'custo_hoje_usd', v_custo, 'cache_pct_hoje', v_cache);
end $fn$;

-- ---------------------------------------------------------------- tudo que a tela da Central precisa
create or replace function painel.central_resumo(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer stable set search_path = painel, public as $fn$
declare
  v_dias int := least(greatest(coalesce((p->>'dias')::int, 7), 1), 30);
  v_agora timestamptz := now();
  v_desde timestamptz;
  v_dia_ini timestamptz := (date_trunc('day', v_agora at time zone 'America/Sao_Paulo')) at time zone 'America/Sao_Paulo';
  v_camadas jsonb; v_diretores jsonb; v_fila jsonb; v_vega jsonb; v_rotinas jsonb; v_contas jsonb; v_pulsos jsonb;
  v_series jsonb; v_saude jsonb; v_teia jsonb;
begin
  v_desde := v_agora - make_interval(days => v_dias);

  select coalesce(jsonb_agg(x order by x->>'ordem'), '[]') into v_camadas from (
    select jsonb_build_object(
      'camada', coalesce(camada, 'agente'),
      'ordem', case coalesce(camada, 'agente') when 'sol' then 1 when 'diretor' then 2 when 'gerente' then 3 when 'fabrica' then 4 when 'worker' then 5 else 6 end,
      'total', count(*),
      'online', count(*) filter (where status in ('online', 'idle', 'busy')),
      'trabalhando', count(*) filter (where status = 'busy'),
      'offline', count(*) filter (where status = 'offline'),
      'erro', count(*) filter (where status = 'error'),
      'ultimo_sinal', max(last_seen_at)) as x
    from painel.agents where retired_at is null group by coalesce(camada, 'agente')) t;

  select coalesce(jsonb_agg(x order by (x->>'concluidos')::int desc), '[]') into v_diretores from (
    select jsonb_build_object(
      'slug', a.slug, 'nome', a.display_name, 'status', a.status, 'ultimo_sinal', a.last_seen_at,
      'pedidos', count(c.id),
      'concluidos', count(c.id) filter (where c.status = 'done'),
      'falhos', count(c.id) filter (where c.status in ('failed', 'expired')),
      'pendentes', count(c.id) filter (where c.status in ('pending', 'delivered', 'acked')),
      'p50_min', round((percentile_cont(0.5) within group (order by extract(epoch from (c.finished_at - c.created_at)) / 60)
                        filter (where c.status = 'done' and c.finished_at >= c.created_at))::numeric, 1),
      'p90_min', round((percentile_cont(0.9) within group (order by extract(epoch from (c.finished_at - c.created_at)) / 60)
                        filter (where c.status = 'done' and c.finished_at >= c.created_at))::numeric, 1),
      'entrega_p50_min', round((percentile_cont(0.5) within group (order by extract(epoch from (c.acked_at - c.created_at)) / 60)
                        filter (where c.acked_at >= c.created_at))::numeric, 1)) as x
    from painel.agents a left join painel.commands c on c.target_agent_id = a.id and c.created_at >= v_desde
    where a.camada = 'diretor' and a.retired_at is null group by a.id) t;

  select jsonb_build_object(
    'por_estado', coalesce((select jsonb_object_agg(status, n) from (select status, count(*) n from painel.commands where created_at >= v_desde group by 1) s), '{}'),
    'na_fila', (select count(*) from painel.commands where status in ('pending', 'delivered', 'acked')),
    'aguardando_aval', (select count(*) from painel.commands where status = 'awaiting_confirmation'),
    'mais_antigo_min', (select round((extract(epoch from (v_agora - min(created_at))) / 60)::numeric) from painel.commands
                         where status in ('pending', 'delivered') and created_at > v_agora - interval '3 days'),
    'por_tipo', coalesce((select jsonb_object_agg(kind, n) from (select kind, count(*) n from painel.commands where created_at >= v_desde group by 1) s), '{}'))
  into v_fila;

  select jsonb_build_object(
    'hoje', (select jsonb_build_object('custo_usd', coalesce(sum(cost_usd), 0), 'chamadas', count(*),
               'tokens_entrada', coalesce(sum(input_tokens + cache_read_tokens + cache_write_tokens), 0),
               'tokens_cache', coalesce(sum(cache_read_tokens), 0),
               'cache_pct', coalesce(round(100.0 * sum(cache_read_tokens) / nullif(sum(input_tokens + cache_read_tokens + cache_write_tokens), 0), 1), 0),
               'frias', count(*) filter (where cache_write_tokens > 100000))
             from painel.llm_usage where created_at >= v_dia_ini),
    'dias', coalesce((select jsonb_agg(d order by d->>'dia') from (
               select jsonb_build_object('dia', to_char(created_at at time zone 'America/Sao_Paulo', 'YYYY-MM-DD'),
                 'custo_usd', round(sum(cost_usd)::numeric, 4), 'chamadas', count(*),
                 'cache_pct', coalesce(round(100.0 * sum(cache_read_tokens) / nullif(sum(input_tokens + cache_read_tokens + cache_write_tokens), 0), 1), 0),
                 'frias', count(*) filter (where cache_write_tokens > 100000),
                 'custo_frias_usd', round(coalesce(sum(cost_usd) filter (where cache_write_tokens > 100000), 0)::numeric, 4)) d
               from painel.llm_usage where created_at >= v_desde group by to_char(created_at at time zone 'America/Sao_Paulo', 'YYYY-MM-DD')) q), '[]'),
    'modelos', coalesce((select jsonb_agg(m order by (m->>'custo_usd')::numeric desc) from (
               select jsonb_build_object('modelo', model, 'chamadas', count(*), 'custo_usd', round(sum(cost_usd)::numeric, 4)) m
               from painel.llm_usage where created_at >= v_desde group by model) q), '[]'))
  into v_vega;

  select coalesce(jsonb_agg(jsonb_build_object(
      'slug', r.slug, 'titulo', r.title, 'cadencia', r.cadence, 'ativa', r.enabled, 'proxima', r.next_run_at,
      'ultima', r.last_run_at, 'estado', r.last_status, 'erro', r.last_error,
      'custo_ultima_usd', (select round(sum(u.cost_usd)::numeric, 4) from painel.llm_usage u where u.thread_id = r.last_thread_id)
    ) order by r.next_run_at nulls last), '[]') into v_rotinas from painel.vega_routines r;

  select coalesce(jsonb_agg(jsonb_build_object('provedor', provider, 'rotulo', label, 'plano', tier, 'estado', state, 'volta_em', limit_resets_at)
         order by provider, failover_order), '[]') into v_contas from painel.ai_accounts;

  select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'titulo', titulo, 'descricao', descricao, 'executor', executor,
         'intervalo_min', intervalo_min, 'ultima_em', ultima_em, 'ok', ultimo_ok, 'erro', ultimo_erro, 'resumo', resumo,
         'execucoes', execucoes, 'dados', dados) order by slug), '[]') into v_pulsos from painel.central_pulsos;

  -- séries das últimas 24 h, uma média por hora
  select coalesce(jsonb_object_agg(metrica, pts), '{}') into v_series from (
    select metrica, jsonb_agg(jsonb_build_object('em', h, 'valor', v) order by h) pts from (
      select metrica, date_trunc('hour', em) h, round(avg(valor)::numeric, 2) v
        from painel.central_amostras
       where em >= v_agora - interval '24 hours' and chave = ''
         and metrica in ('fila_pendente', 'custo_hoje_usd', 'cache_pct_hoje', 'agentes_busy_sem_sinal_2h', 'rotinas_atrasadas', 'saude_achados')
       group by metrica, date_trunc('hour', em)) a group by metrica) b;

  -- do chat "Método de eficiência": só se existirem
  v_saude := null; v_teia := null;
  if to_regprocedure('painel.saude_varredura()') is not null then
    begin execute 'select painel.saude_varredura()' into v_saude;
    exception when others then v_saude := null; end;
  end if;
  if to_regprocedure('painel.spider_teia(integer)') is not null then
    begin execute 'select painel.spider_teia(24)' into v_teia; exception when others then v_teia := null; end;
  end if;

  return jsonb_build_object('gerado_em', v_agora, 'janela_dias', v_dias, 'camadas', v_camadas, 'diretores', v_diretores,
    'fila', v_fila, 'vega', v_vega, 'rotinas', v_rotinas, 'contas', v_contas, 'pulsos', v_pulsos, 'series', v_series,
    'saude', v_saude, 'teia', v_teia);
end $fn$;

revoke all on function painel._central_bater(text, boolean, text, jsonb, text) from public, anon, authenticated, service_role;   -- auxiliar: só o dono
revoke all on function painel.central_pulso(jsonb), painel.central_amostrar(jsonb), painel.central_resumo(jsonb) from public, anon, authenticated;
grant execute on function painel.central_pulso(jsonb), painel.central_amostrar(jsonb), painel.central_resumo(jsonb) to service_role;
