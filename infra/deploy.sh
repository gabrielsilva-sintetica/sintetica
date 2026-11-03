#!/usr/bin/env bash
# Deploy do backend do painel (API + agente) no Fly. Roda de qualquer pasta; lê os valores do arquivo local
# ~/.sintetica/painel-prod.env (fora do Git; só nomes aparecem aqui). Uso: bash infra/deploy.sh [--so-segredos]
set -euo pipefail
cd "$(dirname "$0")/.."
APP="${FLY_APP:-sintetica-painel}"
ENVF="${PAINEL_PROD_ENV:-$HOME/.sintetica/painel-prod.env}"
[ -f "$ENVF" ] || { echo "falta $ENVF"; exit 1; }
flyctl apps list 2>/dev/null | grep -q "^ *$APP " || flyctl apps create "$APP" --org personal
flyctl volumes list -a "$APP" 2>/dev/null | grep -q painel_work || flyctl volumes create painel_work --size 1 --region gru -a "$APP" -y
# Segredos entram por stdin (não ficam na linha de comando). Preparados sem reiniciar; o deploy aplica.
grep -E '^(PAINEL_DATABASE_URL|PAINEL_INTERNAL_KEY|PAINEL_SESSION_SECRET|PAINEL_PROXY_KEY|ANTHROPIC_API_KEY|ANTHROPIC_API_KEY_VEGA|GITHUB_READ_TOKEN|GOOGLE_DRIVE_[A-Z_]+|A2A_SUPABASE_URL|A2A_SUPABASE_KEY|FLY_API_TOKEN|VERCEL_TOKEN|VERCEL_ORG_ID|VERCEL_PROJECT_ID|PAINEL_LOGIN_USER|PAINEL_LOGIN_SENHA|CURSOR_API_KEY|CURSOR_API_KEY_SINTETICA|GEMINI_API_KEY|OPENAI_API_KEY|WHATSAPP_INGEST_KEY|ATLAS_MCP_URL|ATLAS_MCP_TOKEN)=' "$ENVF" | flyctl secrets import --stage -a "$APP"
[ "${1:-}" = "--so-segredos" ] && exit 0
flyctl deploy --config infra/fly.toml --dockerfile infra/Dockerfile --remote-only --ha=false -a "$APP"
