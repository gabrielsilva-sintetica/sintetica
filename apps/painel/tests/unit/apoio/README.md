# tests/unit/apoio

| Arquivo | Para quê |
|---|---|
| `servidor-falso.ts` | servidor HTTP falso da `painel-api` para os testes do BFF (`bff-proxy.test.ts`, `bff-rotas.test.ts`): emite SSE com intervalo, grava as requisições recebidas e registra quando a conexão foi fechada pelo lado do proxy (prova de cancelamento) |

Conexões: usado só por `tests/unit/bff-*.test.ts`. Os testes que o usam declaram `// @vitest-environment node` (o fetch real precisa do `AbortSignal` do Node, não do jsdom).
