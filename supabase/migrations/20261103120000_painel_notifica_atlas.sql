-- Acordar o Atlas por mudança no banco (decisão do Gabriel, 03/11/2026): toda informação que um agente de qualquer camada
-- grava acorda o Atlas (o painel-api, ligado o tempo todo na VPS, escuta `painel_changes` e chama o /healthz dele).
-- `events`, `runs`, `tasks`, `commands`, `agents`, `agent_messages`, `system_notices` e `registro_tarefas` já avisam; faltavam
-- o uso de IA (`llm_usage`, qualquer uso do Vega), a fila da VPS (`vps_pedidos`) e as VMs do Colab (`colab_jobs`).
-- Aditiva e idempotente; a notificação leva só tabela, operação e id.
set search_path = painel, public;

create or replace function painel._notifica_mudanca() returns trigger
language plpgsql set search_path = painel, public as $fn$
begin
  perform pg_notify('painel_changes', json_build_object('t', tg_table_name, 'op', tg_op, 'id', new.id::text)::text);
  return new;
end $fn$;
revoke all on function painel._notifica_mudanca() from public, anon, authenticated;

drop trigger if exists trg_notify_llm_usage on painel.llm_usage;
create trigger trg_notify_llm_usage after insert on painel.llm_usage for each row execute function painel._notifica_mudanca();
drop trigger if exists trg_notify_vps_pedidos on painel.vps_pedidos;
create trigger trg_notify_vps_pedidos after insert or update on painel.vps_pedidos for each row execute function painel._notifica_mudanca();
drop trigger if exists trg_notify_colab_jobs on painel.colab_jobs;
create trigger trg_notify_colab_jobs after insert or update on painel.colab_jobs for each row execute function painel._notifica_mudanca();
