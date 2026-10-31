# `assets-src/galaxia/` — descritores das peças da galáxia

Um `.json` por peça (prompt, gerador, original, upscaling, tratamento e derivados publicados), modelo `assets-src/spider/estacao-spider.json`. Fluxo dos geradores: `docs/integracoes/pecas-visuais.md`; métodos: `docs/integracoes/metodos-pecas-e-visualizacoes.md`. Originais fora do Git em `C:\dev\_painel_assets_originais\galaxia\` (e `gvi\` para a fábrica).

| Arquivo | O que é |
|---|---|
| `planeta-1..6`, `estacao`, `estacao-vega`, `estacao-de-batalha`, `estaleiro`, `fundicao`, `cruzador`, `nave`, `carga`, `worker`, `sol-loop`, `asteroides`, `ceu-*`, `superficies` | peças da galáxia de `/` (parada + loop), uma por arquivo |
| `pecas-gvi.json` | **fila da fábrica de peças 4K** da galáxia viva: uma peça por item (corpo do contrato de níveis, brief PromptLens em blocos, gerador, estado e porquê). Quem lê e grava: `scripts/pecas/fabrica.py`; a máquina viva acrescenta com `fabrica.py novo` |

## Conexões
`apps/painel/public/painel/galaxia/` (derivados), `scripts/pecas/` (tratamento e fábrica), bucket `galaxia-lod` (pirâmides, `docs/integracoes/niveis-de-detalhe.md`), `apps/painel/features/agentes/frota/`.
