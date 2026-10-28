'use client';

import React from 'react';
import { cn } from '../../lib/cn';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}) => {
  return (
    <div
      className={cn('s-empty-state', className)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: 'var(--pad-xl) var(--pad-md)',
        border: '1px dashed var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--bg-card)',
      }}
    >
      {icon ? (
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
      <h4 style={{ fontSize: 'var(--step-0)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
        {title}
      </h4>
      <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)', maxWidth: '380px', marginBottom: actionLabel ? 'var(--pad-md)' : 0 }}>
        {description}
      </p>
      {actionLabel && onAction ? (
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
};
