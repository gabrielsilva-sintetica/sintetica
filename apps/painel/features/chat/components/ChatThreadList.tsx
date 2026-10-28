'use client';

import React from 'react';
import { ChatThread } from '../types';
import { Button, Badge } from '@painel/ui';
import { Plus, MessageSquare, Clock, AlertCircle } from 'lucide-react';

interface ChatThreadListProps {
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onNewThread: () => void;
  /** Carga da lista na API. O erro com "Tentar de novo" aparece na área central do chat. */
  estado?: 'carregando' | 'pronto' | 'erro';
}

export const ChatThreadList: React.FC<ChatThreadListProps> = ({
  threads,
  activeThreadId,
  onSelectThread,
  onNewThread,
  estado = 'pronto',
}) => {
  return (
    <aside
      data-testid="chat-thread-list"
      aria-label="Lista de conversas do painel"
      style={{
        width: '280px',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: 'var(--bg-surface, #0a0a0c)',
        borderRight: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          padding: 'var(--pad-sm, 13px)',
          borderBottom: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
        }}
      >
        <Button
          data-testid="chat-new-thread-btn"
          variant="outline"
          size="sm"
          onClick={onNewThread}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            borderColor: 'var(--border-accent, rgba(168, 85, 247, 0.45))',
            color: 'var(--text-primary, #fff)',
          }}
        >
          <Plus size={14} color="var(--accent-glow, #a855f7)" />
          <span>Nova Conversa</span>
        </Button>
      </div>

      <div
        role="listbox"
        aria-label="Conversas abertas"
        tabIndex={0}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        }}
      >
        {estado === 'carregando' && threads.length === 0 && (
          <p data-testid="chat-threads-loading" style={{ margin: 0, padding: '10px 12px', fontSize: '12px', color: 'var(--text-muted, #8e8e93)' }}>
            Carregando conversas…
          </p>
        )}
        {estado === 'erro' && (
          <p data-testid="chat-threads-error" style={{ margin: 0, padding: '10px 12px', fontSize: '12px', color: 'var(--danger, #f87171)' }}>
            Conversas indisponíveis no momento.
          </p>
        )}
        {estado === 'pronto' && threads.length === 0 && (
          <p data-testid="chat-threads-empty" style={{ margin: 0, padding: '10px 12px', fontSize: '12px', color: 'var(--text-muted, #8e8e93)' }}>
            Nenhuma conversa ainda. Use &quot;Nova Conversa&quot; ou escreva uma mensagem.
          </p>
        )}
        {threads.map((thread) => {
          const isActive = thread.id === activeThreadId;
          return (
            <button
              key={thread.id}
              role="option"
              aria-selected={isActive}
              data-testid={`thread-item-${thread.id}`}
              onClick={() => onSelectThread(thread.id)}
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: '6px',
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm, 10px)',
                backgroundColor: isActive
                  ? 'rgba(168, 85, 247, 0.12)'
                  : 'transparent',
                border: isActive
                  ? '1px solid var(--border-accent, rgba(168, 85, 247, 0.45))'
                  : '1px solid transparent',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.15s ease, border-color 0.15s ease',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  gap: '6px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                  <MessageSquare
                    size={14}
                    color={isActive ? 'var(--accent-glow, #a855f7)' : 'var(--text-muted, #8e8e93)'}
                  />
                  <span
                    style={{
                      fontSize: '13px',
                      fontWeight: isActive ? 600 : 500,
                      color: isActive ? 'var(--text-primary, #fff)' : 'var(--text-soft, #c9c9d1)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {thread.title}
                  </span>
                </div>
              </div>
              {thread.description ? (
                <div
                  title={thread.description}
                  style={{
                    fontSize: '11px',
                    color: 'var(--text-muted, #8e8e93)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    width: '100%',
                  }}
                >
                  {thread.description}
                </div>
              ) : null}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono, monospace)',
                  color: 'var(--text-muted, #8e8e93)',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={11} />
                  {new Date(thread.updatedAt).toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {thread.status === 'awaiting_confirmation' && (
                    <Badge variant="warm" dot>
                      Aguardando
                    </Badge>
                  )}
                  {typeof thread.spentUsd === 'number' && <span>${thread.spentUsd.toFixed(2)}</span>}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
