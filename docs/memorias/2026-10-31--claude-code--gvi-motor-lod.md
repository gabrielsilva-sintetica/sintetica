# Galáxia viva, frente 1: motor de níveis de detalhe (31/10/2026, Claude Code)

- **Pedido:** zoom total sem perder definição em toda a galáxia, com estudo de renderização de jogo (plano `GVI-galaxia-viva--MD_EXECUCAO.md`).
- **Feito e na main:** contrato `docs/integracoes/niveis-de-detalhe.md` (pirâmide de 512 px, `<corpo>/<versao>/<z>/<x>-<y>.webp`, manifesto por corpo + `indice.json` no bucket público `galaxia-lod`, limiares, corpo novo); cortador `scripts/pecas/piramide.py`; motor `apps/painel/features/agentes/frota/lod/` (fila pelo centro, LRU 192/96 MB, Cache API, limite de zoom pelos corpos grandes na vista); `PecaNoSvg` e a superfície passam pelo motor. Estudo no `GVI-motor-lod--MD_EXECUCAO.md`.
- **Conferido:** local em 1440 e 375 (porta 3193, `gvi-motor-lod-web`); tsc e 141 testes na VPS.
- **Nada borra porque a câmera para no fim da peça.** Hoje as peças são as antigas (até 2048 px): estação para em ~×46. O ganho vem quando a fábrica (frente 4) publicar os pedaços 4K: o limite anda sozinho, sem deploy.
- **Armadilhas:** Storage do Supabase responde `no-cache` (o disco é a Cache API); limite só pelo corpo do centro falha com zoom sob o ponteiro; manifesto tem de ser buscado cedo (inclusive com o loop em vídeo tocando).
- **Retomar por:** `docs/diario/execucoes/GVI-motor-lod--MD_EXECUCAO.md` → "Estado e o que falta".
