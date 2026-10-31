#!/bin/sh
# Roda a linha inteira (fabrica.py tudo) de várias peças ao mesmo tempo, cada uma num processo com log próprio em
# $FABRICA_PASTA/<id>.log. Os pedidos à Oficina GPT entram todos na fila de uma vez (ela atende um por vez); a CPU
# só trabalha na mescla. Uso: sh scripts/pecas/fabrica_lote.sh <id> [<id> ...]
cd "$(dirname "$0")/../.." || exit 1
PASTA="${FABRICA_PASTA:-$HOME/.sintetica/fabrica}"
mkdir -p "$PASTA"
for i in "$@"; do
  setsid nohup python3 -u scripts/pecas/fabrica.py tudo "$i" > "$PASTA/$i.log" 2>&1 < /dev/null &
  sleep "${FABRICA_INTERVALO:-3}"  # espalha as consultas ao banco do começo de cada peça
done
echo "$# peças na linha; logs em $PASTA/<id>.log"
