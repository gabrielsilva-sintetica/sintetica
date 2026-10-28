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
    <div className={cn('s-empty-state', className)} role="status">
      {illustrationSrc ? (
        <img src={illustrationSrc} alt="" width={120} height={120} className="s-empty-state__arte" aria-hidden="true" />
      ) : icon ? (
        <div className="s-empty-state__icone" aria-hidden="true">
          {icon}
        </div>
      ) : null}

      <h3 className="s-empty-state__titulo">{title}</h3>
      <p className="s-empty-state__texto">{description}</p>

      {actionLabel && onAction ? (
        <Button variant="primary" size="md" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
};
