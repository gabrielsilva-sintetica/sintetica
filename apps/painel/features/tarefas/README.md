# Módulo de Tarefas e Kanban (`features/tarefas`)

Implementação do sistema de tarefas do Painel A2A (T2 da branch B2).

## Arquivos
- `types.ts` — Definições de tarefas, pacotes (`TaskPacket`), critérios de aceite e modos de visualização.
- `fixtures.ts` — Fixtures realistas e seguras internas da Sintetica.
- `useTasks.ts` — Hook com atualização otimista, confirmação prévia em colunas de disparo e sincronização ao vivo via `useLiveStream`.
- `KanbanCard.tsx` — Cartão acessível com arrasto e navegação completa por teclado (ArrowLeft/ArrowRight/Enter/Space).
- `KanbanBoard.tsx` — Quadro com 6 colunas canônicas e diálogo de confirmação obrigatória para ações críticas.
- `TaskDenseList.tsx` — Visualização em tabela compacta com presets rápidos.
- `TaskTimeline.tsx` — Visualização cronológica agrupada por projeto.
- `TaskDetailModal.tsx` — Exibição detalhada com checklist de critérios de aceite e pacote de tarefa anexado.
- `TaskManager.tsx` — Orquestrador com filtros, busca e alternância de modos de exibição.
- `index.ts` — Ponto de exportação do módulo.

## Invariantes
- Arrastar ou mover para coluna que dispara ação (`running`, `canceled`, `failed`) requer confirmação expressa do usuário antes da sincronização.
- Mover entre colunas neutras (`backlog` ↔ `ready`, `review` ↔ `done`) aplica atualização otimista com reversão em caso de erro.
