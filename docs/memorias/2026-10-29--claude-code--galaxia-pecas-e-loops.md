# Galáxia da frota: peças com a marca do Vega e loops do Grok — memória do agente

- **Data:** 2026-10-29 · **Agente:** claude-code · **Projeto/branch:** sintetica / `feat/frota-galaxia` (publicada na `main` em `b5c419e` e `8302cd4`)

## 1. Estado em uma tela
- No ar e conferido (1440 e 375): sol (loop Veo), 4 estações de batalha e 2 estações do Vega com loop do Grok; luas e estações de bot com loop quando o agente trabalha ou o planeta está focado; naves paradas; zoom, mapa, painel lateral e cartão do Antigravity (rodada 1).
- Catálogo único `apps/painel/components/pecas/catalogo.ts` + `PecaNoSvg`; teste `tests/unit/pecas-visuais.test.tsx`; suíte 359/359.
- Rodada 2 do Antigravity juntada e no ar (`f09af4d`): céu em camadas com paralaxe por cima do céu do GPT, `IconeDaPeca` (redesenhado na juntada), gaveta e cartão no celular, legenda no mapa. Correções da juntada no MD D1b.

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
1. Ao juntar trabalho do Antigravity: procurar dados inventados (ele preencheu a frota de reserva com projetos fictícios) e fundos opacos por cima do céu do GPT.
2. Planetas (`planeta-1..6`) ainda são genéricos e sem loop: próxima peça do GPT (com a marca) e loop no Grok pelo mesmo fluxo.

## 5. Pendências e riscos
- Nenhum risco aberto no que foi publicado.

## 6. Ligações
`docs/integracoes/pecas-visuais.md`, `assets-src/galaxia/*.json`, `[[2026-10-29--claude-code--frota-do-grok]]`, `[[2026-10-29--antigravity--galaxia]]`.
