'use client';

// Conversas em pastas: "Geral" (conversa livre) e uma pasta por projeto (as conversas de um projeto se juntam ali).
// "Nova conversa" abre uma conversa livre; "Sobre um projeto" abre uma ligada ao projeto escolhido (o Vega recebe o
// projeto como contexto). A ativa ganha o trilho de luz roxo; a pasta dela fica aberta.
import React, { useMemo, useState } from 'react';
import { ChatThread } from '../types';
import type { ProjetoDoChat } from '../lib/chat-api';
import { ArrowUpRight, ChevronDown, ChevronRight, Folder, FolderOpen, MessageSquare, Plus } from 'lucide-react';
import c from '../chat.module.css';

interface ChatThreadListProps {
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  /** Sem projeto: conversa livre. Com projeto (slug): conversa da pasta do projeto. */
  onNewThread: (projeto?: string) => void;
  /** Projetos para o seletor e para nomear as pastas. */
  projetos?: ProjetoDoChat[];
  /** Carga da lista na API. O erro com "Tentar de novo" aparece na área central do chat. */
  estado?: 'carregando' | 'pronto' | 'erro';
}

interface Pasta {
  chave: string;
  nome: string;
  projeto?: string;
  conversas: ChatThread[];
}

/** Agrupa por projeto: "Geral" primeiro, depois as pastas pela conversa mais recente (exportado para teste). */
export function pastasDasConversas(threads: ChatThread[], projetos: ProjetoDoChat[] = []): Pasta[] {
  const nome = (slug: string) => projetos.find((p) => p.slug === slug)?.nome ?? slug;
  const geral: Pasta = { chave: '__geral', nome: 'Geral', conversas: [] };
  const porProjeto = new Map<string, Pasta>();
  for (const t of threads) {
    if (!t.project) {
      geral.conversas.push(t);
      continue;
    }
    const pasta = porProjeto.get(t.project) ?? { chave: t.project, nome: nome(t.project), projeto: t.project, conversas: [] };
    pasta.conversas.push(t);
    porProjeto.set(t.project, pasta);
  }
  const recente = (p: Pasta) => p.conversas.reduce((m, t) => (t.updatedAt > m ? t.updatedAt : m), '');
  const pastas = [...porProjeto.values()].sort((a, b) => recente(b).localeCompare(recente(a)));
  return [geral, ...pastas];
}

export const ChatThreadList: React.FC<ChatThreadListProps> = ({
  threads,
  activeThreadId,
  onSelectThread,
  onNewThread,
  projetos = [],
  estado = 'pronto',
}) => {
  const pastas = useMemo(() => pastasDasConversas(threads, projetos), [threads, projetos]);
  const [fechadas, setFechadas] = useState<Set<string>>(() => new Set());
  const [escolhendo, setEscolhendo] = useState(false);
  const ativa = threads.find((t) => t.id === activeThreadId);

  function alternar(chave: string) {
    setFechadas((f) => {
      const n = new Set(f);
      if (n.has(chave)) n.delete(chave);
      else n.add(chave);
      return n;
    });
  }

  return (
    <aside data-testid="chat-thread-list" aria-label="Lista de conversas do painel" className={c.lista}>
      <div className={c.listaTopo}>
        <span className={c.listaRotulo}>Conversas · {threads.length}</span>
        <button type="button" data-testid="chat-new-thread-btn" className={c.botaoSite} onClick={() => onNewThread()}>
          <span>Nova conversa</span>
          <span className={c.botaoSeta} aria-hidden="true">
            <ArrowUpRight size={14} />
          </span>
        </button>
        {projetos.length > 0 ? (
          escolhendo ? (
            <label className={c.seletorDeProjeto}>
              <span>Conversa sobre</span>
              <select
                autoFocus
                defaultValue=""
                onChange={(e) => {
                  if (!e.target.value) return;
                  setEscolhendo(false);
                  onNewThread(e.target.value);
                }}
                onBlur={() => setEscolhendo(false)}
                aria-label="Escolha o projeto da nova conversa"
              >
                <option value="" disabled>
                  escolha o projeto…
                </option>
                {projetos.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.nome}
                    {p.tipo === 'client' ? ' (cliente)' : ''}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <button type="button" className={c.botaoProjeto} onClick={() => setEscolhendo(true)} data-testid="chat-new-project-thread-btn">
              <Folder size={13} aria-hidden="true" /> Sobre um projeto
            </button>
          )
        ) : null}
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
        {pastas.map((pasta) => {
          if (pasta.conversas.length === 0 && !pasta.projeto) return null;
          const aberta = !fechadas.has(pasta.chave) || ativa?.project === pasta.projeto && !!pasta.projeto;
          return (
            <div key={pasta.chave} className={c.pasta}>
              <div className={c.pastaTopo}>
                <button type="button" className={c.pastaNome} onClick={() => alternar(pasta.chave)} aria-expanded={aberta}>
                  {aberta ? <ChevronDown size={13} aria-hidden="true" /> : <ChevronRight size={13} aria-hidden="true" />}
                  {pasta.projeto ? (aberta ? <FolderOpen size={13} aria-hidden="true" /> : <Folder size={13} aria-hidden="true" />) : <MessageSquare size={13} aria-hidden="true" />}
                  <span>{pasta.nome}</span>
                  <span className={c.pastaContagem}>{pasta.conversas.length}</span>
                </button>
                <button
                  type="button"
                  className={c.pastaNova}
                  onClick={() => onNewThread(pasta.projeto)}
                  aria-label={pasta.projeto ? `Nova conversa sobre ${pasta.nome}` : 'Nova conversa livre'}
                  title={pasta.projeto ? `Nova conversa sobre ${pasta.nome}` : 'Nova conversa livre'}
                >
                  <Plus size={13} />
                </button>
              </div>
              {aberta
                ? pasta.conversas.map((thread) => {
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
                            {typeof thread.spentUsd === 'number' ? <span className={c.conversaCusto}>US$ {thread.spentUsd.toFixed(2)}</span> : null}
                          </span>
                        ) : null}
                      </button>
                    );
                  })
                : null}
            </div>
          );
        })}
      </div>
    </aside>
  );
};
