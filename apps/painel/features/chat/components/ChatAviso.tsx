'use client';

import React from 'react';
import { RefreshCw, X } from 'lucide-react';
import c from '../chat.module.css';

interface ChatAvisoProps {
  tipo: 'info' | 'erro';
  texto: string;
  onTentarDeNovo?: () => void;
  onFechar?: () => void;
}

/** Faixa acima do campo de texto, como uma linha de sistema do site: rótulo mono com ponto de luz, texto e ações. */
export const ChatAviso: React.FC<ChatAvisoProps> = ({ tipo, texto, onTentarDeNovo, onFechar }) => {
  return (
    <div
      data-testid="chat-aviso"
      data-tipo={tipo}
      role={tipo === 'erro' ? 'alert' : 'status'}
      className={`${c.aviso} ${tipo === 'erro' ? c.avisoErro : ''}`}
    >
      <span className={c.avisoRotulo}>
        <span className={c.avisoPonto} aria-hidden="true" />
        {tipo === 'erro' ? 'Erro' : 'Aviso'}
      </span>
      <span className={c.avisoTexto}>{texto}</span>
      {onTentarDeNovo && (
        <button type="button" data-testid="chat-aviso-retry-btn" className={c.avisoBotao} onClick={onTentarDeNovo}>
          <RefreshCw size={12} />
          Tentar de novo
        </button>
      )}
      {onFechar && (
        <button type="button" className={c.avisoFechar} onClick={onFechar} aria-label="Fechar aviso">
          <X size={14} />
        </button>
      )}
    </div>
  );
};
