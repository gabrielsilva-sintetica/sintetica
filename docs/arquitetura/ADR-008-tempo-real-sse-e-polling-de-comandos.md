# ADR-008 — Tempo real por SSE alimentado pelo Postgres; comandos por polling de função

**Status:** adotada no plano mestre (decisão do arquiteto, sem pedido de confirmação), ajustada em 2026-10-28 pela decisão D4. **Origem:** D8.

## Contexto
A interface precisa ver tarefas, eventos e conversas ao vivo. Os agentes escrevem direto no banco (ADR-004), então o aviso de novidade tem de nascer do banco, não da API. O Grok Bot precisa receber comandos sem app extra no computador dele e sem abrir porta de entrada.

## Decisão
- **Interface:** SSE (Server-Sent Events) servido pela API, **alimentado por `LISTEN/NOTIFY` do Postgres**, repassado pelo BFF (ADR-005).
- **Agentes:** **polling de 5 a 10 segundos** pela função `painel.pull_commands` (RPC direto no Supabase, contrato `01b`), que devolve os comandos novos; o agente guarda o último `seq` e confirma com `painel.ack_command`. A porta secundária da API (`GET /v1/agent/commands`) é opcional e usa as mesmas funções.
- Eventos de progresso chegam do Grok a cada 5 minutos por execução observada, com chave de idempotência (reenviar não duplica).

## Consequências
- Simples de operar: nenhum broker de mensagens, nenhum WebSocket; o banco é a fonte do aviso, então funciona também com mais de uma instância da API.
- Um comando pode levar até ~10 s para chegar ao Grok (antes se falava em menos de 1 s); o marco de sucesso do plano mestre já usa esse número.
- Comandos que exigem confirmação só chegam ao agente depois de confirmados.
- Clientes têm de tolerar reconexão de SSE e retomar pelo estado do banco.
