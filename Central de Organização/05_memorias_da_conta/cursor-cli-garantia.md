---
name: cursor-cli-garantia
description: Auditoria 01/11 do Cursor: CLI agent da VPS ok (cursor-2), cursor-1 no limite semanal, criar Cloud Agent pela API falha por saldo, motor cursor no executor-vps na branch
metadata:
  type: project
---

CLI `agent` da VPS (caminho `~/.local/bin/agent`, fora do PATH de ssh) funciona na conta cursor-2; `--mode plan` com `-p` volta vazio, usar `--mode ask`. cursor-1 (Gmail) bate "Weekly usage limit" na CLI até ~06/11. Criar Cloud Agent pela API (POST /v1/agents) dá 400 `usage_limit_exceeded` nas duas contas (saldo pré-pago zerado); follow-up em agente existente (worker vps-sintetica) funciona em ~11 s.
Motor `cursor` (tipos cursor-leitura/plano/codigo, queda cursor-2 → cursor-1 → Claude Code) está na branch claude/ctl-cursor-cli-garantia-8d9d11; falta merge, pull na VPS, restart do executor-vps e deploy Fly para a checagem `cursor-cli`. Migration das conexões já aplicada.

**Why:** Gabriel exige garantia de funcionamento do Cursor como barateador. **How to apply:** terceirizar texto simples com agente `edwin` + ref.tipo cursor-leitura; nunca comprar crédito. Ver [[feedback-nenhuma-compra-de-api]] e [[conta-grok-sintetica-prioritaria]].
