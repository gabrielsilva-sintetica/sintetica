# Memória — Camada de nuvens sobre a superfície do planeta (Galáxia)

- **Data:** 2026-10-31
- **Agente:** antigravity (Distilla, branch `vps/gal-nuvens-superficie`)
- **Frente:** `GAL-galaxia-polimento` (item 2 de "Para a VPS")

## O que foi entregue
1. **Peça e tratamento (`scripts/pecas/nuvens_superficie.py` + `scripts/pecas/alfa.sh`):**
   - `apps/painel/public/painel/galaxia/nuvens-superficie-loop.webm` (384×384, 24 fps, 6,0 s = 144 quadros, VP9 `yuva420p` com `alpha_mode=1`, 533 KB).
   - `apps/painel/public/painel/galaxia/nuvens-superficie.webp` (512×512 RGBA, `canto alfa = 0`, cobertura de filamentos 13,3%) e `apps/painel/public/painel/galaxia/mini/nuvens-superficie.webp` (256×256 RGBA).
   - Descritor completo com o prompt PromptLens de 8 blocos e o comparativo entre a versão do Antigravity e a versão do Wan 2.2 no Colab (`nuvens-t2v.mp4` / `nuvens-wan.mp4`) em `assets-src/galaxia/nuvens-superficie.json`.
   - Registro no catálogo único `apps/painel/components/pecas/catalogo.ts` (`id: 'nuvens-superficie'`).
2. **Aplicação na superfície (`apps/painel/features/agentes/frota/SuperficieDoPlaneta.tsx` e `galaxia.module.css`):**
   - Camada `.superficieNuvens` dentro do `<clipPath>` circular do planeta, acima da textura e dos ladrilhos de detalhe e abaixo do gradiente de sombra (`luz`) e da atmosfera da borda (`ar`).
   - Deriva lenta com `PARALAXE_DAS_NUVENS = 0.6` da rotação da textura (`PERIODO_DAS_NUVENS_S = 1500` s contra `900` s da textura), orientação inicial determinística por `anguloDasNuvens(chave)` e opacidade `OPACIDADE_DAS_NUVENS = 0.2` (20%), adelgaçando ao descer para o close-up de baixa altitude (`perto`, 3800 px) para não esconder nem borrar as cidades.

## Lições técnicas (para o Spider e o Distilla)
- **Zero borda espacial e temporal em loops circulares:** em camadas que giram sobre um círculo em SVG (`foreignObject` + `<video>`), se o vídeo encostar nas 4 bordas do quadrado, a rotação ou a camada de composição do Chromium pode mostrar a borda do quadro. O envelope radial (`r >= 0,94` com alfa = 0 no próprio vídeo/WebP) somado a `border-radius: 50%` elimina qualquer borda; frequências temporais inteiras em $[0, 2\pi)$ fazem o quadro 144 casar exatamente com o quadro 0.
- **Comparação com o Wan 2.2 (`t2v` no Colab):** para elementos atmosféricos em deriva contínua, o modo `t2v` do Wan 2.2 não fixa o último quadro igual ao primeiro (`ultimo_quadro: false`) e preenche o quadrado até os cantos; o script `python3 scripts/pecas/nuvens_superficie.py --wan <mp4>` aplica a máscara circular + ping-pong de 6 s + `alfa.sh` para quem quiser converter o MP4 do Wan sem emenda.
