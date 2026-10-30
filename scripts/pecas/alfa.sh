#!/usr/bin/env bash
# Loop com fundo preto (Grok Imagine, Veo) -> WebM VP9 com transparência de verdade (yuva420p), leve.
# Alfa = o canal mais claro do pixel (o preto vira transparente e o brilho se apaga suave); a cor é dividida pelo alfa
# (desfaz a pré-multiplicação), então sobre o céu da galáxia fica igual ao "screen". Sem MP4: ele não tem alfa.
# Uso: bash scripts/pecas/alfa.sh <entrada.mp4|webm> <saida.webm> [lado em px, padrão 384]
set -euo pipefail
ENT="$1"; SAI="$2"; LADO="${3:-384}"
MX='max(max(r(X,Y),g(X,Y)),b(X,Y))'
F="hqdn3d=3:3:6:6,scale=${LADO}:${LADO}:force_original_aspect_ratio=decrease,format=rgba,geq=r='min(255,r(X,Y)*255/max(1,$MX))':g='min(255,g(X,Y)*255/max(1,$MX))':b='min(255,b(X,Y)*255/max(1,$MX))':a='if(lt($MX,10),0,$MX)',format=yuva420p"
ffmpeg -v error -y -i "$ENT" -vf "$F" -c:v libvpx-vp9 -pix_fmt yuva420p -auto-alt-ref 0 -crf 44 -b:v 380k -maxrate 520k -bufsize 900k -row-mt 1 -an "$SAI"
echo "$SAI $(stat -c %s "$SAI") bytes, alfa: $(ffprobe -v error -show_entries stream_tags=alpha_mode -of csv=p=0 "$SAI")"
