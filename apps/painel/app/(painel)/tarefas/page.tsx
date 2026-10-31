import React from 'react';
import { PageHeader, rotuloDaTela } from '@painel/ui';
import { TaskManager } from '../../../features/tarefas';

export const metadata = {
  title: 'Tarefas e Kanban | Painel Sintetica',
  description: 'Quadro interativo, lista densa e linha do tempo das tarefas operacionais dos agentes.',
};

export default function TarefasPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-lg)' }}>
      <PageHeader eyebrow={rotuloDaTela('tarefas')} title="Tarefas" description="Quadro kanban ao vivo, lista compacta e linha do tempo com confirmação de ações de disparo." />

      <TaskManager />
    </div>
  );
}
