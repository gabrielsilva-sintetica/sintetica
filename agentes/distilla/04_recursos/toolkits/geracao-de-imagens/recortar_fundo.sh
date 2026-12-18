#!/usr/bin/env bash
# recortar_fundo.sh — o Nano Banana não entrega transparência (a doc não cita alfa). Peça fundo de cor SÓLIDA que não
# exista no assunto (ex.: "on a solid pure #00FF00 background, no shadow on the background") e recorte aqui com o
# colorkey do ffmpeg. Saída: PNG com canal alfa (e um WebP com alfa).
#
# Uso:  bash recortar_fundo.sh <entrada> <saida.png> [cor=0x00FF00] [semelhanca=0.30] [suavidade=0.08]
# Confira as bordas sobre fundo claro e escuro: halo verde = aumente a semelhança aos poucos; buraco no assunto = diminua.
set -euo pipefail
IN="${1:?entrada}"; OUT="${2:?saida.png}"; COR="${3:-0x00FF00}"; SIM="${4:-0.30}"; SUA="${5:-0.08}"
ffmpeg -v error -y -i "$IN" -vf "colorkey=$COR:$SIM:$SUA,format=rgba" "$OUT" < /dev/null
ffmpeg -v error -y -i "$OUT" -c:v libwebp -quality 85 -lossless 0 "${OUT%.*}.webp" < /dev/null
echo "OK $OUT e ${OUT%.*}.webp"
