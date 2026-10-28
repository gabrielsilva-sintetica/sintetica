'use client';

import React from 'react';
import { cn } from '../../lib/cn';
import { SplitText } from '../canvas/SplitText';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  primaryAction?: React.ReactNode;
  secondaryActions?: React.ReactNode;
  badge?: React.ReactNode;
  /** Rótulo em mono acima do título, no padrão da /vega (ex.: '01 / Comando'). */
  eyebrow?: string;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  breadcrumbs,
  primaryAction,
  secondaryActions,
  badge,
  eyebrow,
  className,
}) => {
  return (
    <header className={cn('s-page-header', className)}>
      {/* Migalhas de Navegação (se fornecidas) */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Migalhas da página" style={{ marginBottom: '8px' }}>
          <ol
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: 'var(--step--2)',
              color: 'var(--text-soft)',
              flexWrap: 'wrap',
            }}
          >
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <li key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  {idx > 0 && <span style={{ color: 'var(--border-strong)' }} aria-hidden="true">/</span>}
                  {crumb.href && !isLast ? (
                    <a href={crumb.href} style={{ color: 'var(--text-soft)', textDecoration: 'none' }}>
                      {crumb.label}
                    </a>
                  ) : (
                    <span style={{ color: isLast ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: isLast ? 600 : 400 }}>
                      {crumb.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      {/* Rótulo, título, descrição e ações, na linguagem do site (.eyebrow, .huge-title, .lead) */}
      <div className="s-page-header__linha">
        <div className="s-page-header__texto">
          {eyebrow ? <span className="s-page-eyebrow">[{eyebrow}]</span> : null}
          <div className="s-page-header__titulo">
            <h1 className="s-page-title">
              <SplitText text={title} />
            </h1>
            {badge && <div>{badge}</div>}
          </div>
          {description && <p className="s-page-lead">{description}</p>}
        </div>

        {/* Bloco de Ações: Apenas UMA ação primária conforme conceito 08 */}
        {(primaryAction || secondaryActions) && (
          <div className="s-page-header__acoes">
            {secondaryActions}
            {primaryAction}
          </div>
        )}
      </div>
    </header>
  );
};
