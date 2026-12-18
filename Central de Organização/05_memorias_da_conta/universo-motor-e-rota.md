---
name: universo-motor-e-rota
description: "/universo no ar (31/10): galáxia e mapa do Spider em camadas, portais só com dado real, travessia por zoom; contrato em docs/integracoes/universo.md"
metadata:
  node_type: memory
  type: project
  originSessionId: dabf32a1-1777-4681-8dae-3091a30bc772
  modified: 2026-10-31T04:54:18.424Z
---

Pedido do Gabriel (31/10/2026): página só dos ambientes criativos num mundo contínuo, com viagem por zoom, arrasto e clique e conexões 100% verdadeiras. Feito na branch `claude/universo-motor-2e8d36`, empurrada na `main`.

- Motor em `apps/painel/lib/universo/` (câmera movida do Spider com re-export, Retratil, tipos, portais, viagem); página em `features/universo/`; contrato em `docs/integracoes/universo.md`; MD `docs/diario/execucoes/UNI-universo-motor--MD_EXECUCAO.md`.
- Cada ambiente expõe um `AmbienteHandle` (camera, corpo em px de tela, cameraDoCorpo…); o Universo lê a câmera a cada quadro e atravessa quando o portal enche a tela. Portal só onde o dado existe nos dois lados (`projeto:<slug>`, `agente:<slug>`; `agente:spider` = estação do Spider).
- Peças `portal-anel` e `nebulosa-passagem` geradas aqui no Gemini Pro (`scripts/pecas/universo.py`; WebP com `method=4`, o 6 trava).
- Ligado às Transições (71fa9a8, 31/10): cruzar portal = `viajar({..., corpo, trocar})`; o shell toca dobra e sons e corta dentro de View Transition no cruzeiro; HUD mostra o ambiente de dentro por `hospedarAmbientes`. Sem shell, cena própria. Conferido no dev server local (1440 e 375); seção "Para a VPS" com 5 pedidos no MD UNI.

**Why:** o Gabriel quer sensação de software/videogame, com ambientes ligados por dados reais, nada decorativo.
**How to apply:** ambiente novo = `docs/integracoes/universo.md` §8. Ver [[spider-mapa-ao-vivo]] e [[galaxia-polimento-nivel-spider]].
