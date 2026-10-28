'use client';

import React, { useRef, useState, useEffect } from 'react';
import { cn } from '../../lib/cn';
import { EmptyState } from './EmptyState';

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T, index: number) => React.ReactNode;
  width?: string;
  hideOnCard?: boolean;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T, index: number) => string;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
  stickyHeader?: boolean;
  stickyFirstColumn?: boolean;
  responsiveMode?: 'auto' | 'table' | 'card';
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  emptyTitle = 'Nenhum registro encontrado',
  emptyDescription = 'Não há dados disponíveis para exibição no momento.',
  className,
  stickyHeader = true,
  stickyFirstColumn = true,
  responsiveMode = 'auto',
}: DataTableProps<T>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 2);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 2);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [data]);

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div
      className={cn(
        's-table-wrapper',
        responsiveMode === 'card' ? 's-table-wrapper--force-card' : '',
        className
      )}
      style={{
        position: 'relative',
        width: '100%',
        containerType: 'inline-size',
      }}
    >
      {/* Sombra de rolagem à esquerda */}
      {canScrollLeft && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: '18px',
            background: 'linear-gradient(to right, rgba(0,0,0,0.65), transparent)',
            zIndex: 3,
            pointerEvents: 'none',
          }}
          aria-hidden="true"
        />
      )}

      {/* Sombra de rolagem à direita */}
      {canScrollRight && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            bottom: 0,
            width: '18px',
            background: 'linear-gradient(to left, rgba(0,0,0,0.65), transparent)',
            zIndex: 3,
            pointerEvents: 'none',
          }}
          aria-hidden="true"
        />
      )}

      {/* Visualização Tabela Padrão com Rolagem Suave */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="s-table-container s-table-desktop-view"
        style={{
          width: '100%',
          overflowX: 'auto',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          background: 'var(--bg-surface)',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        <table className="s-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr>
              {columns.map((col, idx) => (
                <th
                  key={col.key}
                  style={{
                    width: col.width,
                    position: stickyHeader ? 'sticky' : undefined,
                    top: stickyHeader ? 0 : undefined,
                    left: stickyFirstColumn && idx === 0 ? 0 : undefined,
                    zIndex: stickyHeader ? (stickyFirstColumn && idx === 0 ? 5 : 2) : undefined,
                    background: 'var(--bg-card)',
                    boxShadow: stickyFirstColumn && idx === 0 && canScrollLeft ? '2px 0 6px rgba(0,0,0,0.5)' : undefined,
                  }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={keyExtractor(row, i)}>
                {columns.map((col, idx) => (
                  <td
                    key={col.key}
                    style={{
                      position: stickyFirstColumn && idx === 0 ? 'sticky' : undefined,
                      left: stickyFirstColumn && idx === 0 ? 0 : undefined,
                      zIndex: stickyFirstColumn && idx === 0 ? 1 : undefined,
                      background: stickyFirstColumn && idx === 0 ? 'var(--bg-surface)' : undefined,
                      boxShadow: stickyFirstColumn && idx === 0 && canScrollLeft ? '2px 0 6px rgba(0,0,0,0.5)' : undefined,
                    }}
                  >
                    {col.render ? col.render(row, i) : String((row as Record<string, unknown>)[col.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Visualização Cartão em Telas Pequenas por Container Query */}
      <div
        className="s-table-cards-view"
        style={{
          display: 'none',
          flexDirection: 'column',
          gap: 'var(--pad-sm)',
          width: '100%',
        }}
        aria-label="Lista de registros em cartões"
      >
        {data.map((row, i) => (
          <div
            key={keyExtractor(row, i)}
            className="s-card"
            style={{
              padding: 'var(--pad-md)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            {columns
              .filter((c) => !c.hideOnCard)
              .map((col, idx) => (
                <div
                  key={col.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: idx < columns.length - 1 ? '6px' : 0,
                    borderBottom: idx < columns.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                    fontSize: 'var(--step--1)',
                  }}
                >
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                    {col.header}
                  </span>
                  <div style={{ fontWeight: idx === 0 ? 600 : 400, color: '#fff', textAlign: 'right' }}>
                    {col.render ? col.render(row, i) : String((row as Record<string, unknown>)[col.key] ?? '')}
                  </div>
                </div>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}
