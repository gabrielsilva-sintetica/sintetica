'use client';

import React from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../primitives/Button';
import { Badge } from '../primitives/Badge';

export interface ConfirmAction {
  id: string;
  agent: string;
  action: string;
  description: string;
  createdAt: string;
  riskLevel?: 'baixo' | 'médio' | 'crítico';
}

export interface ConfirmCardProps {
  action: ConfirmAction;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  loading?: boolean;
  className?: string;
}

export const ConfirmCard: React.FC<ConfirmCardProps> = ({
  action,
  onApprove,
  onReject,
  loading,
  className,
}) => {
  const isCritical = action.riskLevel === 'crítico';

  return (
    <div
      className={cn('s-card', isCritical ? 's-card--danger' : 's-card--accent-glow', className)}
      style={{
        padding: 'var(--pad-md)',
        background: 'var(--bg-card)',
        border: `1px solid ${isCritical ? 'var(--danger)' : 'var(--border-accent)'}`,
        boxShadow: isCritical ? '0 0 20px rgba(248, 113, 113, 0.15)' : '0 0 20px rgba(168, 85, 247, 0.1)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Badge variant={isCritical ? 'danger' : 'accent'}>
            Confirmação pendente
          </Badge>
          <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-soft)' }}>
            {action.agent}
          </span>
        </div>
        <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
          ID: {action.id}
        </span>
      </div>

      <h4 style={{ fontSize: 'var(--step-0)', fontWeight: 600, color: '#fff', marginBottom: '4px' }}>
        {action.action}
      </h4>

      {/* Renderizado como texto puro */}
      <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)', marginBottom: 'var(--pad-md)' }}>
        {action.description}
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--pad-xs)' }}>
        <Button
          variant={isCritical ? 'danger' : 'primary'}
          size="sm"
          loading={loading}
          onClick={() => onApprove(action.id)}
        >
          Confirmar ação
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={loading}
          onClick={() => onReject(action.id)}
        >
          Rejeitar
        </Button>
      </div>
    </div>
  );
};
