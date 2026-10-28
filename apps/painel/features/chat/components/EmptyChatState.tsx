'use client';

// Tela vazia do chat: o rosto do Vega em luz ao lado do título display, e as sugestões como linhas numeradas.
import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { VegaAoVivo } from '@painel/vega';
import c from '../chat.module.css';

interface EmptyChatStateProps {
  onSelectPrompt: (prompt: string) => void;
}

const SUGESTOES = [
  {
    title: 'Despacho de packet',
    prompt: 'Consulte os projetos e prepare o despacho do packet de rotas da API Rust para o Cursor Cloud Agent.',
  },
  {
    title: 'Auditoria de agentes',
    prompt: 'Verifique o estado das contas de IA e das execuções ao vivo do Grok Bot.',
  },
  {
    title: 'Conteúdo suspeito',
    prompt: 'Demonstre a resposta segura ao encontrar um conteúdo potencialmente hostil.',
  },
];

export const EmptyChatState: React.FC<EmptyChatStateProps> = ({ onSelectPrompt }) => {
  return (
    <div data-testid="empty-chat-state" className={c.vazio}>
      <div className={c.vazioRosto} aria-hidden="true">
        <img src="/painel/vega/nucleo-luzes-1280.webp" alt="" className={c.vazioLuz} />
        <VegaAoVivo tamanho={170} style={{ position: 'relative' }} />
      </div>

      <div>
        <p className={c.vazioEyebrow}>[03 / Conversa]</p>
        <h2 className={c.vazioTitulo}>Vega</h2>
        <p className={c.vazioLead}>
          O agente do painel A2A da Sintetica. Lê os eventos, roteia o trabalho entre Claude Code, Antigravity, Grok,
          Cursor e Colab, e chama você quando precisa de uma decisão.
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
