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
    <div className={cn('s-table-wrapper', responsiveMode === 'card' ? 's-table-wrapper--force-card' : '', className)}>
      {/* Sombras de rolagem nas bordas */}
      {canScrollLeft && <div className="s-table-sombra s-table-sombra--esquerda" aria-hidden="true" />}
      {canScrollRight && <div className="s-table-sombra s-table-sombra--direita" aria-hidden="true" />}

      {/* Tabela com rolagem suave */}
      <div ref={scrollRef} onScroll={checkScroll} className="s-table-container s-table-desktop-view">
        <table
          className={cn('s-table', stickyHeader && 's-table--cabeca-fixa', stickyFirstColumn && 's-table--primeira-fixa', canScrollLeft && 'is-rolada')}
        >
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} style={col.width ? { width: col.width } : undefined}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={keyExtractor(row, i)}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row, i) : String((row as Record<string, unknown>)[col.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cartões em telas pequenas (container query) */}
      <div className="s-table-cards-view" aria-label="Lista de registros em cartões">
        {data.map((row, i) => (
          <div key={keyExtractor(row, i)} className="s-table-cartao">
            {columns
              .filter((c) => !c.hideOnCard)
              .map((col) => (
                <div key={col.key} className="s-table-cartao__linha">
                  <span className="s-table-cartao__rotulo">{col.header}</span>
                  <div className="s-table-cartao__valor">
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
