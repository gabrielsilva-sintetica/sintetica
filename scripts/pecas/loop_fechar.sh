#!/usr/bin/env bash
# Fecha o loop de um MP4/WebM do Wan 2.2 ou do Gemini Omni sem reencodar com perda visível (CRF <= 18, padrão 16)
# e mede a semelhança estrutural (SSIM) entre o primeiro e o último quadro antes e depois.
# Modos:
#   pingpong (padrão) — ida e volta sem repetir as pontas (split + reverse + trim + concat); ideal para peça parada com luz/brilho (Wan).
#   xfade             — corta o início para o fim e funde com xfade; ideal para movimento contínuo num sentido só (Omni, nuvens).
#   --ssim            — só mede e imprime o SSIM entre o primeiro e o último quadro do vídeo informado.
# Depois: bash scripts/pecas/alfa.sh <saida.mp4> <peca>-loop.webm [lado] [limpeza.png|-] [corpo.png]
# Uso: bash scripts/pecas/loop_fechar.sh <entrada.mp4> <saida.mp4> [pingpong|xfade] [duracao_fade_s=0.5] [crf=16]
#      bash scripts/pecas/loop_fechar.sh --ssim <entrada.mp4>
set -euo pipefail

if [ "${1:-}" = "" ]; then
  sed -n '2,10p' "$0"
  exit 2
fi

medir_ssim() {
  local arq="$1"
  local n="${2:-$(ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of csv=p=0 "$arq" | head -n 1)}"
  local ult=$((n - 1))
  ffmpeg -v info -i "$arq" -filter_complex \
    "[0:v]select='eq(n,0)',setpts=PTS-STARTPTS[f];[0:v]select='eq(n,${ult})',setpts=PTS-STARTPTS[l];[f][l]ssim" \
    -f null - 2>&1 | sed -n 's/.*SSIM .* All:\([0-9.]*\).*/\1/p' | tail -n 1
}

if [ "$1" = "--ssim" ]; then
  ENT="$2"
  QUADROS=$(ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of csv=p=0 "$ENT" | head -n 1)
  SSIM=$(medir_ssim "$ENT" "$QUADROS")
  echo "$ENT quadros=${QUADROS} ssim=${SSIM}"
  exit 0
fi

ENT="$1"
SAI="$2"
MODO="${3:-pingpong}"
FADE_S="${4:-0.5}"
CRF="${5:-${CRF:-16}}"

if ! [ "$CRF" -le 18 ] 2>/dev/null || [ "$CRF" -lt 0 ] 2>/dev/null; then
  echo "erro: CRF ($CRF) deve ser um inteiro entre 0 e 18 para evitar perda de qualidade no loop." >&2
  exit 1
fi

QUADROS=$(ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of csv=p=0 "$ENT" | head -n 1)
FPS_RAW=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$ENT" | head -n 1)
SSIM_ANTES=$(medir_ssim "$ENT" "$QUADROS")

case "$MODO" in
  pingpong|--pingpong)
    MODO_NOME="pingpong"
    FIM=$((QUADROS - 1))
    FILTRO="[0:v]split[a][b];[b]reverse,trim=start_frame=1:end_frame=${FIM},setpts=PTS-STARTPTS[r];[a][r]concat=n=2:v=1[v]"
    ;;
  xfade|--xfade|fade|--fade)
    MODO_NOME="xfade"
    read -r K DUR_FADE OFFSET <<< "$(awk -v q="$QUADROS" -v fps_s="$FPS_RAW" -v fs="$FADE_S" 'BEGIN {
      split(fps_s, p, "/");
      fps = (p[2] > 0) ? (p[1] / p[2]) : p[1];
      k = int(fs * fps + 0.5);
      if (k < 2) k = 2;
      max_k = int(q / 3);
      if (k > max_k) k = max_k;
      printf "%d %.6f %.6f\n", k, k / fps, (q - 2 * k) / fps;
    }')"
    FILTRO="[0:v]trim=start_frame=${K},setpts=PTS-STARTPTS[corpo];[0:v]trim=start_frame=0:end_frame=${K},setpts=PTS-STARTPTS[ini];[corpo][ini]xfade=transition=fade:duration=${DUR_FADE}:offset=${OFFSET}[v]"
    ;;
  *)
    echo "erro: modo desconhecido '$MODO' (use pingpong ou xfade)." >&2
    exit 2
    ;;
esac

ffmpeg -v error -y -i "$ENT" -filter_complex "$FILTRO" \
  -map "[v]" -an -c:v libx264 -crf "$CRF" -pix_fmt yuv420p -movflags +faststart "$SAI"

QUADROS_SAI=$(ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of csv=p=0 "$SAI" | head -n 1)
SSIM_DEPOIS=$(medir_ssim "$SAI" "$QUADROS_SAI")
echo "$SAI $(stat -c %s "$SAI") bytes, modo=${MODO_NOME}, crf=${CRF}, quadros=${QUADROS}->${QUADROS_SAI}, ssim=${SSIM_ANTES}->${SSIM_DEPOIS}"
