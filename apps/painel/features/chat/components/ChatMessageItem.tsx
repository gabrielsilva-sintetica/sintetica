'use client';

// Mensagem do chat: o Vega fala sem balão, com o rosto e um filete roxo; quem fala com ele aparece em vidro.
import React from 'react';
import { ChatMessage } from '../types';
import { SafeMarkdown } from '../lib/safe-markdown';
import { ConfirmationCard } from './ConfirmationCard';
import { ExecucoesDoVega } from './ExecucoesDoVega';
import { User, FileCode, AlertCircle, FileText } from 'lucide-react';
import { VegaMarca } from '@painel/vega';
import { BotaoOuvir, useFalando } from '../../../components/voz/Voz';
import { ehImagem, tamanhoLegivel } from '../lib/anexos';
import c from '../chat.module.css';

interface ChatMessageItemProps {
  message: ChatMessage;
  onApproveConfirmation?: (actionId: string) => Promise<void> | void;
  onRejectConfirmation?: (actionId: string) => Promise<void> | void;
  onOpenPacket?: (packetCode: string) => void;
}

const ChatMessageItemBase: React.FC<ChatMessageItemProps> = ({
  message,
  onApproveConfirmation,
  onRejectConfirmation,
  onOpenPacket,
}) => {
  const isUser = message.role === 'user';
  const falandoId = useFalando();

  return (
    <div data-testid={`chat-message-${message.id}`} className={`${c.mensagem} ${isUser ? c.mensagemVoce : c.mensagemVega}`}>
      <div className={c.mensagemLinha}>
        {isUser ? (
          <div className={c.rostoVoce} aria-hidden="true">
            <User size={15} />
          </div>
        ) : (
          <div className={c.rostoVega} aria-hidden="true">
            <VegaMarca tamanho={22} decorativo brilho={false} />
          </div>
        )}

        <div className={c.mensagemConteudo}>
          <div className={c.mensagemCabecalho}>
            <span className={c.autor}>{isUser ? 'Você' : 'Vega'}</span>
            {!isUser && message.layer ? <span className={c.camada}>{message.layer}</span> : null}
            <span className={c.hora}>
              {new Date(message.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </span>
            {!isUser && message.status !== 'streaming' && message.status !== 'sending' ? (
              <BotaoOuvir id={message.id} texto={message.content} falandoId={falandoId} />
            ) : null}
          </div>

          {!isUser && (
            <ExecucoesDoVega
              tools={message.toolCalls}
              subagentes={message.subagentes}
              aoVivo={message.status === 'streaming' || message.status === 'sending'}
            />
          )}

          {message.anexos?.length ? (
            <div className={c.anexosDaMensagem} data-testid="chat-message-anexos">
              {message.anexos.map((a) =>
                ehImagem(a.tipo) ? (
                  <a key={a.url} className={c.anexoImagem} href={a.url} target="_blank" rel="noreferrer" title={a.nome}>
                    <img src={a.url} alt={a.nome} loading="lazy" />
                  </a>
                ) : (
                  <a key={a.url} className={c.anexoArquivo} href={a.url} target="_blank" rel="noreferrer">
                    <FileText size={15} />
                    <span>{a.nome}</span>
                    {a.tamanho ? <span className={c.anexoDetalhe}>{tamanhoLegivel(a.tamanho)}</span> : null}
                  </a>
                ),
              )}
            </div>
          ) : null}

          {message.content.trim() !== '' && (
            <div data-testid="chat-message-body" className={isUser ? c.textoVoce : c.textoVega}>
              <SafeMarkdown content={message.content} />
            </div>
          )}

          {message.packet && (
            <div className={c.packet}>
              <FileCode size={14} color="var(--accent-hi)" />
              <span>
                {message.packet.code} ({message.packet.title})
              </span>
              <button
                type="button"
                data-testid="message-open-packet-btn"
                className={c.packetBotao}
                onClick={() => onOpenPacket?.(message.packet!.code)}
              >
                Ver packet
              </button>
            </div>
          )}

          {message.confirmation && onApproveConfirmation && onRejectConfirmation && (
            <ConfirmationCard
              confirmation={message.confirmation}
              onApprove={onApproveConfirmation}
              onReject={onRejectConfirmation}
            />
          )}

          {message.status === 'error' && (
            <div className={c.erroMensagem}>
              <AlertCircle size={14} />
              <span>{message.error || 'Erro na transmissão do agente.'}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/** Memorizada: com a resposta chegando, só a mensagem que mudou é redesenhada (as outras mantêm o mesmo objeto). */
export const ChatMessageItem = React.memo(ChatMessageItemBase);
