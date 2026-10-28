#!/usr/bin/env bash
# Publica a interface (apps/painel) na Vercel, time Sintetica Solutions, com o token do arquivo de ambiente local
# (~/.sintetica/painel-prod.env: VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID, PAINEL_PROXY_KEY). Nunca o login padrão do computador (é da Áurea).
set -euo pipefail
cd "$(dirname "$0")/.."
ENVF="${PAINEL_PROD_ENV:-$HOME/.sintetica/painel-prod.env}"
set -a; . "$ENVF"; set +a
API_URL="${PAINEL_API_URL:-https://sintetica-painel.fly.dev}"
mkdir -p .vercel && printf '{"orgId":"%s","projectId":"%s"}' "$VERCEL_ORG_ID" "$VERCEL_PROJECT_ID" > .vercel/project.json
V="npx -y vercel@59.1.4 --token $VERCEL_TOKEN --scope sintetica-solutions"
setenv() { $V env rm "$1" production --yes >/dev/null 2>&1 || true; printf '%s' "$2" | $V env add "$1" production >/dev/null; }
setenv PAINEL_API_URL "$API_URL"
setenv PAINEL_PROXY_KEY "$PAINEL_PROXY_KEY"
$V deploy --prod --yes
