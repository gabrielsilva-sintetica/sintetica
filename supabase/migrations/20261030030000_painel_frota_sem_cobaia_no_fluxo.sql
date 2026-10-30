-- O Cobaia (grok-bot-1) sai do fluxo principal (pedido do Gabriel, 2026-10-30: "não é pra ficar mandando coisa o tempo
-- todo pro Grok-Bot-1 ... ele pode continuar sendo failsafe e cobaia de testes, mas não deve mais ser o principal").
--
-- Os agentes cadastrados antes da frota (sessões do Claude, Antigravity, ChatGPT, Cursor por packet, VM do Colab) ainda
-- tinham o grok-bot-1 como pai, então toda conversa com eles caía nele. Passam para o Task Giver, que é quem cria e
-- distribui o trabalho (packets e pedidos sem bot). O Cobaia continua reserva só quando um central não se registrou
-- (`_central_bot`, `_host_bot`). Idempotente.

set search_path = painel, public;

update painel.agents a
   set parent_agent_id = (select id from painel.agents where slug = 'grok-task-giver'),
       metadata = a.metadata || jsonb_build_object('pai_anterior', 'grok-bot-1')
 where a.parent_agent_id = (select id from painel.agents where slug = 'grok-bot-1')
   and a.role = 'hosted'
   and exists (select 1 from painel.agents where slug = 'grok-task-giver');
