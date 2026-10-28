'use client';

import React from 'react';
import { useDadosDeDemonstracao } from '../../lib/use-demo';

/**
 * Faixa fixa no topo de todas as telas do painel enquanto houver dado de exemplo:
 * chave NEXT_PUBLIC_PAINEL_DEMO=1 (ou ?demo=1 fora de produção) ou resposta do BFF marcada com X-Painel-Mock.
 * Fora da demonstração não renderiza nada.
 */
export function DemoBanner() {
  const ativo = useDadosDeDemonstracao();
  if (!ativo) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="faixa-demonstracao"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 30,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        padding: '6px 12px',
        marginBottom: 'var(--pad-md)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--warm)',
        background: 'var(--bg-card)',
        color: 'var(--warm)',
        fontSize: '12px',
        fontWeight: 700,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
      }}
    >
      Dados de demonstração
      <span style={{ fontWeight: 400, letterSpacing: 'normal', textTransform: 'none', color: 'var(--text-soft)' }}>
        — o que aparece aqui é exemplo, não vem da API.
      </span>
    </div>
  );
}
