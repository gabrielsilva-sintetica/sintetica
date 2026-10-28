#!/usr/bin/env bash
# Publica a interface (apps/painel) na Vercel, time Sintetica Solutions. Usa o perfil de login ~/.vercel-sintetica
# (nunca o login padrão do computador, que é de outra empresa). Variáveis do projeto: PAINEL_API_URL e PAINEL_PROXY_KEY.
set -euo pipefail
cd "$(dirname "$0")/.."
CFG="${VERCEL_CONFIG:-$HOME/.vercel-sintetica}"
IDS="$HOME/.sintetica/vercel-ids.json"
ENVF="${PAINEL_PROD_ENV:-$HOME/.sintetica/painel-prod.env}"
TEAM="$(python -I -c "import json,sys;print(json.load(open(sys.argv[1]))['teamId'])" "$IDS")"
PROJ="$(python -I -c "import json,sys;print(json.load(open(sys.argv[1]))['projectId'])" "$IDS")"
export VERCEL_ORG_ID="$TEAM" VERCEL_PROJECT_ID="$PROJ"
set -a; . "$ENVF"; set +a
API_URL="${PAINEL_API_URL:-https://sintetica-painel.fly.dev}"
mkdir -p .vercel && printf '{"orgId":"%s","projectId":"%s"}' "$TEAM" "$PROJ" > .vercel/project.json
setenv() { vercel env rm "$1" production --yes --global-config "$CFG" >/dev/null 2>&1 || true; printf '%s' "$2" | vercel env add "$1" production --global-config "$CFG" >/dev/null; }
setenv PAINEL_API_URL "$API_URL"
setenv PAINEL_PROXY_KEY "$PAINEL_PROXY_KEY"
vercel deploy --prod --yes --global-config "$CFG" --scope sintetica-solutions
