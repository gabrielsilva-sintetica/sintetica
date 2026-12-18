---
name: efficiency-e-branches
description: "Efficiency Rules e regras de branch do Gabriel - pedido exato, sem releitura, sem commit por edição, branch não edita a raiz"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 87b70075-95d1-4160-a5dd-9c8567ae2594
  modified: 2026-10-28T00:30:18.218Z
---

Texto completo em `C:\dev\Sintetica\processo\02_EFFICIENCY_RULES.md` (E1–E12) e `03_BRANCHES_E_COMMITS.md` (B1–B6), ritual em `04_RITUAL_DE_SESSAO.md`.

Núcleo: pedido exato = só o pedido; MD no lugar de rereler o repo; ordem de leitura MDs → logs → repo; nunca reescrever arquivo para lê-lo; teste/lint só ao fim da branch; **nenhum commit até a execução completa** (merge e commit únicos por agente separado; exceção: servidor/banco/env/DNS com push imediato); plano de branch não se commita antes de executar; branch não pede aprovação e não edita arquivo geral da raiz; logs vão para a main antes da higiene; resposta de fechamento começa pelo `git status`; branch de polish só depois do merge; winget/tarefa manual não crítica = pedir a ele; **evitar subagentes**.

**Why:** o Gabriel criou os MDs e rituais justamente para não reler o repositório e para não gastar tokens com lint, commit e leitura repetidos (frustração explícita em 2026-10-27).

**How to apply:** conferir esses IDs antes de planejar qualquer execução; citar o ID ao recusar ou justificar um passo. Ver [[regras-de-execucao-e-push]], [[subagentes-sempre-perguntar]].
