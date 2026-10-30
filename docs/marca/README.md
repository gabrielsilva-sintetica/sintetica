# `docs/marca/` — marca do Vega para quem gera peças

| Arquivo | O que é |
|---|---|
| `vega-monograma.svg` | monograma do Vega (barra, duas pernas, haste), coordenadas oficiais |
| `vega-mascara.svg` | máscara (contorno, olhos) com o corte lilás `#B1AAE4` |
| `brandbook-referencia.png` | folha anexada nos pedidos ao GPT: monograma, máscara, corte e paleta `#030305 #7C3AED #C084FC #E9D5FF #B1AAE4 #F4F3F0`; refeita por `scripts/pecas/brandbook.py` |

Na tela a marca vem do `VegaMarca` (`packages/vega`). **O Vega vem da logo da Sintetica, mas não é ela** (Gabriel, 2026-10-30): na primeira aparição de cada página o `VegaMarca` abre como o monograma e se transforma no rosto do Vega (máscara, fendas dos olhos e o corte lilás; `POSES_ROSTO` e `CONTORNO_DO_ROSTO` em `geometria-marca.ts`, janela em `abertura-da-pagina.ts`); o monograma parado fica só onde é a marca da empresa (ao lado do nome SINTETICA, `sintetica`). Peça nova do Vega leva a máscara e o corte, não o monograma. Estes arquivos são para geração de imagem e para o Antigravity desenhar ícones vetoriais nas formas exatas.

## Conexões
`docs/integracoes/pecas-visuais.md` (fluxo), `scripts/pecas/brandbook.py`.
