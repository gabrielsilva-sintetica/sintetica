#!/usr/bin/env bash
# Loop com fundo preto (Grok Imagine, Veo) -> WebM VP9 com transparência de verdade (yuva420p), leve.
# Alfa = o canal mais claro do pixel (o preto vira transparente e o brilho se apaga suave); a cor é dividida pelo alfa
# (desfaz a pré-multiplicação), então sobre o céu da galáxia fica igual ao "screen". Sem MP4: ele não tem alfa.
# Máscara de limpeza opcional (PNG branco = peça, de scripts/pecas/maior_objeto.py --mascara): apaga o que vier de fora.
# Máscara do corpo opcional (<peca>-corpo.png de scripts/pecas/fonte_quadrada.py): o casco fica sólido (alfa = maior
# entre corpo e brilho), igual à imagem parada; sem ela o metal escuro fica translúcido e as estrelas passam por ele.
# Uso: bash scripts/pecas/alfa.sh <entrada.mp4|webm> <saida.webm> [lado em px, padrão 384] [limpeza.png|-] [corpo.png]
set -euo pipefail
ENT="$1"; SAI="$2"; LADO="${3:-384}"; MASC="${4:--}"; CORPO="${5:-}"
MX='max(max(r(X,Y),g(X,Y)),b(X,Y))'
BASE="hqdn3d=3:3:6:6,scale=${LADO}:${LADO}:force_original_aspect_ratio=decrease"
VP9=(-c:v libvpx-vp9 -pix_fmt yuva420p -auto-alt-ref 0 -crf 44 -b:v 380k -maxrate 520k -bufsize 900k -row-mt 1 -an)
ENTRADAS=(-i "$ENT"); N=1
F="[0:v]${BASE},format=gbrp[v0]"
if [ "$MASC" != "-" ]; then
  ENTRADAS+=(-loop 1 -i "$MASC")
  F="$F;[$N:v]scale=${LADO}:${LADO},format=gbrp[m];[v0][m]blend=all_mode=multiply:shortest=1[v1]"; N=$((N + 1))
else
  F="$F;[v0]null[v1]"
fi
if [ -n "$CORPO" ]; then
  ENTRADAS+=(-loop 1 -i "$CORPO")
  F="$F;[v1]split[c1][c2];[c1]format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lt($MX,10),0,$MX)',format=yuva444p,alphaextract,format=gray[am]"
  F="$F;[$N:v]scale=${LADO}:${LADO},format=gray[corpo];[am][corpo]blend=all_mode=lighten:shortest=1[a]"
  F="$F;[c2]format=rgb24[c3];[c3][a]alphamerge,format=rgba,geq=r='min(255,r(X,Y)*255/max(1,alpha(X,Y)))':g='min(255,g(X,Y)*255/max(1,alpha(X,Y)))':b='min(255,b(X,Y)*255/max(1,alpha(X,Y)))':a='alpha(X,Y)',format=yuva420p"
else
  F="$F;[v1]format=rgba,geq=r='min(255,r(X,Y)*255/max(1,$MX))':g='min(255,g(X,Y)*255/max(1,$MX))':b='min(255,b(X,Y)*255/max(1,$MX))':a='if(lt($MX,10),0,$MX)',format=yuva420p"
fi
ffmpeg -v error -y "${ENTRADAS[@]}" -filter_complex "$F" "${VP9[@]}" "$SAI"
echo "$SAI $(stat -c %s "$SAI") bytes, alfa: $(ffprobe -v error -show_entries stream_tags=alpha_mode -of csv=p=0 "$SAI")"
