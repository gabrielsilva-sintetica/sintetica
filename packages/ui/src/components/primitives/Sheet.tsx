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
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999 }}>
      {/* Backdrop */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
        }}
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{
          position: 'fixed',
          top: 0,
          bottom: 0,
          [side]: 0,
          width: '100%',
          maxWidth: '460px',
          background: 'var(--bg-surface)',
          borderLeft: side === 'right' ? '1px solid var(--border-color)' : undefined,
          borderRight: side === 'left' ? '1px solid var(--border-color)' : undefined,
          boxShadow: '0 0 40px rgba(0, 0, 0, 0.8)',
          zIndex: 10000,
          display: 'flex',
          flexDirection: 'column',
          padding: 'var(--pad-lg)',
          overflowY: 'auto',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--pad-lg)' }}>
          <div>
            <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, color: 'var(--text-primary)' }}>{title}</h2>
            {description ? (
              <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)', marginTop: '4px' }}>{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Fechar painel"
            style={{
              padding: '6px',
              color: 'var(--text-muted)',
              fontSize: '18px',
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ flex: 1 }}>{children}</div>
      </div>
    </div>
  );
};
