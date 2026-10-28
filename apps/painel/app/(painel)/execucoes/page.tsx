import React from 'react';
import { ExecutionManager } from '../../../features/execucoes';

export const metadata = {
  title: 'Execuções e Eventos | Painel Sintetica',
  description: 'Fluxo em tempo real de eventos operacionais, detalhes de progresso e auditoria dos agentes.',
};

export default function ExecucoesPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-lg)' }}>
      <div>
        <h1
          style={{
            fontSize: 'var(--step-2)',
            fontWeight: 700,
            letterSpacing: '-0.02em',
            color: 'var(--text-primary)',
            marginBottom: '4px',
          }}
        >
          Execuções e Eventos ao Vivo
        </h1>
        <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)' }}>
          Transmissão contínua Server-Sent Events (SSE), detalhamento de progresso e achados de auditoria sentinela.
        </p>
      </div>

      <ExecutionManager />
    </div>
  );
}
