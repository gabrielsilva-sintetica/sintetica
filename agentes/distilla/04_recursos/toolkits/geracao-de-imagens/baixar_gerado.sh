#!/usr/bin/env bash
# baixar_gerado.sh — baixa o ORIGINAL de uma peça gerada no ChatGPT ou no Grok Imagine, sem clique de download.
#
# Uso:
#   bash baixar_gerado.sh gpt  <link chatgpt.com/s/m_...>            <saida.png>
#   bash baixar_gerado.sh grok <id da peça | URL imagine-public ...>  <saida.jpg|.mp4>
#
# Como o link aparece (navegador.md §2 e §3):
#   - GPT: no visualizador, Compartilhar → Esta imagem → Apenas a imagem → Copiar link. O link público vem na resposta
#     de POST /backend-api/share/post/link ("permalink"), que o agente lê pelas requisições de rede da aba.
#   - Grok, imagem: toda peça já nasce em https://imagine-public.x.ai/imagine-public/images/<id>.jpg (o id está no src
#     da imagem na página). Grok, vídeo: depois de compartilhado, o MP4 fica em .../share-videos/<id>.mp4 (o src do <video>).
# O arquivo baixado é o mesmo do botão Baixar, byte a byte (conferido na T24). O link de compartilhamento é público:
# método aprovado pelo Gabriel em 2026-10-28.
set -euo pipefail
TIPO="${1:?gpt|grok}"; ALVO="${2:?link ou id}"; SAIDA="${3:?arquivo de saída}"
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36"
case "$TIPO" in
  gpt)
    pagina="$(curl -sL -A "$UA" "$ALVO")"
    # A página traz várias versões (miniatura JPEG de compartilhamento, WebP, o PNG original): fica a maior.
    url=""; maior=0
    while read -r u; do
      n="$(curl -sIL -A "$UA" "$u" | tr -d '\r' | awk 'tolower($1)=="content-length:"{v=$2} END{print v+0}')"
      [ "$n" -gt "$maior" ] && { maior="$n"; url="$u"; }
    done < <(printf '%s' "$pagina" | grep -o 'https://chatgpt.com/backend-api/estuary/public_content/enc/[A-Za-z0-9_=-]*' | sort -u)
    [ -n "$url" ] || { echo "não achei o original na página pública: $ALVO" >&2; exit 2; }
    curl -sL -A "$UA" "$url" -o "$SAIDA" ;;
  grok)
    case "$ALVO" in http*) url="$ALVO" ;; *) url="https://imagine-public.x.ai/imagine-public/images/$ALVO.jpg" ;; esac
    curl -sL -A "$UA" "$url" -o "$SAIDA" ;;
  *) echo "tipo desconhecido: $TIPO (use gpt ou grok)" >&2; exit 1 ;;
esac
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,pix_fmt -of csv=p=0 "$SAIDA" | tr -d '\r' | sed "s|^|$SAIDA: |"
