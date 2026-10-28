# features/chat — chat do painel (B9: ligado à API de verdade)

O chat fala com a `painel-api` pelo BFF (`/api/chat/*`). Sem API, mostra erro com "Tentar de novo"; **dado de exemplo só existe em `demo/`**, carregado por import dinâmico quando a chave de demonstração está ligada.

## Arquivos
| Arquivo | O que faz |
|---|---|
| `ChatReal.tsx` | tela do chat real: liga `useChatReal` ao `ChatLayout` |
| `useChatReal.ts` | estado do chat: lista/criação de conversas, histórico, envio com SSE, aprovar/recusar, parar, retomada após queda |
| `ChatLayout.tsx` | as 3 colunas (conversas · mensagens + campo · "Trabalho dos agentes") e a gaveta de packet; usado pelo real e pela demonstração |
| `types.ts` | tipos da tela (mensagem, conversa, cartão, uso, atividade, aviso) |
| `lib/sse.ts` | leitor de SSE sobre `fetch` + `ReadableStream` (parser WHATWG; `EventSource` não faz POST) |
| `lib/eventos.ts` | eventos do contrato (`layer`, `text_delta`, `tool_call`, `tool_result`, `confirmation_request`, `usage`, `done`, `error`, mais `action` do clique) e o reducer puro do turno |
| `lib/turno.ts` | `executarTurno`: abre o SSE e classifica o fim (concluído, queda, abortado, falha HTTP); `servidorJaGravou` decide quando a retomada pode confiar no servidor |
| `lib/chat-api.ts` | chamadas a `/api/chat/*` (conversas, histórico, POST SSE de mensagem e de approve/reject) e `GET packets/{code}` para a gaveta |
| `lib/safe-markdown.tsx` | markdown sem HTML bruto (texto de agente continua texto) |
| `components/` | peças visuais (`ConfirmationCard`, `ChatMessage*`, `ChatThreadList`, `AgentActivityPanel`, `RoutingGraph`, `ToolExecutionTimeline`, `UsageChip`, `ChatErrorState`, `ChatAviso`...) |
| `demo/` | **só demonstração**: `ChatDemo.tsx`, `demo-scenarios.ts` (conversas de exemplo), `roteiro-de-demonstracao.ts` (cenários roteirizados) |

## Conexões
- Lê: `/api/chat/threads`, `/api/chat/threads/{id}`, `POST /api/chat/threads/{id}/messages` (SSE), `POST /api/chat/actions/{id}/approve|reject` (SSE: evento `action` + continuação), `/api/packets/{code}`. Todas passam por `app/api/[...path]/route.ts` → `lib/bff/proxy.ts`.
- Usa: `lib/http.ts` (`ApiError`), `lib/use-demo.ts` (`useEmDemonstracao`), `lib/mock-flag.ts`.
- Testes: `tests/unit/chat-*.test.ts(x)` (parser, reducer, retomada) e `tests/e2e/chat-real.spec.ts` (pilha real).
- Variáveis (só nomes): nenhuma própria; `NEXT_PUBLIC_PAINEL_DEMO` liga a demonstração (ver `lib/demo.ts`).
