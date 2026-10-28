import React from 'react';
import { AgentManager } from '../../../features/agentes';

export const metadata = {
  title: 'Agentes e Contas | Painel Sintetica',
  description: 'Monitoramento em tempo real dos agentes conectados e rodízio de contas de IA.',
};

export default function AgentesPage() {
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
          Agentes e Rodízio de Contas
        </h1>
        <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)' }}>
          Pulso em tempo real dos agentes em execução, batimento, auditoria contínua e limites de taxa.
        </p>
      </div>

      <AgentManager />
    </div>
  );
}
