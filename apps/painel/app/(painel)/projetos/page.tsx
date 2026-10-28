import React from 'react';
import { ProjectList } from '../../../features/projetos';

export const metadata = {
  title: 'Projetos e Demandas | Painel Sintetica',
  description: 'Visão consolidada de projetos, demandas e progresso agregado dos agentes.',
};

export default function ProjetosPage() {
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
          Projetos e Demandas
        </h1>
        <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)' }}>
          Acompanhamento da saúde, conceitos e progresso agregado das iniciativas em execução.
        </p>
      </div>

      <ProjectList />
    </div>
  );
}
