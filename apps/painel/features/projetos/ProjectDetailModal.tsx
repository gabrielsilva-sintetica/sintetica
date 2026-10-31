'use client';

import React from 'react';
import { Project, Demand } from './types';
import { Dialog, Badge, Button, StatusDot } from '@painel/ui';
import { FolderGit2, HardDrive, ArrowRight, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { ConversasDoWhatsApp } from '../clientes/ImportarWhatsApp';

export interface ProjectDetailModalProps {
  project: Project | null;
  demands: Demand[];
  open: boolean;
  onClose: () => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  demands,
  open,
  onClose,
}) => {
  if (!project) return null;

  const healthVariant: 'danger' | 'accent' | 'ok' =
    project.health === 'critical' ? 'danger' : project.health === 'warning' ? 'accent' : 'ok';
  const healthLabel =
    project.health === 'critical' ? 'Crítico' : project.health === 'warning' ? 'Atenção' : 'Saudável';

  const progressVal = project.progress ?? 0;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }} title={project.name}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-md)', color: 'var(--text-primary)' }}>
        {/* Cabeçalho do Projeto */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <StatusDot status={healthVariant} pulse={project.health !== 'healthy'} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-soft)' }}>
              {project.slug}
            </span>
            <Badge variant="accent">{healthLabel}</Badge>
            <Badge variant="neutral">{project.kind}</Badge>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {project.repo_url && (
              <a
                href={project.repo_url}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px',
                  color: 'var(--accent-glow)',
                  textDecoration: 'none',
                }}
              >
                <FolderGit2 size={14} /> Repositório
              </a>
            )}
            {project.drive_folder_id && (
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px',
                  color: 'var(--text-soft)',
                }}
              >
                <HardDrive size={14} /> Drive
              </span>
            )}
          </div>
        </div>

        {/* Resumo */}
        {project.summary && (
          <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)', lineHeight: 1.6 }}>
            {project.summary}
          </p>
        )}

        {/* Progresso Geral */}
        <div
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--pad-sm)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12px' }}>
            <span style={{ color: 'var(--text-soft)' }}>Progresso Geral do Projeto</span>
            <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{progressVal}%</span>
          </div>
          <div
            style={{
              width: '100%',
              height: '8px',
              background: 'rgba(255, 255, 255, 0.08)',
              borderRadius: '999px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progressVal}%`,
                height: '100%',
                background: 'var(--accent-glow)',
                borderRadius: '999px',
              }}
            />
          </div>
        </div>

        {/* Demandas do Projeto */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 'var(--pad-sm)',
            }}
          >
            <h4 style={{ fontSize: 'var(--step-0)', fontWeight: 600 }}>
              Demandas ({demands.length})
            </h4>
            <Link href={`/tarefas?project=${project.slug}`} onClick={onClose}>
              <Button variant="ghost" size="sm" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                Ver tarefas <ArrowRight size={14} />
              </Button>
            </Link>
          </div>

          {demands.length === 0 ? (
            <p style={{ fontSize: '13px', color: 'var(--text-soft)', fontStyle: 'italic' }}>
              Nenhuma demanda vinculada a este projeto.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '280px', overflowY: 'auto' }}>
              {demands.map((demand) => {
                const isDone = demand.status === 'done';
                const isBlocked = demand.status === 'blocked';
                const isInProgress = demand.status === 'in_progress';

                return (
                  <div
                    key={demand.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '10px 12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
                        {demand.title}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Badge variant="neutral">{demand.concept}</Badge>
                        <Badge
                          variant={
                            isDone ? 'ok' : isBlocked ? 'danger' : isInProgress ? 'accent' : 'neutral'
                          }
                        >
                          {demand.status === 'done'
                            ? 'Concluída'
                            : demand.status === 'in_progress'
                            ? 'Em andamento'
                            : demand.status === 'blocked'
                            ? 'Bloqueada'
                            : demand.status === 'canceled'
                            ? 'Cancelada'
                            : 'Aberta'}
                        </Badge>
                      </div>
                    </div>
                    {demand.description_md && (
                      <p style={{ fontSize: '12px', color: 'var(--text-soft)', lineHeight: 1.4 }}>
                        {demand.description_md}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Conversas do WhatsApp importadas para este projeto (e o botão de importar) */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 'var(--pad-sm)' }}>
          <ConversasDoWhatsApp destino={{ kind: 'project', slug: project.slug, nome: project.name }} />
        </div>
      </div>
    </Dialog>
  );
};
