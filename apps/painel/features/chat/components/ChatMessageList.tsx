'use client';

// Transcrição: coluna central de leitura (como o texto do site), sem caixa em volta; rola sozinha até a última fala.
// Rola só a própria caixa (scrollTop), nunca com scrollIntoView: ele rolava também a página e as caixas de fora, o
// layout inteiro subia durante a resposta e as rolagens suaves empilhadas a cada pedaço de texto travavam a tela
// (Gabriel, 2026-10-30). Acompanha o fim só quando quem lê já está no fim: dá para subir e ler enquanto o Vega escreve.
import React, { useCallback, useRef, useLayoutEffect } from 'react';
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
  // Botões com identidade fixa (a mensagem memorizada não é redesenhada à toa) que sempre chamam a versão mais recente.
  const ultimos = useRef({ onApproveConfirmation, onRejectConfirmation, onOpenPacket });
  ultimos.current = { onApproveConfirmation, onRejectConfirmation, onOpenPacket };
  const aprovar = useCallback((id: string) => ultimos.current.onApproveConfirmation(id), []);
  const recusar = useCallback((id: string) => ultimos.current.onRejectConfirmation(id), []);
  const abrirPacket = useCallback((codigo: string) => ultimos.current.onOpenPacket(codigo), []);
  const caixaRef = useRef<HTMLDivElement>(null);
  /** quem lê está no fim (ou perto): a caixa acompanha o texto novo */
  const noFim = useRef(true);
  const ultimaQuantidade = useRef(messages.length);

  useLayoutEffect(() => {
    const el = caixaRef.current;
    if (!el) return;
    // mensagem nova (a sua ou o começo da resposta) sempre leva ao fim
    const nova = messages.length !== ultimaQuantidade.current;
    ultimaQuantidade.current = messages.length;
    if (nova || noFim.current) el.scrollTop = el.scrollHeight;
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
      ref={caixaRef}
      onScroll={(e) => {
        const el = e.currentTarget;
        noFim.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      }}
    >
      <div className={c.transcricaoColuna}>
        {messages.map((message) => (
          <ChatMessageItem
            key={message.id}
            message={message}
            onApproveConfirmation={aprovar}
            onRejectConfirmation={recusar}
            onOpenPacket={abrirPacket}
          />
        ))}

        {isStreaming && messages[messages.length - 1]?.content.trim() === '' && (
          <ChatLoadingState etiqueta={etiquetaDoCarregando} />
        )}

        <div className={c.fimDaTranscricao} />
      </div>
    </div>
  );
};
