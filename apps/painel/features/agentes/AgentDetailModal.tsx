'use client';

import React from 'react';
import { Agent } from './types';
import { Dialog, Badge, StatusDot } from '@painel/ui';
import { Bot, HardDrive, ShieldCheck, Activity, Cpu } from 'lucide-react';

export interface AgentDetailModalProps {
  agent: Agent | null;
  open: boolean;
  onClose: () => void;
}

export const AgentDetailModal: React.FC<AgentDetailModalProps> = ({
  agent,
  open,
  onClose,
}) => {
  if (!agent) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }} title={agent.display_name}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-md)', color: 'var(--text-primary)' }}>
        {/* Metadados Básicos */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-soft)' }}>
              {agent.slug}
            </span>
            <Badge variant="accent">{agent.kind}</Badge>
            <Badge variant={agent.status === 'busy' ? 'accent' : 'ok'}>{agent.status}</Badge>
          </div>

          <div style={{ fontSize: '12px', color: 'var(--text-soft)', fontFamily: 'var(--font-mono)' }}>
            Host: {agent.host || 'desconhecido'}
          </div>
        </div>

        {/* Etapa Atual */}
        {agent.current_step && (
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '12px',
            }}
          >
            <span style={{ fontSize: '11px', color: 'var(--text-soft)', textTransform: 'uppercase' }}>
              Etapa em Execução
            </span>
            <p style={{ fontSize: '13px', color: 'var(--text-soft)', marginTop: '4px', margin: 0 }}>
              {agent.current_step}
            </p>
          </div>
        )}

        {/* Auditoria e Notas */}
        <div>
          <h4 style={{ fontSize: '13px', fontWeight: 600, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={16} style={{ color: 'var(--ok)' }} />
            Relatório de Auditoria Contínua
          </h4>

          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px 12px',
              fontSize: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: 'var(--text-soft)' }}>Veredito do Sentinela:</span>
              <Badge variant={agent.audit_verdict === 'fail' ? 'danger' : agent.audit_verdict === 'attention' ? 'warm' : agent.audit_verdict === 'ok' ? 'ok' : 'neutral'}>
                {agent.audit_verdict ? agent.audit_verdict.toUpperCase() : 'PENDENTE'}
              </Badge>
            </div>

            {agent.audit_notes && agent.audit_notes.length > 0 ? (
              <ul style={{ margin: 0, paddingLeft: '16px', color: 'var(--text-soft)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {agent.audit_notes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            ) : (
              <span style={{ color: 'var(--text-soft)', fontStyle: 'italic' }}>
                Nenhum apontamento adverso registrado.
              </span>
            )}
          </div>
        </div>

        {/* Capacidades Registradas */}
        <div>
          <h4 style={{ fontSize: '13px', fontWeight: 600, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Cpu size={16} style={{ color: 'var(--accent-glow)' }} />
            Capacidades Declaradas (Capabilities)
          </h4>
          <pre
            style={{
              background: 'rgba(0, 0, 0, 0.4)',
              border: '1px solid var(--border-color)',
              padding: '10px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '11px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-soft)',
              overflowX: 'auto',
            }}
          >
            {JSON.stringify(agent.capabilities, null, 2)}
          </pre>
        </div>
      </div>
    </Dialog>
  );
};
