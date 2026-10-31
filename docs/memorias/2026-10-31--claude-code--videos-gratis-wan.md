# Vídeos grátis das peças: Wan 2.2 no Colab pelo runner (31/10/2026)

- **Chat:** `videos-gratis-wan` (branch `claude/videos-gratis-wan-1cdfbf`). MD de execução: `docs/diario/execucoes/VID-videos-gratis-wan--MD_EXECUCAO.md`.
- **Receita replicável:** `agentes/colab/receitas/WAN.md` + `wan_video.py` + job `agentes/colab/jobs/exemplos/wan-video.job.json`. Peças em JSON com prompt PromptLens (`assets-src/videos-teste/fundicao-wan.pecas.json`); com `imagem` anima a imagem, sem `imagem` gera do texto.
- **Use fp16 na T4:** 223 s por peça de 2 s a 480 px (bf16 leva 913 s, mesma qualidade). Pico de 12,5 GiB.
- **Codificador de texto fora do pipeline** (classe `Texto`, sempre em bf16): o offload padrão estoura a T4. Não converta o transformer com `.to()`; use `dtype=` no `from_pretrained`.
- **`last_image` não fecha o loop** no 5B: feche com ping-pong (comando na receita) e `scripts/pecas/alfa.sh`.
- **Peso no Drive:** `python scripts/pecas/drive_subir.py pecas-videos/wan <arquivos>` (OAuth do painel em `~/.sintetica/painel-drive-b6.env.local`; só nomes). Vídeos da fundição e das nuvens já estão lá.
- **Peça real gerada:** fundição da galáxia, loop com alfa em `assets-src/videos-teste/fundicao-wan-loop.webm` (ainda não aplicada na tela; a galáxia é do chat `galaxia-acabamento`). Nuvens por texto entregues à Galáxia em `C:/dev/_painel_assets_originais/galaxia/superficies/nuvens-wan.mp4` (apagam ao longo do clipe).
- **Comparação e decisão:** `docs/integracoes/videos-gratis-e-wan.md` §10 (Wan para peça parada em lote; Omni para ação; Grok para volume; código para pulso puro). Spider: `agentes/spider/TREINAMENTO.md` §6.
- **Custo:** 266,35 → 264,78 CU. VM `wan-teste` desligada.
- **Estações da GVI (tarde de 31/10):** 704 px fp16 em ~12,5 min por estação na T4; loop de 6 s por ping-pong; alfa com `scripts/pecas/corpo_mascara.py` (mesmo enquadramento da original). Job reaproveitável: `assets-src/gvi/wan-gvi.job.json` + `estacoes-wan.pecas.json` (acrescente a peça e rode de novo: o checkpoint pula as prontas, se o `log.path` for o mesmo). As estações soltas foram reprovadas pelo Gabriel (seção = estrutura no terreno do planeta, sem loop): os WebM não foram para a tela; ficam só os MP4 de teste.
- **Ampliação na T4 (pedido da máquina viva, noite de 31/10):** `agentes/colab/receitas/ESRGAN.md`. Real-ESRGAN 1080→4096 em ~12 s por peça (na CPU da VPS, ~6 min). Troca pelo Drive `pecas-ampliacao/entrada → saida` (feitas vão para `feitas`); pedido ao `colab-vm` por `talk_to_agent` com `machine_job`; quem opera roda `bash agentes/colab/receitas/ampliar_pelo_drive.sh 4096`.
