'use client';

// Conversas em linhas com filete; a ativa ganha o trilho de luz roxo. "Nova conversa" é o botão do site.
import React from 'react';
import { ChatThread } from '../types';
import { ArrowUpRight } from 'lucide-react';
import c from '../chat.module.css';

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
    <aside data-testid="chat-thread-list" aria-label="Lista de conversas do painel" className={c.lista}>
      <div className={c.listaTopo}>
        <span className={c.listaRotulo}>Conversas · {threads.length}</span>
        <button type="button" data-testid="chat-new-thread-btn" className={c.botaoSite} onClick={onNewThread}>
          <span>Nova conversa</span>
          <span className={c.botaoSeta} aria-hidden="true">
            <ArrowUpRight size={14} />
          </span>
        </button>
      </div>

      <div role="listbox" aria-label="Conversas abertas" tabIndex={0} className={c.listaItens}>
        {estado === 'carregando' && threads.length === 0 && (
          <p data-testid="chat-threads-loading" className={c.listaAviso}>
            Carregando conversas…
          </p>
        )}
        {estado === 'erro' && (
          <p data-testid="chat-threads-error" className={c.listaErro}>
            Conversas indisponíveis no momento.
          </p>
        )}
        {estado === 'pronto' && threads.length === 0 && (
          <p data-testid="chat-threads-empty" className={c.listaAviso}>
            Nenhuma conversa ainda. Escreva para o Vega ou use &quot;Nova conversa&quot;.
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
              className={`${c.conversa} ${isActive ? c.conversaAtiva : ''}`}
            >
              <span className={c.conversaTitulo}>{thread.title}</span>
              <span className={c.conversaHora}>
                {new Date(thread.updatedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
              </span>
              {thread.description ? (
                <span className={c.conversaDescricao} title={thread.description}>
                  {thread.description}
                </span>
              ) : null}
              {thread.status === 'awaiting_confirmation' || typeof thread.spentUsd === 'number' ? (
                <span className={c.conversaRodape}>
                  {thread.status === 'awaiting_confirmation' ? <span className={c.chipAguardando}>Aguardando você</span> : <span />}
                  {typeof thread.spentUsd === 'number' ? (
                    <span className={c.conversaCusto}>US$ {thread.spentUsd.toFixed(2)}</span>
                  ) : null}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </aside>
  );
};
