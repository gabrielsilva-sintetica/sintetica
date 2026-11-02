'use client';

// Estrutura visual do chat (3 colunas). Serve ao chat real (useChatReal) e à demonstração (ChatDemo): quem
// monta decide de onde vêm os dados; aqui só se desenha. Cabeçalho com o Vega vivo (rosto e fala do estado).
import React, { useEffect, useState } from 'react';
import { Activity, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { VegaAoVivo, VegaCarregando, VegaFala } from '@painel/vega';
import type {
  Atividade,
  AvisoDoChat,
  Carga,
  ChatMessage,
  ChatThread,
  PacketPreview,
  UsageMetrics,
} from './types';
import { ChatThreadList } from './components/ChatThreadList';
import { ChatMessageList } from './components/ChatMessageList';
import type { ProjetoDoChat } from './lib/chat-api';
import { ChatComposer } from './components/ChatComposer';
import { AgentActivityPanel } from './components/AgentActivityPanel';
import { PacketPreviewDrawer } from './components/PacketPreviewDrawer';
import { UsageChip } from './components/UsageChip';
import { ChatErrorState } from './components/ChatErrorState';
import { ChatAviso } from './components/ChatAviso';
import { CHAVES_DO_CHAT, useLembrado } from './lib/lembrar';
import c from './chat.module.css';
import { rotuloDaTela } from '@painel/ui';
import type { ExtrasDaMensagem } from './lib/anexos';

export interface ChatLayoutProps {
  /** Controles extras do cabeçalho (ex.: cenários da demonstração). */
  extraDoCabecalho?: React.ReactNode;
  threads: ChatThread[];
  estadoDasConversas?: Carga['estado'];
  ativaId: string | null;
  onSelecionar: (id: string) => void;
  onNova: (projeto?: string) => void;
  /** Projetos para "Sobre um projeto" e para as pastas da lista. */
  projetos?: ProjetoDoChat[];

  mensagens: ChatMessage[];
  historico?: Carga;
  onRecarregarHistorico?: () => void;
  /** Erro que impede o chat inteiro (ex.: API fora do ar). Troca a área central pelo estado de erro. */
  erroGeral?: { titulo: string; mensagem: string; onRetry: () => void } | null;
  transmitindo: boolean;
  aviso?: AvisoDoChat | null;
  onFecharAviso?: () => void;

  onEnviar: (texto: string, extras?: ExtrasDaMensagem) => void;
  onParar: () => void;
  onAprovar: (actionId: string) => Promise<void> | void;
  onRecusar: (actionId: string) => Promise<void> | void;

  atividade: Atividade;
  uso: UsageMetrics | null;

  onAbrirPacket: (codigo: string) => void;
  packet: PacketPreview | null;
  packetAberto: boolean;
  onFecharPacket: () => void;
  /** Etiqueta do indicador "gerando resposta" (camada e modelo). */
  etiquetaDoCarregando?: string;
}

export function ChatLayout(props: ChatLayoutProps) {
  const [atividadeAbertaNoCelular, setAtividadeAbertaNoCelular] = useState(false);
  const [listaAbertaNoCelular, setListaAbertaNoCelular] = useState(false);
  // Lateral esquerda e painel de trabalho se recolhem para dar espaço ao texto; o estado fica lembrado. No celular e
  // na tela média eles são gavetas por cima do chat (fecham no X, na cortina ou no Esc).
  const [listaRecolhida, setListaRecolhida] = useLembrado<boolean>(CHAVES_DO_CHAT.lista, false);
  const [atividadeRecolhida, setAtividadeRecolhida] = useLembrado<boolean>(CHAVES_DO_CHAT.atividade, false);
  const { atividade } = props;
  const emTelaMedia = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 1024px)').matches;
  const alternarAtividade = () => (emTelaMedia() ? setAtividadeAbertaNoCelular((v) => !v) : setAtividadeRecolhida((v) => !v));
  const fecharAtividade = () => (emTelaMedia() ? setAtividadeAbertaNoCelular(false) : setAtividadeRecolhida(true));
  useEffect(() => {
    if (!listaAbertaNoCelular && !atividadeAbertaNoCelular) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setListaAbertaNoCelular(false);
      setAtividadeAbertaNoCelular(false);
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [listaAbertaNoCelular, atividadeAbertaNoCelular]);
  const projetoAtivo = props.threads.find((t) => t.id === props.ativaId)?.project;
  const nomeDoProjetoAtivo = projetoAtivo ? (props.projetos?.find((p) => p.slug === projetoAtivo)?.nome ?? projetoAtivo) : undefined;

  return (
    <div data-testid="chat-page-root" className={c.raiz}>
      {/* Cabeçalho: o Vega vivo */}
      <header className={c.topo}>
        <div className={c.topoIdentidade}>
          <button
            type="button"
            className={`${c.botaoFino} ${c.soCelular}`}
            onClick={() => setListaAbertaNoCelular((v) => !v)}
            aria-label="Alternar lista de conversas"
          >
            <Menu size={16} />
          </button>
          <button
            type="button"
            className={`${c.botaoFino} ${c.soDesktop}`}
            data-testid="toggle-conversas-btn"
            onClick={() => setListaRecolhida((v) => !v)}
            aria-label={listaRecolhida ? 'Mostrar a lista de conversas' : 'Recolher a lista de conversas'}
            aria-expanded={!listaRecolhida}
          >
            {listaRecolhida ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
          <VegaAoVivo tamanho={40} />
          <div className={c.topoTexto}>
            <span className={c.topoRotulo}>[{rotuloDaTela('chat')}]</span>
            <h1 className={c.topoTitulo}>Vega</h1>
            <span className={c.topoFala}>
              <VegaFala />
            </span>
          </div>
        </div>

        <div className={c.topoAcoes}>
          {props.extraDoCabecalho}
          <UsageChip usage={props.uso} />
          <button
            type="button"
            className={c.botaoFino}
            data-testid="toggle-activity-panel-btn"
            onClick={alternarAtividade}
            aria-label="Mostrar ou recolher o painel Trabalho do Vega"
          >
            <Activity size={14} color="var(--accent-hi)" />
            <span className={c.rotuloDoBotao}>Atividade</span>
          </button>
        </div>
      </header>

      {/* Área principal (3 colunas no desktop) */}
      <div className={c.corpo}>
        <div className={`${c.conversas} ${listaAbertaNoCelular ? c.conversasAbertas : ''} ${listaRecolhida ? c.conversasRecolhidas : ''}`} data-recolhida={listaRecolhida ? 'sim' : 'nao'}>
          <ChatThreadList
            threads={props.threads}
            activeThreadId={props.ativaId}
            estado={props.estadoDasConversas}
            onSelectThread={(id) => {
              setListaAbertaNoCelular(false);
              props.onSelecionar(id);
            }}
            onNewThread={(projeto) => {
              setListaAbertaNoCelular(false);
              props.onNova(projeto);
            }}
            projetos={props.projetos}
            onRecolher={() => (window.matchMedia('(max-width: 768px)').matches ? setListaAbertaNoCelular(false) : setListaRecolhida(true))}
          />
        </div>
        {listaAbertaNoCelular ? <button type="button" className={`${c.cortina} ${c.cortinaLista}`} aria-label="Fechar a lista de conversas" onClick={() => setListaAbertaNoCelular(false)} /> : null}
        {atividadeAbertaNoCelular ? <button type="button" className={`${c.cortina} ${c.cortinaAtividade}`} aria-label="Fechar o painel Trabalho do Vega" onClick={() => setAtividadeAbertaNoCelular(false)} /> : null}

        <main role="main" className={c.centro}>
          {props.erroGeral ? (
            <ChatErrorState
              titulo={props.erroGeral.titulo}
              mensagem={props.erroGeral.mensagem}
              onRetry={props.erroGeral.onRetry}
            />
          ) : props.historico?.estado === 'carregando' ? (
            <div data-testid="chat-history-loading" className={c.carregandoConversa}>
              <VegaCarregando tamanho={44} mensagem="Vega abrindo a conversa…" />
              <span aria-hidden="true">abrindo a conversa…</span>
            </div>
          ) : props.historico?.estado === 'erro' ? (
            <ChatErrorState
              titulo="Não consegui abrir esta conversa"
              mensagem={props.historico.erro ?? 'A API não respondeu.'}
              onRetry={() => props.onRecarregarHistorico?.()}
            />
          ) : (
            <ChatMessageList
              projeto={nomeDoProjetoAtivo}
              projetoSlug={projetoAtivo}
              messages={props.mensagens}
              isStreaming={props.transmitindo}
              etiquetaDoCarregando={props.etiquetaDoCarregando}
              onSelectPrompt={props.onEnviar}
              onApproveConfirmation={props.onAprovar}
              onRejectConfirmation={props.onRecusar}
              onOpenPacket={props.onAbrirPacket}
            />
          )}

          {props.aviso && (
            <ChatAviso
              tipo={props.aviso.tipo}
              texto={props.aviso.texto}
              onTentarDeNovo={props.aviso.tentarDeNovo}
              onFechar={props.onFecharAviso}
            />
          )}

          <div className={c.rodapeCompositor}>
            <ChatComposer
              onSendMessage={props.onEnviar}
              onStopStreaming={props.onParar}
              isStreaming={props.transmitindo}
              disabled={!!props.erroGeral}
            />
          </div>
        </main>

        <div className={`${c.atividade} ${atividadeAbertaNoCelular ? c.atividadeAberta : ''} ${atividadeRecolhida ? c.atividadeRecolhida : ''}`} data-recolhida={atividadeRecolhida ? 'sim' : 'nao'}>
          <AgentActivityPanel
            currentLayer={atividade.layer}
            currentModel={atividade.model || props.uso?.model || ''}
            currentEffort={atividade.effort}
            isThinking={atividade.pensando}
            delegated={atividade.delegated}
            activeAgent={atividade.roteamento.ativo}
            lastDispatchedAgent={atividade.roteamento.ultimo}
            isDispatching={atividade.roteamento.despachando}
            tools={atividade.tools}
            onOpenPacket={props.onAbrirPacket}
            onFechar={fecharAtividade}
          />
        </div>
      </div>

      <PacketPreviewDrawer
        packet={props.packet}
        isOpen={props.packetAberto}
        onClose={props.onFecharPacket}
        onOpenTask={() => props.onFecharPacket()}
      />
    </div>
  );
}
