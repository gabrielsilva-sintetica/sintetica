# Galáxia viva, frente 1: motor de níveis de detalhe (31/10/2026, Claude Code)

- **Pedido:** zoom total sem perder definição em toda a galáxia, com estudo de renderização de jogo (plano `GVI-galaxia-viva--MD_EXECUCAO.md`).
- **Feito e na main:** contrato `docs/integracoes/niveis-de-detalhe.md` (pirâmide de 512 px, `<corpo>/<versao>/<z>/<x>-<y>.webp`, manifesto por corpo + `indice.json` no bucket público `galaxia-lod`, limiares, corpo novo); cortador `scripts/pecas/piramide.py`; motor `apps/painel/features/agentes/frota/lod/` (fila pelo centro, LRU 192/96 MB, Cache API, limite de zoom pelos corpos grandes na vista); `PecaNoSvg` e a superfície passam pelo motor. Estudo no `GVI-motor-lod--MD_EXECUCAO.md`.
- **Conferido:** local em 1440 e 375 (porta 3193, `gvi-motor-lod-web`); tsc e 141 testes na VPS.
- **Nada borra porque a câmera para no fim da peça.** Com as peças 4K da fábrica publicadas, o limite andou sozinho, sem deploy (rodada 3, abaixo).
- **Armadilhas:** Storage do Supabase responde `no-cache` (o disco é a Cache API); limite só pelo corpo do centro falha com zoom sob o ponteiro; manifesto tem de ser buscado cedo (inclusive com o loop em vídeo tocando).
- **Rodada 3 (31/10, noite):** com as peças 4K da fábrica, a estação Vega vai de ×46 a ×149 (1440) e ×122 (375), sede ×140, IOCUS ×412, todas no nível 3. **Só o sol ainda segura a câmera (×18/×15; peça de 720 px):** `sol` entrou no `CATALOGO` do `scripts/pecas/fabrica_pedidos_gvi.py`; falta rodar na VPS depois do merge na main (`cd ~/fabrica-repo && git pull && python3 scripts/pecas/fabrica_pedidos_gvi.py`), sem SSH nesta máquina.
- **Armadilhas da conferência:** ponteiro fora do palco = a roda rola a página e parece limite; Chrome headless cai no zoom fundo com pouca RAM livre (pico ~1,3 GB, igual sem filtros e sem `overflow`); `git fetch` só com `env -u GH_TOKEN`.
- **Retomar por:** `docs/diario/execucoes/GVI-motor-lod--MD_EXECUCAO.md` → "Rodada 3".
