'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@painel/ui';
import { ArrowUp, Square, Sparkles } from 'lucide-react';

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
  placeholder = 'Envie uma instrução para o agente do chat...',
}) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-ajuste de altura da textarea até 180px
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(Math.max(scrollHeight, 44), 180)}px`;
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
      textareaRef.current.style.height = '44px';
    }
  };

  return (
    <div
      data-testid="chat-composer-container"
      style={{
        width: '100%',
        maxWidth: '900px',
        margin: '0 auto',
        padding: '0 var(--pad-sm, 13px)',
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'var(--bg-card, #111114)',
          border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
          borderRadius: 'var(--radius-md, 18px)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
          transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
        }}
        className="composer-box"
      >
        <textarea
          ref={textareaRef}
          data-testid="chat-composer-textarea"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          aria-label="Mensagem para o agente do chat"
          rows={1}
          style={{
            width: '100%',
            backgroundColor: 'transparent',
            border: 'none',
            outline: 'none',
            resize: 'none',
            padding: '14px 16px',
            color: 'var(--text-primary, #ffffff)',
            fontSize: 'var(--step-0, 14px)',
            fontFamily: 'var(--font-display, Archivo, sans-serif)',
            lineHeight: 1.5,
            boxSizing: 'border-box',
          }}
        />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '8px 12px 10px 14px',
            borderTop: '1px solid rgba(255, 255, 255, 0.04)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '11px',
              fontFamily: 'var(--font-mono, monospace)',
              color: 'var(--text-muted, #8e8e93)',
            }}
          >
            <Sparkles size={12} color="var(--accent-glow, #a855f7)" />
            <span>Enter envia · Shift+Enter quebra linha</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {isStreaming ? (
              <Button
                data-testid="chat-composer-stop-btn"
                variant="outline"
                size="sm"
                onClick={onStopStreaming}
                aria-label="Parar resposta em andamento"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--danger, #f87171)',
                  borderColor: 'rgba(248, 113, 113, 0.3)',
                }}
              >
                <Square size={13} fill="currentColor" />
                <span>Interromper</span>
              </Button>
            ) : (
              <Button
                data-testid="chat-composer-send-btn"
                variant="primary"
                size="sm"
                onClick={handleSubmit}
                disabled={disabled || !text.trim()}
                aria-label="Enviar mensagem"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  borderRadius: '12px',
                  padding: '6px 14px',
                }}
              >
                <span>Enviar</span>
                <ArrowUp size={14} />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
