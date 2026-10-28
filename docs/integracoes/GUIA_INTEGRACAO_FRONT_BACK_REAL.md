# Guia de Integração Real: Front-End & Back-End (B9 & Pós-Merge)

> **Contratos de Referência:** Contrato 02 (Eventos), Contrato 03 (Comandos), Contrato 06 (API REST / SSE), Contrato 07 (Agente / SSE).  
> **Objetivo:** Estabelecer a ponte definitiva entre a interface Next.js (`apps/painel`), o agente de chat (`services/agente`), a API em Rust (`services/painel-api`) e o banco Supabase.

---

## 1. O Ponto Crítico da Arquitetura: O BFF do Next.js

Atualmente, `apps/painel/app/api/[...path]/route.ts` consome a resposta da API Rust via `await upstreamRes.arrayBuffer()`.  
Para rotas JSON tradicionais, isso funciona; porém, para rotas de **Server-Sent Events (SSE)**, isso bloqueia o streaming: o cliente no navegador só recebe os dados quando a conexão é fechada ou após estourar timeouts.

### Solução Cirúrgica para Streaming no BFF

No manipulador do proxy, verificar o `content-type` e passar o stream de bytes diretamente:

```typescript
// apps/painel/app/api/[...path]/route.ts (Trecho de Streaming)

const contentType = upstreamRes.headers.get('content-type') || '';
const isSSE = contentType.includes('text/event-stream');

const clientHeaders = new Headers();
upstreamRes.headers.forEach((val, key) => {
  const lower = key.toLowerCase();
  if (
    !lower.startsWith('x-painel-internal') &&
    lower !== 'set-cookie' &&
    lower !== 'authorization'
  ) {
    clientHeaders.set(key, val);
  }
});

if (isSSE) {
  // Cabeçalhos essenciais para transporte SSE sem buffer
  clientHeaders.set('Content-Type', 'text/event-stream');
  clientHeaders.set('Cache-Control', 'no-cache, no-store, no-transform');
  clientHeaders.set('Connection', 'keep-alive');
  clientHeaders.set('X-Accel-Buffering', 'no'); // Evita buffer reverso no NGINX/Fly

  return new NextResponse(upstreamRes.body as BodyInit, {
    status: upstreamRes.status,
    headers: clientHeaders,
  });
}

// Para respostas JSON comuns
const data = await upstreamRes.arrayBuffer();
return new NextResponse(data, {
  status: upstreamRes.status,
  headers: clientHeaders,
});
```

---

## 2. Integração do Chat Real com o Agente

### A. Formato de Envio de Mensagem
- **Rota:** `POST /api/chat/threads/{id}/messages`
- **Corpo Esperado pela API:**
  ```json
  {
    "text": "Conteúdo digitado pelo operador",
    "mode": "chat" // ou "plan"
  }
  ```
  *(Nota: O protótipo anterior enviava `{ message: { kind: 'user_text', text } }`, o que causava HTTP 422 na API Rust).*

### B. Consumo do Fluxo SSE de Resposta
A rota de mensagens responde em `text/event-stream` com eventos nomeados:

```text
event: layer
data: {"layer":"manager","model":"claude-3-7-sonnet"}

event: text_delta
data: {"text":"Analisando o status das tarefas..."}

event: tool_call
data: {"tool":"classificar_e_organizar","summary":"Organizando prioridades da Onda B"}

event: confirmation_request
data: {"id":"act_123","summary":"Despachar packet PKT-12 para o Grok Bot?","tool":"despachar_packet"}

event: usage
data: {"tokens":{"input":1200,"output":240},"cost_usd":0.0084}

event: done
data: {"status":"success"}
```

O cliente de chat em `apps/painel/features/chat` deve manter um `EventSource` (ou leitor de `ReadableStream`) que distribui cada bloco de evento no estado da conversa:
- `text_delta` incrementa a mensagem em tempo real.
- `confirmation_request` renderiza o botão de aprovação humana.
- `approve` dispara `POST /api/chat/actions/{id}/approve` e reabre o stream para continuar a conversa.

---

## 3. Integração em Tempo Real do Painel Vega

O Vega não é apenas um adorno visual: ele é o **observador vivo do sistema A2A**.

### Como Plugar o Vega ao Vivo
Na raiz do painel ou na rota `/vega`, o hook `useVegaLiveEvents` se conecta a:
- **Rota:** `GET /api/stream` (proxy para `GET /v1/painel/stream` da API Rust).

```typescript
// Exemplo de ligação de eventos ao vivo no Vega
useEffect(() => {
  const eventSource = new EventSource('/api/stream');

  eventSource.addEventListener('run', (e) => {
    const run = JSON.parse(e.data);
    vega.reagir({
      type: run.status === 'running' ? 'run_started' : 'run_ended',
      summary: `Execução ${run.id}: ${run.status}`,
      data: { tool: run.agent_kind }
    });
  });

  eventSource.addEventListener('command', (e) => {
    const cmd = JSON.parse(e.data);
    if (cmd.status === 'failed') {
      vega.reagir({ type: 'packet_failed', summary: `Falha no comando ${cmd.kind}` });
    }
  });

  eventSource.addEventListener('pending_action', (e) => {
    const action = JSON.parse(e.data);
    vega.reagir({
      type: 'blocked',
      summary: `Confirmação pendente: ${action.summary}`
    });
  });

  return () => eventSource.close();
}, [vega]);
```

---

## 4. Política Anti-Mock: Integridade Operacional

Conforme os invariantes do Contrato 06 e da B9:
1. **Dados falsos nunca mascaram falhas.**
   - Se a API retornar 502/504 ou estiver fora do ar, o hook **não deve** exibir dados de teste.
   - Deve exibir o componente `<EstadoErro mensagem="..." onTentarNovamente={refetch} />`.
2. **Dados de Demonstração Controlados:**
   - Dados simulados são permitidos **exclusivamente** quando a variável `NEXT_PUBLIC_PAINEL_DEMO=1` estiver ativa ou com o parâmetro `?demo=1`.
   - Quando ativado, uma faixa visual permanente no topo da interface deve avisar:  
     `[ MODO DE DEMONSTRAÇÃO · DADOS SIMULADOS ]`.

---

## 5. Mapeamento das Telas de Operação (B3)

| Tela | Endpoint Real | Comportamento ao Vivo |
|---|---|---|
| **Colab** | `GET /v1/painel/colab/jobs` | Lista jobs e logs; botão de despacho chama `/v1/interno/iniciar_job_colab` com confirmação |
| **Continuidade** | `GET /v1/painel/continuity` | Filtros por projeto; retomar sessão gera rascunho de packet |
| **Conexões** | `GET /v1/painel/connections` | Exibe saúde da infraestrutura (Supabase, Grok, Anthropic, Colab) com verificação ativa |
| **Custos** | `GET /v1/painel/usage` | Agrupamento por camada, modelo e dia; comparação com orçamento |
