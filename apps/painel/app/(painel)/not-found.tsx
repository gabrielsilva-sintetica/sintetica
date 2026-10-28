'use client';

import React from 'react';
import { EmptyState, Button } from '@painel/ui';
import { ArrowLeft } from 'lucide-react';

export default function PainelNotFound() {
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
      <div style={{ maxWidth: '520px', width: '100%' }}>
        <EmptyState
          type="sem-resultados"
          title="Recurso ou rota não encontrada"
          description="A página ou módulo solicitado não existe ou ainda não foi liberado no painel da Sintetica."
          actionLabel="Voltar ao Centro de comando"
          onAction={() => {
            window.location.href = '/';
          }}
        />
      </div>
    </div>
  );
}
