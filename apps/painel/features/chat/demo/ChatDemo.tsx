'use client';

// Chat de DEMONSTRAÇÃO: conversas e respostas roteirizadas, sem backend. Só é carregado (import dinâmico da página)
// quando a chave de demonstração está ligada; a faixa "dados de demonstração" do layout avisa o operador.
import React, { useRef, useState } from 'react';
import type {
  AgentLayer,
  AgentTarget,
  Atividade,
  ChatMessage,
  ChatThread,
  PacketPreview,
  ToolCallItem,
  UsageMetrics,
} from '../types';
import { ChatLayout } from '../ChatLayout';
import { useVegaDoChat } from '../../../components/vega/useVegaDoChat';
import { DemoScenarioSelector, type DemoScenarioId } from '../components/DemoScenarioSelector';
import { runScriptedScenario } from './roteiro-de-demonstracao';
import { DEMO_INITIAL_MESSAGES, DEMO_PACKET_EXAMPLE, INITIAL_THREADS, INITIAL_USAGE } from './demo-scenarios';

export default function ChatDemo() {
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>('thread-01-planejamento');
  const [messagesMap, setMessagesMap] = useState<Record<string, ChatMessage[]>>(DEMO_INITIAL_MESSAGES);
  const [usage, setUsage] = useState<UsageMetrics>(INITIAL_USAGE);

  const [currentLayer, setCurrentLayer] = useState<AgentLayer>('manager');
  const [currentModel, setCurrentModel] = useState<string>('claude-opus-5-5');
  const [isThinking, setIsThinking] = useState(false);
  const [isDelegated, setIsDelegated] = useState(false);
  const [activeRoutingAgent, setActiveRoutingAgent] = useState<AgentTarget | null>('cursor');
  const [lastDispatchedAgent, setLastDispatchedAgent] = useState<AgentTarget | null>('cursor');
  const [isDispatching, setIsDispatching] = useState(false);
  const [tools, setTools] = useState<ToolCallItem[]>(DEMO_INITIAL_MESSAGES['thread-01-planejamento'][1]?.toolCalls || []);

  const [isStreaming, setIsStreaming] = useState(false);
  const [selectedPacket, setSelectedPacket] = useState<PacketPreview | null>(DEMO_PACKET_EXAMPLE);
  const [isPacketDrawerOpen, setIsPacketDrawerOpen] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const currentMessages = messagesMap[activeThreadId] || [];

  const handleSelectThread = (threadId: string) => {
    setActiveThreadId(threadId);
    const threadMsgs = messagesMap[threadId] || [];
    const lastMsgWithTools = [...threadMsgs].reverse().find((m) => m.toolCalls && m.toolCalls.length > 0);
    setTools(lastMsgWithTools?.toolCalls || []);
  };

  const handleNewThread = () => {
    const newId = `thread-${Date.now()}`;
    const newThread: ChatThread = {
      id: newId,
      title: 'Nova Conversa',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messageCount: 0,
      spentUsd: 0.0,
      status: 'active',
    };
    setThreads((prev) => [newThread, ...prev]);
    setMessagesMap((prev) => ({ ...prev, [newId]: [] }));
    setActiveThreadId(newId);
    setTools([]);
  };

  const handleSendMessage = (text: string) => {
    const newUserMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
      status: 'done',
    };
    setMessagesMap((prev) => ({ ...prev, [activeThreadId]: [...(prev[activeThreadId] || []), newUserMsg] }));
    const t = text.toLowerCase();
    if (t.includes('xss') || t.includes('script')) void handleRunScenario('scenario-xss-payload');
    else if (t.includes('recus') || t.includes('cancel')) void handleRunScenario('scenario-reject');
    else void handleRunScenario('scenario-approve');
  };

  const handleRunScenario = async (scenarioId: DemoScenarioId) => {
    setIsStreaming(true);
    setIsThinking(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const assistantMsgId = `msg-asst-${Date.now()}`;
    const initialAssistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      layer: 'manager',
      status: 'streaming',
      toolCalls: [],
    };
    setMessagesMap((prev) => ({ ...prev, [activeThreadId]: [...(prev[activeThreadId] || []), initialAssistantMsg] }));

    const scenarioKey =
      scenarioId === 'scenario-approve'
        ? 'approve'
        : scenarioId === 'scenario-reject'
        ? 'reject'
        : scenarioId === 'scenario-stream-reconnect'
        ? 'reconnect'
        : 'xss';

    const alterar = (fn: (m: ChatMessage) => ChatMessage) =>
      setMessagesMap((prev) => ({
        ...prev,
        [activeThreadId]: (prev[activeThreadId] || []).map((m) => (m.id === assistantMsgId ? fn(m) : m)),
      }));

    try {
      await runScriptedScenario(
        scenarioKey,
        {
          onLayerChange: (layer, model, delegated) => {
            setCurrentLayer(layer);
            setCurrentModel(model);
            setIsDelegated(!!delegated);
          },
          onTextDelta: (delta) => alterar((m) => ({ ...m, content: m.content + delta })),
          onToolCall: (tool) => {
            setTools((prev) => [tool, ...prev]);
            alterar((m) => ({ ...m, toolCalls: [...(m.toolCalls || []), tool] }));
          },
          onToolResult: (toolUseId, ok, summary, flagged) => {
            setTools((prev) =>
              prev.map((t) =>
                t.toolUseId === toolUseId
                  ? { ...t, status: ok ? 'completed' : 'failed', resultSummary: summary, durationMs: Date.now() - t.startedAt, flagged }
                  : t,
              ),
            );
          },
          onConfirmationRequest: (confirmation) => {
            alterar((m) => ({ ...m, confirmation, packet: DEMO_PACKET_EXAMPLE }));
            setThreads((prev) => prev.map((th) => (th.id === activeThreadId ? { ...th, status: 'awaiting_confirmation' } : th)));
          },
          onUsageUpdate: (newUsage) => {
            setUsage(newUsage);
            setThreads((prev) => prev.map((th) => (th.id === activeThreadId ? { ...th, spentUsd: newUsage.threadSpentUsd } : th)));
          },
          onRoutingChange: (target, dispatching) => {
            setActiveRoutingAgent(target);
            if (target) setLastDispatchedAgent(target);
            setIsDispatching(dispatching);
          },
          onDone: () => {
            setIsStreaming(false);
            setIsThinking(false);
            setIsDispatching(false);
            alterar((m) => ({ ...m, status: 'done' }));
          },
          onError: (_code, errorMsg) => alterar((m) => ({ ...m, status: 'error', error: errorMsg })),
        },
        controller.signal,
      );
    } catch {
      // Abortado pelo operador
    } finally {
      setIsStreaming(false);
      setIsThinking(false);
      abortControllerRef.current = null;
    }
  };

  const handleStopStreaming = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
    setIsThinking(false);
    setIsDispatching(false);
  };

  const resolver = (actionId: string, status: 'approved' | 'rejected', texto: string) => {
    setMessagesMap((prev) => ({
      ...prev,
      [activeThreadId]: [
        ...(prev[activeThreadId] || []).map((m) =>
          m.confirmation?.actionId === actionId ? { ...m, confirmation: { ...m.confirmation, status } } : m,
        ),
        {
          id: `msg-res-${Date.now()}`,
          role: 'assistant' as const,
          content: texto,
          timestamp: new Date().toISOString(),
          layer: 'manager' as const,
          status: 'done' as const,
        },
      ],
    }));
    setThreads((prev) => prev.map((th) => (th.id === activeThreadId ? { ...th, status: 'active' } : th)));
  };

  const atividade: Atividade = {
    layer: currentLayer,
    model: currentModel,
    effort: '',
    delegated: isDelegated,
    pensando: isThinking,
    tools,
    roteamento: { ativo: activeRoutingAgent, ultimo: lastDispatchedAgent, despachando: isDispatching },
  };

  // A demonstração também mexe com o Vega do layout, como o chat real.
  useVegaDoChat({ transmitindo: isStreaming, despachando: isDispatching, comErro: false });

  return (
    <ChatLayout
      extraDoCabecalho={<DemoScenarioSelector onRunScenario={handleRunScenario} isStreaming={isStreaming} />}
      threads={threads}
      ativaId={activeThreadId}
      onSelecionar={handleSelectThread}
      onNova={handleNewThread}
      mensagens={currentMessages}
      transmitindo={isStreaming}
      onEnviar={handleSendMessage}
      onParar={handleStopStreaming}
      onAprovar={(id) =>
        resolver(
          id,
          'approved',
          'Ação aprovada pelo operador. O comando `start_task` foi emitido para o **Cursor Cloud Agent** com o packet `PKT-2026-10-28-RUST-API`.\n\nAcompanhando execução na linha do tempo.',
        )
      }
      onRecusar={(id) =>
        resolver(id, 'rejected', 'Compreendido. A ação foi recusada pelo operador e o despacho foi cancelado. Nenhuma modificação foi aplicada.')
      }
      atividade={atividade}
      uso={usage}
      onAbrirPacket={() => {
        setSelectedPacket(DEMO_PACKET_EXAMPLE);
        setIsPacketDrawerOpen(true);
      }}
      packet={selectedPacket}
      packetAberto={isPacketDrawerOpen}
      onFecharPacket={() => setIsPacketDrawerOpen(false)}
      etiquetaDoCarregando={`${currentLayer} (${currentModel})`}
    />
  );
}
