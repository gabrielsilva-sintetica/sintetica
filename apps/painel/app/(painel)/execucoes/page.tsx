import React from 'react';
import { PageHeader, rotuloDaTela } from '@painel/ui';
import { ExecutionManager } from '../../../features/execucoes';

export const metadata = {
  title: 'Execuções e Eventos | Painel Sintetica',
  description: 'Fluxo em tempo real de eventos operacionais, detalhes de progresso e auditoria dos agentes.',
};

export default function ExecucoesPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-lg)' }}>
      <PageHeader eyebrow={rotuloDaTela('execucoes')} title="Execuções e eventos" description="Fluxo ao vivo dos eventos dos agentes, detalhe do progresso de cada execução e veredito da auditoria." />

      <ExecutionManager />
    </div>
  );
}
