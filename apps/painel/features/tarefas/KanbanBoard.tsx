'use client';

import React, { useState } from 'react';
import { Task, TaskStatus } from './types';
import { KanbanCard } from './KanbanCard';
import { KanbanColumn, Dialog, Button, Badge } from '@painel/ui';
import { PendingMoveConfirmation } from './useTasks';
import { AlertCircle, Play, XCircle } from 'lucide-react';

export interface KanbanBoardProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
  onMoveTask: (taskId: string, targetStatus: TaskStatus) => void;
  pendingConfirmation: PendingMoveConfirmation | null;
  onConfirmPendingMove: () => void;
  onCancelPendingMove: () => void;
}

const COLUMNS: { status: TaskStatus; title: string; badgeVariant: 'neutral' | 'accent' | 'ok' | 'danger' | 'warm' }[] = [
  { status: 'backlog', title: 'Backlog', badgeVariant: 'neutral' },
  { status: 'ready', title: 'Pronto', badgeVariant: 'neutral' },
  { status: 'running', title: 'Em Execução', badgeVariant: 'accent' },
  { status: 'blocked', title: 'Bloqueado', badgeVariant: 'danger' },
  { status: 'review', title: 'Revisão', badgeVariant: 'warm' },
  { status: 'done', title: 'Concluído', badgeVariant: 'ok' },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasks,
  onSelectTask,
  onMoveTask,
  pendingConfirmation,
  onConfirmPendingMove,
  onCancelPendingMove,
}) => {
  const [activeDragOverColumn, setActiveDragOverColumn] = useState<TaskStatus | null>(null);

  const statusOrder = COLUMNS.map((c) => c.status);

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (activeDragOverColumn !== status) {
      setActiveDragOverColumn(status);
    }
  };

  const handleDragLeave = (status: TaskStatus) => {
    if (activeDragOverColumn === status) {
      setActiveDragOverColumn(null);
    }
  };

  const handleDrop = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    setActiveDragOverColumn(null);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onMoveTask(taskId, status);
    }
  };

  return (
    <>
      <div
        className="s-kanban-board"
        style={{
          display: 'flex',
          gap: 'var(--pad-sm)',
          overflowX: 'auto',
          paddingBottom: 'var(--pad-md)',
          minHeight: '520px',
        }}
        role="region"
        aria-label="Quadro Kanban de Tarefas"
      >
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.status);
          const isOver = activeDragOverColumn === col.status;

          return (
            <div
              key={col.status}
              onDragOver={(e) => handleDragOver(e, col.status)}
              onDragLeave={() => handleDragLeave(col.status)}
              onDrop={(e) => handleDrop(e, col.status)}
              style={{
                transition: 'border-color 0.15s ease',
                borderRadius: 'var(--radius-lg)',
                border: isOver ? '1px dashed var(--accent-glow)' : '1px solid transparent',
              }}
            >
              <KanbanColumn
                title={col.title}
                count={colTasks.length}
                badgeVariant={col.badgeVariant}
              >
                {colTasks.length === 0 ? (
                  <div
                    style={{
                      padding: '24px 12px',
                      textAlign: 'center',
                      color: 'var(--text-soft)',
                      fontSize: '12px',
                      border: '1px dashed rgba(255, 255, 255, 0.05)',
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <img src="/painel/illustrations/empty-tasks.svg" alt="" width={48} height={48} style={{ display: 'block', margin: '0 auto 6px', opacity: 0.8 }} />
                    Nenhuma tarefa
                  </div>
                ) : (
                  colTasks.map((task) => (
                    <KanbanCard
                      key={task.id}
                      task={task}
                      onSelect={() => onSelectTask(task)}
                      onMoveToColumn={onMoveTask}
                      statusOrder={statusOrder}
                    />
                  ))
                )}
              </KanbanColumn>
            </div>
          );
        })}
      </div>

      {/* Diálogo de Confirmação Obrigatória ao Mover para Colunas de Disparo (Aceite B2-4) */}
      {pendingConfirmation && (
        <Dialog
          open={true}
          onOpenChange={(o) => { if (!o) onCancelPendingMove(); }}
          title="Confirmação de Disparo de Ação"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-md)', color: 'var(--text-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '999px',
                  background: 'rgba(168, 85, 247, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-glow)',
                }}
              >
                <AlertCircle size={20} />
              </div>
              <div>
                <h4 style={{ fontSize: '15px', fontWeight: 600, margin: 0 }}>
                  Ação crítica no fluxo de trabalho
                </h4>
                <span style={{ fontSize: '12px', color: 'var(--text-soft)' }}>
                  A transição para &quot;{pendingConfirmation.targetStatus}&quot; altera o estado operacional dos agentes.
                </span>
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--pad-sm)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-soft)' }}>
                  Tarefa:
                </span>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>{pendingConfirmation.taskTitle}</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-soft)', margin: 0, lineHeight: 1.5 }}>
                {pendingConfirmation.message}
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
              <Button variant="ghost" size="sm" onClick={onCancelPendingMove}>
                Cancelar
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={onConfirmPendingMove}
                data-testid="confirm-trigger-action-btn"
              >
                Confirmar Disparo
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
};
