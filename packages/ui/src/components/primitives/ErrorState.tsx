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
    <div className={cn('s-error-state', className)} role="alert">
      <img src="/painel/illustrations/state-error.svg" alt="" width={120} height={120} className="s-empty-state__arte" aria-hidden="true" />
      <h3 className="s-empty-state__titulo">{title}</h3>
      <p className="s-empty-state__texto">{message}</p>
      {code && <span className="s-error-state__codigo">Código: {code}</span>}
      {onRetry && (
        <Button variant="danger" size="md" onClick={onRetry}>
          <RotateCcw size={15} style={{ marginRight: '6px' }} />
          <span>{retryLabel}</span>
        </Button>
      )}
    </div>
  );
};
