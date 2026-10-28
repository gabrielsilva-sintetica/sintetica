'use client';

// Compositor de vidro com o botão do site (branco, roxo sobe no hover); Enter envia, Shift+Enter quebra a linha.
import React, { useState, useRef, useEffect } from 'react';
import { ArrowUpRight, Square } from 'lucide-react';
import c from '../chat.module.css';

interface ChatComposerProps {
  onSendMessage: (text: string) => void;
  onStopStreaming?: () => void;
  isStreaming: boolean;
  disabled?: boolean;
  placeholder?: string;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  onSendMessage,
  onStopStreaming,
  isStreaming,
  disabled = false,
  placeholder = 'Escreva para o Vega…',
}) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-ajuste de altura da textarea até 200px
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(Math.max(scrollHeight, 52), 200)}px`;
    }
  }, [text]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sem shift envia
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (disabled || isStreaming) return;
    const trimmed = text.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = '52px';
    }
  };

  return (
    <div data-testid="chat-composer-container" className={c.compositor}>
      <div className={c.compositorCaixa}>
        <textarea
          ref={textareaRef}
          data-testid="chat-composer-textarea"
          className={c.compositorTexto}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          aria-label="Mensagem para o Vega"
          rows={1}
        />

        <div className={c.compositorRodape}>
          <span className={c.compositorDica}>Enter envia · Shift+Enter quebra linha</span>
          {isStreaming ? (
            <button
              type="button"
              data-testid="chat-composer-stop-btn"
              className={c.botaoParar}
              onClick={onStopStreaming}
              aria-label="Parar resposta em andamento"
            >
              <Square size={11} fill="currentColor" />
              <span>Interromper</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="chat-composer-send-btn"
              className={c.botaoSite}
              onClick={handleSubmit}
              disabled={disabled || !text.trim()}
              aria-label="Enviar mensagem"
            >
              <span>Enviar</span>
              <span className={c.botaoSeta} aria-hidden="true">
                <ArrowUpRight size={14} />
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
