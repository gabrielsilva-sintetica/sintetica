'use client';

import React from 'react';
import { cn } from '../../lib/cn';
import { Button } from './Button';

export type EmptyStateType = 'primeiro-uso' | 'sem-resultados' | 'sem-acesso' | 'aguardando' | 'custom';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  type?: EmptyStateType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

const TYPE_ILLUSTRATION_PATHS: Record<string, string> = {
  'primeiro-uso': '/painel/illustrations/empty-tasks.svg',
  'sem-resultados': '/painel/illustrations/empty-events.svg',
  'sem-acesso': '/painel/illustrations/state-error.svg',
  'aguardando': '/painel/illustrations/empty-agents.svg',
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  type = 'custom',
  title,
  description,
  actionLabel,
  onAction,
  className,
}) => {
  const illustrationSrc = type !== 'custom' ? TYPE_ILLUSTRATION_PATHS[type] : undefined;

  return (
    <div
      className={cn('s-empty-state', className)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: 'clamp(var(--pad-lg), 5vw, var(--pad-xxl)) var(--pad-md)',
        border: '1px dashed var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--bg-card)',
        width: '100%',
      }}
      role="status"
    >
      {/* Ilustração ou Ícone */}
      {illustrationSrc ? (
        <div style={{ marginBottom: 'var(--pad-sm)' }}>
          <img
            src={illustrationSrc}
            alt=""
            width={120}
            height={120}
            style={{ width: '120px', height: '120px', opacity: 0.9 }}
            aria-hidden="true"
          />
        </div>
      ) : icon ? (
        <div
          style={{
            fontSize: '32px',
            color: 'var(--accent-glow)',
            marginBottom: 'var(--pad-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          aria-hidden="true"
        >
          {icon}
        </div>
      ) : null}

      <h3
        style={{
          fontSize: 'var(--step-0)',
          fontWeight: 600,
          color: 'var(--text-primary)',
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
          maxWidth: '420px',
          marginBottom: actionLabel ? 'var(--pad-md)' : 0,
          textWrap: 'pretty',
          lineHeight: 1.5,
        }}
      >
        {description}
      </p>

      {actionLabel && onAction ? (
        <Button variant="primary" size="md" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
};
