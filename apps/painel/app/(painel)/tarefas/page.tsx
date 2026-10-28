import React from 'react';
import { TaskManager } from '../../../features/tarefas';

export const metadata = {
  title: 'Tarefas e Kanban | Painel Sintetica',
  description: 'Quadro interativo, lista densa e linha do tempo das tarefas operacionais dos agentes.',
};

export default function TarefasPage() {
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
          Tarefas e Operação
        </h1>
        <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)' }}>
          Quadro kanban ao vivo, lista compacta e linha do tempo com confirmação de ações de disparo.
        </p>
      </div>

      <TaskManager />
    </div>
  );
}
