#!/usr/bin/env bash
# Trilha gerada (WAV do scripts/pecas/musica_lyria.py) -> faixa da plataforma em AAC (.m4a, toca em todo navegador).
# Nivela em -20 LUFS (fundo que não abafa os efeitos). Com --loop, a ponta final se funde no começo (6 s de transição),
# para tocar em repetição sem emenda (o tema da galáxia); sem --loop, entra e sai em fade (o tocador cruza as faixas).
# Uso: bash scripts/pecas/trilha.sh <entrada.wav> <saida.m4a> [--loop]
set -euo pipefail
ENT="$1"; SAI="$2"; MODO="${3:-}"
NIVEL="loudnorm=I=-20:TP=-2:LRA=11"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$ENT")
if [ "$MODO" = "--loop" ]; then
  X=6
  ffmpeg -v error -y -i "$ENT" -filter_complex \
    "[0:a]atrim=start=${X},asetpts=PTS-STARTPTS[corpo];[0:a]atrim=end=${X},asetpts=PTS-STARTPTS[inicio];[corpo][inicio]acrossfade=d=${X}:c1=tri:c2=tri,${NIVEL}" \
    -ar 48000 -c:a aac -b:a 112k -movflags +faststart "$SAI"
else
  FIM=$(python -c "print(max(0, ${DUR} - 4))")
  ffmpeg -v error -y -i "$ENT" -af "afade=t=in:d=2,afade=t=out:st=${FIM}:d=4,${NIVEL}" \
    -ar 48000 -c:a aac -b:a 112k -movflags +faststart "$SAI"
fi
echo "$SAI $(stat -c %s "$SAI") bytes, $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SAI") s"
