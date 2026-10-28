'use client';

import React from 'react';
import { cn } from '../../lib/cn';
import { Badge } from '../primitives/Badge';

export interface KanbanColumnProps {
  title: string;
  count: number;
  badgeVariant?: 'ok' | 'danger' | 'warm' | 'accent' | 'neutral';
  children: React.ReactNode;
  className?: string;
  onDropItem?: (itemId: string) => void;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  title,
  count,
  badgeVariant = 'neutral',
  children,
  className,
}) => {
  return (
    <div
      className={cn('s-kanban-column', className)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '320px',
        minWidth: '280px',
        maxHeight: '100%',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--pad-sm)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          marginBottom: 'var(--pad-xs)',
        }}
      >
        <h4 style={{ fontSize: 'var(--step--1)', fontWeight: 600, color: 'var(--text-primary)' }}>
          {title}
        </h4>
        <Badge variant={badgeVariant}>{count}</Badge>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--pad-xs)',
          padding: '4px',
        }}
      >
        {children}
      </div>
    </div>
  );
};
