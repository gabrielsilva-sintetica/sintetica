'use client';

import React from 'react';
import { cn } from '../../lib/cn';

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
    <div className={cn('s-kanban-column', className)} data-tom={badgeVariant}>
      <div className="s-kanban-column__topo">
        <h4 className="s-kanban-column__titulo">{title}</h4>
        <span className="s-kanban-column__conta">{count}</span>
      </div>
      <div className="s-kanban-column__itens">{children}</div>
    </div>
  );
};
