#!/usr/bin/env bash
# Teste de costura: PainelClient do agente (TypeScript) contra a painel-api real.
# Uso (Git Bash, na raiz do repositório), com o Postgres de teste já com as migrations reais (ver README desta pasta):
#   PG_CONTAINER=fixapi-pg PAINEL_DATABASE_URL=postgres://postgres@127.0.0.1:55440/postgres \
#     bash services/painel-api/tests/costura/rodar.sh
# Precisa de: cargo, node 24 (sem flags), docker e as dependências do agente instaladas (zod).
set -euo pipefail
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
: "${PG_CONTAINER:?defina PG_CONTAINER (container do Postgres de teste)}"
: "${PAINEL_DATABASE_URL:?defina PAINEL_DATABASE_URL}"
PORTA="${COSTURA_PORTA:-18080}"
SUFIXO="$(node -e 'console.log(require("crypto").randomBytes(4).toString("hex"))')"
CHAVE="$(node -e 'console.log(require("crypto").randomBytes(24).toString("hex"))')"   # gerada na hora, só neste processo
PROJETO="costura-${SUFIXO}"

psql_in() { docker exec -i "$PG_CONTAINER" psql -U postgres -v ON_ERROR_STOP=1 -qAt "$@"; }
psql_in <<SQL
insert into painel.agents (slug, kind, display_name) values ('grok-bot-1', 'grok_bot', 'Grok Bot') on conflict (slug) do nothing;
insert into painel.projects (slug, name, kind) values ('${PROJETO}', 'Costura ${SUFIXO}', 'internal');
SQL
THREAD="$(psql_in <<< "insert into painel.chat_threads (title) values ('Costura ${SUFIXO}') returning id;" | head -n 1)"

(cd "$RAIZ" && cargo build -p painel-api --bin painel-api)
# A API grava openapi.json no diretório atual ao subir: rodar de um diretório temporário.
TMP="$(mktemp -d)"
# `exec` sem intermediário (nada de `env`): o PID guardado é o do próprio painel-api, e o `kill` do trap o encerra.
( cd "$TMP" && export HOST=127.0.0.1 PORT="$PORTA" PAINEL_DATABASE_URL="$PAINEL_DATABASE_URL" PAINEL_INTERNAL_KEY="$CHAVE" \
    && exec "$RAIZ/target/debug/painel-api" > "$TMP/api.log" 2>&1 ) &
API_PID=$!
trap 'kill $API_PID 2>/dev/null || true; sleep 1; rm -rf "$TMP" 2>/dev/null || true' EXIT
for _ in $(seq 1 60); do curl -fsS "http://127.0.0.1:${PORTA}/healthz" >/dev/null 2>&1 && break; sleep 0.5; done
curl -fsS "http://127.0.0.1:${PORTA}/readyz" >/dev/null

API_URL="http://127.0.0.1:${PORTA}" INTERNAL_KEY="$CHAVE" THREAD_ID="$THREAD" PROJECT="$PROJETO" \
  node "$RAIZ/services/painel-api/tests/costura/costura.mjs"
