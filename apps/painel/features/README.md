# Features do Painel A2A

Este diretório contém os módulos de domínio de negócio e interface da aplicação do painel.

## Módulos
- `projetos/` — Gestão de projetos, demandas, saúde agregada e filtros conceituais (T1).
- `tarefas/` — Quadro Kanban interativo, lista densa, linha do tempo e detalhes de tarefas/pacotes (T2).
- `agentes/` — Monitoramento de batimento dos agentes, status de auditoria e rodízio de contas de IA (T3).
- `execucoes/` — Fluxo de eventos em tempo real (SSE), detalhamento de progresso e achados de auditoria (T4).

## Regras
- Identificadores e dados em inglês `snake_case`.
- Textos de interface e documentação em PT-BR.
- Comunicação via API BFF (`/api/...`) com fallback e sincronização ao vivo via `useLiveStream`.
