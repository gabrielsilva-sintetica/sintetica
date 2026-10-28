'use client';

import React from 'react';
import { VegaMascara } from '@painel/vega';

interface ChatLoadingStateProps {
  /** Ex.: "Manager (claude-opus-5-5)". Sem isto, só o nome do Vega. */
  etiqueta?: string;
}

export const ChatLoadingState: React.FC<ChatLoadingStateProps> = ({ etiqueta }) => {
  return (
    <div
      data-testid="chat-loading-state"
      role="status"
      aria-label="Vega gerando resposta..."
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        padding: '16px',
        borderRadius: 'var(--radius-sm, 10px)',
        backgroundColor: 'var(--bg-card, #111114)',
        border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
        maxWidth: '85%',
        margin: '12px 0',
      }}
    >
      {/* A máscara do Vega no carregando (contrato 10; o contêiner já é o status com rótulo, a máscara é decorativa). */}
      <div style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <VegaMascara tamanho={32} decorativo animado />
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--text-primary, #fff)' }}>
            VEGA
          </span>
          {etiqueta ? (
            <span style={{ fontSize: '11px', color: 'var(--accent-hi, #c084fc)' }}>{etiqueta}</span>
          ) : null}
          <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
            pensando e consultando as ferramentas…
          </span>
        </div>

        {/* Linhas de Skeleton animadas */}
        <div
          style={{
            height: '12px',
            width: '85%',
            borderRadius: '4px',
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            animation: 'pulse 1.5s infinite',
          }}
        />
        <div
          style={{
            height: '12px',
            width: '65%',
            borderRadius: '4px',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            animation: 'pulse 1.5s infinite 0.2s',
          }}
        />
      </div>
    </div>
  );
};
