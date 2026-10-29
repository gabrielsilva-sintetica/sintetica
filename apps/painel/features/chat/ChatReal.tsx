'use client';

// Chat ligado à API de verdade (via BFF). Sem fixture: sem API, mostra erro com "Tentar de novo".
import React from 'react';
import { ChatLayout } from './ChatLayout';
import { useChatReal } from './useChatReal';
import { useVegaDoChat } from '../../components/vega/useVegaDoChat';
import { useResource } from '../../lib/use-resource';
import { listarProjetosDoChat } from './lib/chat-api';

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
  const etiqueta = `${NOME_DA_CAMADA[c.atividade.layer]}${c.atividade.model ? ` (${c.atividade.model})` : ''}`;

  return (
    <ChatLayout
      threads={c.threads}
      estadoDasConversas={c.conversas.estado}
      ativaId={c.ativaId}
      onSelecionar={c.selecionar}
      onNova={c.novaConversa}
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
      onEnviar={(texto) => void c.enviar(texto)}
      onParar={c.parar}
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
