'use client';

import React from 'react';
import { cn } from '../../lib/cn';
import { Pulse } from './StatusDot';

export type LiveStatus = 'connected' | 'busy' | 'reconnecting' | 'error' | 'offline';

export interface LiveBadgeProps {
  status?: LiveStatus;
  label?: string;
  pulse?: boolean;
  className?: string;
}

const STATUS_CONFIG: Record<LiveStatus, { dot: 'ok' | 'danger' | 'accent' | 'idle'; color: string; bg: string; border: string; defaultLabel: string }> = {
  connected: {
    dot: 'ok',
    color: 'var(--ok)',
    bg: 'var(--ok-a15)',
    border: 'rgba(52, 211, 153, 0.3)',
    defaultLabel: 'Ao vivo',
  },
  busy: {
    dot: 'accent',
    color: 'var(--accent-hi)',
    bg: 'var(--accent-a20)',
    border: 'var(--border-accent)',
    defaultLabel: 'Processando',
  },
  reconnecting: {
    dot: 'accent',
    color: 'var(--warm, #c9a38a)',
    bg: 'var(--warm-a15, rgba(201, 163, 138, 0.15))',
    border: 'rgba(201, 163, 138, 0.3)',
    defaultLabel: 'Reconectando',
  },
  error: {
    dot: 'danger',
    color: 'var(--danger)',
    bg: 'var(--danger-a15)',
    border: 'rgba(248, 113, 113, 0.3)',
    defaultLabel: 'Erro de fluxo',
  },
  offline: {
    dot: 'idle',
    color: 'var(--text-muted)',
    bg: 'var(--bg-raised)',
    border: 'var(--border-color)',
    defaultLabel: 'Offline',
  },
};

export const LiveBadge: React.FC<LiveBadgeProps> = ({
  status = 'connected',
  label,
  pulse = true,
  className,
}) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.connected;
  const displayText = label || cfg.defaultLabel;

  return (
    <span
      className={cn('s-live-badge', className)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '3px 10px',
        minHeight: '26px',
        borderRadius: '9999px',
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        fontSize: 'var(--step--2)',
        fontFamily: 'var(--font-mono)',
        color: cfg.color,
        userSelect: 'none',
      }}
      role="status"
      aria-label={`Status do sistema: ${displayText}`}
    >
      <Pulse status={cfg.dot} />
      <span>{displayText}</span>
    </span>
  );
};
