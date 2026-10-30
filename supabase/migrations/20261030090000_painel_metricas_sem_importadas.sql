-- Métricas de velocidade: tarefa importada já pronta não é entrega (pedido do chat do front, 2026-10-30). As tarefas
-- trazidas de fora com created_at = completed_at zeravam o lead time (p50 e p90 = 0). Agora, tarefa concluída sem
-- started_at e com menos de 1 minuto entre criada e concluída fica fora de `delivered`, do lead time, do cycle time,
-- do `per_day` e do `per_project`, e é contada à parte em `tasks.imported`. Idempotente.

set search_path = painel, public;

do $$
declare v_def text; v_antes text;
begin
  v_def := pg_get_functiondef('painel.metricas_de_velocidade(int)'::regprocedure);
  if position('''imported''' in v_def) = 0 then
    v_antes := v_def;
    v_def := replace(v_def,
      $a$t.status = 'done' and t.completed_at >= v_desde$a$,
      $a$t.status = 'done' and t.completed_at >= v_desde
             and not (t.started_at is null and t.completed_at - t.created_at < interval '1 minute')$a$);
    v_def := replace(v_def,
      $a$'in_progress', (select count(*) from painel.tasks where status = 'running'),$a$,
      $a$'imported', (select count(*) from painel.tasks where status = 'done' and completed_at >= v_desde
                    and started_at is null and completed_at - created_at < interval '1 minute'),
    'in_progress', (select count(*) from painel.tasks where status = 'running'),$a$);
    if v_def = v_antes or position('''imported''' in v_def) = 0
       or (length(v_def) - length(replace(v_def, 'interval ''1 minute''', ''))) / length('interval ''1 minute''') < 4 then
      raise exception 'metricas_de_velocidade não tem o texto esperado; nada mudou';
    end if;
    execute v_def;
  end if;
end $$;
