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
  <nav aria-label={`Subpáginas de ${secao.label}`} className="s-section-tabs">
    {/* Rótulo da seção, salvo quando repete o nome de uma aba (Vega → Vega | Conversa) */}
    {itens.some((item) => item.label === secao.label) ? null : (
      <span className="s-section-tabs__secao" aria-hidden="true">
        {secao.label}
      </span>
    )}
    {itens.map((item) => (
      <a
        key={item.id}
        href={item.href}
        aria-current={item.id === ativo ? 'page' : undefined}
        title={item.description}
        className="s-section-tabs__item"
      >
        {item.label}
      </a>
    ))}
  </nav>
);
