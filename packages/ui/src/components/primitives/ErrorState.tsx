'use client';

import React from 'react';
import { cn } from '../../lib/cn';
import { Button } from './Button';
import { RotateCcw } from 'lucide-react';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  code?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Ocorreu uma falha operacional',
  message = 'Não foi possível carregar as informações solicitadas. O erro foi registrado para análise.',
  code,
  onRetry,
  retryLabel = 'Tentar de novo',
  className,
}) => {
  return (
    <div
      className={cn('s-error-state', className)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: 'clamp(var(--pad-lg), 5vw, var(--pad-xxl)) var(--pad-md)',
        border: '1px solid rgba(248, 113, 113, 0.25)',
        borderRadius: 'var(--radius-lg)',
        background: 'rgba(248, 113, 113, 0.03)',
        width: '100%',
      }}
      role="alert"
    >
      <div style={{ marginBottom: 'var(--pad-sm)' }}>
        <img
          src="/painel/illustrations/state-error.svg"
          alt=""
          width={120}
          height={120}
          style={{ width: '120px', height: '120px', opacity: 0.95 }}
          aria-hidden="true"
        />
      </div>

      <h3
        style={{
          fontSize: 'var(--step-0)',
          fontWeight: 600,
          color: 'var(--danger)',
          marginBottom: '6px',
          textWrap: 'balance',
        }}
      >
        {title}
      </h3>

      <p
        style={{
          fontSize: 'var(--step--1)',
          color: 'var(--text-soft)',
          maxWidth: '440px',
          marginBottom: code || onRetry ? 'var(--pad-sm)' : 0,
          textWrap: 'pretty',
          lineHeight: 1.5,
        }}
      >
        {message}
      </p>

      {code && (
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            color: 'var(--text-muted)',
            background: 'var(--bg-raised)',
            padding: '2px 8px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-color)',
            marginBottom: onRetry ? 'var(--pad-md)' : 0,
          }}
        >
          Código: {code}
        </span>
      )}

      {onRetry && (
        <Button variant="danger" size="md" onClick={onRetry}>
          <RotateCcw size={15} style={{ marginRight: '6px' }} />
          <span>{retryLabel}</span>
        </Button>
      )}
    </div>
  );
};
