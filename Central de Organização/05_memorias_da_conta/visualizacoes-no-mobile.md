---
name: visualizacoes-no-mobile
description: Auditoria das visualizações criativas no celular (30/10/2026); o que foi corrigido e como repetir; toda visualização nova tem de ser conferida em 375 e 768
metadata:
  node_type: memory
  type: project
  originSessionId: ffe1a457-c8c0-4df6-a8db-8fc409bc6752
  modified: 2026-10-31T20:30:40.381Z
---

Pedido do Gabriel (30/10/2026): garantir que todas as visualizações criativas funcionem no mobile e ir auditando. Corrigido: nomes de planeta cortados no retrato da galáxia, HUD do mapa do Spider cobrindo o desenho, nós do núcleo do Vega saindo da seção, mapa A2A abrindo no canto vazio, rótulos de 8,5 px, migalha do cabeçalho em 3 linhas. Quadro completo e achados fora do escopo em `docs/diario/execucoes/mobile-visualizacoes--MD_EXECUCAO.md`.

**Why:** o Gabriel usa o painel no celular; visualização que só funciona no desktop não conta como entregue.
**How to apply:** toda visualização nova (canvas, svg, mapa) é conferida em 375×812 e 768×1024 antes de dizer que está pronta; medidor de estouro horizontal em cada rota. Defeito que só aparece no aparelho (31/10: galáxia sumindo ao arrastar) se reproduz no Android 15 em Docker na VPS (`scripts/android-na-vps/`, WebView do sistema, nunca no PC do Gabriel); todo `<image>` em SVG que se move leva `DECODIFICAR_NA_HORA` (`decoding="sync"`). Ver [[galaxia-posicoes-com-porque]], [[entregar-de-verdade]].
