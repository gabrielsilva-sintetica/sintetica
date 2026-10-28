'use client';

import React, { useEffect } from 'react';
import { ErrorState } from '@painel/ui';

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
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        width: '100%',
        padding: 'var(--pad-lg)',
      }}
    >
      <div style={{ maxWidth: '540px', width: '100%' }}>
        <ErrorState
          title="Falha no carregamento do painel"
          message="Não foi possível sincronizar o estado da interface com a API dos agentes. O incidente foi registrado para o operador."
          code={error.digest || 'ERR_PAINEL_RENDER'}
          onRetry={reset}
          retryLabel="Tentar de novo"
        />
      </div>
    </div>
  );
}
