---
name: central-de-comando
description: "Central de Comando (/comando) reorganizada: hierarquia, eficiência, tarefas recorrentes por código e Grok Machine; no ar e conferida em 31/10"
metadata:
  node_type: memory
  type: project
  originSessionId: b311d8ab-5fe4-45e7-89e6-8f453dce68e7
  modified: 2026-10-31T00:07:26.933Z
---

Branch `claude/central-de-comando-c16b94` (worktree central-de-comando-c16b94), MD de retomada `docs/diario/execucoes/CC-central-de-comando--MD_EXECUCAO.md`, memória `docs/memorias/2026-10-30--claude-code--central-de-comando.md`.

Feito: migration `20261030320000_painel_central_de_comando.sql` (central_pulsos, central_amostras, central_amostrar, central_pulso, central_resumo), rota `GET /v1/painel/central`, `a2a central`, rotinas `agentes/grokbot/rotinas/central_*.md`, front em `apps/painel/features/comando/`. Lê `saude_varredura` e `spider_teia` (chat Método de eficiência) sem recriar.

No ar em 31/10 (main aa0f08a, Fly v57, migration 20261030320000): amostra a cada 5 min por cron do Grok e nota do dia do Grok Machine já funcionando.

**Why:** pedido do Gabriel de ver a central de forma lógica e viva e terceirizar o que é recorrente ao código e aos Grok Machines, sem IA do Vega.

**How to apply:** vários chats fazem deploy do Fly e o último vence: `git fetch origin && git merge origin/main` antes; se `/central` der 404, redeployar. Versão de migration tem de ser única em produção. Depois de deploy do painel, o service worker do PWA pode mostrar a página antiga: recarregar duas vezes.
