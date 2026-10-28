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
    <div className={cn('s-card', 's-confirm', isCritical ? 's-confirm--critica' : 's-card--accent-glow', className)}>
      <div className="s-confirm__topo">
        <div className="s-confirm__quem">
          <Badge variant={isCritical ? 'danger' : 'accent'}>Confirmação pendente</Badge>
          <span className="s-confirm__agente">{action.agent}</span>
        </div>
        <span className="s-confirm__id">ID: {action.id}</span>
      </div>

      <h4 className="s-confirm__acao">{action.action}</h4>

      {/* Renderizado como texto puro */}
      <p className="s-confirm__texto">{action.description}</p>

      <div className="s-confirm__botoes">
        <Button variant={isCritical ? 'danger' : 'primary'} size="sm" loading={loading} onClick={() => onApprove(action.id)}>
          Confirmar ação
        </Button>
        <Button variant="ghost" size="sm" disabled={loading} onClick={() => onReject(action.id)}>
          Rejeitar
        </Button>
      </div>
    </div>
  );
};
