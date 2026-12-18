---
name: feedback-grok-so-acorda-por-webhook
description: "Grok nunca acorda por tempo nem com a fila vazia; rotina dos bots só com gatilho por webhook, sem cron de 5 min (ordem do Gabriel, 03/11/2026)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: aa7a8c1b-e918-4e42-82a7-800f81c128d9
  modified: 2026-11-04T01:01:10.227Z
---

Gabriel (03/11/2026, depois de a conta grok-2 gastar 100% do limite semanal em um dia): "NÃO PODE ACONTECER CICLOS LIGADOS EM CONTA COM FILA VAZIA, PORQUE VAI MATAR OS CRÉDITOS ... o Grok só acorda quando necessário através do Webhook da rotina dele".

**Why:** o painel mostrou cerca de 235 ciclos de "Observação" com fila vazia nos bots -b entre 00h e 17h de 03/11 (eventos `progress` "fila vazia"); o cron de 5 min vinha do padrão de 03/11 ("Observação" + webhook junto do cron). Isso valia como regra do próprio Gabriel e foi revertido por ele.

**How to apply:** PROIBIDA qualquer solução que dependa de rotina de 5 min (também cron de reserva ou "só enquanto houver tarefa"): ciclo por tempo pode virar referência circular e gastar tokens até acabarem. Rotina de bot no Grok = só gatilho por webhook (sem cron); quem acorda é o `a2a ouvinte` (código) ou o Atlas; só Memórias diárias roda por tempo; ouvinte mantido vivo por serviço que reinicia sozinho (systemd Restart=always), nunca por rotina nem cron. Desenho e mensagem por bot: `agentes/grokbot/frota/08_ACORDAR_SO_POR_WEBHOOK.md`. Eu não entro no Grok (login é do Gabriel): a mudança nas automações é feita por ele ou pelos bots. Substitui o trecho "Observação (cron + webhook)" de [[feedback-excluir-rotinas-antigas-dos-bots]] e de [[frota-do-grok]].
