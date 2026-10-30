-- Métricas de velocidade reais, com o Grok absorvendo o tempo de tudo (pedido do Gabriel, 2026-10-30: "métricas de
-- velocidade de execução, métricas de velocidade de entrega de demandas e tarefas ... quero que o Grok comece a
-- absorver ela, calculando, pois sei que ele guarda tempo de tudo").
--
-- 1. `painel.metricas_de_velocidade(dias)`: tudo calculado no banco, em minutos, com mediana (p50) e p90, a partir de
--    `tasks` (created_at → started_at → completed_at), `runs` (started_at → ended_at), `packets`
--    (dispatched_at → claimed_at → completed_at) e `demands` (created_at → entrega da última tarefa). Janela de 1 a 90
--    dias (padrão 7). Sem amostra, o valor é null: nunca se inventa número.
-- 2. `painel.record_timing(p)`: o bot grava o horário real de início e fim do que ele já sabe (tarefa, packet ou
--    execução), quando o evento não chegou na hora certa. Só muda o campo que veio.
--
-- Chamadas: a API (`GET /v1/painel/metrics/speed`, `GET /v1/interno/metrics/speed`) e o Grok por RPC
-- (`{"dias": 7}` e `{"p": {...}}`). SECURITY DEFINER, EXECUTE só para service_role. Aditiva e idempotente.

set search_path = painel, public;

create index if not exists tasks_concluidas_idx   on painel.tasks (completed_at) where completed_at is not null;
create index if not exists runs_encerradas_idx    on painel.runs (ended_at) where ended_at is not null;
create index if not exists packets_concluidos_idx on painel.packets (completed_at) where completed_at is not null;

-- Minutos entre dois instantes, com uma casa (null se faltar um dos dois ou se o fim vier antes do início).
create or replace function painel._minutos(p_ini timestamptz, p_fim timestamptz) returns numeric
language sql immutable as $$
  select case when p_ini is null or p_fim is null or p_fim < p_ini then null
              else round((extract(epoch from (p_fim - p_ini)) / 60.0)::numeric, 1) end
$$;

create or replace function painel.metricas_de_velocidade(dias int default 7) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare
  v_dias  int := least(greatest(coalesce(dias, 7), 1), 90);
  v_desde timestamptz := now() - make_interval(days => least(greatest(coalesce(dias, 7), 1), 90));
  v_fuso  constant text := 'America/Sao_Paulo';
  v_tarefas jsonb; v_execucoes jsonb; v_packets jsonb; v_demandas jsonb; v_projetos jsonb;
begin
  -- tarefas entregues na janela: lead time (criada → entregue) e cycle time (iniciada → entregue)
  with t as (
    select t.*, painel._minutos(t.created_at, t.completed_at) as lead, painel._minutos(t.started_at, t.completed_at) as ciclo
      from painel.tasks t where t.status = 'done' and t.completed_at >= v_desde
  ), dias_da_janela as (
    select d::date as dia
      from generate_series((now() at time zone v_fuso)::date - (v_dias - 1), (now() at time zone v_fuso)::date, interval '1 day') d
  ), por_dia as (
    select dj.dia, count(t.id) as entregues,
           round((percentile_cont(0.5) within group (order by t.lead))::numeric, 1) as lead_p50
      from dias_da_janela dj left join t on (t.completed_at at time zone v_fuso)::date = dj.dia
     group by dj.dia
  )
  select jsonb_build_object(
    'delivered', (select count(*) from t),
    'lead_time_p50_min', (select round((percentile_cont(0.5) within group (order by lead))::numeric, 1) from t),
    'lead_time_p90_min', (select round((percentile_cont(0.9) within group (order by lead))::numeric, 1) from t),
    'cycle_time_p50_min', (select round((percentile_cont(0.5) within group (order by ciclo))::numeric, 1) from t),
    'cycle_time_p90_min', (select round((percentile_cont(0.9) within group (order by ciclo))::numeric, 1) from t),
    'in_progress', (select count(*) from painel.tasks where status = 'running'),
    'per_day', (select coalesce(jsonb_agg(jsonb_build_object('day', to_char(dia, 'YYYY-MM-DD'), 'delivered', entregues,
                                                             'lead_time_p50_min', lead_p50) order by dia), '[]'::jsonb)
                  from por_dia))
    into v_tarefas;

  -- execuções encerradas na janela (duração = início → fim), por ferramenta; ativas agora
  with r as (
    select r.*, painel._minutos(r.started_at, r.ended_at) as dur from painel.runs r where r.ended_at >= v_desde
  ), por_ferramenta as (
    select tool, count(*) as encerradas, count(*) filter (where state = 'error') as com_erro,
           round((percentile_cont(0.5) within group (order by dur))::numeric, 1) as p50,
           round((percentile_cont(0.9) within group (order by dur))::numeric, 1) as p90
      from r group by tool
  )
  select jsonb_build_object(
    'finished', (select count(*) from r),
    'errored', (select count(*) from r where state = 'error'),
    'active_now', (select count(*) from painel.runs where ended_at is null and state in ('started','working','waiting','blocked')),
    'duration_p50_min', (select round((percentile_cont(0.5) within group (order by dur))::numeric, 1) from r),
    'duration_p90_min', (select round((percentile_cont(0.9) within group (order by dur))::numeric, 1) from r),
    'per_tool', (select coalesce(jsonb_agg(jsonb_build_object('tool', tool, 'finished', encerradas, 'errored', com_erro,
                                                              'duration_p50_min', p50, 'duration_p90_min', p90)
                                           order by encerradas desc, tool), '[]'::jsonb) from por_ferramenta))
    into v_execucoes;

  -- packets concluídos na janela: despacho → pegou e pegou → concluiu
  with k as (
    select painel._minutos(dispatched_at, claimed_at) as espera, painel._minutos(claimed_at, completed_at) as trabalho,
           painel._minutos(coalesce(dispatched_at, created_at), completed_at) as total
      from painel.packets where status = 'completed' and completed_at >= v_desde
  )
  select jsonb_build_object(
    'completed', (select count(*) from k),
    'failed', (select count(*) from painel.packets where status = 'failed' and completed_at >= v_desde),
    'dispatch_to_claim_p50_min', (select round((percentile_cont(0.5) within group (order by espera))::numeric, 1) from k),
    'claim_to_done_p50_min', (select round((percentile_cont(0.5) within group (order by trabalho))::numeric, 1) from k),
    'total_p50_min', (select round((percentile_cont(0.5) within group (order by total))::numeric, 1) from k))
    into v_packets;

  -- demandas entregues: a entrega é a última tarefa concluída dela (ou a última atualização, se não tiver tarefa)
  with d as (
    select d.id, d.created_at,
           coalesce((select max(t.completed_at) from painel.tasks t where t.demand_id = d.id and t.status = 'done'), d.updated_at) as entregue
      from painel.demands d where d.status = 'done'
  ), dj as (select *, painel._minutos(created_at, entregue) as lead from d where entregue >= v_desde)
  select jsonb_build_object(
    'delivered', (select count(*) from dj),
    'lead_time_p50_min', (select round((percentile_cont(0.5) within group (order by lead))::numeric, 1) from dj),
    'lead_time_p90_min', (select round((percentile_cont(0.9) within group (order by lead))::numeric, 1) from dj),
    'open', (select count(*) from painel.demands where status in ('open','in_progress','blocked')))
    into v_demandas;

  -- por projeto: só quem entregou na janela ou tem execução ativa
  with pp as (
    select p.slug, p.name,
           (select count(*) from painel.tasks t where t.project_id = p.id and t.status = 'done' and t.completed_at >= v_desde) as entregues,
           (select round((percentile_cont(0.5) within group (order by painel._minutos(t.created_at, t.completed_at)))::numeric, 1)
              from painel.tasks t where t.project_id = p.id and t.status = 'done' and t.completed_at >= v_desde) as lead_p50,
           (select count(*) from painel.runs r where r.project_id = p.id and r.ended_at is null
                                                  and r.state in ('started','working','waiting','blocked')) as ativas,
           (select count(*) from painel.runs r where r.project_id = p.id and r.ended_at >= v_desde) as encerradas
      from painel.projects p where p.status <> 'archived'
  )
  select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'name', name, 'delivered', entregues, 'lead_time_p50_min', lead_p50,
                                               'active_runs', ativas, 'finished_runs', encerradas)
                            order by entregues desc, ativas desc, name), '[]'::jsonb)
    into v_projetos
    from pp where entregues > 0 or ativas > 0 or encerradas > 0;

  return jsonb_build_object('window_days', v_dias, 'generated_at', now(), 'tasks', v_tarefas, 'runs', v_execucoes,
                            'packets', v_packets, 'demands', v_demandas, 'per_project', v_projetos);
