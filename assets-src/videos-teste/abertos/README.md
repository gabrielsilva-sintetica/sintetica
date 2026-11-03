# assets-src/videos-teste/abertos

Peças e resultados da comparação de vídeos abertos no Colab (HunyuanVideo 1.5, LTX 2.5, Mochi 1 e Wan 2.2 de referência), 03/11/2026. Receita e números: `agentes/colab/receitas/VIDEOS_ABERTOS.md`. MD de execução: `docs/diario/execucoes/VIDA-videos-abertos-colab--MD_EXECUCAO.md`.

Arquivos desta pasta (R3):

- `gerar_pecas.py`: gera os `*.pecas.json` a partir de UM prompt PromptLens (8 blocos, "still animado" do Prompt-Lens); só o bloco de composição muda entre texto e imagem.
- `hunyuan15.pecas.json`, `mochi.pecas.json`, `ltx25.pecas.json`, `wan22.pecas.json`: as peças de cada modelo (um texto-para-vídeo e um imagem-para-vídeo; Mochi só texto).
- `resultados/`: `comparacao.jpg` (primeiro, meio e último quadro de cada vídeo), `comparacao.json` (medidas de `scripts/pecas/comparar_videos.py`) e um `<peca>.resultado.json` por peça (tempos, VRAM e RAM de pico).

Os MP4 não estão no Git: ficam no Drive `pecas-videos/abertos`. A imagem de entrada é `apps/painel/public/painel/galaxia/fontes/fundicao.jpg`.

Conexões: Colab (`agentes/colab`, pelo Grok) e Drive (`scripts/pecas/drive_subir.py`); as do projeto estão em `docs/ambiente/MAPA_DAS_CONEXOES.md`.
