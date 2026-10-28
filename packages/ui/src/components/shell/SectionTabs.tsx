'use client';

import React from 'react';
import type { NavItem, NavSection } from '../../lib/nav';

export interface SectionTabsProps {
  secao: NavSection;
  itens: NavItem[];
  /** id do item da rota atual */
  ativo?: string;
}

/** Abas das subpáginas da seção atual (ex.: Clientes → Carteira | CRM), logo acima do conteúdo da tela. */
export const SectionTabs: React.FC<SectionTabsProps> = ({ secao, itens, ativo }) => (
  <nav
    aria-label={`Subpáginas de ${secao.label}`}
    className="s-section-tabs"
    style={{
      display: 'flex',
      alignItems: 'flex-end',
      gap: 'var(--pad-xs)',
      marginBottom: 'var(--pad-md)',
      borderBottom: '1px solid var(--border-color)',
      overflowX: 'auto',
      scrollbarWidth: 'none',
    }}
  >
    {itens.map((item) => {
      const atual = item.id === ativo;
      return (
        <a
          key={item.id}
          href={item.href}
          aria-current={atual ? 'page' : undefined}
          title={item.description}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            minHeight: '44px',
            padding: '0 var(--pad-sm)',
            marginBottom: '-1px',
            fontSize: 'var(--step--1)',
            fontWeight: atual ? 600 : 400,
            whiteSpace: 'nowrap',
            color: atual ? 'var(--text-primary)' : 'var(--text-soft)',
            borderBottom: `2px solid ${atual ? 'var(--accent-glow)' : 'transparent'}`,
            transition: 'color var(--dur-fast) var(--easing-fluid), border-color var(--dur-fast) var(--easing-fluid)',
          }}
        >
          {item.label}
        </a>
      );
    })}
  </nav>
);
