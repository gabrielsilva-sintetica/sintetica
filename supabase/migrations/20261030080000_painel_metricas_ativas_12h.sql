-- Métricas de velocidade: "ativa agora" segue a mesma regra do "ao vivo" do painel (`state.live_runs`): execução
-- aberta com sinal nas últimas 12 horas. Antes contava toda execução nunca fechada, e o Vega viu `active_now = 3`
-- com o "ao vivo" vazio. As abertas sem sinal há mais de 12 h passam a vir em `runs.stale_open` (um bot deveria
-- fechá-las com run_ended ou `a2a tempo --execucao`). Idempotente.

set search_path = painel, public;

do $$
declare v_def text; v_antes text;
begin
  v_def := pg_get_functiondef('painel.metricas_de_velocidade(int)'::regprocedure);
  if position('stale_open' in v_def) = 0 then
    v_antes := v_def;
    v_def := replace(v_def,
      $a$'active_now', (select count(*) from painel.runs where ended_at is null and state in ('started','working','waiting','blocked')),$a$,
      $a$'active_now', (select count(*) from painel.runs where ended_at is null and state in ('started','working','waiting','blocked')
                       and coalesce(last_event_at, started_at) > now() - interval '12 hours'),
    'stale_open', (select count(*) from painel.runs where ended_at is null and state in ('started','working','waiting','blocked')
                   and coalesce(last_event_at, started_at) <= now() - interval '12 hours'),$a$);
    v_def := replace(v_def,
      $a$and r.state in ('started','working','waiting','blocked')) as ativas,$a$,
      $a$and r.state in ('started','working','waiting','blocked')
                                                  and coalesce(r.last_event_at, r.started_at) > now() - interval '12 hours') as ativas,$a$);
    if v_def = v_antes or position('stale_open' in v_def) = 0 or position('r.started_at) > now()' in v_def) = 0 then
      raise exception 'metricas_de_velocidade não tem o texto esperado; nada mudou';
    end if;
    execute v_def;
  end if;
end $$;
