# Módulo de Projetos e Demandas (`features/projetos`)

Responsável pela visualização consolidada dos projetos da Sintetica, suas demandas filhas, progresso agregado e indicadores de saúde operacional (T1 da branch B2).

## Arquivos
- `types.ts` — Definições TypeScript alinhadas ao contrato SQL `painel.projects` e `painel.demands`.
- `fixtures.ts` — Conjunto inicial e seguro de projetos e demandas internas (sem referências a clientes).
- `useProjects.ts` — Hook com sincronização via BFF (`/api/projects`, `/api/demands`) e SSE (`useLiveStream`).
- `ProjectCard.tsx` — Cartão de projeto com indicador de saúde, progresso agregado e contagem de demandas.
- `ProjectDetailModal.tsx` — Modal com visão detalhada do projeto, repositório e lista de demandas.
- `ProjectList.tsx` — Lista completa com busca, filtros conceituais e estados vazios/carregando.
- `index.ts` — Ponto de exportação do módulo.

## Conexões
- Consome primitivos de `@painel/ui` (`Card`, `Badge`, `StatusDot`, `Dialog`, `Button`, `Skeleton`, `EmptyState`).
- Conecta-se ao fluxo de eventos em tempo real (`apps/painel/lib/use-live-stream.ts`).
