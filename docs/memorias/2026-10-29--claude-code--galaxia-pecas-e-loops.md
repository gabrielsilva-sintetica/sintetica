# Galáxia da frota: peças com a marca do Vega e loops do Grok — memória do agente

- **Data:** 2026-10-29 · **Agente:** claude-code · **Projeto/branch:** sintetica / `feat/frota-galaxia` (publicada na `main` em `b5c419e` e `8302cd4`)

## 1. Estado em uma tela
- No ar e conferido (1440 e 375): sol (loop Veo), 4 estações de batalha e 2 estações do Vega com loop do Grok; luas e estações de bot com loop quando o agente trabalha ou o planeta está focado; naves paradas; zoom, mapa, painel lateral e cartão do Antigravity (rodada 1).
- Catálogo único `apps/painel/components/pecas/catalogo.ts` + `PecaNoSvg`; teste `tests/unit/pecas-visuais.test.tsx`; suíte 359/359.
- Antigravity na rodada 2 (prompt e atualização em `docs/diario/execucoes/D1c-prompt-antigravity-galaxia-rodada-2.md`): ícones vetoriais das peças, céu em camadas, conferência no celular.

## 2. Decisões e o porquê
- GPT altíssimo nível, Antigravity nível médio e código, Grok volume; os três ao mesmo tempo (Gabriel, 2026-10-29).
- Casco sólido (alfa = maior entre o corpo e o brilho): o alfa só pelo brilho deixava o metal escuro translúcido.
- Loops em 720p: é o máximo do Grok com primeiro e último quadro (1080p só sem imagem).
- Estação de batalha: variação B do Grok (a A riscava o casco e lavava o monograma); estação: variação que não deforma a máscara.

## 3. O que aprendi
- Originais do GPT pelo `naturalWidth` (a prévia dava 640 px). Vídeo do Grok por `fetch` na página. Detalhes em `docs/integracoes/pecas-visuais.md`.
- Grok só carrega imagem do domínio do painel: publicar a fonte antes de gerar.
- Heredoc no Bash come barra invertida em script Python: escrever o script num arquivo.

## 4. Como continuar
1. Quando o Antigravity avisar, juntar a `feat/frota-front-antigravity` na `main`, ligar o ícone vetorial no catálogo se ele pedir, conferir no ar.
2. Planetas (`planeta-1..6`) ainda são genéricos e sem loop: próxima peça do GPT (com a marca) e loop no Grok pelo mesmo fluxo.

## 5. Pendências e riscos
- Nenhum risco aberto no que foi publicado.

## 6. Ligações
`docs/integracoes/pecas-visuais.md`, `assets-src/galaxia/*.json`, `[[2026-10-29--claude-code--frota-do-grok]]`, `[[2026-10-29--antigravity--galaxia]]`.
