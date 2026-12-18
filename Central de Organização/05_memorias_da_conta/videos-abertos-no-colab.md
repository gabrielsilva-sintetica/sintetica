---
name: videos-abertos-no-colab
description: Hunyuan 1.5, LTX 2.5 e Mochi 1 testados na T4 do Colab (03/11/2026) como Workers de vídeo; Wan i2v segue o padrão; receita, números e armadilhas no repo
metadata:
  type: project
---

Em 03/11/2026 testei Mochi 1, HunyuanVideo 1.5 e LTX 2.5 (com o Wan 2.2 de referência) na T4 do Colab; um texto-para-vídeo e um imagem-para-vídeo por modelo, Mochi só texto. Tudo no repo: `agentes/colab/receitas/VIDEOS_ABERTOS.md`, §11 de `docs/integracoes/videos-gratis-e-wan.md`, fichas `colab-*` em `painel.manual_de_bordo`, memória `docs/memorias/2026-11-03--claude-code--videos-abertos-no-colab.md`. Na main no commit 859f2a11.

**Why:** pedido do Gabriel de ter modelos abertos como opção de Workers pelo Colab, "não complica", prompts PromptLens e comparação com as toolkits do Prompt-Lens.
**How to apply:** peça parada com imagem aprovada = Wan i2v (233 s, SSIM 0,983); LTX para movimento/câmera (7,93 GiB, não segura câmera travada); Hunyuan para estrutura fiel ou gesto por texto, com fundo a limpar (lento, 14,45 GiB); Mochi só texto curto, lê 256 tokens. Uma peça por combinação: indício; máximos não testados. A conta recusa a 2ª T4 (rodar em fila). Ver [[geradores-em-tres-faixas]] e [[feedback-promptlens-sempre]].

**Direção do Gabriel (03/11, depois dos resultados):** Wan = massa rápida; LTX = alto nível fotográfico em aplicações comuns, sem os modelos caros (Seedance, Kling, Flux); Hunyuan = casar com a referência preservando o ativo (tem estilo próprio); Mochi = auxiliar/teste, só texto. Quer tudo isso no treinamento da Distilla e num MD avulso para o Prompt-Lens (`docs/integracoes/videos-abertos-conclusoes-para-prompt-lens.md`).
**Correção medida:** CU segue o tempo da VM, não VRAM/RAM; o Mochi não economiza CU (3,5x o tempo do Wan texto). Só ~2,6 de 6,1 CU foram geração; o resto foi download, carga e falhas.
**Gabriel disse (03/11): não precisa de ressalva de licença** (modelos abertos; se baixou e gerou, está certo). Não reponha licença nos textos. Na main no commit 41da7111.

