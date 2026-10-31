'use client';

// Tela vazia do chat: o rosto do Vega em luz ao lado do título display, e as sugestões como linhas numeradas.
// As sugestões vivas vêm da API a cada conversa nova (GET chat/suggestions): "Agora no painel" sai do que o fluxo
// guardou (erros, travadas, revisão, comandos parados, follow-ups vencidos, execuções) e "Você costuma pedir" sai dos
// pedidos que você repete em conversas diferentes. Os três atalhos fixos continuam embaixo.
import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { VegaAoVivo } from '@painel/vega';
import { useResource } from '../../../lib/use-resource';
import { buscarSugestoesDoChat, type SugestaoDoChat } from '../lib/chat-api';
import c from '../chat.module.css';
import { rotuloDaTela } from '@painel/ui';

interface EmptyChatStateProps {
  onSelectPrompt: (prompt: string) => void;
  /** Nome do projeto, quando a conversa é sobre um projeto. */
  projeto?: string;
  /** Slug do projeto: as sugestões vivas ficam só sobre ele. */
  projetoSlug?: string;
}

interface Grupo {
  rotulo: string;
  vivo: boolean;
  itens: (SugestaoDoChat | { titulo: string; prompt: string; motivo?: string })[];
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

export const EmptyChatState: React.FC<EmptyChatStateProps> = ({ onSelectPrompt, projeto, projetoSlug }) => {
  const fixos = sugestoes(projeto).map((x) => ({ titulo: x.title, prompt: x.prompt }));
  const vivas = useResource({ load: (signal) => buscarSugestoesDoChat(projetoSlug, signal), key: projetoSlug ?? '' });
  const ja = new Set(fixos.map((x) => x.prompt));
  const unicas = (l: SugestaoDoChat[]) =>
    l.filter((x) => {
      if (ja.has(x.prompt)) return false;
      ja.add(x.prompt);
      return true;
    });
  const grupos: Grupo[] = [
    { rotulo: 'Agora no painel', vivo: true, itens: unicas(vivas.data?.acontecimentos ?? []) },
    { rotulo: 'Você costuma pedir', vivo: true, itens: unicas(vivas.data?.fluxos ?? []) },
    { rotulo: 'Atalhos', vivo: false, itens: fixos },
  ].filter((g) => g.itens.length > 0);
  let numero = 0;

  return (
    <div data-testid="empty-chat-state" className={c.vazio}>
      <div className={c.vazioRosto} aria-hidden="true">
        <img src="/painel/vega/nucleo-luzes-1280.webp" alt="" className={c.vazioLuz} />
        <VegaAoVivo tamanho={170} style={{ position: 'relative' }} />
      </div>

      <div>
        <p className={c.vazioEyebrow}>[{rotuloDaTela('chat')}]{projeto ? ` · ${projeto}` : ''}</p>
        <h2 className={c.vazioTitulo}>Vega</h2>
        <p className={c.vazioLead}>
          {projeto
            ? `Conversa sobre ${projeto}: o Vega responde com as tarefas, as execuções, o cliente, o Drive e o repositório deste projeto. Escreva o que quiser no campo abaixo ou comece por um atalho.`
            : 'Escreva o que quiser no campo abaixo: o Vega lê o painel inteiro, os clientes, o CRM, o Drive e os repositórios, e age com os agentes. Ou comece por um atalho.'}
        </p>

        {grupos.map((g) => (
          <section key={g.rotulo} className={`${c.grupoDeSugestoes} ${g.vivo ? c.grupoVivo : ''}`} aria-label={g.rotulo}>
            <p className={c.grupoRotulo}>
              {g.vivo ? <span className={c.grupoPulso} aria-hidden="true" /> : null}
              {g.rotulo}
            </p>
            <ul className={c.sugestoes}>
              {g.itens.map((item) => {
                const idx = numero++;
                return (
                  <li key={item.prompt} style={{ animationDelay: `${idx * 60}ms` }} className={g.vivo ? c.sugestaoViva : undefined}>
                    <button
                      type="button"
                      data-testid={`prompt-suggestion-${idx}`}
                      className={c.sugestao}
                      onClick={() => onSelectPrompt(item.prompt)}
                      title={item.motivo}
                    >
                      <span className={c.sugestaoNumero}>{String(idx + 1).padStart(2, '0')}</span>
                      <span className={c.sugestaoTitulo}>
                        {item.titulo}
                        {item.motivo ? <span className={c.sugestaoMotivo}>{item.motivo}</span> : null}
                      </span>
                      <ArrowUpRight size={16} className={c.sugestaoSeta} aria-hidden="true" />
                      <span className={c.sugestaoTexto}>{item.prompt}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};
