'use client';

// Transcrição: coluna central de leitura (como o texto do site), sem caixa em volta; rola sozinha até a última fala.
import React, { useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { ChatMessageItem } from './ChatMessageItem';
import { EmptyChatState } from './EmptyChatState';
import { ChatLoadingState } from './ChatLoadingState';
import c from '../chat.module.css';

interface ChatMessageListProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  onSelectPrompt: (prompt: string) => void;
  onApproveConfirmation: (actionId: string) => Promise<void> | void;
  onRejectConfirmation: (actionId: string) => Promise<void> | void;
  onOpenPacket: (packetCode: string) => void;
  etiquetaDoCarregando?: string;
  /** Nome do projeto da conversa (as sugestões da tela vazia passam a ser sobre ele). */
  projeto?: string;
  /** Slug do projeto da conversa (sugestões vivas do projeto). */
  projetoSlug?: string;
}

export const ChatMessageList: React.FC<ChatMessageListProps> = ({
  messages,
  isStreaming,
  onSelectPrompt,
  onApproveConfirmation,
  onRejectConfirmation,
  onOpenPacket,
  etiquetaDoCarregando,
  projeto,
  projetoSlug,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  if (messages.length === 0 && !isStreaming) {
    // Dentro da área que rola: a tela vazia nunca empurra o compositor para fora da caixa.
    return (
      <div className={c.transcricao}>
        <EmptyChatState onSelectPrompt={onSelectPrompt} projeto={projeto} projetoSlug={projetoSlug} />
      </div>
    );
  }

  return (
    <div
      data-testid="chat-message-list"
      role="log"
      aria-live="polite"
      aria-label="Histórico de mensagens da conversa"
      tabIndex={0}
      className={c.transcricao}
    >
      <div className={c.transcricaoColuna}>
        {messages.map((message) => (
          <ChatMessageItem
            key={message.id}
            message={message}
            onApproveConfirmation={onApproveConfirmation}
            onRejectConfirmation={onRejectConfirmation}
            onOpenPacket={onOpenPacket}
          />
        ))}

        {isStreaming && messages[messages.length - 1]?.content.trim() === '' && (
          <ChatLoadingState etiqueta={etiquetaDoCarregando} />
        )}

        <div ref={bottomRef} className={c.fimDaTranscricao} />
      </div>
    </div>
  );
};
