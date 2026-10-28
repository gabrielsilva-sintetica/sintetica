'use client';

// Erro de tela: a garra do Vega cai; "Pegar a garra" tenta de novo (reset do limite de erro do Next).
import React, { useEffect } from 'react';
import { SynthesisCanvas } from '@painel/ui';
import { VegaGarraCaida, VegaMarca } from '@painel/vega';

export default function PainelError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log seguro interno sem vazar dados sensíveis
    console.error('Painel runtime error caught by error boundary:', error.message);
  }, [error]);

  return (
    <div
      role="alert"
      className="s-palco-canvas"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--pad-md)',
        minHeight: '60vh',
        width: '100%',
        padding: 'var(--pad-lg)',
        textAlign: 'center',
      }}
    >
      <div className="s-palco-canvas__fundo">
        <SynthesisCanvas />
      </div>
      <VegaMarca modo="garra" estado="erro" tamanho={120} decorativo />
      <h1 className="s-page-title" style={{ fontSize: 'var(--step-3)' }}>
        A tela caiu
      </h1>
      <p className="s-page-lead" style={{ margin: 0 }}>
        Não consegui montar esta tela com os dados da API. Código: <code>{error.digest || 'ERR_PAINEL_RENDER'}</code>
      </p>
      <div style={{ width: '100%', maxWidth: '540px' }}>
        <VegaGarraCaida resumo="Erro ao montar a tela." onPegar={reset} />
      </div>
    </div>
  );
}
