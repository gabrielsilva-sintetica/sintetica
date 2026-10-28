# Módulo de Execuções e Eventos (`features/execucoes`)

Visualização do fluxo ao vivo de eventos do sistema A2A, detalhamento rico de payloads de progresso (`data.progress`) e destaque dos achados de auditoria sentinela (T4 da branch B2).

## Arquivos
- `types.ts` — Definições de eventos (`PainelEvent`), severidades, tipos e dados estruturados de progresso (`ProgressData`).
- `fixtures.ts` — Conjunto de eventos e execuções seguras com relatórios de progresso e auditoria.
- `useRunsAndEvents.ts` — Hook com SSE contínuo (`useLiveStream`), filtros múltiplos e seleção de evento ativo.
- `LiveEventStream.tsx` — Feed vertical de eventos ao vivo com indicadores de severidade e destaque a incidentes.
- `ProgressDetailCard.tsx` — Exibição detalhada de etapas, itens feitos/próximos, arquivos tocados, testes e auditoria.
- `AuditFindingsList.tsx` — Painel focado em achados de auditoria, destacando apontamentos de atenção e falhas.
- `ExecutionManager.tsx` — Orquestrador que integra filtros, fluxo ao vivo e detalhes em tempo real.
- `index.ts` — Ponto de exportação do módulo.

## Invariantes
- Todo texto gerado por agentes é renderizado estritamente como texto puro, prevenindo injeções.
- As fixtures não contêm dados ou nomes de clientes.
