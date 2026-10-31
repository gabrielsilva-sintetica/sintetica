# Universo: motor compartilhado e a rota `/universo` (31/10/2026)

**O que existe:** a página `/universo` (item "Universo" no menu, depois do Spider) com a galáxia da frota e o mapa do Spider num mundo contínuo. Zoom para dentro de um planeta/estação da galáxia atravessa para o cluster do mesmo projeto no mapa; a estação do Spider da galáxia leva ao Spider no fim da teia; afastar além do quadro de tudo no mapa volta à galáxia, no mesmo corpo. Menu retrátil (Galáxia, Mapa, Portais, Tela cheia), `?ambiente=` e `?foco=` como nas telas isoladas.

**Como funciona (decisão):** cada ambiente fica com a câmera e o desenho dele (galáxia SVG, mapa canvas). O Universo hospeda uma camada por ambiente, lê `camera()` e `corpo()` de quem está na tela a cada quadro e, quando um portal enche a tela, enquadra o destino no mesmo dado e roda a cena (escala e opacidade em volta do portal, anel de luz e véu de nebulosa). Nada foi reescrito. Contrato completo em `docs/integracoes/universo.md`; motor em `apps/painel/lib/universo/` (câmera, Retratil, tipos, portais, viagem); página em `apps/painel/features/universo/`.

**Portais só onde o dado existe nos dois lados** (`montarPortais`): projeto (`projeto:<slug>`) e agente (`agente:<slug>`; na galáxia só especialistas e diretores centrais têm posição fixa, as luas giram por CSS). Chave do dado é sempre `<tipo>:<slug>`.

**Ganchos para animação (chat Transições):** eventos `universo:viajar` e `universo:aproximando` em `window`; `definirEstado` de `lib/viagem` (HUD, sons); `data-viagem`, `--aproximacao`, `--viagem` no palco.

**Peças:** `public/painel/universo/portal-anel.webp` e `nebulosa-passagem.webp` (Gemini Pro 2048, prompts no método PromptLens, alfa por `scripts/pecas/universo.py`, originais em `C:\dev\_painel_assets_originais\universo\gemini\`). WebP com alfa: `method=4` (o `method=6` travou mais de 5 min no 1536).

**Como evoluir:** ambiente novo = `docs/integracoes/universo.md` §8. A extração de proximidade, pulsos de rádio e níveis de detalhe só vale quando o terceiro ambiente existir.

**Pendências honestas:** o Universo mostra a galáxia e o mapa com os controles de cada um (todos retráteis); a galáxia não tem "embutida" (o `/` continua intacto). Conferência visual em 375 e capturas finais: ver o MD de execução `UNI-universo-motor--MD_EXECUCAO.md`.
