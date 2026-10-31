---
name: transicoes-jogo
description: lib/viagem (viajar), ViagemDoShell, HUD de ambientes na borda direita, sons de viagem, peças tunel/moldura; no ar em 31/10
metadata:
  type: project
---

Camada de transição do painel (chat TRN, 31/10/2026). `viajar({de,para,foco})` em `apps/painel/lib/viagem/` toca a dobra (canvas + `public/painel/viagem/tunel.webp` e `moldura.webp`, Gemini Pro 2048 px, alfa por `scripts/pecas/viagem.py`) e navega; `components/viagem/ViagemDoShell.tsx` intercepta links internos com View Transition, prefetch e barra de carga; HUD retrátil na borda direita (Alt+1..3, Alt+H). Sons novos em `lib/sons.ts` (`viagem*`, `ambiente*`, `hud*`).

**Why:** pedido do Gabriel de painel com cara de software/videogame.
**How to apply:** o chat do Universo vira `pronto:true` do `universo` em `lib/viagem/ambientes.ts`; novos portais chamam `viajar`. Veja `docs/diario/execucoes/TRN-transicoes-jogo--MD_EXECUCAO.md`. Teste de pré-visualização: o painel de navegador roda a rAF devagar, não é medida de fps.
