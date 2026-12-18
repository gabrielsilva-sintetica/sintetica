/**
 * View Transitions entre rotas (guia 13). OPCIONAL e DESLIGADO por padrão.
 *
 * Para ligar:
 *   1. NEXT_VIEW_TRANSITIONS=1 (next.config.ts ativa `experimental.viewTransition`)
 *   2. Envolva o conteúdo no app/layout.tsx:  <ViewTransitions>{children}</ViewTransitions>
 *   3. Para morph de elemento compartilhado use <ViewTransition name="..."> (de 'react') ou
 *      CSS `view-transition-name` (único por página).
 *
 * Usa o <ViewTransition> do React (exportado em react@19.3.0 testado aqui). Se a versão instalada não
 * exportar, vira um Fragment (sem efeito, sem erro). O CSS de reduced-motion está em styles/components.css.
 * Esta landing tem uma só rota: o ganho aparece quando você criar páginas internas.
 */
import * as React from 'react';
import type { ReactNode } from 'react';

type VT = React.ComponentType<{ children?: ReactNode; name?: string; default?: string }>;
const ReactViewTransition = (React as unknown as { ViewTransition?: VT }).ViewTransition;

export function ViewTransitions({ children }: { children: ReactNode }) {
  if (!ReactViewTransition) return <>{children}</>;
  return <ReactViewTransition>{children}</ReactViewTransition>;
}
