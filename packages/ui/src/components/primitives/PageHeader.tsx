'use client';

import React from 'react';
import { cn } from '../../lib/cn';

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
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  breadcrumbs,
  primaryAction,
  secondaryActions,
  badge,
  className,
}) => {
  return (
    <header className={cn('s-page-header', className)} style={{ marginBottom: 'var(--pad-lg)' }}>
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

      {/* Título, Descrição e Bloco de Ações */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 'var(--pad-md)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ flex: '1 1 280px', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--pad-sm)', flexWrap: 'wrap' }}>
            <h1
              style={{
                fontSize: 'clamp(var(--step-1), 2.5vw, var(--step-3))',
                fontWeight: 700,
                fontFamily: 'var(--font-display)',
                letterSpacing: '-0.02em',
                color: '#ffffff',
                textWrap: 'balance',
                margin: 0,
              }}
            >
              {title}
            </h1>
            {badge && <div>{badge}</div>}
          </div>

          {description && (
            <p
              style={{
                fontSize: 'var(--step--1)',
                color: 'var(--text-soft)',
                marginTop: '6px',
                maxWidth: '680px',
                textWrap: 'pretty',
              }}
            >
              {description}
            </p>
          )}
        </div>

        {/* Bloco de Ações: Apenas UMA ação primária conforme conceito 08 */}
        {(primaryAction || secondaryActions) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--pad-sm)',
              flexWrap: 'wrap',
              marginTop: '4px',
            }}
          >
            {secondaryActions}
            {primaryAction}
          </div>
        )}
      </div>
    </header>
  );
};
