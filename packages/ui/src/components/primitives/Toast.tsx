'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { cn } from '../../lib/cn';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: 'ok' | 'danger' | 'accent' | 'neutral';
}

interface ToastContextValue {
  toast: (item: Omit<ToastItem, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toast = useCallback((item: Omit<ToastItem, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastItem = { ...item, id };
    setToasts((prev) => [...prev, newToast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        style={{
          position: 'fixed',
          bottom: 'var(--pad-lg)',
          right: 'var(--pad-lg)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--pad-xs)',
          zIndex: 100000,
          pointerEvents: 'none',
        }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            aria-live="polite"
            className={cn('s-card', `s-card--glow`)}
            style={{
              pointerEvents: 'auto',
              minWidth: '280px',
              maxWidth: '400px',
              padding: 'var(--pad-sm) var(--pad-md)',
              background: 'var(--bg-card)',
              borderColor:
                t.variant === 'danger'
                  ? 'var(--danger)'
                  : t.variant === 'ok'
                  ? 'var(--ok)'
                  : 'var(--border-accent)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: 'var(--step--1)', color: 'var(--text-primary)' }}>
                {t.title}
              </div>
              {t.description ? (
                <div style={{ fontSize: 'var(--step--2)', color: 'var(--text-soft)', marginTop: '2px' }}>
                  {t.description}
                </div>
              ) : null}
            </div>
            <button
              onClick={() => removeToast(t.id)}
              style={{
                marginLeft: 'var(--pad-sm)',
                color: 'var(--text-muted)',
                fontSize: '14px',
              }}
              aria-label="Dispensar aviso"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      toast: (item: Omit<ToastItem, 'id'>) => console.log('Toast:', item),
    };
  }
  return ctx;
}
