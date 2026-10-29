'use client';

// Compositor de vidro com o botão do site (branco, roxo sobe no hover); Enter envia, Shift+Enter quebra a linha.
// Voz (2026-10-29): o microfone dita em pt-BR (toque liga e desliga, segurar fala enquanto segura); ao parar, o texto
// vai direto ao Vega ou fica no campo, conforme a preferência "Enviar ao parar de falar" da página do Vega.
// "Voz" liga a leitura em voz alta de toda resposta que chegar.
import React, { useState, useRef, useEffect } from 'react';
import { ArrowUpRight, Square } from 'lucide-react';
import { useDitado, juntarTexto } from '../../../lib/use-ditado';
import { BotaoDoMicrofone, BotaoLerTudo, ErroDoDitado, FaixaDoDitado, usePreferenciasDeVoz } from '../../../components/voz/Voz';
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
  const voz = usePreferenciasDeVoz();
  // O que já estava escrito quando o microfone abriu; o ditado entra depois dele.
  const antesDoDitado = useRef('');
  const ocupado = useRef({ disabled, isStreaming });
  ocupado.current = { disabled, isStreaming };

  const ditado = useDitado({
    aoParcial: (dito) => setText(juntarTexto(antesDoDitado.current, dito)),
    aoTerminar: (dito) => {
      const tudo = juntarTexto(antesDoDitado.current, dito);
      if (dito && voz.enviarAoParar && !ocupado.current.disabled && !ocupado.current.isStreaming) {
        onSendMessage(tudo);
        setText('');
      } else {
        setText(tudo);
        textareaRef.current?.focus();
      }
    },
  });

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
    if (ditado.estado === 'ouvindo') ditado.parar();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = '52px';
    }
  };

  const microfone = {
    ...ditado,
    iniciar: async () => {
      antesDoDitado.current = text;
      await ditado.iniciar();
    },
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
          placeholder={ditado.estado === 'ouvindo' ? 'Pode falar…' : placeholder}
          aria-label="Mensagem para o Vega"
          rows={1}
        />

        <div className={c.compositorRodape}>
          {ditado.estado !== 'parado' ? (
            <FaixaDoDitado estado={ditado.estado} niveis={ditado.niveis} enviarAoParar={voz.enviarAoParar} />
          ) : ditado.erro ? (
            <ErroDoDitado erro={ditado.erro} />
          ) : (
            <span className={c.compositorDica}>Enter envia · Shift+Enter quebra linha</span>
          )}
          <div className={c.compositorAcoes}>
            <BotaoLerTudo ligado={voz.lerTudo} />
            <BotaoDoMicrofone ditado={microfone} disabled={disabled} />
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
    </div>
  );
};
