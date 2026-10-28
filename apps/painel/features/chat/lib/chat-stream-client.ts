// Cliente e Simulador de Streaming SSE para o Chat do Painel
// Conforme Contrato 06 §3, Contrato 07 §7 e docs/integracoes/agente.md §5

import {
  AgentLayer,
  ChatMessage,
  ConfirmationRequest,
  PacketPreview,
  ToolCallItem,
  UsageMetrics,
  AgentTarget,
} from '../types';
import { DEMO_PACKET_EXAMPLE } from '../demo/demo-scenarios';

export interface StreamCallbacks {
  onLayerChange: (layer: AgentLayer, model: string, delegated?: boolean) => void;
  onTextDelta: (delta: string) => void;
  onToolCall: (tool: ToolCallItem) => void;
  onToolResult: (toolUseId: string, ok: boolean, summary: string, flagged?: boolean) => void;
  onConfirmationRequest: (confirmation: ConfirmationRequest) => void;
  onUsageUpdate: (usage: UsageMetrics) => void;
  onRoutingChange: (target: AgentTarget | null, isDispatching: boolean) => void;
  onDone: (turnCostUsd: number, threadSpentUsd: number) => void;
  onError: (code: string, message: string) => void;
}

/**
 * Executa simulação de fluxo SSE em modo de demonstração com eventos reais e temporização precisa
 */
export async function runScriptedScenario(
  scenario: 'approve' | 'reject' | 'reconnect' | 'xss',
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const sleep = (ms: number) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, ms);
      if (signal) {
        signal.addEventListener('abort', () => {
          clearTimeout(timer);
          reject(new Error('Abortado pelo operador'));
        });
      }
    });

  if (scenario === 'xss') {
    callbacks.onLayerChange('manager', 'claude-opus-5-5', false);
    await sleep(200);
    const hostilePayload =
      'Recebi o seguinte payload de teste:\n\n' +
      '```html\n<script>window.__XSS_TRIGGERED__ = true;</script><img src="x" onerror="window.__XSS_IMG__=true">\n```\n\n' +
      'O sistema neutralizou o código: `<script>alert("XSS")</script>` e o link [link malicioso](javascript:alert("hacked")) foi desativado.';

    for (const chunk of hostilePayload.split(' ')) {
      callbacks.onTextDelta(chunk + ' ');
      await sleep(40);
    }
    callbacks.onDone(0.01, 0.15);
    return;
  }

  if (scenario === 'reconnect') {
    callbacks.onLayerChange('manager', 'claude-opus-5-5', false);
    await sleep(200);
    callbacks.onTextDelta('Iniciando análise preliminar dos repositórios... ');
    await sleep(400);
    callbacks.onTextDelta('Conectando ao gateway do Fly... ');
    await sleep(400);

    // Simula queda temporária do stream
    callbacks.onError('network_interrupted', 'Conexão interrompida. Retomando com Last-Event-ID...');
    await sleep(900);

    // Retomada automática com reconexão
    callbacks.onTextDelta('\n\n[Reconexão restabelecida via cursor SSE]. Continuando: ');
    await sleep(300);
    callbacks.onTextDelta('Todos os pacotes foram validados com integridade garantida.');
    callbacks.onDone(0.02, 0.16);
    return;
  }

  // Cenário Principal: Leitura + Roteamento + Despacho ou Recusa
  callbacks.onLayerChange('manager', 'claude-opus-5-5', false);
  callbacks.onRoutingChange('grok', false);
  await sleep(250);

  // 1. Delegar leitura para scout
  callbacks.onLayerChange('scout', 'claude-haiku-5-5', true);
  const tool1: ToolCallItem = {
    toolUseId: 'call-dyn-01',
    name: 'listar_projetos',
    toolClass: 'read',
    summary: 'Consulta projetos ativos no banco do painel',
    status: 'running',
    startedAt: Date.now(),
  };
  callbacks.onToolCall(tool1);
  await sleep(450);
  callbacks.onToolResult('call-dyn-01', true, '3 projetos ativos encontrados');

  // 2. Worker para rascunhar packet
  callbacks.onLayerChange('worker', 'claude-sonnet-5-5', true);
  const tool2: ToolCallItem = {
    toolUseId: 'call-dyn-02',
    name: 'rascunhar_packet',
    toolClass: 'internal_write',
    summary: 'Valida e formata PKT-2026-10-28-RUST-API',
    status: 'running',
    startedAt: Date.now(),
  };
  callbacks.onToolCall(tool2);
  await sleep(550);
  callbacks.onToolResult('call-dyn-02', true, 'Packet PKT-2026-10-28-RUST-API aprovado no schema a2a.packet.v1');

  // 3. Manager retoma e prepara despacho
  callbacks.onLayerChange('manager', 'claude-opus-5-5', false);
  const introText =
    'Localizei o projeto **painel-a2a** e preparei a unidade de tarefa `PKT-2026-10-28-RUST-API`.\n\n' +
    'Conforme a tabela de roteamento do Contrato 07, tarefas de código estrutural e rotas CRUD são delegadas ao **Cursor Cloud Agent** em worktree isolada.\n\n' +
    'Por favor, revise os termos e autorize o despacho no cartão abaixo:';

  for (const chunk of introText.split(' ')) {
    callbacks.onTextDelta(chunk + ' ');
    await sleep(35);
  }

  // 4. Grafo de Roteamento acende aresta para Cursor Cloud
  callbacks.onRoutingChange('cursor', true);

  // 5. Tool call confirm
  const tool3: ToolCallItem = {
    toolUseId: 'call-dyn-03',
    name: scenario === 'reject' ? 'cancelar_tarefa' : 'despachar_packet',
    toolClass: 'confirm',
    summary:
      scenario === 'reject'
        ? 'Cancelar execução de tarefa em andamento no banco'
        : 'Despachar PKT-2026-10-28-RUST-API para Cursor Cloud Agent',
    status: 'running',
    startedAt: Date.now(),
  };
  callbacks.onToolCall(tool3);

  // 6. Confirmation Request
  const conf: ConfirmationRequest = {
    actionId: scenario === 'reject' ? 'act-reject-demo' : 'act-approve-demo',
    tool: scenario === 'reject' ? 'cancelar_tarefa' : 'despachar_packet',
    summary:
      scenario === 'reject'
        ? 'Cancelar tarefa e registrar motivo no banco de dados'
        : 'Despachar PKT-2026-10-28-RUST-API para Cursor Cloud Agent',
    costEstimateUsd: scenario === 'reject' ? 0.05 : 0.15,
    expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    status: 'pending',
    targetAgent: scenario === 'reject' ? 'grok' : 'cursor',
  };
  callbacks.onConfirmationRequest(conf);

  // Atualização de Uso de Cache
  callbacks.onUsageUpdate({
    layer: 'manager',
    model: 'claude-opus-5-5',
    inputTokens: 16800,
    outputTokens: 1450,
    cacheCreationInputTokens: 0,
    cacheReadInputTokens: 15400,
    costUsd: 0.15,
    threadSpentUsd: 0.15,
    ceilingUsd: 1.0,
  });

  callbacks.onDone(0.04, 0.15);
}
