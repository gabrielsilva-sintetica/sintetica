#!/bin/bash
# Sobe a API (porta 8080, pública pelo Fly) e o agente (porta 8081, só local). Se um morrer, a máquina inteira reinicia.
set -u
# Git do terminal do agente: usa o token do GitHub do ambiente.
if [ -n "${GITHUB_READ_TOKEN:-}" ]; then
  git config --global credential.helper store
  printf 'https://x-access-token:%s@github.com
' "$GITHUB_READ_TOKEN" > "$HOME/.git-credentials"
  git config --global user.name 'Vega (painel Sintetica)'
  git config --global user.email 'vega@sinteticasolutions.com.br'
fi
export HOST=0.0.0.0 PORT=8080
export AGENTE_URL="${AGENTE_URL:-http://127.0.0.1:8081}"
(cd /app/services/agente && AGENTE_PORT=8081 PAINEL_API_URL=http://127.0.0.1:8080 exec node dist/main.js) &
AGENTE_PID=$!
painel-api &
API_PID=$!
trap 'kill $AGENTE_PID $API_PID 2>/dev/null' TERM INT
wait -n
CODE=$?
echo "start-painel: um dos processos saiu (código $CODE); reiniciando a máquina" >&2
kill $AGENTE_PID $API_PID 2>/dev/null
exit 1
