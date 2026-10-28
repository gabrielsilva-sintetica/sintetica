# src/painel — cliente da porta `/v1/interno/*` da painel-api

| Arquivo | Para quê |
|---|---|
| `client.ts` | interface `PainelApi` (ler, escrever, `pending-actions`, `usage`) e a implementação HTTP: `Authorization: Bearer <chave interna>`, `X-Painel-Session`, `Idempotency-Key` nas escritas, uma repetição em falha de rede ou 5xx, erro no envelope do contrato 06 |

Conexões: usado por `src/loop.ts` e `src/tools/*`. O servidor falso para testes está em `test/support/painel-falso.ts`. Rotas esperadas: `docs/integracoes/agente.md` (seção 7). Quando o OpenAPI da `painel-api` existir, este é o único arquivo a trocar por tipos gerados.
