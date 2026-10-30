import React from 'react';
import { PageHeader, rotuloDaTela } from '@painel/ui';
import { ProjectList } from '../../../features/projetos';

export const metadata = {
  title: 'Projetos e Demandas | Painel Sintetica',
  description: 'Visão consolidada de projetos, demandas e progresso agregado dos agentes.',
};

export default function ProjetosPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-lg)' }}>
      <PageHeader eyebrow={rotuloDaTela('projetos')} title="Projetos e demandas" description="Acompanhamento da saúde, conceitos e progresso agregado das iniciativas em execução." />

      <ProjectList />
    </div>
  );
}
