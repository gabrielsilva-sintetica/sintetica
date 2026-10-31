#!/usr/bin/env bash
# Imagem parada (fundo preto) -> loop de vídeo MP4 pelo Wan 2.2 numa VM T4 do Colab, tudo por comando (sem clicar).
# Roda no WSL (o CLI `colab` só existe lá; login já feito pelo Gabriel). Do Windows:
#   MSYS_NO_PATHCONV=1 wsl -d Ubuntu -e bash -lc "bash /mnt/c/dev/Sintetica/scripts/pecas/wan_colab.sh <entrada.jpg> <saida.mp4>"
# Variáveis (todas opcionais): WAN_PROMPT, WAN_LADO (480), WAN_FRAMES (49), WAN_PASSOS (25), WAN_ULTIMO (1), WAN_SEED (7),
#   SESSAO (nome da sessão, padrão wan-pecas), MANTER=1 (não desliga a VM ao fim: gasta CU parada, use só em lote).
# Depois: bash scripts/pecas/fundo_limpo.sh <saida.mp4> <limpo.mp4> <corpo.png> [limiar=20]
#         bash scripts/pecas/alfa.sh <limpo.mp4> <peca>-loop.webm <lado> [limpeza.png|-] [corpo.png]
set -euo pipefail
ENT="$1"; SAI="$2"
AQUI="$(cd "$(dirname "$0")" && pwd)"
S="${SESSAO:-wan-pecas}"
if ! colab sessions 2>/dev/null | grep -q "$S"; then
  colab new -s "$S" --gpu T4 --high-mem
fi
# o diffusers só enxerga o ftfy se ele existir ANTES do import: instalar e reiniciar o kernel (aprendido no teste 1)
if ! echo "import ftfy, sentencepiece" | colab exec -s "$S" --timeout 60 >/dev/null 2>&1; then
  colab install -s "$S" ftfy sentencepiece >/dev/null 2>&1
fi
colab restart-kernel -s "$S" >/dev/null 2>&1   # kernel limpo: libera a VRAM do job anterior e refaz o import
colab upload -s "$S" "$ENT" /content/entrada.jpg >/dev/null
ENVS=()
for v in WAN_PROMPT WAN_LADO WAN_FRAMES WAN_PASSOS WAN_ULTIMO WAN_SEED; do
  [ -n "${!v:-}" ] && ENVS+=(--env "$v=${!v}")
done
ENVS+=(--env WAN_OUT=/content/saida.mp4)
colab exec -s "$S" -f "$AQUI/wan_colab_vm.py" --timeout "${TEMPO_MAX:-3000}" "${ENVS[@]}" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | tail -25 | tee "${SAI%.mp4}.log"
colab download -s "$S" /content/saida.mp4 "$SAI"
[ "${MANTER:-0}" = "1" ] || colab stop -s "$S"
ls -la "$SAI"
