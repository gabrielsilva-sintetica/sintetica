#!/usr/bin/env bash
# Limpa blocos de ruído colorido de baixa luminância no fundo preto (Wan 2.2 5B nos últimos quadros) antes do alfa.sh.
# Zera pixels com luminância Rec.709 <= limiar fora da máscara do corpo (<peca>-corpo.png de scripts/pecas/fonte_quadrada.py),
# preservando 100% dos pixels dentro do casco para nunca escurecer o metal escuro da peça.
# Uso: bash scripts/pecas/fundo_limpo.sh <entrada.mp4|webm> <saida.mp4> [corpo.png|fonte.jpg|peca|-] [limiar=20] [--salvar-corpo <corpo.png>]
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
PY="$(command -v python3 || command -v python)"
exec "$PY" -I "$AQUI/limpar_fundo.py" "$@"
