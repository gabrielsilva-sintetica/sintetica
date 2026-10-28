# Plano de Aceleração da B9 (feat/painel-ligacao-real)

> **Contexto:** Guia operacional acelerado para o Antigravity implementar a branch B9 assim que o Agente de Merge concluir a fusão da B8 na `main`.

---

## 1. Diagnóstico e Frentes de Ação Rápida

| Frente | Sintoma no Protótipo | Ação Direta de Correção | Arquivo(s) |
|---|---|---|---|
| **BFF SSE** | Proxy trava SSE com `arrayBuffer()` | Habilitar stream direto no `NextResponse` quando `text/event-stream` | `apps/painel/app/api/[...path]/route.ts` |
| **Chat Payload** | Envia `{message:{kind, text}}` (422) | Adequar para `{text, mode?}` conforme Contrato 06 | `apps/painel/features/chat/hooks/useChat.ts` |
| **Chat SSE** | Ignora `tool_call`, `confirmation`, etc. | Implementar parser completo dos eventos SSE do Contrato 07 | `apps/painel/features/chat/services/chatStream.ts` |
| **Anti-Mock B2** | `useTasks` mostra mock em erro | Substituir fallback silencioso por estado de erro visível | `apps/painel/features/tasks/hooks/useTasks.ts` |
| **Anti-Mock B3** | Telas importam `mock-*.ts` direto | Chamar rotas reais `/colab/jobs`, `/continuity`, `/connections`, `/usage` | `apps/painel/app/(painel)/{colab,continuidade,conexoes,custos}/**` |
| **Checagem Conexão** | `POST .../check` dá OK falso | Conectar verificação real por HTTP/ping na rota do Rust | `services/painel-api/src/rotas/painel.rs` |
| **Vega SSE** | Vega simula eventos via gaveta | Ligar `useVega` aos eventos recebidos em `GET /api/stream` | `apps/painel/app/(painel)/vega/vega-pagina.tsx` |

---

## 2. Receita de Execução em 3 Etapas

### Etapa 1: Destravar o Streaming do BFF (30 min)
1. Modificar `apps/painel/app/api/[...path]/route.ts` para verificar `text/event-stream`.
2. Repassar `upstreamRes.body` como `ReadableStream` com `X-Accel-Buffering: no` e `Cache-Control: no-store`.
3. Validar com script de teste SSE local.

### Etapa 2: Conectar o Chat Real e Confirmações (1 hora)
1. Corrigir payload da mensagem para `{ text, mode }`.
2. Ligar o despachante de eventos SSE aos componentes visuais:
   - `text_delta` alimenta o texto gradualmente.
   - `confirmation_request` exibe o card de decisão humana com resumo claro e botão de ação.
   - `layer` e `usage` exibem o custo e o modelo ativo em tempo real.

### Etapa 3: Higienização Anti-Mock e Conexões B3 (1 hora)
1. Rodar `grep -rn "mock-" apps/painel/app/(painel)/` e isolar todo dado estático atrás da flag `NEXT_PUBLIC_PAINEL_DEMO`.
2. Ligar os hooks das telas de Operação aos endpoints `/v1/painel/*`.
3. Validar se ao derrubar a API local, as telas exibem o card de erro com botão de re-tentativa (requisito de aceite B9-2).

---

## 3. Comandos de Validação da B9

```powershell
# 1. Typecheck e lint
npm run typecheck

# 2. Build do painel web
npm run build -w painel-web

# 3. Testes Playwright com backend real ou emulado
npx playwright test -c packages/vega/playwright.config.ts
```
