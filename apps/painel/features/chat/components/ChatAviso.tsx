'use client';

import React from 'react';
import { AlertCircle, Info, RefreshCw, X } from 'lucide-react';

interface ChatAvisoProps {
  tipo: 'info' | 'erro';
  texto: string;
  onTentarDeNovo?: () => void;
  onFechar?: () => void;
}

/** Faixa acima do campo de texto: resultado de uma ação, queda de conexão recuperada ou erro de envio. */
export const ChatAviso: React.FC<ChatAvisoProps> = ({ tipo, texto, onTentarDeNovo, onFechar }) => {
  const cor = tipo === 'erro' ? 'var(--danger, #f87171)' : 'var(--accent-hi, #c084fc)';
  return (
    <div
      data-testid="chat-aviso"
      data-tipo={tipo}
      role={tipo === 'erro' ? 'alert' : 'status'}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        margin: '0 16px 8px',
        padding: '8px 12px',
        borderRadius: 'var(--radius-sm, 10px)',
        border: `1px solid ${cor}`,
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        fontSize: '12px',
        color: 'var(--text-soft, #c9c9d1)',
      }}
    >
      {tipo === 'erro' ? <AlertCircle size={14} color={cor} /> : <Info size={14} color={cor} />}
      <span style={{ flex: 1 }}>{texto}</span>
      {onTentarDeNovo && (
        <button
          type="button"
          data-testid="chat-aviso-retry-btn"
          onClick={onTentarDeNovo}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            background: 'none',
            border: `1px solid ${cor}`,
            borderRadius: '6px',
            color: cor,
            cursor: 'pointer',
            padding: '2px 8px',
            fontSize: '12px',
          }}
        >
          <RefreshCw size={12} />
          Tentar de novo
        </button>
      )}
      {onFechar && (
        <button
          type="button"
          onClick={onFechar}
          aria-label="Fechar aviso"
          style={{ background: 'none', border: 'none', color: 'var(--text-muted, #8e8e93)', cursor: 'pointer', padding: '2px' }}
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
};
