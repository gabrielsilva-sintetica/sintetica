'use client';

import React from 'react';
import { Project } from './types';
import { Card, StatusDot } from '@painel/ui';
import { Layers } from 'lucide-react';
import estilos from './projetos.module.css';

export interface ProjectCardProps {
  project: Project;
  onClick?: () => void;
  selected?: boolean;
}

const RAIO = 30;
const VOLTA = 2 * Math.PI * RAIO;

/** Saúde em anel: o progresso agregado corre no anel, na cor da saúde do projeto. */
function AnelDeSaude({ progresso, saude }: { progresso: number; saude: Project['health'] }) {
  return (
    <div className={estilos.anel} data-saude={saude ?? 'healthy'} aria-hidden="true">
      <svg viewBox="0 0 72 72" width="72" height="72">
        <circle cx="36" cy="36" r={RAIO} className={estilos.anelFundo} />
        <circle
          cx="36"
          cy="36"
          r={RAIO}
          className={estilos.anelLuz}
          strokeDasharray={VOLTA}
          strokeDashoffset={VOLTA * (1 - Math.min(100, Math.max(0, progresso)) / 100)}
        />
      </svg>
      <span className={estilos.anelValor}>{progresso}%</span>
    </div>
  );
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onClick, selected }) => {
  const healthVariant: 'danger' | 'accent' | 'ok' =
    project.health === 'critical' ? 'danger' : project.health === 'warning' ? 'accent' : 'ok';
  const healthLabel =
    project.health === 'critical' ? 'Crítico' : project.health === 'warning' ? 'Atenção' : 'Saudável';

  const progressVal = project.progress ?? 0;

  return (
    <Card
      glass
      tabIndex={0}
      role="button"
      aria-label={`Projeto ${project.name}, saúde ${healthLabel}, progresso ${progressVal}%`}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={`s-quadro ${estilos.cartao}`}
      data-saude={project.health ?? 'healthy'}
      data-selecionado={selected ? '' : undefined}
    >
      <div className={estilos.cartaoTopo}>
        <AnelDeSaude progresso={progressVal} saude={project.health} />
        <div className={estilos.cartaoNome}>
          <span className={estilos.slug}>
            <StatusDot status={healthVariant} pulse={project.health !== 'healthy'} />
            {project.slug}
          </span>
          <h3 className={estilos.nome}>{project.name}</h3>
          <span className={estilos.tipo}>
            {project.kind === 'internal' ? 'Interno' : project.kind === 'product' ? 'Produto' : 'Cliente'}
          </span>
        </div>
      </div>

      {project.summary && <p className={estilos.resumo}>{project.summary}</p>}

      <div className={estilos.rodape}>
        <span>
          <Layers size={13} aria-hidden="true" />
          {project.completed_demands ?? 0}/{project.total_demands ?? 0} demandas
        </span>
        <span className={estilos.saude}>{healthLabel}</span>
      </div>
    </Card>
  );
};