end $fn$;

-- O bot grava o horário real (ISO 8601) de uma tarefa, packet ou execução. Campos:
--   task: {"task": "<slug>", "project": "<slug>"} ou {"task_id": "<uuid>"}; started_at, completed_at
--   packet: {"packet": "<PKT-…>"}; dispatched_at, claimed_at, completed_at
--   run: {"run_id": "<uuid>"}; started_at, ended_at
create or replace function painel.record_timing(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_id uuid; v_alvo text; v_ini timestamptz; v_fim timestamptz; v_meio timestamptz; v_proj uuid;
begin
  perform painel._need_object(p);
  v_ini  := nullif(coalesce(p->>'started_at', p->>'dispatched_at'), '')::timestamptz;
  v_meio := nullif(p->>'claimed_at', '')::timestamptz;
  v_fim  := nullif(coalesce(p->>'completed_at', p->>'ended_at'), '')::timestamptz;
  if v_ini is null and v_meio is null and v_fim is null then
    raise exception 'sem_horario: informe started_at, claimed_at, completed_at ou ended_at' using errcode = '22023';
  end if;
  if v_ini is not null and v_fim is not null and v_fim < v_ini then
    raise exception 'horario_invertido: o fim vem antes do início' using errcode = '22023';
  end if;

  if p ? 'task' or p ? 'task_id' then
    v_alvo := 'task';
    if nullif(p->>'task_id', '') is not null then
      select id into v_id from painel.tasks where id = (p->>'task_id')::uuid;
    else
      v_proj := painel._project_id(p->>'project');
      select id into v_id from painel.tasks where slug = p->>'task' and (v_proj is null or project_id = v_proj)
       order by updated_at desc limit 1;
    end if;
    if v_id is null then raise exception 'tarefa_nao_encontrada: "%"', coalesce(p->>'task', p->>'task_id') using errcode = 'PT404'; end if;
    update painel.tasks set started_at = coalesce(v_ini, started_at), completed_at = coalesce(v_fim, completed_at), updated_at = now()
     where id = v_id;
  elsif p ? 'packet' then
    v_alvo := 'packet';
    select id into v_id from painel.packets where code = p->>'packet';
    if v_id is null then raise exception 'packet_nao_encontrado: "%"', p->>'packet' using errcode = 'PT404'; end if;
    update painel.packets set dispatched_at = coalesce(v_ini, dispatched_at), claimed_at = coalesce(v_meio, claimed_at),
                              completed_at = coalesce(v_fim, completed_at)
     where id = v_id;
  elsif p ? 'run_id' then
    v_alvo := 'run';
    select id into v_id from painel.runs where id = (p->>'run_id')::uuid;
    if v_id is null then raise exception 'execucao_nao_encontrada: "%"', p->>'run_id' using errcode = 'PT404'; end if;
    update painel.runs set started_at = coalesce(v_ini, started_at), ended_at = coalesce(v_fim, ended_at),
                           last_event_at = greatest(last_event_at, coalesce(v_fim, v_ini, last_event_at))
     where id = v_id;
  else
    raise exception 'alvo_obrigatorio: informe task (com project), task_id, packet ou run_id' using errcode = '22023';
  end if;
  return jsonb_build_object('target', v_alvo, 'id', v_id);
end $fn$;

revoke all on function painel._minutos(timestamptz, timestamptz) from public, anon, authenticated;
revoke all on function painel.metricas_de_velocidade(int), painel.record_timing(jsonb) from public, anon, authenticated;
grant execute on function painel.metricas_de_velocidade(int), painel.record_timing(jsonb) to service_role;
grant execute on function painel._minutos(timestamptz, timestamptz) to service_role;
