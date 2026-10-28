'use client';

// Carregando de qualquer tela do painel: a máscara do Vega pensando (contrato 09 §4: carregando desenhado).
import React from 'react';
import { DotField, Skeleton } from '@painel/ui';
import { VegaCarregando } from '@painel/vega';

export default function PainelLoading() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-lg)', width: '100%' }}>
      <div
        className="s-palco-canvas"
        style={{
          display: 'grid',
          placeItems: 'center',
          minHeight: '38vh',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid rgba(168, 85, 247, 0.18)',
          background: 'radial-gradient(ellipse at 50% 45%, rgba(168, 85, 247, 0.16), transparent 65%), #050507',
        }}
      >
        <div className="s-palco-canvas__fundo">
          <DotField spacing={22} />
        </div>
        <VegaCarregando tamanho={56} mensagem="Vega preparando a tela…" />
      </div>
      <div className="s-kpi-grid">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} width="100%" height="120px" borderRadius="var(--radius-lg)" />
        ))}
      </div>
    </div>
  );
}
