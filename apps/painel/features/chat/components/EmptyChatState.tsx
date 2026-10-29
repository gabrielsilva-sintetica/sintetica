'use client';

// Tela vazia do chat: o rosto do Vega em luz ao lado do título display, e as sugestões como linhas numeradas.
import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { VegaAoVivo } from '@painel/vega';
import c from '../chat.module.css';

interface EmptyChatStateProps {
  onSelectPrompt: (prompt: string) => void;
  /** Nome do projeto, quando a conversa é sobre um projeto. */
  projeto?: string;
}

/** Atalhos para começar; a conversa é livre (o campo abaixo aceita qualquer pedido). */
function sugestoes(projeto?: string) {
  if (projeto) {
    return [
      { title: `Estado de ${projeto}`, prompt: `Me dê o estado atual do projeto ${projeto}: o que foi entregue, o que está em execução e o que está parado.` },
      { title: 'Riscos e bloqueios', prompt: `Quais são os riscos e os bloqueios de ${projeto} agora, e o que você sugere fazer com cada um?` },
      { title: 'Próximos passos', prompt: `Monte os próximos passos de ${projeto} para esta semana e crie as tarefas que faltam no painel.` },
    ];
  }
  return [
    { title: 'Resumo do dia', prompt: 'Me dê o resumo de hoje no painel: o que andou, o que travou e o que precisa de mim.' },
    { title: 'Clientes', prompt: 'Passe pela Carteira e me diga o que cada cliente precisa de mim esta semana.' },
    { title: 'CRM', prompt: 'Revise a esteira do CRM e me diga os próximos passos dos negócios mais quentes.' },
  ];
}

export const EmptyChatState: React.FC<EmptyChatStateProps> = ({ onSelectPrompt, projeto }) => {
  const SUGESTOES = sugestoes(projeto);
  return (
    <div data-testid="empty-chat-state" className={c.vazio}>
      <div className={c.vazioRosto} aria-hidden="true">
        <img src="/painel/vega/nucleo-luzes-1280.webp" alt="" className={c.vazioLuz} />
        <VegaAoVivo tamanho={170} style={{ position: 'relative' }} />
      </div>

      <div>
        <p className={c.vazioEyebrow}>[03 / Conversa]{projeto ? ` · ${projeto}` : ''}</p>
        <h2 className={c.vazioTitulo}>Vega</h2>
        <p className={c.vazioLead}>
          {projeto
            ? `Conversa sobre ${projeto}: o Vega responde com as tarefas, as execuções, o cliente, o Drive e o repositório deste projeto. Escreva o que quiser no campo abaixo ou comece por um atalho.`
            : 'Escreva o que quiser no campo abaixo: o Vega lê o painel inteiro, os clientes, o CRM, o Drive e os repositórios, e age com os agentes. Ou comece por um atalho.'}
        </p>

        <ul className={c.sugestoes}>
          {SUGESTOES.map((item, idx) => (
            <li key={item.title}>
              <button
                type="button"
                data-testid={`prompt-suggestion-${idx}`}
                className={c.sugestao}
                onClick={() => onSelectPrompt(item.prompt)}
              >
                <span className={c.sugestaoNumero}>{String(idx + 1).padStart(2, '0')}</span>
                <span className={c.sugestaoTitulo}>{item.title}</span>
                <ArrowUpRight size={16} className={c.sugestaoSeta} aria-hidden="true" />
                <span className={c.sugestaoTexto}>{item.prompt}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
