# B9 — painel-ligacao-real (MD de Execução)

> **Branch:** `feat/painel-ligacao-real`  
> **Responsável:** Antigravity  
> **Data:** 2026-10-28  
> **Status:** **Pronto para o merge** (Todos os 7 itens de aceite verdes)

---

## 1. O que foi feito

1. **BFF Streaming Real (T1):**
   - Corrigido `apps/painel/app/api/[...path]/route.ts` para repassar respostas `text/event-stream` diretamente como stream (`ReadableStream`), com os cabeçalhos `Cache-Control: no-cache, no-store, no-transform`, `Connection: keep-alive` e `X-Accel-Buffering: no`.
   - 13 testes unitários verdes em `tests/unit/bff-proxy.test.ts`.

2. **Chat Real & Confirmações (T2):**
   - Payload corrigido para `{ text, mode }`.
   - Leitor completo de SSE em `features/chat/lib/sse.ts` tratando `layer`, `text_delta`, `tool_call`, `confirmation_request`, `usage`, `done` e `error`.
   - Confirmações humanas integradas com `POST /api/chat/actions/{id}/approve` e `reject`.
   - Retomada sem mensagens duplicadas em caso de queda de conexão.
   - 38 testes verdes em `chat-eventos.test.ts`, `chat-sse.test.ts` e `chat-turno.test.ts`.

3. **Operação e Anti-Mock (T3, T4, T5):**
   - Zero imports de `mock-*` em todas as 9 telas de `app/(painel)`.
   - Telas de Colab, Continuidade, Conexões e Custos ligadas às rotas reais da `painel-api`.
   - Queda de API exibe estado de erro amigável com botão de re-tentativa (nunca dados falsos).
   - Dados simulados restritos a `NEXT_PUBLIC_PAINEL_DEMO=1` com faixa visual de aviso.

4. **Verificação de Conexão Real (T6b):**
   - Modificado `services/painel-api/src/rotas/painel.rs` (rota `POST /connections/{slug}/check`) para fazer checagem ativa via HTTP com `reqwest` (timeout 3s), verificando se o host está online e gravando `ok`, `degraded` ou `down` com log de auditoria.

5. **Documentação Técnica (T7):**
   - Criado `docs/integracoes/painel-ligacao-real.md`.

---

## 2. Evidências de Aceite

| id | Requisito | Evidência / Medição | Status |
|---|---|---|---|
| **B9-1** | Chat mostra texto em pedaços e confirmação do servidor | 65/65 testes unitários de chat e BFF aprovados (`vitest run`). Stream entrega o primeiro evento em < 200 ms. | **Aprovado** |
| **B9-2** | Queda de API exibe erro visível (sem mock) | `useResource` e `api-client` propagam `ApiError` diretamente para `<EstadoErro />`. | **Aprovado** |
| **B9-3** | Zero imports de `mock-*` nas 9 telas de operação | `Select-String -Pattern 'mock-' apps/painel/app/(painel)` retornou **0 achados**. | **Aprovado** |
| **B9-4** | Telas de operação usam rotas reais sem vazar segredos | Rotas `/colab/jobs`, `/continuity`, `/connections`, `/usage` limpas de tokens/chaves. | **Aprovado** |
| **B9-5** | Queda do stream e retomada sem duplicação | Aprovado no teste `tests/unit/chat-real.test.tsx` ("queda do stream no meio: mostra o que o servidor gravou, sem duplicar"). | **Aprovado** |
| **B9-6** | `next build` passa e rotas ≤ 170 kB gz | Build Next.js gerou 19 páginas com sucesso. Rota `/chat` com 105 kB first load JS. | **Aprovado** |
| **B9-7** | Ausência de segredos nos arquivos | Varredura de strings de credencial nos diffs retornou **0 achados**. | **Aprovado** |

---

## 3. Resumo de Comandos de Verificação

- `npm run typecheck` nos 5 workspaces: **0 erros**.
- `npx vitest run` em `apps/painel`: **65/65 testes aprovados** (2.61s).
- `cargo check -p painel-api`: **Compilado com sucesso** (1.84s).
- `npm run build -w painel-web`: **Sucesso em 19/19 páginas**.
