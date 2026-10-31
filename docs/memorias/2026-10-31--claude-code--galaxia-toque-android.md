# Galáxia no toque (celular e APK): arraste que só mexia o céu — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code · **Projeto/branch:** `claude/galaxia-posicoes-56cfa1` → main `e6c3ee6`

## 1. Estado em uma tela
No toque (`pointer: coarse`) a galáxia não liga `will-change` na camada do mundo, o sol é imagem (sem vídeo em `foreignObject`) e os filtros saem durante o arraste. Desktop igual. Falta a conferência no aparelho real do Gabriel.

## 2. Decisões e o porquê
- O relato ("só o plano de fundo move em relação ao sol central") bate com: camada do mundo grande demais para a GPU do celular (some) + vídeo do sol em camada própria que não segue o transform + céu em canvas que segue desenhando.

## 3. O que aprendi
- Emulação de 375 no navegador do app não reproduz limite de GPU nem camada de vídeo do Android: conferir por propriedades (sol `<image>`, `will-change` vazio, filtros 0 no arraste) e pedir o olhar no aparelho.
- `pkill -f next-server` via `ssh '...'` mata a própria sessão (o padrão está na linha de comando): usar `kill $(pgrep -f "next-serve[r]")`.
- Túnel antigo segura a porta local: subir o novo em outra porta (3152, 3153) com outra porta reversa (19401, 19402).

## 4. Como continuar
1. Se no aparelho ainda falhar: ver no Chrome remoto (chrome://inspect com o celular no USB) a aba Layers e o console.

## 6. Ligações
`[[2026-10-31--claude-code--galaxia-posicoes-conexoes]]`, `docs/diario/execucoes/mobile-visualizacoes--MD_EXECUCAO.md`.

## 7. Segunda rodada (Gabriel: "Ainda falha")
Toque real (CDP) num Chromium de celular na VPS não reproduz: arraste e pinça certos. Hipótese: a pintura do SVG não acompanha no aparelho. No toque: sem filtros no SVG e `--inv` só quando o zoom muda (main `3a19752`). Se ainda falhar, precisa de sinal do aparelho (modelo, Chrome ou APK, um vídeo da tela).

## 8. Terceira rodada: o gesto não repinta o SVG
Pista do Gabriel: o Spider (canvas) funciona no aparelho. No toque, durante o gesto, o `<svg>` anda inteiro pelo compositor (`toqueBaseRef` + `transform` CSS no `<svg>`) e a câmera só entra no `<g>` ao soltar; `overflow: hidden` no `<svg>` no toque. Main `23896e3`. Se ainda falhar: abrir o celular no `chrome://inspect` (USB) e ver a aba Layers.

## 9. Quarta rodada: causa achada no Android da VPS
Android 15 (redroid) na VPS com o WebView 128: em modo toque, depois do arraste, sol e planetas somem da tela, mas estão na pintura do DevTools. Causa: o Chrome/WebView do Android decodifica imagem em segundo plano e mostra o quadro sem ela ("checker-imaging"), e a galáxia muda a cada quadro. Correção: `decoding="sync"` em todo `<image>` da câmera (`components/pecas/decodificar.ts`). Main `a4cde1f`. Ferramenta: `scripts/android-na-vps/` (subir, testar, `docker stop android-teste`). Toda tela nova com imagem num SVG que se move passa a usar `DECODIFICAR_NA_HORA`.
