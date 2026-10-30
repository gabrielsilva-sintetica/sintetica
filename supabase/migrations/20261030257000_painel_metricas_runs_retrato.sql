-- Métricas de velocidade: execução registrada como retrato não é execução (achado no teste do Vega, 2026-10-30). As
-- sessões do Claude Code importadas em lote às 04:51 de 30/10 entraram com started_at = ended_at e zeravam a duração
-- por ferramenta (claude_code p50 = 0 min, 8 runs). Agora, execução com menos de 5 s entre início e fim fica fora de
-- `finished`, das durações e do `per_tool`, e é contada à parte em `runs.snapshots`. Idempotente.

set search_path = painel, public;

do $$
declare v_def text; v_antes text;
begin
  v_def := pg_get_functiondef('painel.metricas_de_velocidade(int)'::regprocedure);
  if position('''snapshots''' in v_def) = 0 then
    v_antes := v_def;
    v_def := replace(v_def,
      $a$select r.*, painel._minutos(r.started_at, r.ended_at) as dur from painel.runs r where r.ended_at >= v_desde$a$,
      $a$select r.*, painel._minutos(r.started_at, r.ended_at) as dur from painel.runs r where r.ended_at >= v_desde
       and r.ended_at - r.started_at >= interval '5 seconds'$a$);
    v_def := replace(v_def,
      $a$'errored', (select count(*) from r where state = 'error'),$a$,
      $a$'errored', (select count(*) from r where state = 'error'),
    'snapshots', (select count(*) from painel.runs where ended_at >= v_desde and ended_at - started_at < interval '5 seconds'),$a$);
    if v_def = v_antes or position('''snapshots''' in v_def) = 0 or position('interval ''5 seconds''' in v_def) = 0 then
      raise exception 'metricas_de_velocidade não tem o texto esperado; nada mudou';
    end if;
    execute v_def;
  end if;
end $$;

-- As 6 execuções que ficaram abertas e paradas desde 29 e 30/10 (galáxia já entregue; grok-bot-1 com o packet
-- concluído) são encerradas na hora do último evento, com o resumo preservado. Nada se apaga.
update painel.runs set
  state = 'finished',
  ended_at = coalesce(last_event_at, started_at),
  summary = coalesce(summary, '') || ' (encerrada na limpeza de 30/10: parada desde ' || to_char(coalesce(last_event_at, started_at), 'DD/MM HH24:MI') || ')'
 where ended_at is null
   and state in ('started','working','waiting','blocked')
   and coalesce(last_event_at, started_at) < timestamptz '2026-10-30 12:00:00+00';
