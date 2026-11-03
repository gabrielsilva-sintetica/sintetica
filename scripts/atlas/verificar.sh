#!/usr/bin/env bash
# Aciona a verificação de contas do Atlas (POST /rotinas/verificar). O Atlas no Fly dorme sem tráfego; esta chamada a cada
# 5 minutos o acorda e roda a checagem de indisponibilidade de créditos e a troca de conta (decisão do Gabriel, 03/11: timer na VPS).
# Env (só nomes, de ~/.sintetica/painel-prod.env): ATLAS_MCP_URL (termina em /mcp) e ATLAS_MCP_TOKEN. Não imprime o token.
set -euo pipefail
: "${ATLAS_MCP_URL:?falta ATLAS_MCP_URL}" "${ATLAS_MCP_TOKEN:?falta ATLAS_MCP_TOKEN}"
origem="$(printf '%s' "$ATLAS_MCP_URL" | sed -E 's#^(https?://[^/]+).*#\1#')"
saida="$(curl -sS -m 90 -X POST -H "Authorization: Bearer ${ATLAS_MCP_TOKEN}" -w ' HTTP %{http_code}' "${origem}/rotinas/verificar")"
printf '%s %s\n' "$(date -u +%FT%TZ)" "$saida" | cut -c1-400
case "$saida" in *"HTTP 200") exit 0 ;; *) exit 1 ;; esac
