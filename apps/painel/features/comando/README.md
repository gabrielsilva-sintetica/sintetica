# Centro de comando (`features/comando`)

Dados da home do painel (`app/(painel)/page.tsx`): agentes, execuções ativas, confirmações pendentes e custo do dia.

## Arquivos
- `types.ts` — modelos de tela (`DadosDoCentro`, `CentroAgente`, `CentroExecucao`, `CentroPendente`, `CentroUso`).
- `api.ts` — busca (`agents`, `runs`, `commands`, `tasks`, `usage?group=day`), `montarCentro` (mapeamento puro) e `responderPendente` (`POST commands/{id}/confirm|cancel`).
- `useCommandCenter.ts` — hook com carregando/erro/dados, fluxo ao vivo e aprovar/recusar.
- `demonstracao.ts` — ramo de demonstração (só carregado com `emDemonstracao()`).

## Conexões
Usa `lib/http.ts`, `lib/use-resource.ts`, `lib/use-live-stream.ts` e `features/custos/api.ts` (formato de `usage`).
