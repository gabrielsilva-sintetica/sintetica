---
name: distilla-subagente-frontend
description: Distilla = subagente de front-end do Vega; fundido e construído em 2026-10-30 na feat/distilla (worktree C:\dev\Sintetica-wt\distilla); retomar pelo D3-distilla--MD_EXECUCAO.md
metadata:
  node_type: memory
  type: project
  originSessionId: 7eac4557-f078-4fe1-ba81-2fde79c7863f
  modified: 2026-10-30T03:14:40.006Z
---

O Gabriel deu nome ao subagente de front-end do Vega: **Distilla** (destilar até sobrar o melhor). Ele pediu para executar **na hora, à parte da fila** (não esperar a T14), e somar quando terminar.

Feito em 2026-10-29/30 na branch `feat/distilla` (worktree `C:\dev\Sintetica-wt\distilla`):
- `C:\dev\aprendizado_frontend` fundido em `agentes/distilla/` com histórico (`git subtree`); porta de entrada `agentes/distilla/DISTILLA.md`; lições em `memorias/APLICACOES.md`.
- Agente em `services/agente/src/distilla/` (BASE própria cacheável, índice BM25, polimento 5x com uma lente por rodada); Vega chama por `invocar_distilla` e marca projetos com `atribuir_distilla`; evento SSE `subagent`.
- Chat: `ExecucoesDoVega` (máscara do Vega) e `SubagenteCard`; painel-api grava o bloco `execucoes` no histórico.
- Logo: GPT (funil + gota, conceito A); vetor `DistillaMarca` em `packages/vega/src/distilla/`.
- `toolkits/` virou o pacote `@sintetica/distilla-toolkits` (`npm run distilla:kit`).
- Memórias do site da Sintetica e da K2CON: coleção `memorias-distilla` (76 docs, juntados pelo Cobaia).

**Why:** o Distilla automatiza o polimento que o Gabriel fazia à mão, de novo e de novo.
**How to apply:** retomar pelo `docs/diario/execucoes/D3-distilla--MD_EXECUCAO.md`; pendentes ali: a D3b do Antigravity (`DistillaDestilando`) e o loop do emblema no Grok. Decisões fechadas, não perguntar de novo ([[feedback-nao-reabrir-decisoes]]). Fluxo: [[geradores-em-tres-faixas]], [[imagens-do-gpt-sem-download]] (link compartilhado primeiro), [[aplicar-tudo-no-front]].
