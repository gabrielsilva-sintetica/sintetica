'use client';

import React from 'react';
import { Task, TaskPacket } from './types';
import { Dialog, Badge, Button } from '@painel/ui';
import { CheckSquare, Square, Package, GitBranch, Bot } from 'lucide-react';
import { AcoesDeAgente } from './AcoesDeAgente';
import { useFocoDoVega } from '../../lib/foco-do-vega';

export interface TaskDetailModalProps {
  task: Task | null;
  packet: TaskPacket | null;
  open: boolean;
  onClose: () => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  packet,
  open,
  onClose,
}) => {
  // O Vega flutuante sabe qual tarefa está aberta (e o que os botões de agente pedem é sobre ela).
  useFocoDoVega(
    open && task
      ? { tipo: 'Tarefa', titulo: task.title, dados: { id: task.id, projeto: task.project_slug, status: task.status, packet: task.packet_code ?? null } }
      : null,
  );
  if (!task) return null;
  const ferramenta = (packet?.body as { assignee?: { tool?: string } } | undefined)?.assignee?.tool ?? null;

  const statusVariant =
    task.status === 'done'
      ? 'ok'
      : task.status === 'blocked' || task.status === 'failed'
      ? 'danger'
      : task.status === 'running'
      ? 'accent'
      : task.status === 'review'
      ? 'warm'
      : 'neutral';

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }} title={task.title}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-md)', color: 'var(--text-primary)' }}>
        {/* Metadados Superiores */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Badge variant={statusVariant}>{task.status.toUpperCase()}</Badge>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-soft)' }}>
              {task.project_slug}
            </span>
            <Badge variant="neutral">P{task.priority}</Badge>
          </div>

          {task.packet_code && (
            <Badge variant="accent">
              <Package size={12} style={{ marginRight: '4px' }} />
              {task.packet_code}
            </Badge>
          )}
        </div>

        <AcoesDeAgente
          key={task.id}
          alvo={{
            tipo: 'tarefa',
            titulo: task.title,
            texto: task.description_md,
            tags: task.tags,
            projeto: task.project_slug,
            ferramenta,
            packetCode: task.packet_code ?? null,
            packetStatus: packet?.status ?? null,
            tarefaStatus: task.status,
          }}
        />

        {/* Descrição em Texto Puro */}
        {task.description_md && (
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '12px',
              fontSize: '13px',
              color: 'var(--text-soft)',
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap',
            }}
          >
            {task.description_md}
          </div>
        )}

        {/* Informações de Execução e Agente */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '8px',
          }}
        >
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <Bot size={16} style={{ color: 'var(--accent-glow)' }} />
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-soft)' }}>Agente Responsável</div>
              <div style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                {task.assignee_agent_slug || 'Não atribuído'}
              </div>
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <GitBranch size={16} style={{ color: 'var(--ok)' }} />
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-soft)' }}>Branch / Commit</div>
              <div style={{ fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                {task.branch || '—'} {task.ref_commit ? `(${task.ref_commit.substring(0, 7)})` : ''}
              </div>
            </div>
          </div>
        </div>

        {/* Critérios de Aceite (Acceptance Checklist) */}
        <div>
          <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckSquare size={16} style={{ color: 'var(--accent-glow)' }} />
            Critérios de Aceite ({task.acceptance?.length || 0})
          </h4>

          {(!task.acceptance || task.acceptance.length === 0) ? (
            <p style={{ fontSize: '12px', color: 'var(--text-soft)', fontStyle: 'italic' }}>
              Nenhum critério de aceite estruturado.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {task.acceptance.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '8px',
                    padding: '8px 10px',
                    background: item.done ? 'rgba(52, 211, 153, 0.05)' : 'var(--bg-card)',
                    border: `1px solid ${item.done ? 'rgba(52, 211, 153, 0.2)' : 'var(--border-color)'}`,
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '12px',
                  }}
                >
                  {item.done ? (
                    <CheckSquare size={16} style={{ color: 'var(--ok)', flexShrink: 0, marginTop: '1px' }} />
                  ) : (
                    <Square size={16} style={{ color: 'var(--text-soft)', flexShrink: 0, marginTop: '1px' }} />
                  )}
                  <span
                    style={{
                      color: item.done ? 'var(--text-primary)' : 'var(--text-soft)',
                      textDecoration: item.done ? 'none' : 'none',
                    }}
                  >
                    {item.text}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detalhes do Task Packet (se houver) */}
        {packet && (
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Package size={16} style={{ color: 'var(--accent-glow)' }} />
              Pacote de Tarefa ({packet.code})
            </h4>

            <div
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                padding: '10px 12px',
                fontSize: '12px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: 'var(--text-soft)' }}>Status do Pacote:</span>
                <Badge variant="accent">{packet.status}</Badge>
              </div>
              <p style={{ color: 'var(--text-soft)', margin: '0 0 8px 0' }}>{packet.summary}</p>
              <pre
                style={{
                  background: 'rgba(0, 0, 0, 0.4)',
                  padding: '8px',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-soft)',
                  overflowX: 'auto',
                }}
              >
                {JSON.stringify(packet.body, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
};
