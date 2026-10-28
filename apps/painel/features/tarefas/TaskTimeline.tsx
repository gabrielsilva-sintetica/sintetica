'use client';

import React from 'react';
import { Task } from './types';
import { Badge } from '@painel/ui';
import { Calendar, CheckCircle2, Clock, PlayCircle, AlertCircle } from 'lucide-react';

export interface TaskTimelineProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
}

export const TaskTimeline: React.FC<TaskTimelineProps> = ({ tasks, onSelectTask }) => {
  // Agrupa tarefas por projeto
  const groupedByProject = tasks.reduce<Record<string, Task[]>>((acc, task) => {
    if (!acc[task.project_slug]) {
      acc[task.project_slug] = [];
    }
    acc[task.project_slug].push(task);
    return acc;
  }, {});

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'done':
        return <CheckCircle2 size={14} style={{ color: 'var(--ok)' }} />;
      case 'running':
        return <PlayCircle size={14} style={{ color: 'var(--accent-glow)' }} />;
      case 'blocked':
        return <AlertCircle size={14} style={{ color: 'var(--danger)' }} />;
      default:
        return <Clock size={14} style={{ color: 'var(--text-soft)' }} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-lg)' }}>
      {Object.entries(groupedByProject).map(([projectSlug, projectTasks]) => (
        <div
          key={projectSlug}
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--pad-md)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: 'var(--pad-md)',
              borderBottom: '1px solid var(--border-color)',
              paddingBottom: '8px',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--text-primary)',
              }}
            >
              Projeto: {projectSlug}
            </span>
            <Badge variant="neutral">{projectTasks.length} tarefas</Badge>
          </div>

          <div
            style={{
              position: 'relative',
              paddingLeft: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            {/* Linha vertical contínua da timeline */}
            <div
              style={{
                position: 'absolute',
                left: '7px',
                top: '6px',
                bottom: '6px',
                width: '2px',
                background: 'rgba(255, 255, 255, 0.08)',
              }}
            />

            {projectTasks.map((task) => (
              <div
                key={task.id}
                onClick={() => onSelectTask(task)}
                tabIndex={0}
                role="button"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSelectTask(task);
                }}
                className="hover:border-[var(--border-accent)] cursor-pointer"
                style={{
                  position: 'relative',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '10px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                {/* Ponto indicador na linha da timeline */}
                <div
                  style={{
                    position: 'absolute',
                    left: '-24px',
                    top: '14px',
                    width: '16px',
                    height: '16px',
                    borderRadius: '999px',
                    background: 'var(--bg-card)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {getStatusIcon(task.status)}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {task.title}
                  </span>
                  <Badge variant={task.status === 'done' ? 'ok' : task.status === 'running' ? 'accent' : 'neutral'}>
                    {task.status}
                  </Badge>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '11px', color: 'var(--text-soft)' }}>
                  {task.started_at && (
                    <span>Início: {new Date(task.started_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                  )}
                  {task.completed_at && (
                    <span>Conclusão: {new Date(task.completed_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                  )}
                  <span>Agente: {task.assignee_agent_slug || '—'}</span>
                  <span>Progresso: {task.progress}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
