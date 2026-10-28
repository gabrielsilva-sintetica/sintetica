'use client';

import React from 'react';
import { Project } from './types';
import { Badge, StatusDot, Card, CardHeader, CardTitle, CardContent } from '@painel/ui';
import { FolderGit2, CheckCircle2, AlertTriangle, Layers } from 'lucide-react';

export interface ProjectCardProps {
  project: Project;
  onClick?: () => void;
  selected?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onClick, selected }) => {
  const healthVariant: 'danger' | 'accent' | 'ok' =
    project.health === 'critical' ? 'danger' : project.health === 'warning' ? 'accent' : 'ok';
  const healthLabel =
    project.health === 'critical' ? 'Crítico' : project.health === 'warning' ? 'Atenção' : 'Saudável';

  const progressVal = project.progress ?? 0;

  return (
    <Card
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
      className={`transition-all duration-200 cursor-pointer ${
        selected ? 'ring-2 ring-[var(--accent-glow)]' : 'hover:border-[var(--border-accent)]'
      }`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        background: 'var(--bg-card)',
        border: selected ? '1px solid var(--accent-glow)' : '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--pad-md)',
      }}
    >
      <CardHeader style={{ padding: 0, marginBottom: 'var(--pad-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <StatusDot status={healthVariant} pulse={project.health !== 'healthy'} />
              <span
                style={{
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-soft)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {project.slug}
              </span>
            </div>
            <CardTitle style={{ fontSize: 'var(--step-0)', fontWeight: 600, color: 'var(--text-primary)' }}>
              {project.name}
            </CardTitle>
          </div>

          <Badge variant={project.kind === 'product' ? 'accent' : 'neutral'}>
            {project.kind === 'internal' ? 'Interno' : project.kind === 'product' ? 'Produto' : 'Pesquisa'}
          </Badge>
        </div>
      </CardHeader>

      <CardContent style={{ padding: 0, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        {project.summary && (
          <p
            style={{
              fontSize: 'var(--step--1)',
              color: 'var(--text-soft)',
              lineHeight: 1.5,
              marginBottom: 'var(--pad-md)',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {project.summary}
          </p>
        )}

        <div>
          {/* Barra de Progresso Agregado */}
          <div style={{ marginBottom: 'var(--pad-sm)' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '12px',
                marginBottom: '6px',
                fontFamily: 'var(--font-mono)',
              }}
            >
              <span style={{ color: 'var(--text-soft)' }}>Progresso</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{progressVal}%</span>
            </div>
            <div
              style={{
                width: '100%',
                height: '6px',
                background: 'rgba(255, 255, 255, 0.08)',
                borderRadius: '999px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${progressVal}%`,
                  height: '100%',
                  background:
                    project.health === 'critical'
                      ? 'var(--danger)'
                      : project.health === 'warning'
                      ? 'var(--warm)'
                      : 'var(--accent-glow)',
                  borderRadius: '999px',
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
          </div>

          {/* Métricas do Rodapé do Cartão */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 'var(--pad-xs)',
              borderTop: '1px solid var(--border-color)',
              fontSize: '12px',
              color: 'var(--text-soft)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Layers size={14} />
              <span>
                {project.completed_demands ?? 0}/{project.total_demands ?? 0} demandas
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {project.health === 'healthy' ? (
                <CheckCircle2 size={14} style={{ color: 'var(--ok)' }} />
              ) : (
                <AlertTriangle
                  size={14}
                  style={{ color: project.health === 'critical' ? 'var(--danger)' : 'var(--warm)' }}
                />
              )}
              <span style={{ color: 'var(--text-soft)' }}>{healthLabel}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
