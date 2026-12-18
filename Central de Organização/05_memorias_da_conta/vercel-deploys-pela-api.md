---
name: vercel-deploys-pela-api
description: Como ver deploys e logs de build da Vercel do painel (API com o token do projeto); build com ERRO trava a publicação de todos os chats e o site fica no deploy antigo
metadata:
  type: reference
---

O site `https://sintetica-painel-olive.vercel.app` publica a cada push na `main`. Quando uma tela publicada 'não mudou', antes de culpar o service worker confira se o build passou: a Vercel só mostra UM erro de tipo por vez e, se o build falha, a produção fica no último deploy bom (ou em um deploy de CLI antigo).

**Como ver:** `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` em `~/.sintetica/painel-prod.env` (nunca imprimir os valores). `GET https://api.vercel.com/v6/deployments?projectId=<id>&teamId=<org>&limit=10&target=production` lista (estado READY, ERROR, BUILDING; `meta.githubCommitSha`); `GET /v3/deployments/<uid>/events?teamId=<org>&limit=-1` traz o log do build. O MCP da Vercel (`mcp__vercel__*`) não enxerga este projeto. Para esperar um commit ficar pronto, um script que consulta a lista em loop (fora do Monitor: o Monitor acorda a cada linha impressa).

**Why:** em 31/10/2026 (00:00 a 00:20) um `loading="lazy"` em `<image>` de SVG quebrou o build de todos e o mapa do Spider parecia 'sumido'.

**How to apply:** depois de cada push que vá para a tela, olhar o estado do deploy do commit antes de conferir a tela; `npx tsc --noEmit` no painel antes de empurrar. Ligação: [[feedback-publicar-pelo-push]], [[spider-mapa-ao-vivo]].
