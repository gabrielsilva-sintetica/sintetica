# `assets-src/spider/` — descritores das peças do Spider

Um `.json` por peça (prompt literal, original, upscaling no Gemini Pro, tratamento), como em `assets-src/galaxia/`. Fluxo: `docs/integracoes/pecas-visuais.md`. Originais fora do Git em `C:\dev\_painel_assets_originais\spider\` (`gpt-original/`, `gemini-upscale/`, `grok/`).

| Peça | O que é | Estado |
|---|---|---|
| `spider-hero` | retrato da aranha mecânica (hero, gaveta da teia e ficha do Manual de Bordo) | imagem + loop do Grok no ar |
| `estacao-spider` | estação do Spider na galáxia | imagem e loop do Grok no ar |
| `teia` (manifesto dos Workers) | cinco nós (Sol, Diretor, Gerente, Indústria, Worker), fundo 2752 px, banner da página e loop de 6 s da teia | feitas pelos Workers da frota (Gemini Pro e Grok Imagine), tratadas por `scripts/pecas/teia_spider.py`, no ar |

Ícone de 16–32 px, logo animado e teia são código (`apps/painel/components/spider/`), não geração.
