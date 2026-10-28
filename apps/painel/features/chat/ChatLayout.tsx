'use client';

// Estrutura visual do chat (3 colunas). Serve ao chat real (useChatReal) e à demonstração (ChatDemo): quem
// monta decide de onde vêm os dados; aqui só se desenha.
import React, { useState } from 'react';
import { Activity, Menu } from 'lucide-react';
import type {
  Atividade,
  AvisoDoChat,
  Carga,
  ChatMessage,
  ChatThread,
  PacketPreview,
  UsageMetrics,
} from './types';
import { ChatThreadList } from './components/ChatThreadList';
import { ChatMessageList } from './components/ChatMessageList';
import { ChatComposer } from './components/ChatComposer';
import { AgentActivityPanel } from './components/AgentActivityPanel';
import { PacketPreviewDrawer } from './components/PacketPreviewDrawer';
import { UsageChip } from './components/UsageChip';
import { ChatErrorState } from './components/ChatErrorState';
import { ChatAviso } from './components/ChatAviso';

export interface ChatLayoutProps {
  /** Controles extras do cabeçalho (ex.: cenários da demonstração). */
  extraDoCabecalho?: React.ReactNode;
  threads: ChatThread[];
  estadoDasConversas?: Carga['estado'];
  ativaId: string | null;
  onSelecionar: (id: string) => void;
  onNova: () => void;

  mensagens: ChatMessage[];
  historico?: Carga;
  onRecarregarHistorico?: () => void;
  /** Erro que impede o chat inteiro (ex.: API fora do ar). Troca a área central pelo estado de erro. */
  erroGeral?: { titulo: string; mensagem: string; onRetry: () => void } | null;
  transmitindo: boolean;
  aviso?: AvisoDoChat | null;
  onFecharAviso?: () => void;

  onEnviar: (texto: string) => void;
  onParar: () => void;
  onAprovar: (actionId: string) => Promise<void> | void;
  onRecusar: (actionId: string) => Promise<void> | void;

  atividade: Atividade;
  uso: UsageMetrics | null;

  onAbrirPacket: (codigo: string) => void;
  packet: PacketPreview | null;
  packetAberto: boolean;
  onFecharPacket: () => void;
  /** Etiqueta do indicador "gerando resposta" (camada e modelo). */
  etiquetaDoCarregando?: string;
}

export function ChatLayout(props: ChatLayoutProps) {
  const [atividadeAbertaNoCelular, setAtividadeAbertaNoCelular] = useState(false);
  const [listaAbertaNoCelular, setListaAbertaNoCelular] = useState(false);
  const { atividade } = props;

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
      {/* Barra de topo */}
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
            onClick={() => setListaAbertaNoCelular((v) => !v)}
            aria-label="Alternar lista de conversas"
            style={{ background: 'none', border: 'none', color: 'var(--text-soft)', cursor: 'pointer', padding: '4px' }}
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {props.extraDoCabecalho}
          <UsageChip usage={props.uso} />
          <button
            type="button"
            className="lg-hidden"
            data-testid="toggle-activity-panel-btn"
            onClick={() => setAtividadeAbertaNoCelular((v) => !v)}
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

      {/* Área principal (3 colunas no desktop) */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0, position: 'relative' }}>
        <div
          className={`chat-sidebar-threads ${listaAbertaNoCelular ? 'mobile-open' : ''}`}
          style={{ height: '100%' }}
        >
          <ChatThreadList
            threads={props.threads}
            activeThreadId={props.ativaId}
            estado={props.estadoDasConversas}
            onSelectThread={(id) => {
              setListaAbertaNoCelular(false);
              props.onSelecionar(id);
            }}
            onNewThread={() => {
              setListaAbertaNoCelular(false);
              props.onNova();
            }}
          />
        </div>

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
          {props.erroGeral ? (
            <ChatErrorState
              titulo={props.erroGeral.titulo}
              mensagem={props.erroGeral.mensagem}
              onRetry={props.erroGeral.onRetry}
            />
          ) : props.historico?.estado === 'carregando' ? (
            <div
              data-testid="chat-history-loading"
              role="status"
              style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted, #8e8e93)', fontSize: '13px' }}
            >
              Carregando a conversa…
            </div>
          ) : props.historico?.estado === 'erro' ? (
            <ChatErrorState
              titulo="Não consegui abrir esta conversa"
              mensagem={props.historico.erro ?? 'A API não respondeu.'}
              onRetry={() => props.onRecarregarHistorico?.()}
            />
          ) : (
            <ChatMessageList
              messages={props.mensagens}
              isStreaming={props.transmitindo}
              etiquetaDoCarregando={props.etiquetaDoCarregando}
              onSelectPrompt={props.onEnviar}
              onApproveConfirmation={props.onAprovar}
              onRejectConfirmation={props.onRecusar}
              onOpenPacket={props.onAbrirPacket}
            />
          )}

          {props.aviso && (
            <div style={{ paddingTop: '8px' }}>
              <ChatAviso
                tipo={props.aviso.tipo}
                texto={props.aviso.texto}
                onTentarDeNovo={props.aviso.tentarDeNovo}
                onFechar={props.onFecharAviso}
              />
            </div>
          )}

          <div
            style={{
              padding: '12px 16px 20px 16px',
              borderTop: '1px solid rgba(255, 255, 255, 0.04)',
              backgroundColor: 'var(--bg-main, #000000)',
            }}
          >
            <ChatComposer
              onSendMessage={props.onEnviar}
              onStopStreaming={props.onParar}
              isStreaming={props.transmitindo}
              disabled={!!props.erroGeral}
            />
          </div>
        </main>

        <div
          className={`chat-sidebar-activity ${atividadeAbertaNoCelular ? 'mobile-open' : ''}`}
          style={{ width: '360px', height: '100%', flexShrink: 0 }}
        >
          <AgentActivityPanel
            currentLayer={atividade.layer}
            currentModel={atividade.model}
            currentEffort={atividade.effort}
            isThinking={atividade.pensando}
            delegated={atividade.delegated}
            activeAgent={atividade.roteamento.ativo}
            lastDispatchedAgent={atividade.roteamento.ultimo}
            isDispatching={atividade.roteamento.despachando}
            tools={atividade.tools}
            onOpenPacket={props.onAbrirPacket}
            onCloseMobile={() => setAtividadeAbertaNoCelular(false)}
          />
        </div>
      </div>

      <PacketPreviewDrawer
        packet={props.packet}
        isOpen={props.packetAberto}
        onClose={props.onFecharPacket}
        onOpenTask={() => props.onFecharPacket()}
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
