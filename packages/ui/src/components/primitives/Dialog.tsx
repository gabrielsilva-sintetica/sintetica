'use client';

import React, { useEffect, useRef } from 'react';
import { cn } from '../../lib/cn';
import { Button } from './Button';

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  trigger?: React.ReactNode;
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  onOpenChange,
  title,
  description,
  children,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    if (open) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div className="s-dialog">
      <div className="s-dialog__fundo" onClick={() => onOpenChange(false)} aria-hidden="true" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        aria-describedby={description ? 'dialog-desc' : undefined}
        className={cn('s-card', 's-card--accent-glow', 's-dialog__caixa')}
      >
        <div className="s-dialog__topo">
          <div>
            <h2 id="dialog-title" className="s-dialog__titulo">
              {title}
            </h2>
            {description ? (
              <p id="dialog-desc" className="s-dialog__texto">
                {description}
              </p>
            ) : null}
          </div>
          <button type="button" className="s-dialog__fechar" onClick={() => onOpenChange(false)} aria-label="Fechar diálogo">
            ✕
          </button>
        </div>
        <div className="s-dialog__corpo">{children}</div>
      </div>
    </div>
  );
};
