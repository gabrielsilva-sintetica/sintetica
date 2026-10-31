'use client';

// Chat ligado à API de verdade (via BFF). Sem fixture: sem API, mostra erro com "Tentar de novo".
import React, { useEffect, useRef } from 'react';
import { ChatLayout } from './ChatLayout';
import { useChatReal } from './useChatReal';
import { useVegaDoChat } from '../../components/vega/useVegaDoChat';
import { useResource } from '../../lib/use-resource';
import { listarProjetosDoChat } from './lib/chat-api';
import { usePreferenciasDeVoz } from '../../components/voz/Voz';
import { falar } from '../../lib/voz';
import { BotaoDoEdwin } from '../edwin/EdwinFlutuante';

const NOME_DA_CAMADA = { scout: 'Scout', worker: 'Worker', manager: 'Manager' } as const;

export default function ChatReal() {
  // Projetos para "Sobre um projeto", para as pastas e para o contexto que vai ao Vega nas conversas de projeto.
  const projetos = useResource({ load: (signal: AbortSignal) => listarProjetosDoChat(signal) });
  const c = useChatReal({ nomeDoProjeto: (slug) => projetos.data?.find((p) => p.slug === slug)?.nome });
  // O Vega do layout acompanha o turno: pensa, roteia, conclui ou mostra o erro.
  useVegaDoChat({
    transmitindo: c.transmitindo,
    despachando: c.atividade.roteamento.despachando,
    comErro: c.aviso?.tipo === 'erro' || c.conversas.estado === 'erro',
  });
  // "Voz ligada": quando o turno termina bem, o Vega lê a resposta em voz alta. Não lê se o Gabriel interrompeu
  // a resposta nem se trocou de conversa no meio do turno.
  const voz = usePreferenciasDeVoz();
  const turnoEm = useRef<string | null>(null);
  const interrompeu = useRef(false);
  useEffect(() => {
    if (c.transmitindo) {
      turnoEm.current ??= c.ativaId;
      return;
    }
    const em = turnoEm.current;
    turnoEm.current = null;
    if (!em || em !== c.ativaId || interrompeu.current || !voz.lerTudo) {
      interrompeu.current = false;
      return;
    }
    const ultima = [...c.mensagens].reverse().find((m) => m.role === 'assistant');
    if (ultima && ultima.status !== 'error' && ultima.content.trim()) falar(ultima.id, ultima.content);
  }, [c.transmitindo, c.ativaId, c.mensagens, voz.lerTudo]);

  // /chat?thread=<id> (links do Edwin, das rotinas e dos botões do Vega) abre aquela conversa assim que a lista chega.
  const pedidaPelaUrl = useRef<string | null>(
    typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('thread'),
  );
  useEffect(() => {
    const id = pedidaPelaUrl.current;
    if (!id || c.conversas.estado !== 'pronto') return;
    pedidaPelaUrl.current = null;
    if (c.ativaId !== id && c.threads.some((t) => t.id === id)) c.selecionar(id);
  }, [c.conversas.estado, c.threads, c.ativaId, c.selecionar]);

  const etiqueta = `${NOME_DA_CAMADA[c.atividade.layer]}${c.atividade.model ? ` (${c.atividade.model})` : ''}`;

  return (
    <ChatLayout
      threads={c.threads}
      estadoDasConversas={c.conversas.estado}
      ativaId={c.ativaId}
      onSelecionar={c.selecionar}
      onNova={c.novaConversa}
      extraDoCabecalho={<BotaoDoEdwin origem="chat" projeto={c.threads.find((t) => t.id === c.ativaId)?.project ?? null} rotulo="Edwin" />}
      projetos={projetos.data ?? []}
      mensagens={c.mensagens}
      historico={c.conversas.estado === 'carregando' ? { estado: 'carregando', erro: null } : c.historico}
      onRecarregarHistorico={c.recarregarHistorico}
      erroGeral={
        c.conversas.estado === 'erro'
          ? {
              titulo: 'Não consegui falar com a API do painel',
              mensagem: c.conversas.erro ?? 'A API não respondeu.',
              onRetry: c.recarregarConversas,
            }
          : null
      }
      transmitindo={c.transmitindo}
      aviso={c.aviso}
      onFecharAviso={c.fecharAviso}
      onEnviar={(texto, extras) => void c.enviar(texto, extras)}
      onParar={() => {
        interrompeu.current = true;
        c.parar();
      }}
      onAprovar={c.aprovar}
      onRecusar={c.recusar}
      atividade={c.atividade}
      uso={c.uso}
      onAbrirPacket={(codigo) => void c.abrirPacket(codigo)}
      packet={c.packet}
      packetAberto={c.packetAberto}
      onFecharPacket={c.fecharPacket}
      etiquetaDoCarregando={etiqueta}
    />
  );
}
