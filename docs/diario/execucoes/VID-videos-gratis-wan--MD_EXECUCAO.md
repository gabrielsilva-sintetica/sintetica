# Vídeos grátis e Wan: MD de execução

- **Chat:** `videos-gratis-wan` (iniciado pelo chat `propostas-sintetica`/`galaxia-posicoes` a pedido do Gabriel, 2026-10-31). **Branch:** `claude/videos-gratis-wan-1cdfbf`.
- **Pedido (palavras do Gabriel):** estudar workers gratuitos e geradores de navegador, baixar o Wan 2.2 numa VM do Colab para as animações simples e estáticas, usar o Omni para as complexas, e salvar o que funcionar para a Spider e os demais chats. Nada de compra de API.
- **Entregáveis:** `docs/integracoes/videos-gratis-e-wan.md` (continuidade), `scripts/pecas/wan_colab.sh` + `wan_colab_vm.py` (+ README da pasta), exemplos em `assets-src/videos-teste/`, avisos aos chats.

## Linha do tempo
1. Lidos: processo, `painel-vms-e-workers.md`, `colab.md`, `pecas-visuais.md`, `apis-de-midia-compilado.md`. Achado: o CLI `colab` do WSL já está logado (267 CU, T4 a ~1,57 CU/h) e cria VM por comando.
2. Sessão T4 high-mem criada (`wan-teste`); T1 a T3 falharam por `ftfy` (ver MD de continuidade, T1-T3).
3. Omni no navegador testado ponta a ponta (T5): vídeo 1280x720, 10 s, com naves entrando e saindo; alfa gerado e conferido.
4. VPS e `agy` verificados (T6); DeepSeek e Wan Create exigem login (T7).
5. Wan 2.2 5B na T4 pelo `wan_colab.sh` (conta anterior): 480x480, 49 quadros, 25 passos, bf16, último quadro = primeiro: **956 s de geração**, 14,27 GiB de VRAM de pico, estação estável mas com blocos de ruído colorido no fundo preto nos quadros finais (`C:\dev\_painel_assets_originais\videos-teste\vega-wan5b-480.mp4`).
6. Retomada na conta nova (31/10, ~01:40): `git merge origin/main`, MD renomeado para `VID-…`. Receita do runner `agentes/colab/receitas/wan_video.py` (retomável por peça, `resultado.json`), job `agentes/colab/jobs/exemplos/wan-video.job.json`, peças em `assets-src/videos-teste/fundicao-wan.pecas.json`. Peça real: **fundição** (indústria de GPU/Colab da galáxia, sem loop ainda). Três variantes para medir: fp16 com último quadro, fp16 livre, bf16 com último quadro.
7. Sessão `wan-teste` reaproveitada (cache do modelo de 32 GB já baixado; kernel reiniciado para liberar 30 GB de RAM); estado local marcado como criada por esta frente para o `parar` desligar. Runner disparado às 04:42 UTC, log em `logs/colab/wan-video-fundicao`.

## Estado
Ver `docs/integracoes/videos-gratis-e-wan.md` §9. Concluído em 31/10. Sessão `wan-teste` desligada. Nenhuma VM aberta por esta frente.
8. Três falhas de memória na T4 até a receita estabilizar (detalhe em `agentes/colab/receitas/WAN.md`): o offload deixava o VAE na GPU junto do codificador de texto (11 GiB) e o fp16 fazia o UMT5 manter camadas em fp32. Solução: codificador de texto fora do pipeline (classe `Texto`), sobe à GPU só para codificar. Teste curto no kernel: pico 12,08 GiB. Job relançado às ~05:05 UTC; difusão a ~33 s por passo (bf16, 480 px, 49 quadros).
9. Pedido da Galáxia (chat `galaxia-acabamento`): nuvens finas vistas de cima por texto puro (`nuvens-t2v`, 512 px, 73 quadros) entraram no mesmo job; a receita ganhou o modo texto (WanPipeline).

10. Mais duas falhas: VM morta por RAM (`exit=-9`, dois pipelines) e corrigida na receita. Execução final: **quatro peças** (`WAN_OK pecas=4`): fundição bf16 913 s, fp16 223 s, fp16 sem último quadro 229 s, nuvens t2v 369 s. Loop da fundição por ping-pong + alfa (`assets-src/videos-teste/fundicao-wan-loop.webm`). MP4s no Drive `pecas-videos/wan` (`scripts/pecas/drive_subir.py`); nuvens entregues à Galáxia em `C:/dev/_painel_assets_originais/galaxia/superficies/nuvens-wan.mp4`. VM desligada (`parar`), 264,78 CU restantes.
11. Receita `agentes/colab/receitas/WAN.md`, comparação em `docs/integracoes/videos-gratis-e-wan.md` §10, Spider em `agentes/spider/TREINAMENTO.md` §6.

12. Pedido da fábrica de peças da GVI (chat `fabrica-de-pecas`, 31/10 à tarde): loops das estações `estacao-k2con-parcerias` e `estacao-iocus-webapp` numa T4 nova (`wan-gvi`, criada e desligada por esta frente). 704 px, fp16, 73 quadros: 744 s e 751 s, 13,74 GiB. Ping-pong de 6 s em `C:/dev/_painel_assets_originais/gvi/loops/<id>.mp4`, WebM com alfa e máscara do corpo (`scripts/pecas/corpo_mascara.py`, novo) em `apps/painel/public/painel/galaxia/gvi/<id>/loop.webm` (640 KB e 562 KB). MP4 no Drive `pecas-videos/wan/gvi`. Depois a fábrica avisou que o Gabriel reprovou as estações soltas (cada seção virou estrutura no terreno do planeta, sem loop): os dois WebM saíram da branch para não virar arquivo órfão; os MP4 ficam no Drive e em `gvi/loops` como teste.

## Para a VPS (brief curto PromptLens por item; branch própria `vps/videos-wan-<item>`)
1. **Loops do Wan em lote para as peças sem animação** (estaleiro, cruzador, fundição em 704 px). Contexto: `agentes/colab/receitas/WAN.md`. Objetivo: um MP4 por peça pela receita `wan_video.py` numa VM T4 (a VPS não tem GPU; ela dispara o `a2a-colab.sh` e acompanha). Arquivos: `assets-src/videos-teste/*.pecas.json`. Entrega: MP4 no Drive `pecas-videos/wan` e WebM com alfa por `scripts/pecas/alfa.sh`. Evitar: rodar na VPS sem GPU, subir MP4 ao Git.
2. **Fechar o loop por código** (Antigravity, código): script `scripts/pecas/loop_fechar.sh` que faz fade cruzado ou ping-pong de um MP4 do Wan/Omni (ffmpeg `xfade`/`reverse`) e mede a diferença entre o primeiro e o último quadro (SSIM). Entrega: script + linha no README de `scripts/pecas`. Evitar: reencodar com perda acima de CRF 18.
3. **Limpeza do fundo preto** (Antigravity, código): o Wan 5B deixa blocos de ruído colorido no fundo nos últimos quadros. Script que zera pixels abaixo de um limiar de luminância fora da máscara do corpo (`<peca>-corpo.png` de `fonte_quadrada.py`) antes do `alfa.sh`. Evitar: escurecer o metal da peça.
4. **Peça perfeccionista**: a fundição em 704x704, 121 quadros (5 s), 30 passos, com o prompt de `fundicao-wan.pecas.json` (PromptLens), numa noite com a T4 livre (~1 h de VM, ~1,6 CU). Comparar com o Omni (T5) e escolher a que vai à galáxia.
