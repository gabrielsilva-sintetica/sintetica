'use client';

import React, { useEffect } from 'react';
import { cn } from '../../lib/cn';

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  side?: 'right' | 'left';
}

export const Sheet: React.FC<SheetProps> = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  side = 'right',
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onOpenChange(false);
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
    <div className="s-sheet">
      <div className="s-dialog__fundo" onClick={() => onOpenChange(false)} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-label={title} className="s-sheet__gaveta" data-lado={side}>
        <div className="s-dialog__topo">
          <div>
            <h2 className="s-dialog__titulo">{title}</h2>
            {description ? <p className="s-dialog__texto">{description}</p> : null}
          </div>
          <button type="button" className="s-dialog__fechar" onClick={() => onOpenChange(false)} aria-label="Fechar painel">
            ✕
          </button>
        </div>
        <div className="s-sheet__corpo">{children}</div>
      </div>
    </div>
  );
};
