#!/usr/bin/env bash
# imagem_para_web.sh — transforma uma imagem gerada (PNG/JPG, até 4K) em asset de front-end: AVIF e WebP em várias
# larguras (só as que não passam da original) e imprime o <picture> com srcset, sizes, width, height e alt.
#
# Uso:  bash imagem_para_web.sh <entrada> <pasta_saida> "<alt>" [lcp] [larguras="640 960 1280 1920 2560"] [sizes="100vw"]
#   lcp = "lcp" para a imagem da primeira dobra (fetchpriority="high", sem lazy); qualquer outra coisa = lazy.
# Precisa de ffmpeg com libaom-av1 (AVIF) e libwebp no PATH; roda local ou na VM do Colab (04_recursos/toolkits/estudo-de-videos/vm.sh).
# Qualidade: AVIF crf 32 e WebP q 78 (ponto de partida; confira o peso contra o orçamento da página).
# Alfa (2026-10-28): entrada com transparência sai com alfa nos dois formatos. No AVIF o alfa vai numa segunda trilha
# (sem ela o ffmpeg grava só a cor e o fundo vira uma caixa preta); confira com ffprobe: 2 trilhas no .avif, yuva no .webp.
set -euo pipefail
IN="${1:?entrada}"; OUT="${2:?pasta_saida}"; ALT="${3?alt (use \"\" para decorativa)}"
LCP="${4:-}"; LARG="${5:-640 960 1280 1920 2560}"; SIZES="${6:-100vw}"
mkdir -p "$OUT"
base="$(basename "${IN%.*}")"
IFS=x read -r W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "$IN" < /dev/null)
W="${W//[^0-9]/}"; H="${H//[^0-9]/}"   # o ffprobe do Windows termina a linha com \r
PIX="$(ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt -of csv=p=0 "$IN" < /dev/null | tr -d '\r')"
case "$PIX" in rgba*|bgra|argb|abgr|ya*|yuva*|gbrap*|pal8) ALFA=1 ;; *) ALFA=0 ;; esac
avif=(); webp=()
for w in $LARG; do
  [ "$w" -gt "$W" ] && continue
  if [ "$ALFA" = 1 ]; then
    ffmpeg -v error -y -i "$IN" -filter_complex "[0:v]scale=$w:-2,format=yuva444p,split[c][a];[c]format=yuv420p[cor];[a]alphaextract[alfa]" \
      -map "[cor]" -map "[alfa]" -c:v libaom-av1 -still-picture 1 -crf 32 -b:v 0 "$OUT/$base-$w.avif" < /dev/null
  else
    ffmpeg -v error -y -i "$IN" -vf "scale=$w:-2" -c:v libaom-av1 -still-picture 1 -crf 32 -b:v 0 "$OUT/$base-$w.avif" < /dev/null
  fi
  ffmpeg -v error -y -i "$IN" -vf "scale=$w:-2" -c:v libwebp -quality 78 "$OUT/$base-$w.webp" < /dev/null
  avif+=("$base-$w.avif ${w}w"); webp+=("$base-$w.webp ${w}w")
done
[ ${#webp[@]} -eq 0 ] && { echo "nenhuma largura <= ${W}px em: $LARG"; exit 1; }
maior="$(printf '%s\n' $LARG | awk -v W="$W" '$1<=W' | sort -n | tail -1)"
alt_h=$(( H * maior / W ))
junta() { local IFS=','; echo "$*" | sed 's/,/, /g'; }
if [ "$LCP" = "lcp" ]; then extra='fetchpriority="high" decoding="async"'; else extra='loading="lazy" decoding="async"'; fi
echo "# arquivos em $OUT:"; ls -1 "$OUT" | grep "^$base-" | while read -r f; do printf '#   %-28s %6d KB\n' "$f" $(( $(stat -c %s "$OUT/$f") / 1024 )); done
cat <<HTML
<picture>
  <source type="image/avif" srcset="$(junta "${avif[@]}")" sizes="$SIZES">
  <source type="image/webp" srcset="$(junta "${webp[@]}")" sizes="$SIZES">
  <img src="$base-$maior.webp" width="$maior" height="$alt_h" alt="$ALT" $extra>
</picture>
HTML
