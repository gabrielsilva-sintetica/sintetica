'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { cn } from '../../lib/cn';
import { Badge } from './Badge';
import { Button } from './Button';
import { Filter, X, RotateCcw } from 'lucide-react';

export interface ActiveFilter {
  key: string;
  label: string;
  value: string;
  displayValue?: string;
}

export interface FilterBarProps {
  children?: React.ReactNode;
  activeFilters?: ActiveFilter[];
  onRemoveFilter?: (filterKey: string, value: string) => void;
  onClearAll?: () => void;
  totalResults?: number;
  className?: string;
}

export function useUrlFilters<T extends Record<string, string>>(initialValues: T) {
  const [filters, setFilters] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValues;
    try {
      const params = new URLSearchParams(window.location.search);
      const loaded: Record<string, string> = { ...initialValues };
      params.forEach((val, key) => {
        if (key in initialValues) {
          loaded[key] = val;
        }
      });
      return loaded as T;
    } catch {
      return initialValues;
    }
  });

  const setFilter = useCallback((key: keyof T, value: string) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      try {
        if (typeof window !== 'undefined') {
          const params = new URLSearchParams(window.location.search);
          if (value) {
            params.set(String(key), value);
          } else {
            params.delete(String(key));
          }
          const nextUrl = `${window.location.pathname}?${params.toString()}`;
          window.history.replaceState(null, '', nextUrl.replace(/\?$/, ''));
        }
      } catch {}
      return next;
    });
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(initialValues);
    try {
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch {}
  }, [initialValues]);

  return { filters, setFilter, clearFilters };
}

export const FilterBar: React.FC<FilterBarProps> = ({
  children,
  activeFilters = [],
  onRemoveFilter,
  onClearAll,
  totalResults,
  className,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeCount = activeFilters.length;

  return (
    <div
      className={cn('s-filter-bar', className)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--pad-sm)',
        marginBottom: 'var(--pad-md)',
        width: '100%',
      }}
    >
      {/* Visualização Mobile: Gaveta com <details> nativo e botão */}
      <details
        className="s-filter-mobile-details"
        open={mobileOpen}
        onToggle={(e) => setMobileOpen((e.target as HTMLDetailsElement).open)}
        style={{
          display: 'none',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--pad-xs)',
        }}
      >
        <summary
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 12px',
            minHeight: '44px',
            cursor: 'pointer',
            fontSize: 'var(--step--1)',
            fontWeight: 500,
            color: 'var(--text-primary)',
            userSelect: 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={16} style={{ color: 'var(--accent-hi)' }} />
            <span>Filtros e Opções</span>
            {activeCount > 0 && (
              <Badge variant="accent" style={{ fontSize: '10px', padding: '1px 6px' }}>
                {activeCount}
              </Badge>
            )}
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {mobileOpen ? 'Recolher ▲' : 'Expandir ▼'}
          </span>
        </summary>

        <div style={{ padding: 'var(--pad-sm) var(--pad-xs)', borderTop: '1px solid var(--border-color)', marginTop: '8px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-sm)' }}>
            {children}
          </div>
        </div>
      </details>

      {/* Visualização Desktop: Barra Horizontal Fluida */}
      <div
        className="s-filter-desktop-bar"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--pad-sm)',
          flexWrap: 'wrap',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--pad-xs) var(--pad-sm)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--pad-sm)', flexWrap: 'wrap', flex: 1 }}>
          {children}
        </div>

        {typeof totalResults === 'number' && (
          <div
            style={{
              fontSize: 'var(--step--2)',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-muted)',
              paddingRight: 'var(--pad-xs)',
            }}
          >
            {totalResults} resultado{totalResults === 1 ? '' : 's'}
          </div>
        )}
      </div>

      {/* Linha de Chips Removíveis Ativos e "Limpar Filtros" */}
      {activeCount > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            padding: '2px 0',
          }}
          aria-label="Filtros aplicados"
        >
          <span style={{ fontSize: 'var(--step--2)', color: 'var(--text-muted)', fontWeight: 500 }}>
            Filtros ativos:
          </span>

          {activeFilters.map((f) => (
            <span
              key={`${f.key}-${f.value}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 8px 3px 10px',
                borderRadius: '9999px',
                background: 'var(--accent-a15, rgba(168,85,247,0.15))',
                border: '1px solid var(--border-accent)',
                fontSize: 'var(--step--2)',
                color: 'var(--accent-hi)',
              }}
            >
              <span>{f.label}: <strong>{f.displayValue || f.value}</strong></span>
              {onRemoveFilter && (
                <button
                  type="button"
                  onClick={() => onRemoveFilter(f.key, f.value)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    color: 'var(--text-soft)',
                  }}
                  aria-label={`Remover filtro ${f.label}`}
                >
                  <X size={12} />
                </button>
              )}
            </span>
          ))}

          {onClearAll && (
            <button
              type="button"
              onClick={onClearAll}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                minHeight: '32px',
                padding: '2px 8px',
                borderRadius: 'var(--radius-sm)',
                fontSize: 'var(--step--2)',
                color: 'var(--text-soft)',
                border: '1px dashed var(--border-strong)',
              }}
            >
              <RotateCcw size={11} />
              <span>Limpar filtros ({activeCount})</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
