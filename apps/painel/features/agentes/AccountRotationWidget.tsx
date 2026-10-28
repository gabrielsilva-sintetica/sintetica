'use client';

import React from 'react';
import { AiAccount } from './types';
import { Badge, Card, CardHeader, CardTitle, CardContent } from '@painel/ui';
import { RefreshCw, Clock, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';

export interface AccountRotationWidgetProps {
  accounts: AiAccount[];
  className?: string;
}

export const AccountRotationWidget: React.FC<AccountRotationWidgetProps> = ({
  accounts,
  className,
}) => {
  // Ordena por failover_order crescente
  const sortedAccounts = [...accounts].sort((a, b) => a.failover_order - b.failover_order);

  const formatResetTime = (isoString: string | null) => {
    if (!isoString) return '—';
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return isoString;
    }
  };

  return (
    <Card
      className={className}
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--pad-md)',
      }}
      data-testid="account-rotation-widget"
    >
      <CardHeader style={{ padding: 0, marginBottom: 'var(--pad-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={18} style={{ color: 'var(--accent-glow)' }} />
            <CardTitle style={{ fontSize: 'var(--step-0)', fontWeight: 600 }}>
              Rodízio e Limites de Contas de IA
            </CardTitle>
          </div>
          <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-soft)' }}>
            {accounts.length} contas no rodízio
          </span>
        </div>
        <p style={{ fontSize: '12px', color: 'var(--text-soft)', marginTop: '2px', margin: 0 }}>
          Ordem de alternância de provedores para evitar pausas operacionais por rate limits.
        </p>
      </CardHeader>

      <CardContent style={{ padding: 0 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: 'var(--pad-sm)',
            marginTop: 'var(--pad-xs)',
          }}
        >
          {sortedAccounts.map((acc) => {
            const isLimitReached = acc.state === 'limit_reached';
            const isDisabled = acc.state === 'disabled';

            return (
              <div
                key={acc.id}
                data-testid={`account-card-${acc.label}`}
                style={{
                  background: isLimitReached ? 'rgba(248, 113, 113, 0.06)' : 'var(--bg-card)',
                  border: `1px solid ${
                    isLimitReached ? 'rgba(248, 113, 113, 0.4)' : 'var(--border-color)'
                  }`,
                  borderRadius: 'var(--radius-md)',
                  padding: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  transition: 'all 0.2s ease',
                }}
              >
                {/* Linha superior: Rótulo e Ordem de Failover */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                      }}
                    >
                      {acc.label}
                    </span>
                    <span
                      style={{
                        fontSize: '10px',
                        fontFamily: 'var(--font-mono)',
                        background: 'rgba(255, 255, 255, 0.08)',
                        color: 'var(--text-soft)',
                        padding: '1px 5px',
                        borderRadius: '3px',
                      }}
                    >
                      #{acc.failover_order}
                    </span>
                  </div>

                  <span data-testid={`account-state-${acc.label}`}>
                    <Badge variant={isLimitReached ? 'danger' : isDisabled ? 'neutral' : 'ok'}>
                      {isLimitReached ? 'Limite atingido' : isDisabled ? 'Inativo' : 'Ativa'}
                    </Badge>
                  </span>
                </div>

                {/* Nível / Tier / Provedor */}
                <div style={{ fontSize: '11px', color: 'var(--text-soft)' }}>
                  {acc.tier || acc.provider.toUpperCase()}
                </div>

                {/* Estado de Retorno / Resets At */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '11px',
                    paddingTop: '6px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.04)',
                    color: isLimitReached ? 'var(--danger)' : 'var(--text-soft)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {isLimitReached ? <AlertTriangle size={12} /> : <ShieldCheck size={12} />}
                    <span>{isLimitReached ? 'Volta em:' : 'Status operacional'}</span>
                  </div>
                  <span
                    style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}
                    data-testid={`account-reset-${acc.label}`}
                  >
                    {isLimitReached ? formatResetTime(acc.limit_resets_at) : 'Disponível'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
