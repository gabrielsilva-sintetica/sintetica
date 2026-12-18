---
name: painel-chat-de-controle
description: "Painel A2A tem um chat de controle e três chats filhos conectados; ids, frentes e MD de controle no repo"
metadata:
  node_type: memory
  type: project
  originSessionId: 9da0d631-e696-4bb4-9f8c-4f73634ea4da
  modified: 2026-10-28T21:49:20.717Z
---

Desde 2026-10-28 o Painel A2A é tocado por um chat "Painel A2A | Controle" (main, `C:\dev\Sintetica`) que só distribui e acompanha, e três chats filhos (sessões do app, não subagentes): "Painel | Remodelagem visual (main)" `local_cf187a40-b481-4105-bbf1-dce26222fb17`, "Painel | Vega em todas as telas" `local_7714a88b-ce4b-41ee-9fa6-e0dd8d7b8978` (worktree painel-vega-em-tudo), "Painel | Clientes e CRM" `local_e8b647b9-23af-45e4-939b-3b479213d37a` (worktree clientes-crm). Divisão de arquivos e ordem de junção em `docs/diario/execucoes/CONTROLE-PAINEL--MD_EXECUCAO.md`.

**Why:** o Gabriel pediu um chat de controle com chats conectados para cada tarefa, em vez de subagentes.
**How to apply:** ao retomar o painel, ler o MD de controle e falar com o chat filho da frente (SendMessage pelo id), não abrir um novo para a mesma frente. Ligado a [[remodelagem-painel-em-andamento]], [[vega-em-tudo-em-andamento]], [[painel-clientes-crm-c2]], [[subagentes-sempre-perguntar]].
