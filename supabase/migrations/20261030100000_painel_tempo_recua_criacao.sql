-- `record_timing`: quando o bot grava um horário real anterior à criação do registro (tarefa criada agora para um
-- trabalho que começou antes), a criação recua junto. Sem isso, o lead time (criada → entregue) saía null, porque a
-- "criação" ficava depois do início. Achado no teste da rodada 5 (2026-10-30): 4 entregas reais com cycle time e sem
-- lead time. Corrige também as tarefas e os packets que já estão assim. Idempotente.

set search_path = painel, public;

do $$
declare v_def text; v_antes text;
begin
  v_def := pg_get_functiondef('painel.record_timing(jsonb)'::regprocedure);
  if position('least(created_at' in v_def) = 0 then
    v_antes := v_def;
    v_def := replace(v_def,
      $a$update painel.tasks set started_at = coalesce(v_ini, started_at), completed_at = coalesce(v_fim, completed_at), updated_at = now()$a$,
      $a$update painel.tasks set started_at = coalesce(v_ini, started_at), completed_at = coalesce(v_fim, completed_at), updated_at = now(),
                              created_at = least(created_at, coalesce(v_ini, v_fim, created_at))$a$);
    v_def := replace(v_def,
      $a$update painel.packets set dispatched_at = coalesce(v_ini, dispatched_at), claimed_at = coalesce(v_meio, claimed_at),$a$,
      $a$update painel.packets set dispatched_at = coalesce(v_ini, dispatched_at), claimed_at = coalesce(v_meio, claimed_at),
                              created_at = least(created_at, coalesce(v_ini, v_meio, v_fim, created_at)),$a$);
    if v_def = v_antes or (length(v_def) - length(replace(v_def, 'least(created_at', ''))) / length('least(created_at') < 2 then
      raise exception 'record_timing não tem o texto esperado; nada mudou';
    end if;
    execute v_def;
  end if;
end $$;

update painel.tasks set created_at = started_at where started_at is not null and started_at < created_at;
update painel.packets set created_at = dispatched_at where dispatched_at is not null and dispatched_at < created_at;
