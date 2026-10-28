'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';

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
      <div className="s-toasts">
        {toasts.map((t) => (
          <div key={t.id} role="status" aria-live="polite" className="s-toast" data-tom={t.variant ?? 'accent'}>
            <div>
              <div className="s-toast__titulo">{t.title}</div>
              {t.description ? <div className="s-toast__texto">{t.description}</div> : null}
            </div>
            <button type="button" className="s-toast__fechar" onClick={() => removeToast(t.id)} aria-label="Dispensar aviso">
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
