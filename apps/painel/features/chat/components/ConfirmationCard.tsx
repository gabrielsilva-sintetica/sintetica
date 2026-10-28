'use client';

import React, { useState, useEffect } from 'react';
import { ConfirmationRequest, ConfirmationStatus } from '../types';
import { Button, Badge } from '@painel/ui';
import { AlertTriangle, Check, X, Clock, ShieldAlert } from 'lucide-react';

interface ConfirmationCardProps {
  confirmation: ConfirmationRequest;
  onApprove: (actionId: string) => Promise<void> | void;
  onReject: (actionId: string) => Promise<void> | void;
  disabled?: boolean;
}

export const ConfirmationCard: React.FC<ConfirmationCardProps> = ({
  confirmation,
  onApprove,
  onReject,
  disabled = false,
}) => {
  const [isActing, setIsActing] = useState(false);
  const [agora, setAgora] = useState<number>(() => Date.now());

  // Contagem regressiva viva (30 minutos): só corre enquanto o servidor ainda espera a decisão.
  useEffect(() => {
    if (confirmation.status !== 'pending') return;
    setAgora(Date.now());
    const interval = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [confirmation.status]);

  const expiraEm = Date.parse(confirmation.expiresAt);
  const timeLeft = Number.isFinite(expiraEm) ? Math.max(0, Math.floor((expiraEm - agora) / 1000)) : 0;
  // O status vem do servidor (evento `action`); a única decisão local é "venceu o relógio".
  const status: ConfirmationStatus =
    confirmation.status === 'pending' && timeLeft === 0 ? 'expired' : confirmation.status;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const handleApprove = async () => {
    if (disabled || isActing || status !== 'pending') return;
    setIsActing(true);
    try {
      await onApprove(confirmation.actionId);
    } catch {
      /* o chat mostra o erro; o cartão volta a aceitar o clique */
    } finally {
      setIsActing(false);
    }
  };

  const handleReject = async () => {
    if (disabled || isActing || status !== 'pending') return;
    setIsActing(true);
    try {
      await onReject(confirmation.actionId);
    } catch {
      /* idem */
    } finally {
      setIsActing(false);
    }
  };

  const isResolved = status !== 'pending';

  return (
    <div
      data-testid={`confirmation-card-${confirmation.actionId}`}
      data-status={status}
      role="region"
      aria-label="Confirmação de ação solicitada pelo agente"
      style={{
        margin: '12px 0',
        borderRadius: 'var(--radius-sm, 10px)',
        border: `1px solid ${
          status === 'approved'
            ? 'var(--ok, #34d399)'
            : status === 'rejected' || status === 'failed'
            ? 'var(--danger, #f87171)'
            : status === 'expired'
            ? 'var(--text-muted, #8e8e93)'
            : 'var(--border-accent, rgba(168, 85, 247, 0.45))'
        }`,
        backgroundColor: 'var(--bg-card, #111114)',
        padding: '16px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.35)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '12px',
          marginBottom: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              padding: '6px',
              borderRadius: '6px',
              backgroundColor:
                status === 'approved'
                  ? 'rgba(52, 211, 153, 0.15)'
                  : status === 'rejected'
                  ? 'rgba(248, 113, 113, 0.15)'
                  : 'rgba(168, 85, 247, 0.15)',
              color:
                status === 'approved'
                  ? 'var(--ok, #34d399)'
                  : status === 'rejected'
                  ? 'var(--danger, #f87171)'
                  : 'var(--accent-hi, #c084fc)',
              display: 'flex',
            }}
          >
            <ShieldAlert size={16} />
          </div>
          <div>
            <span
              style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono, monospace)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-muted, #8e8e93)',
              }}
            >
              Ação Externa Requer Autorização · {confirmation.tool}
            </span>
            <h4
              style={{
                margin: 0,
                fontSize: '14px',
                fontWeight: 600,
                color: 'var(--text-primary, #fff)',
              }}
            >
              {confirmation.summary}
            </h4>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {status === 'pending' ? (
            <Badge variant="warm">
              <Clock size={11} style={{ marginRight: '4px' }} />
              Expira em {timeFormatted}
            </Badge>
          ) : status === 'approved' ? (
            <Badge variant="ok">
              <Check size={11} style={{ marginRight: '4px' }} />
              Aprovado
            </Badge>
          ) : status === 'rejected' ? (
            <Badge variant="danger">
              <X size={11} style={{ marginRight: '4px' }} />
              Recusado
            </Badge>
          ) : status === 'failed' ? (
            <Badge variant="danger">
              <X size={11} style={{ marginRight: '4px' }} />
              Falhou
            </Badge>
          ) : (
            <Badge variant="neutral">
              Expirado
            </Badge>
          )}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '14px',
          paddingTop: '12px',
          borderTop: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        {typeof confirmation.costEstimateUsd === 'number' ? (
          <div style={{ fontSize: '12px', fontFamily: 'var(--font-mono, monospace)', color: 'var(--text-soft, #c9c9d1)' }}>
            Custo estimado:{' '}
            <strong style={{ color: 'var(--accent-hi, #c084fc)' }}>
              ${confirmation.costEstimateUsd.toFixed(2)} USD
            </strong>
          </div>
        ) : (
          <span />
        )}

        {!isResolved ? (
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button
              data-testid="confirmation-reject-btn"
              variant="outline"
              size="sm"
              onClick={handleReject}
              disabled={disabled || isActing}
              aria-label="Recusar ação solicitada"
              style={{
                borderColor: 'rgba(248, 113, 113, 0.4)',
                color: 'var(--danger, #f87171)',
              }}
            >
              <X size={13} style={{ marginRight: '4px' }} />
              Recusar
            </Button>
            <Button
              data-testid="confirmation-approve-btn"
              variant="primary"
              size="sm"
              onClick={handleApprove}
              disabled={disabled || isActing}
              aria-label="Aprovar ação solicitada"
              style={{
                backgroundColor: 'var(--ok, #34d399)',
                color: '#000',
                fontWeight: 600,
              }}
            >
              <Check size={13} style={{ marginRight: '4px' }} />
              Aprovar Ação
            </Button>
          </div>
        ) : (
          <span
            data-testid="confirmation-resolved-note"
            style={{ fontSize: '12px', color: 'var(--text-muted, #8e8e93)' }}
          >
            {confirmation.detail ??
              (status === 'expired'
                ? 'A confirmação expirou. Peça de novo no chat.'
                : 'Decisão registrada e transmitida ao agente.')}
          </span>
        )}
      </div>
    </div>
  );
};
