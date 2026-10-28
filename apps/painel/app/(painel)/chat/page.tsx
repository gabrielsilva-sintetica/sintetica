'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  AgentLayer,
  ChatMessage,
  ChatThread,
  ConfirmationRequest,
  PacketPreview,
  ToolCallItem,
  UsageMetrics,
  AgentTarget,
} from '@/features/chat/types';
import {
  INITIAL_THREADS,
  DEMO_INITIAL_MESSAGES,
  INITIAL_USAGE,
  DEMO_PACKET_EXAMPLE,
} from '@/features/chat/demo/demo-scenarios';
import { ChatThreadList } from '@/features/chat/components/ChatThreadList';
import { ChatMessageList } from '@/features/chat/components/ChatMessageList';
import { ChatComposer } from '@/features/chat/components/ChatComposer';
import { AgentActivityPanel } from '@/features/chat/components/AgentActivityPanel';
import { PacketPreviewDrawer } from '@/features/chat/components/PacketPreviewDrawer';
import { UsageChip } from '@/features/chat/components/UsageChip';
import {
  DemoScenarioSelector,
  DemoScenarioId,
} from '@/features/chat/components/DemoScenarioSelector';
import { runScriptedScenario } from '@/features/chat/lib/chat-stream-client';
import { Activity, PanelRightOpen, PanelRightClose, Menu } from 'lucide-react';

