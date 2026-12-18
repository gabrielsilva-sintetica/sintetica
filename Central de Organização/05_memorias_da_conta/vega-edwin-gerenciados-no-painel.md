---
name: vega-edwin-gerenciados-no-painel
description: "chat do painel com seletor Quem responde (Vega, VEGA gerenciado, Edwin gerenciado); no ar 02/11; ids do estado.json; painel-api da VPS estava velha"
metadata:
  node_type: memory
  type: project
  originSessionId: a91da752-6f06-4e7c-ab56-5700e45bf50c
  modified: 2026-11-03T01:17:29.614Z
---

Desde 02/11/2026 o chat principal e o flutuante têm o seletor "Quem responde": Vega (padrão), VEGA gerenciado e Edwin gerenciado (Claude Platform, conta do Fernando). Código em `services/agente/src/gerenciado/`; ids, versões, ambiente MCP e cofre lidos de `agentes/camadas-piloto/estado.json` no boot do painel-agente (VPS). Uso em `painel.llm_usage` com conta vega (purposes `vega-gerenciado`, `edwin-gerenciado`, `atlas`, `:tempo`, `:ajuste`). Memória completa: `docs/memorias/2026-11-02--claude-code--vega-edwin-gerenciados-no-painel.md`.

**Why:** ordem do Gabriel de testar os gerenciados em produção com execuções simples e baratas, mantendo o Vega de sempre como alternativa.

**How to apply:** mudar versão/agente = atualizar o estado.json na main, pull na VPS e reiniciar `painel-agente`. A painel-api da VPS roda de `/srv/sintetica/sintetica/target/release/painel-api`: depois de mudar `services/painel-api`, recompilar lá (`cargo build --release -p painel-api`) e reiniciar — em 02/11 ela estava num binário de 01/11 15:42 e descartava `conta`. O caminho automático do Edwin segue na fila da VPS ([[feedback-nenhum-agente-abre-o-vega]]); ver [[camadas-vega-atlas-piloto]].
