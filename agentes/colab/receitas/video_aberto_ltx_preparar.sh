#!/usr/bin/env bash
# Prepara a VM do Colab para o LTX 2.5 (a receita `video_aberto.py --modelo ltx25` roda o código oficial em subprocesso).
# Hunyuan 1.5 e Mochi 1 NÃO precisam disto: o diffusers baixa o modelo sozinho na primeira peça.
#
# Estes são os comandos que rodaram na VM em 03/11/2026 (T4 high-mem, Python 3.13), cada um na ordem; eles foram
# executados em pedaços, NÃO como este arquivo único: o script em si não foi testado de ponta a ponta.
# Rode dentro da VM (ex.: `colab exec -s <sessao>` com um Python que chame `bash este.sh`, destacado: leva uns 10 min).
#
# Por que a cópia `comfyicu/LTX-2.5` e não `Lightricks/LTX-2.5`: o repositório oficial pede login e aceite de licença no
# Hugging Face; não procurei token no cofre e usei a cópia aberta (mesmos nomes de arquivo; o código oficial lê arquivos
# únicos). A licença do LTX (ltx-2.x-community-license-agreement) vale igual: conferir antes de uso comercial.
set -euo pipefail
mkdir -p /content/pesos

# 1) pesos (~67 GB; só o que o pipeline `distilled` usa). Sem login.
hf download comfyicu/LTX-2.5 \
  diffusion_models/ltx-2.5-22b-distilled-transformer-bf16.safetensors \
  text_encoders/gemma4-12b-with-proj-ltx-2.5-bf16.safetensors \
  vae/ltx-2.5-video-vae-conv-bf16.safetensors \
  vae/ltx-2.5-audio-vae-bf16.safetensors \
  latent_upscale_models/ltx-2.5-latent-spatial-upscaler-x2-bf16-1.0.safetensors \
  --local-dir /content/pesos/ltx-2.5

# 2) ambiente: `python -m venv` falha na VM (ensurepip); o uv cria o venv. `--system-site-packages` reaproveita o torch
# da VM; o uv ainda instalou torch 2.15+cu132 e transformers 5.14.1 DENTRO do venv (o LTX exige transformers < 5.15).
command -v uv >/dev/null || pip install -q uv
rm -rf /content/ltxenv
uv venv --system-site-packages /content/ltxenv
uv pip install --python /content/ltxenv/bin/python "transformers>=5.8.0,<5.15" \
  "ltx-core @ git+https://github.com/Lightricks/LTX-2.git#subdirectory=packages/ltx-core" \
  "ltx-pipelines @ git+https://github.com/Lightricks/LTX-2.git#subdirectory=packages/ltx-pipelines"

# 3) conferência: tem de imprimir a versão do torch, True e a ajuda do pipeline
/content/ltxenv/bin/python -c "import torch, transformers; print(torch.__version__, transformers.__version__, torch.cuda.is_available())"
/content/ltxenv/bin/python -m ltx_pipelines.distilled --help | head -5
echo LTX_PRONTO
