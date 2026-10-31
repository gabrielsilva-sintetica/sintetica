import React from 'react';
import { PageHeader, rotuloDaTela } from '@painel/ui';
import { AgentManager } from '../../../features/agentes';

export const metadata = {
  title: 'Agentes e Contas | Painel Sintetica',
  description: 'Monitoramento em tempo real dos agentes conectados e rodízio de contas de IA.',
};

export default function AgentesPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-lg)' }}>
      <PageHeader
        eyebrow={rotuloDaTela('agentes', 'Agentes')}
        title="Agentes e contas"
        description="Pulso em tempo real dos agentes em execução, batimento, auditoria contínua e limites de taxa."
      />

      <AgentManager />
    </div>
  );
}
