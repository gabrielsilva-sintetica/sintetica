---
name: spider-gerenciado
description: "Spider como agente gerenciado (03/11): Sonnet baixo + conselheiro Opus, roda sozinho o tempo inteiro acordado pelo /opt/spider, nunca subagente; tudo pelo Atlas"
metadata:
  node_type: memory
  type: project
  originSessionId: 0d611008-d62f-489b-a6d1-e3bb7c4eef47
  modified: 2026-11-03T03:42:31.505Z
---

Desde 03/11/2026 o Spider é agente gerenciado na conta do Fernando (`agent_01LtDMmvSrJtzmg1h8JRvCmQ` v3, Sonnet 5.5 baixo, conselheiro Opus). Ordem do Gabriel: "roda o tempo inteiro, independente dos demais, e não subagente de algum outro; mas claro, ele conecta o tempo inteiro no Atlas". O `/opt/spider` o acorda (sessão por dia; ronda 240 min, achado novo, revisão 07:15) e acorda o Atlas antes de cada turno. VEGA v8 sem o Spider no time. Fonte: `docs/memorias/spider-gerenciado.md`.

**Why:** o Spider é vigia independente; o código roda 24 h de graça e a cabeça (modelo) só quando há o que investigar.

**How to apply:** nunca recolocar o Spider no time de outro agente. Mudar o agente: `setup-spider.mjs --atualizar` (VPS). Mudar o ritmo: variáveis `SPIDER_GERENCIADO_*` em `/etc/spider/spider.env`. Ligado a [[camadas-vega-atlas-piloto]], [[spider-na-vps]], [[feedback-sem-pendencias-erro-percebido]].
