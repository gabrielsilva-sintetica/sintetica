'use client';

import React, { useState } from 'react';
import { cn } from '../../lib/cn';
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

export const FilterBar: React.FC<FilterBarProps> = ({
  children,
  activeFilters = [],
  onRemoveFilter,
  onClearAll,
  totalResults,
  className,
}) => {
  // Os campos aparecem uma vez só; no celular ficam recolhidos atrás do botão "Filtros".
  const [aberta, setAberta] = useState(false);
  const activeCount = activeFilters.length;

  return (
    <div className={cn('s-filter-bar', aberta && 'is-aberta', className)}>
      <button type="button" className="s-filter-bar__abrir" aria-expanded={aberta} onClick={() => setAberta((v) => !v)}>
        <Filter size={15} aria-hidden="true" />
        <span>Filtros</span>
        {activeCount > 0 ? <span className="s-filter-bar__conta">{activeCount}</span> : null}
        <span className="s-filter-bar__seta" aria-hidden="true">
          {aberta ? '▲' : '▼'}
        </span>
      </button>

      <div className="s-filter-bar__linha">
        <div className="s-filter-bar__campos">{children}</div>
        {typeof totalResults === 'number' && (
          <span className="s-filter-bar__total" aria-live="polite">
            {totalResults} resultado{totalResults === 1 ? '' : 's'}
          </span>
        )}
      </div>

      {activeCount > 0 && (
        <div className="s-filter-bar__chips" aria-label="Filtros aplicados">
          <span className="s-filter-bar__chips-rotulo">Filtros ativos</span>
          {activeFilters.map((f) => (
            <span key={`${f.key}-${f.value}`} className="s-filter-bar__chip">
              <span>
                {f.label}: <strong>{f.displayValue || f.value}</strong>
              </span>
              {onRemoveFilter && (
                <button type="button" onClick={() => onRemoveFilter(f.key, f.value)} aria-label={`Remover filtro ${f.label}`}>
                  <X size={12} />
                </button>
              )}
            </span>
          ))}
          {onClearAll && (
            <button type="button" className="s-filter-bar__limpar" onClick={onClearAll}>
              <RotateCcw size={11} aria-hidden="true" />
              <span>Limpar filtros ({activeCount})</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
