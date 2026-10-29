# Módulo de Agentes e Contas (`features/agentes`)

Monitoramento dos agentes conectados, batimento cardíaco, pulso de execução, veredito do sentinela e widget de rodízio de contas de IA (T3 da branch B2).

## Arquivos
- `types.ts` — Definições de agentes (`Agent`), contas (`AiAccount`), vereditos de auditoria e provedores.
- `fixtures.ts` — Conjunto inicial dos agentes da Sintetica (Claude Code A/B, Antigravity, Grok Bot, Cursor, Colab).
- `useAgents.ts` — Hook com sincronização via BFF (`/api/agents`, `/api/accounts`) e SSE (`useLiveStream`), com reação imediata a `progress` e `account_limit_reached`.
- `AgentCard.tsx` — Cartão com pulso de status, etapa atual, barra de progresso, conta em uso e veredito de auditoria.
- `AccountRotationWidget.tsx` — Widget com ordem de failover, limite atingido e previsão de reativação das contas.
- `AgentDetailModal.tsx` — Visão detalhada de capacidades e notas da auditoria.
- `AgentManager.tsx` — Painel consolidado de gestão dos agentes.
- `frota/` — **frota do Grok (D1)**: visão por projeto e constelação dos Grok Bots e do que cada um opera; clique abre o Vega focado no agente (ver `frota/README.md`). O `AgentManager` abre em "Por projeto" e lembra a última aba.
- `index.ts` — Ponto de exportação do módulo.

## Invariantes
- Nenhum dado secreto de credencial ou chave de API é exposto; apenas rótulos (`label`) e estado operacional.
