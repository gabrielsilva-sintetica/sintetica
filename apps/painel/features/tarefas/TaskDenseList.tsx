'use client';

import React from 'react';
import { Task, TaskStatus } from './types';
import { Badge, Button } from '@painel/ui';
import { Bot, Package, ArrowUpDown } from 'lucide-react';

export interface TaskDenseListProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
  onMoveTask: (taskId: string, targetStatus: TaskStatus) => void;
}

export const TaskDenseList: React.FC<TaskDenseListProps> = ({
  tasks,
  onSelectTask,
  onMoveTask,
}) => {
  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case 'done':
        return <Badge variant="ok">Concluído</Badge>;
      case 'running':
        return <Badge variant="accent">Executando</Badge>;
      case 'blocked':
        return <Badge variant="danger">Bloqueado</Badge>;
      case 'review':
        return <Badge variant="warm">Revisão</Badge>;
      case 'ready':
        return <Badge variant="neutral">Pronto</Badge>;
      default:
        return <Badge variant="neutral">Backlog</Badge>;
    }
  };

  return (
    <div
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
      }}
    >
      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: '13px',
          }}
        >
          <thead>
            <tr
              style={{
                borderBottom: '1px solid var(--border-color)',
                background: 'var(--bg-surface)',
                color: 'var(--text-soft)',
                fontSize: '11px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              <th style={{ padding: '12px 16px' }}>Status</th>
              <th style={{ padding: '12px 16px' }}>Tarefa</th>
              <th style={{ padding: '12px 16px' }}>Projeto</th>
              <th style={{ padding: '12px 16px' }}>Agente</th>
              <th style={{ padding: '12px 16px' }}>Progresso</th>
              <th style={{ padding: '12px 16px' }}>Tags</th>
            </tr>
          </thead>
          <tbody>
            {tasks.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    padding: '32px 16px',
                    textAlign: 'center',
                    color: 'var(--text-soft)',
                    fontStyle: 'italic',
                  }}
                >
                  Nenhuma tarefa encontrada para este filtro.
                </td>
              </tr>
            ) : (
              tasks.map((task) => (
                <tr
                  key={task.id}
                  onClick={() => onSelectTask(task)}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onSelectTask(task);
                  }}
                  style={{
                    borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                    cursor: 'pointer',
                    transition: 'background 0.15s ease',
                  }}
                  className="hover:bg-[rgba(255,255,255,0.02)] focus:outline-none focus:bg-[rgba(168,85,247,0.05)]"
                >
                  <td style={{ padding: '10px 16px', whiteSpace: 'nowrap' }}>
                    {getStatusBadge(task.status)}
                  </td>
                  <td style={{ padding: '10px 16px' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>
                      {task.title}
                    </div>
                    {task.packet_code && (
                      <span
                        style={{
                          fontSize: '11px',
                          fontFamily: 'var(--font-mono)',
                          color: 'var(--accent-glow)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                        }}
                      >
                        <Package size={10} /> {task.packet_code}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '10px 16px', whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)', color: 'var(--text-soft)' }}>
                    {task.project_slug}
                  </td>
                  <td style={{ padding: '10px 16px', whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)', color: 'var(--text-soft)' }}>
                    {task.assignee_agent_slug ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Bot size={12} style={{ color: 'var(--accent-glow)' }} />
                        {task.assignee_agent_slug}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td style={{ padding: '10px 16px', whiteSpace: 'nowrap', minWidth: '120px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div
                        style={{
                          flex: 1,
                          height: '4px',
                          background: 'rgba(255, 255, 255, 0.08)',
                          borderRadius: '999px',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${task.progress}%`,
                            height: '100%',
                            background: 'var(--accent-glow)',
                            borderRadius: '999px',
                          }}
                        />
                      </div>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-soft)' }}>
                        {task.progress}%
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '10px 16px' }}>
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                      {task.tags.map((tag) => (
                        <span
                          key={tag}
                          style={{
                            fontSize: '10px',
                            background: 'rgba(255, 255, 255, 0.06)',
                            padding: '1px 6px',
                            borderRadius: '4px',
                            color: 'var(--text-soft)',
                          }}
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
