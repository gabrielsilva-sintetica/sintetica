#!/usr/bin/env bash
# Testes locais rápidos da área Proposta (e do que ela toca), sem rede e sem crédito de API:
#   agente (ferramentas e gerador de .docx), painel (mapa de campos) e API Rust (precisa do Postgres local).
# Uso (da raiz do worktree):  bash scripts/painel/testar-local.sh [--sem-rust]
# Postgres local (uma vez):   docker run -d --name propostas-pg -e POSTGRES_HOST_AUTH_METHOD=trust -p 127.0.0.1:55437:5432 pgvector/pgvector:pg16
#   depois: docker exec -i propostas-pg psql -U postgres -q < supabase/tests/local_roles.sql  e cada supabase/migrations/*.sql na ordem
set -uo pipefail
cd "$(dirname "$0")/../.."
echo "== agente"; (cd services/agente && node --test test/propostas.test.ts 2>&1 | grep -E "^ℹ (pass|fail)")
echo "== painel"; (cd apps/painel && npx vitest run tests/unit/proposta-do-crm.test.ts 2>&1 | grep -E "Tests ")
if [ "${1:-}" != "--sem-rust" ]; then
  echo "== API Rust"; (cd services/painel-api && PAINEL_DATABASE_URL="${PAINEL_TESTE_DB:-postgres://postgres@127.0.0.1:55437/postgres}" cargo test --test propostas --lib propostas 2>&1 | grep -E "test result|FAILED")
fi
