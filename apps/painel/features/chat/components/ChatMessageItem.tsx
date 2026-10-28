'use client';

import React from 'react';
import { ChatMessage } from '../types';
import { SafeMarkdown } from '../lib/safe-markdown';
import { ConfirmationCard } from './ConfirmationCard';
import { Button, Badge } from '@painel/ui';
import { User, FileCode, CheckCircle2, AlertCircle } from 'lucide-react';
import { VegaMarca } from '@painel/vega';

interface ChatMessageItemProps {
  message: ChatMessage;
  onApproveConfirmation?: (actionId: string) => Promise<void> | void;
  onRejectConfirmation?: (actionId: string) => Promise<void> | void;
  onOpenPacket?: (packetCode: string) => void;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  onApproveConfirmation,
  onRejectConfirmation,
  onOpenPacket,
}) => {
  const isUser = message.role === 'user';

  return (
    <div
      data-testid={`chat-message-${message.id}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        width: '100%',
        marginBottom: '18px',
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: '12px',
          maxWidth: isUser ? '85%' : '90%',
          flexDirection: isUser ? 'row-reverse' : 'row',
        }}
      >
        {/* Avatar */}
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: isUser
              ? 'rgba(255, 255, 255, 0.1)'
              : 'rgba(168, 85, 247, 0.2)',
            border: `1px solid ${
              isUser
                ? 'rgba(255, 255, 255, 0.2)'
                : 'var(--border-accent, rgba(168, 85, 247, 0.45))'
            }`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isUser ? 'var(--text-primary)' : 'var(--accent-glow, #a855f7)',
            flexShrink: 0,
            marginTop: '2px',
          }}
        >
          {isUser ? <User size={16} /> : <VegaMarca tamanho={24} decorativo brilho={false} />}
        </div>

        {/* Bolha da Mensagem */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            width: '100%',
          }}
        >
          {/* Cabeçalho da Mensagem */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              justifyContent: isUser ? 'flex-end' : 'flex-start',
            }}
          >
            <span
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: isUser ? 'var(--text-soft, #c9c9d1)' : 'var(--text-primary, #ffffff)',
              }}
            >
              {isUser ? 'Operador' : 'Vega'}
            </span>

            {!isUser && message.layer && (
              <Badge variant="accent">
                {message.layer}
              </Badge>
            )}

            <span
              style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono, monospace)',
                color: 'var(--text-muted, #8e8e93)',
              }}
            >
              {new Date(message.timestamp).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          {/* Corpo de Texto Formatado Seguro */}
          {message.content.trim() !== '' && (
          <div
            data-testid="chat-message-body"
            style={{
              padding: '12px 16px',
              borderRadius: isUser ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
              backgroundColor: isUser
                ? 'rgba(168, 85, 247, 0.12)'
                : 'var(--bg-card, #111114)',
              border: `1px solid ${
                isUser
                  ? 'rgba(168, 85, 247, 0.25)'
                  : 'var(--border-color, rgba(255, 255, 255, 0.08))'
              }`,
            }}
          >
            <SafeMarkdown content={message.content} />
          </div>
          )}

          {/* Atalho de Packet se houver packet associado */}
          {message.packet && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 12px',
                borderRadius: '8px',
                backgroundColor: 'rgba(168, 85, 247, 0.08)',
                border: '1px solid var(--border-accent, rgba(168, 85, 247, 0.3))',
                width: 'fit-content',
              }}
            >
              <FileCode size={15} color="var(--accent-glow, #a855f7)" />
              <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                {message.packet.code} ({message.packet.title})
              </span>
              <Button
                data-testid="message-open-packet-btn"
                variant="outline"
                size="sm"
                onClick={() => onOpenPacket?.(message.packet!.code)}
                style={{ padding: '2px 8px', fontSize: '11px', height: '26px' }}
              >
                Ver Packet
              </Button>
            </div>
          )}

          {/* Cartão de Confirmação Embutido */}
          {message.confirmation && onApproveConfirmation && onRejectConfirmation && (
            <ConfirmationCard
              confirmation={message.confirmation}
              onApprove={onApproveConfirmation}
              onReject={onRejectConfirmation}
            />
          )}

          {/* Indicador de Erro se houver */}
          {message.status === 'error' && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                color: 'var(--danger, #f87171)',
                fontSize: '12px',
                fontFamily: 'var(--font-mono)',
              }}
            >
              <AlertCircle size={14} />
              <span>{message.error || 'Erro na transmissão do agente.'}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
