# @painel/ui — Sistema de Design Sintetica

Sistema de design do painel A2A da Sintetica. Contém tokens (@layer), primitivos de interface, componentes de movimento, portas dos canvas do site v2 e casca do painel (AppShell, LiveFeed, ConfirmCard, KanbanColumn).

## Estrutura
- `src/styles/`: Tokens CSS e estilos globais em camadas (@layer).
- `src/lib/`: Utilitários de movimento e classes CSS (`cn`, `motion`).
- `src/components/primitives/`: Primitivos acessíveis de interface (Button, Input, Card, Badge, etc.).
- `src/components/canvas/`: Portes dos canvas generativos e de marca (SynthesisCanvas, LatticeCanvas, DotField, etc.).
- `src/components/shell/`: Componentes estruturais do painel (AppShell, LiveFeed, ConfirmCard, KanbanColumn). Navegação por seções (C2): `src/lib/nav.ts` (`NAV_SECTIONS`, `itemDaRota`, `secaoDaRota`, `itensDaSecao`) e `SectionTabs` (abas das subpáginas no topo de cada seção).
- `src/components/kit/`: Vitrine viva de todos os componentes (`KitShowcase`).

## Conexões
- Consumido por `apps/painel` e futuras extensões da interface.
- Implementa rigorosamente os tokens e regras do Contrato 09.
