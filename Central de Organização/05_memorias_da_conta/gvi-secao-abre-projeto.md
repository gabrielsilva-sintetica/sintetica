---
name: gvi-secao-abre-projeto
description: Seção do planeta abre o painel dela sem mexer na câmera; cartão de quem é (CartaoDoCorpo) substitui <title> na galáxia; no ar em 31/10
metadata:
  node_type: memory
  type: project
  originSessionId: ed3aae22-d0b7-49ea-ad24-b2a3212daddd
  modified: 2026-10-31T21:31:46.229Z
---

No ar em 31/10/2026 (main `65abd5eb`, Vercel READY). Clique numa seção dentro do planeta abre o painel da seção (`PainelLateralDoProjeto` modo seção) com dado real, incluindo `recent_runs` (migration `20261031250000`, aplicada). Foco do projeto é separado da câmera: fechar painel e Esc não tiram o zoom. `CartaoDoCorpo.tsx` é o cartão de quem é para todo corpo; corpo novo usa `useEventosDoCartao(chave, conteudo?)`, nunca `<title>`.

**Why:** Gabriel: "Ao clicar numa seção dentro do planeta tem que mostrar aquele projeto! E não tirar o zoom, uai" e "não tenho ainda o painel na nossa identidade visual".

**How to apply:** MD `docs/diario/execucoes/GVI-secao-abre-projeto--MD_EXECUCAO.md`. Aranhas do Spider ainda tinham `<title>` (sessão spiders-na-galaxia avisada). Com a janela da sessão escondida, o browser do app congela a câmera: conferir com Playwright headless contra o `next dev` (ver memória do repo). Ver [[galaxia-viva-cinco-frentes]], [[feedback-nada-de-controle-padrao]].
