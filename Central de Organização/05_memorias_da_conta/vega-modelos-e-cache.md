---
name: vega-modelos-e-cache
description: "Desde 01/11: Vega, Edwin e leituras no Haiku em esforço mínimo; Distilla Sonnet ALTO; Spider Sonnet mínimo; Opus mínimo só consultar_opus; prompt do Vega < 100 mil tokens"
metadata:
  node_type: memory
  type: project
  originSessionId: 837ffae1-0280-43ba-8269-556015a24a7b
  modified: 2026-11-01T15:26:22.526Z
---

Desde 2026-11-01 (pedido do Gabriel: "até o modelo Sonnet é demais para as tarefas cotidianas ... 90% de tudo, pode deixar o Haiku ... todos eles com baixo nível de esforço"): o chat do Vega (manager), scout e worker rodam no `claude-haiku-5-5` em esforço `low`; Opus 5.5 em `low` só no `consultar_opus` (estrategista); **Distilla no `claude-sonnet-5-5` em esforço `high`** (ajuste do Gabriel no mesmo dia: "NÃO NÃO NÃO, Distilla no Sonnet também, Sonnet alto"); Spider (conserto e diagnóstico) e o código da fila da VPS no Sonnet em `low`; Edwin no Haiku (chat e fila da VPS). Mapa em `services/agente/src/camadas.ts`, `services/executor-vps/src/config.mjs` (`EXECUTOR_MODELO_<TIPO>`, `EXECUTOR_ESFORCO_<TIPO>`) e `services/spider/src/config.mjs` (`SPIDER_CONSERTO_MODELO`, `SPIDER_CONSERTO_ESFORCO`).

**Why:** o custo de uma pergunta é o número de voltas (cada volta relê a BASE do cache). O Haiku cobra 5x mais acima de 100 mil tokens de prompt; por isso a BASE ficou em 186 mil caracteres (lista `SOB_DEMANDA` em `base-build.ts`) e o núcleo de ferramentas em 20 (`nucleo.ts`; as adiadas não contam no prompt, medido): prompt do Vega 98.352 tokens, ~US$ 0,001 por volta (era ~US$ 0,033 no Sonnet).

**How to apply:** nunca deixar `tools` do Vega variar por mensagem; ferramenta nova entra adiada. Antes de pôr ferramenta no núcleo ou documento na BASE, contar: `npm run base:contar -w @sintetica/agente -- --env ~/.sintetica/painel-prod.env` (gratuito); passar de 100 mil encarece tudo 5x. Nenhum agente testa abrindo conversa do Vega ([[feedback-nenhum-agente-abre-o-vega]]). Ver [[cache-e-memoria-dos-agentes]] e [[distilla-subagente-frontend]].
