---
name: feedback-excluir-rotinas-antigas-dos-bots
description: "ao trocar rotinas ou webhooks dos Grok Bots, excluir as antigas e conferir a lista de Automações para não haver rotinas duplas gastando crédito"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 1f239a35-baa8-4f8e-9d43-4a8113bd43dd
  modified: 2026-11-03T04:04:26.476Z
---

Gabriel (03/11/2026): "se você tá mandando eles criarem rotinas novas e webhooks novos, tem que excluir as anteriores, se não vai ficar rodando rotinas duplas desnecessárias; confirme se precisa mesmo das duas rotinas ou só das novas".

**Why:** cada rotina ativa de 5 minutos gasta crédito do Grok; bots desligados ou duplicados queimam crédito sem fazer nada. A rotina de 5 minutos é só dos 4 bots centrais ativos ("Observação <slug>"); a diária de memórias é uma por bot.

**How to apply:** antes e depois de mexer numas rotinas de bots, abra grok.com/automations (lista com status e gatilho) e confira que sobrou só o necessário: centrais = Observação (SÓ webhook, sem cron desde 03/11; ver feedback-grok-so-acorda-por-webhook) + Memórias diárias; Cobaia = Memórias diárias + Webhook do Atlas (sem rotina de 5 min enquanto desligada); bots de tarefa = só Memórias diárias. Apagar a rotina antiga invalida o webhook dela: atualizar a rotina no lugar ou religar o webhook na nova e pedir ao Gabriel a URL e a chave novas para o cofre (`webhook-ciclo-<slug>`). Ligado a [[frota-do-grok]] e [[feedback-nunca-afirmar-sem-testar]].