export default function ChatPage() {
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>('thread-01-planejamento');
  const [messagesMap, setMessagesMap] = useState<Record<string, ChatMessage[]>>(DEMO_INITIAL_MESSAGES);
  const [usage, setUsage] = useState<UsageMetrics>(INITIAL_USAGE);

  // Estados dos Agentes e Roteamento
  const [currentLayer, setCurrentLayer] = useState<AgentLayer>('manager');
  const [currentModel, setCurrentModel] = useState<string>('claude-opus-5-5');
  const [isThinking, setIsThinking] = useState(false);
  const [isDelegated, setIsDelegated] = useState(false);
  const [activeRoutingAgent, setActiveRoutingAgent] = useState<AgentTarget | null>('cursor');
  const [lastDispatchedAgent, setLastDispatchedAgent] = useState<AgentTarget | null>('cursor');
  const [isDispatching, setIsDispatching] = useState(false);
  const [tools, setTools] = useState<ToolCallItem[]>(
    DEMO_INITIAL_MESSAGES['thread-01-planejamento'][1]?.toolCalls || []
  );

  // Estados da Interface
  const [isStreaming, setIsStreaming] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [isActivityOpenMobile, setIsActivityOpenMobile] = useState(false);
  const [isThreadListOpenMobile, setIsThreadListOpenMobile] = useState(false);

  // Gaveta de Packet
  const [selectedPacket, setSelectedPacket] = useState<PacketPreview | null>(DEMO_PACKET_EXAMPLE);
  const [isPacketDrawerOpen, setIsPacketDrawerOpen] = useState(false);

  // AbortController para cancelamento de stream
  const abortControllerRef = useRef<AbortController | null>(null);

  const currentMessages = messagesMap[activeThreadId] || [];

  const handleSelectThread = (threadId: string) => {
    setActiveThreadId(threadId);
    setIsThreadListOpenMobile(false);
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
    setIsThreadListOpenMobile(false);
  };

  // Envio de Mensagem do Usuário
  const handleSendMessage = async (text: string) => {
    const userMsgId = `msg-user-${Date.now()}`;
    const newUserMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
      status: 'done',
    };

    setMessagesMap((prev) => ({
      ...prev,
      [activeThreadId]: [...(prev[activeThreadId] || []), newUserMsg],
    }));

    if (isDemoMode) {
      // Replay simulado com base no conteúdo
      if (text.toLowerCase().includes('xss') || text.toLowerCase().includes('script')) {
        handleRunScenario('scenario-xss-payload');
      } else if (text.toLowerCase().includes('recus') || text.toLowerCase().includes('cancel')) {
        handleRunScenario('scenario-reject');
      } else {
        handleRunScenario('scenario-approve');
      }
    } else {
      // Chamada real à rota SSE do Next.js BFF (/api/chat/threads/[id]/messages)
      executeRealStream(text);
    }
  };

  // Executa chamada real contra a API do painel
  const executeRealStream = async (userText: string) => {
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
    };

    setMessagesMap((prev) => ({
      ...prev,
      [activeThreadId]: [...(prev[activeThreadId] || []), initialAssistantMsg],
    }));

    try {
      const response = await fetch(`/api/chat/threads/${activeThreadId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: { kind: 'user_text', text: userText } }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error(`Falha na resposta do servidor (${response.status})`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.text) {
                setMessagesMap((prev) => {
                  const msgs = prev[activeThreadId] || [];
                  return {
                    ...prev,
                    [activeThreadId]: msgs.map((m) =>
                      m.id === assistantMsgId ? { ...m, content: m.content + data.text } : m
                    ),
                  };
                });
              }
            } catch {
              // chunk json parcial ignorado
            }
          }
        }
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Erro na conexão';
      setMessagesMap((prev) => {
        const msgs = prev[activeThreadId] || [];
        return {
          ...prev,
          [activeThreadId]: msgs.map((m) =>
            m.id === assistantMsgId ? { ...m, status: 'error', error: errorMsg } : m
          ),
        };
      });
    } finally {
      setIsStreaming(false);
      setIsThinking(false);
      abortControllerRef.current = null;
    }
  };

  // Executa Cenário de Demonstração Roteirizado (T6 e Playwright)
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

    setMessagesMap((prev) => ({
      ...prev,
      [activeThreadId]: [...(prev[activeThreadId] || []), initialAssistantMsg],
    }));

    const scenarioKey =
      scenarioId === 'scenario-approve'
        ? 'approve'
        : scenarioId === 'scenario-reject'
        ? 'reject'
        : scenarioId === 'scenario-stream-reconnect'
        ? 'reconnect'
        : 'xss';

    try {
      await runScriptedScenario(
        scenarioKey,
        {
          onLayerChange: (layer, model, delegated) => {
            setCurrentLayer(layer);
            setCurrentModel(model);
            setIsDelegated(!!delegated);
          },
          onTextDelta: (delta) => {
            setMessagesMap((prev) => {
              const msgs = prev[activeThreadId] || [];
              return {
                ...prev,
                [activeThreadId]: msgs.map((m) =>
                  m.id === assistantMsgId ? { ...m, content: m.content + delta } : m
                ),
              };
            });
          },
          onToolCall: (tool) => {
            setTools((prev) => [tool, ...prev]);
            setMessagesMap((prev) => {
              const msgs = prev[activeThreadId] || [];
              return {
                ...prev,
                [activeThreadId]: msgs.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, toolCalls: [...(m.toolCalls || []), tool] }
                    : m
                ),
              };
            });
          },
          onToolResult: (toolUseId, ok, summary, flagged) => {
            setTools((prev) =>
              prev.map((t) =>
                t.toolUseId === toolUseId
                  ? {
                      ...t,
                      status: ok ? 'completed' : 'failed',
                      resultSummary: summary,
                      durationMs: Date.now() - t.startedAt,
                      flagged,
                    }
                  : t
              )
            );
          },
          onConfirmationRequest: (confirmation) => {
            setMessagesMap((prev) => {
              const msgs = prev[activeThreadId] || [];
              return {
                ...prev,
                [activeThreadId]: msgs.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, confirmation, packet: DEMO_PACKET_EXAMPLE }
                    : m
                ),
              };
            });
            setThreads((prev) =>
              prev.map((th) =>
                th.id === activeThreadId ? { ...th, status: 'awaiting_confirmation' } : th
              )
            );
          },
          onUsageUpdate: (newUsage) => {
            setUsage(newUsage);
            setThreads((prev) =>
              prev.map((th) =>
                th.id === activeThreadId
                  ? { ...th, spentUsd: newUsage.threadSpentUsd }
                  : th
              )
            );
          },
          onRoutingChange: (target, dispatching) => {
            setActiveRoutingAgent(target);
            if (target) setLastDispatchedAgent(target);
            setIsDispatching(dispatching);
          },
          onDone: (turnCost, threadSpent) => {
            setIsStreaming(false);
            setIsThinking(false);
            setIsDispatching(false);
            setMessagesMap((prev) => {
              const msgs = prev[activeThreadId] || [];
              return {
                ...prev,
                [activeThreadId]: msgs.map((m) =>
                  m.id === assistantMsgId ? { ...m, status: 'done' } : m
                ),
              };
            });
          },
          onError: (code, errorMsg) => {
            setMessagesMap((prev) => {
              const msgs = prev[activeThreadId] || [];
              return {
                ...prev,
                [activeThreadId]: msgs.map((m) =>
                  m.id === assistantMsgId ? { ...m, status: 'error', error: errorMsg } : m
                ),
              };
            });
          },
        },
        controller.signal
      );
    } catch {
      // Abortado
    } finally {
      setIsStreaming(false);
      setIsThinking(false);
      abortControllerRef.current = null;
    }
  };

  const handleStopStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
    setIsThinking(false);
    setIsDispatching(false);
  };

  // Aprovação de Ação (T3)
  const handleApproveConfirmation = async (actionId: string) => {
    // Atualiza estado local da mensagem
    setMessagesMap((prev) => {
      const msgs = prev[activeThreadId] || [];
      return {
        ...prev,
        [activeThreadId]: msgs.map((m) =>
          m.confirmation?.actionId === actionId
            ? { ...m, confirmation: { ...m.confirmation, status: 'approved' } }
            : m
        ),
      };
    });

    setThreads((prev) =>
      prev.map((th) =>
        th.id === activeThreadId ? { ...th, status: 'active' } : th
      )
    );

    // Retoma turno do agente com confirmação
    const resumeMsgId = `msg-res-${Date.now()}`;
    const resumeMsg: ChatMessage = {
      id: resumeMsgId,
      role: 'assistant',
      content:
        'Ação aprovada pelo operador. O comando `start_task` foi emitido para o **Cursor Cloud Agent** com o packet `PKT-2026-10-28-RUST-API`.\n\nAcompanhando execução na linha do tempo.',
      timestamp: new Date().toISOString(),
      layer: 'manager',
      status: 'done',
    };

    setMessagesMap((prev) => ({
      ...prev,
      [activeThreadId]: [...(prev[activeThreadId] || []), resumeMsg],
    }));
  };

  // Recusa de Ação (T3)
  const handleRejectConfirmation = async (actionId: string) => {
    setMessagesMap((prev) => {
      const msgs = prev[activeThreadId] || [];
      return {
        ...prev,
        [activeThreadId]: msgs.map((m) =>
          m.confirmation?.actionId === actionId
            ? { ...m, confirmation: { ...m.confirmation, status: 'rejected' } }
            : m
        ),
      };
    });

    setThreads((prev) =>
      prev.map((th) =>
        th.id === activeThreadId ? { ...th, status: 'active' } : th
      )
    );

    const rejectMsgId = `msg-rej-${Date.now()}`;
    const rejectMsg: ChatMessage = {
      id: rejectMsgId,
      role: 'assistant',
      content:
        'Compreendido. A ação foi recusada pelo operador e o despacho foi cancelado. Nenhuma modificação foi aplicada.',
      timestamp: new Date().toISOString(),
      layer: 'manager',
      status: 'done',
    };

    setMessagesMap((prev) => ({
      ...prev,
      [activeThreadId]: [...(prev[activeThreadId] || []), rejectMsg],
    }));
  };

  const handleOpenPacket = (packetCode: string) => {
    setSelectedPacket(DEMO_PACKET_EXAMPLE);
    setIsPacketDrawerOpen(true);
  };

  return (
    <div
      data-testid="chat-page-root"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 64px)',
        margin: 'calc(-1 * var(--pad-xl, 34px))',
        backgroundColor: 'var(--bg-main, #000000)',
        overflow: 'hidden',
      }}
    >
      {/* Barra de Topo do Chat */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 18px',
          borderBottom: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
          backgroundColor: 'var(--bg-surface, #0a0a0c)',
          flexShrink: 0,
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            className="md-hidden"
            onClick={() => setIsThreadListOpenMobile((prev) => !prev)}
            aria-label="Alternar lista de conversas"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-soft)',
              cursor: 'pointer',
              padding: '4px',
            }}
          >
            <Menu size={18} />
          </button>

          <h1
            style={{
              margin: 0,
              fontSize: '15px',
              fontWeight: 700,
              fontFamily: 'var(--font-display, Archivo, sans-serif)',
              letterSpacing: '-0.01em',
              color: 'var(--text-primary, #ffffff)',
            }}
          >
            Chat A2A · Centro de Controle
          </h1>
        </div>

        {/* Controles de Demonstração e Métrica de Uso */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <DemoScenarioSelector
            isDemoMode={isDemoMode}
            onToggleDemoMode={() => setIsDemoMode((prev) => !prev)}
            onRunScenario={handleRunScenario}
            isStreaming={isStreaming}
          />

          <UsageChip usage={usage} />

          {/* Botão Mobile para abrir o Painel Lateral de Atividade */}
          <button
            type="button"
            className="lg-hidden"
            data-testid="toggle-activity-panel-btn"
            onClick={() => setIsActivityOpenMobile((prev) => !prev)}
            aria-label="Ver atividade e roteamento dos agentes"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 10px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
              color: 'var(--text-soft)',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            <Activity size={15} color="var(--accent-glow, #a855f7)" />
            <span>Atividade</span>
          </button>
        </div>
      </header>

      {/* Área Principal (3 Colunas no Desktop) */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0, position: 'relative' }}>
        {/* Coluna 1: Lista de Conversas (Desktop fixa, Mobile slide-over) */}
        <div
          className={`chat-sidebar-threads ${isThreadListOpenMobile ? 'mobile-open' : ''}`}
          style={{ height: '100%' }}
        >
          <ChatThreadList
            threads={threads}
            activeThreadId={activeThreadId}
            onSelectThread={handleSelectThread}
            onNewThread={handleNewThread}
          />
        </div>

        {/* Coluna 2: Centro (Área de Mensagens + Composer) */}
        <main
          role="main"
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            minWidth: 0,
            backgroundColor: 'var(--bg-main, #000000)',
            position: 'relative',
          }}
        >
          <ChatMessageList
            messages={currentMessages}
            isStreaming={isStreaming}
            onSelectPrompt={handleSendMessage}
            onApproveConfirmation={handleApproveConfirmation}
            onRejectConfirmation={handleRejectConfirmation}
            onOpenPacket={handleOpenPacket}
          />

          {/* Composer Ancorado no Rodapé */}
          <div
            style={{
              padding: '12px 16px 20px 16px',
              borderTop: '1px solid rgba(255, 255, 255, 0.04)',
              backgroundColor: 'var(--bg-main, #000000)',
            }}
          >
            <ChatComposer
              onSendMessage={handleSendMessage}
              onStopStreaming={handleStopStreaming}
              isStreaming={isStreaming}
            />
          </div>
        </main>

        {/* Coluna 3: Trabalho dos Agentes (Desktop fixa, Mobile slide-over) */}
        <div
          className={`chat-sidebar-activity ${isActivityOpenMobile ? 'mobile-open' : ''}`}
          style={{
            width: '360px',
            height: '100%',
            flexShrink: 0,
          }}
        >
          <AgentActivityPanel
            currentLayer={currentLayer}
            currentModel={currentModel}
            isThinking={isThinking}
            delegated={isDelegated}
            activeAgent={activeRoutingAgent}
            lastDispatchedAgent={lastDispatchedAgent}
            isDispatching={isDispatching}
            tools={tools}
            onOpenPacket={handleOpenPacket}
            onCloseMobile={() => setIsActivityOpenMobile(false)}
          />
        </div>
      </div>

      {/* Gaveta de Prévia do Packet (T4) */}
      <PacketPreviewDrawer
        packet={selectedPacket}
        isOpen={isPacketDrawerOpen}
        onClose={() => setIsPacketDrawerOpen(false)}
        onOpenTask={(code) => {
          setIsPacketDrawerOpen(false);
          // Redireciona para kanban ou exibe aviso
        }}
      />

      <style jsx global>{`
        @media (max-width: 1024px) {
          .chat-sidebar-activity {
            display: none;
            position: fixed;
            right: 0;
            top: 64px;
            bottom: 0;
            z-index: 40;
            width: 340px !important;
            box-shadow: -8px 0 32px rgba(0, 0, 0, 0.7);
          }
          .chat-sidebar-activity.mobile-open {
            display: flex !important;
          }
          .lg-hidden {
            display: flex !important;
          }
        }
        @media (min-width: 1025px) {
          .lg-hidden {
            display: none !important;
          }
        }
        @media (max-width: 768px) {
          .chat-sidebar-threads {
            display: none;
            position: fixed;
            left: 0;
            top: 64px;
            bottom: 0;
            z-index: 40;
            width: 280px !important;
            box-shadow: 8px 0 32px rgba(0, 0, 0, 0.7);
          }
          .chat-sidebar-threads.mobile-open {
            display: flex !important;
          }
          .md-hidden {
            display: flex !important;
          }
        }
        @media (min-width: 769px) {
          .md-hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
