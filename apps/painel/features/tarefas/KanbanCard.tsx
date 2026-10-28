'use client';

import React from 'react';
import { Task, TaskStatus } from './types';
import { Badge } from '@painel/ui';
import { Bot, Package, ArrowLeft, ArrowRight, AlertCircle, Clock } from 'lucide-react';

export interface KanbanCardProps {
  task: Task;
  onSelect: () => void;
  onMoveToColumn: (taskId: string, targetStatus: TaskStatus) => void;
  statusOrder: TaskStatus[];
}

export const KanbanCard: React.FC<KanbanCardProps> = ({
  task,
  onSelect,
  onMoveToColumn,
  statusOrder,
}) => {
  const currentIndex = statusOrder.indexOf(task.status);
  const prevStatus = currentIndex > 0 ? statusOrder[currentIndex - 1] : null;
  const nextStatus = currentIndex < statusOrder.length - 1 ? statusOrder[currentIndex + 1] : null;

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect();
    } else if ((e.key === 'ArrowLeft' || e.key === '[') && prevStatus) {
      e.preventDefault();
      onMoveToColumn(task.id, prevStatus);
    } else if ((e.key === 'ArrowRight' || e.key === ']') && nextStatus) {
      e.preventDefault();
      onMoveToColumn(task.id, nextStatus);
    }
  };

  const priorityVariant =
    task.priority === 1 ? 'danger' : task.priority === 2 ? 'warm' : 'neutral';

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      tabIndex={0}
      role="article"
      aria-label={`Tarefa: ${task.title}. Status: ${task.status}. Prioridade ${task.priority}.`}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      className="group focus:outline-none focus:ring-2 focus:ring-[var(--accent-glow)] transition-all duration-150"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: '12px',
        cursor: 'grab',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        userSelect: 'none',
      }}
    >
      {/* Linha superior: Projeto e Prioridade */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            color: 'var(--text-soft)',
            letterSpacing: '0.04em',
          }}
        >
          {task.project_slug}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {task.priority === 1 && (
            <Badge variant="danger" style={{ fontSize: '10px', padding: '1px 6px' }}>
              P1 Alta
            </Badge>
          )}
          {task.packet_code && (
            <Badge variant="accent" style={{ fontSize: '10px', padding: '1px 6px' }}>
              <Package size={10} style={{ marginRight: '3px' }} />
              {task.packet_code.replace('PKT-', '')}
            </Badge>
          )}
        </div>
      </div>

      {/* Título da Tarefa */}
      <h5
        style={{
          fontSize: '13px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          lineHeight: 1.4,
          margin: 0,
        }}
      >
        {task.title}
      </h5>

      {/* Passo Atual ou Resumo */}
      {task.current_step && (
        <p
          style={{
            fontSize: '11px',
            color: 'var(--text-soft)',
            lineHeight: 1.3,
            margin: 0,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {task.current_step}
        </p>
      )}

      {/* Barra de Progresso se houver progresso */}
      {task.progress > 0 && (
        <div style={{ marginTop: '2px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-soft)', marginBottom: '3px' }}>
            <span>Progresso</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{task.progress}%</span>
          </div>
          <div
            style={{
              width: '100%',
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
                background:
                  task.status === 'blocked'
                    ? 'var(--danger)'
                    : task.status === 'done'
                    ? 'var(--ok)'
                    : 'var(--accent-glow)',
                borderRadius: '999px',
              }}
            />
          </div>
        </div>
      )}

      {/* Rodapé do Cartão: Agente responsável e Controles de Acessibilidade */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '6px',
          borderTop: '1px solid rgba(255, 255, 255, 0.04)',
          fontSize: '11px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-soft)' }}>
          {task.assignee_agent_slug ? (
            <>
              <Bot size={12} style={{ color: 'var(--accent-glow)' }} />
              <span style={{ fontFamily: 'var(--font-mono)' }}>{task.assignee_agent_slug}</span>
            </>
          ) : (
            <span style={{ color: 'var(--text-soft)', fontStyle: 'italic' }}>Não atribuído</span>
          )}
        </div>

        {/* Botões visuais de mover (suporte tátil e clique direto para a11y) */}
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '2px' }}
          onClick={(e) => e.stopPropagation()}
        >
          {prevStatus && (
            <button
              type="button"
              onClick={() => onMoveToColumn(task.id, prevStatus)}
              aria-label={`Mover para coluna anterior (${prevStatus})`}
              title={`Mover para ${prevStatus}`}
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: 'none',
                color: 'var(--text-soft)',
                borderRadius: '4px',
                padding: '3px 5px',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={10} />
            </button>
          )}
          {nextStatus && (
            <button
              type="button"
              onClick={() => onMoveToColumn(task.id, nextStatus)}
              aria-label={`Mover para próxima coluna (${nextStatus})`}
              title={`Mover para ${nextStatus}`}
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: 'none',
                color: 'var(--text-soft)',
                borderRadius: '4px',
                padding: '3px 5px',
                cursor: 'pointer',
              }}
            >
              <ArrowRight size={10} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
