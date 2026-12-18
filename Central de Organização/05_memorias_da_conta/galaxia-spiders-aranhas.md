---
name: galaxia-spiders-aranhas
description: "Aranhas do Spider na galáxia e no mapa: uma por caso aberto, fonte única features/spider/aranhas, desenho por programa e gesto no corpo (31/10)"
metadata:
  node_type: memory
  type: project
  originSessionId: 4a565b86-5705-4a3c-a6a9-0bea765f5173
  modified: 2026-10-31T21:21:31.545Z
---

Frente 6 da galáxia viva (31/10/2026). Cada caso aberto em painel.spider_casos é uma aranha, com o mesmo dado na galáxia (/) e no mapa (/spider).

- **Fonte única:** `apps/painel/features/spider/aranhas/` (casos, quem, mudancas, ronda, desenho, gestos).
- **Na galáxia:** `features/agentes/frota/AranhasDaGalaxia.tsx`.
  - A aranha sai do braço da estação do programa que achou o caso, por um fio de teia.
  - Age no alvo com gesto visível: inspecionar, soldar, tecer ou capturar.
  - Quando o caso fecha, recolhe o fio e volta.

**Why:** pedidos do Gabriel:
- "spiders também na galáxia viva, conectados à estação deles";
- "aplicar no próprio Mapa do Spider";
- "designs diferentes e interação de verdade".

**How to apply:** retomar por `docs/diario/execucoes/GVI-spiders-na-galaxia--MD_EXECUCAO.md`.
- Check novo do Spider vai para um programa em `CHECKS` (`casos.ts`).
- Peças 4K `aranha-<programa>` foram pedidas à fábrica. Quando chegarem, trocar o id da peça em `Aranha`.
- Ligado a [[galaxia-viva-cinco-frentes]] e [[spider-mapa-ao-vivo]].
