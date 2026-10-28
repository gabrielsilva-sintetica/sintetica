'use client';

import React, { useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { ChatMessageItem } from './ChatMessageItem';
import { EmptyChatState } from './EmptyChatState';
import { ChatLoadingState } from './ChatLoadingState';

interface ChatMessageListProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  onSelectPrompt: (prompt: string) => void;
  onApproveConfirmation: (actionId: string) => Promise<void> | void;
  onRejectConfirmation: (actionId: string) => Promise<void> | void;
  onOpenPacket: (packetCode: string) => void;
  etiquetaDoCarregando?: string;
}

export const ChatMessageList: React.FC<ChatMessageListProps> = ({
  messages,
  isStreaming,
  onSelectPrompt,
  onApproveConfirmation,
  onRejectConfirmation,
  onOpenPacket,
  etiquetaDoCarregando,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  if (messages.length === 0 && !isStreaming) {
    return <EmptyChatState onSelectPrompt={onSelectPrompt} />;
  }

  return (
    <div
      data-testid="chat-message-list"
      role="log"
      aria-live="polite"
      aria-label="Histórico de mensagens da conversa"
      tabIndex={0}
      style={{
        flex: 1,
        overflowY: 'auto',
        padding: 'var(--pad-md, 21px)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ maxWidth: '900px', width: '100%', margin: '0 auto' }}>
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

        <div ref={bottomRef} style={{ height: '1px' }} />
      </div>
    </div>
  );
};
