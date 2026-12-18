---
name: duas-contas-de-api
description: "Desde 01/11/2026 há duas contas de API do Claude — Vega na conta nova (Fernando, ANTHROPIC_API_KEY_VEGA), Distilla na conta atual; Edwin e Spider na assinatura da VPS"
metadata:
  node_type: memory
  type: project
  originSessionId: a7313128-fb6c-4720-8c85-b6511f8df27a
  modified: 2026-11-01T19:21:37.909Z
---

**Estado (01/11/2026):** o agente (`services/agente`) lê `ANTHROPIC_API_KEY_VEGA` (conta nova: Fernando, Individual Org, workspace Default, chave `painel-vega` sem expiração, US$100 de crédito no início) para o **Vega** (chat e flutuante) e `ANTHROPIC_API_KEY` (conta atual do Gabriel) para a **Distilla**. Sem a variável nova, tudo cai na conta atual. Cada conta tem o próprio cache de prompt e o próprio renovador (`cache-do-vega.json`, `cache-do-distilla.json`). O log `agente_no_ar` mostra `contas_de_api`. Edwin e Spider seguem pela assinatura (fila da VPS), sem API.

**Onde está:** chave no cofre `painel.acessos` (`anthropic-api-nova-chave-vega`), no `~/.sintetica/painel-prod.env` da VPS e do PC e no segredo do Fly; conta cadastrada em `painel.ai_accounts` como `claude-api-vega`. Login do Console no cofre (`anthropic-api-nova-fernando`). Nunca no Git.

**Why:** pedido do Gabriel para separar o gasto do Vega e ganhar eficiência. **How to apply:** trocar a chave = mudar a variável na VPS (reiniciar `painel-agente`) e no Fly (`infra/deploy.sh`); o cache da conta nova começa frio. Ver [[chaves-de-api-pelo-navegador]], [[cofre-de-acessos]], [[feedback-nenhum-agente-abre-o-vega]].
