# lib/bff — proxy do Next.js para a painel-api

| Arquivo | O que faz |
|---|---|
| `proxy.ts` | `proxyParaApi(request, caminho, opts)`: repassa para `${PAINEL_API_URL}/v1/painel/${caminho}` **como fluxo** (SSE sem buffer), cancela a API quando o navegador cancela, prazo de 20 s só até os cabeçalhos (120 s nas rotas de stream), erro de upstream sem JSON vira o envelope do contrato 06. Sem dependência do Next (testável com servidor HTTP falso) |
| `mock.ts` | respostas de demonstração (`X-Painel-Mock: 1`). Só é importado de forma dinâmica no ramo de demonstração das rotas |
| `fluxo.ts` | `encerrarNoPrazo(resposta, prazoMs)`: fecha o repasse do fluxo ao vivo aos 280 s (antes do limite de 300 s da Vercel, que registrava "Task timed out") e cancela a conexão com a API; o hub do navegador reconecta com `Last-Event-ID`. Usado em `app/api/stream/route.ts` |

## Conexões
- Usado por `app/api/[...path]/route.ts`, `app/api/stream/route.ts`, `app/api/auth/*`.
- Cookies: `sintetica_session` (sessão do BFF, vira `X-Painel-User-Session`) e `painel_session` (sessão da API, repassada como `Cookie`).
- Variáveis (só nomes): `PAINEL_API_URL`, `PAINEL_PROXY_KEY`, `PAINEL_MOCK`, `NEXT_PUBLIC_PAINEL_DEMO`.
- Testes: `tests/unit/bff-proxy.test.ts`, `tests/unit/bff-rotas.test.ts`.
