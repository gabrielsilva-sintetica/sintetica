#!/usr/bin/env bash
# Publica o painel em um comando, sem gastar token de agente nem crédito de API:
#   1. junta a origin/main (conflito só em arquivo GERADO — BASE do Vega e índice — é resolvido sozinho: pega o da main e
#      roda `npm run cache:atualizar`; qualquer outro conflito PARA e lista os arquivos)
#   2. testes rápidos (agente) e, com --tudo, API Rust e painel
#   3. push na main (a Vercel publica a tela)
#   4. deploy no Fly (a máquina do Vega reinicia ~1 min; sem --fly, pula) e confere /readyz, a release e a tela
# Uso (da raiz do worktree, árvore limpa):  bash scripts/painel/publicar.sh [--tudo] [--fly] [--sem-push]
# Precisa: git, node, gh (conta gabrielsilva-sintetica), flyctl, curl; --tudo precisa de Postgres local em
# $PAINEL_TESTE_DB (padrão postgres://postgres@127.0.0.1:55437/postgres, ver services/painel-api/tests/README.md).
set -uo pipefail
cd "$(dirname "$0")/../.."
TUDO=0; FLY=0; PUSH=1
for a in "$@"; do case "$a" in --tudo) TUDO=1;; --fly) FLY=1;; --sem-push) PUSH=0;; esac; done
GERADOS="services/agente/base/BASE.meta.json services/agente/base/BASE.txt services/agente/instrucoes/INDICE_DO_REPOSITORIO.md"
passo() { printf '\n== %s\n' "$*"; }
falha() { printf '\nPAROU: %s\n' "$*"; exit 1; }
push() { GH_TOKEN="$(gh auth token -u gabrielsilva-sintetica)" git -c credential.helper= -c 'credential.helper=!f() { echo username=x-access-token; echo "password=$GH_TOKEN"; }; f' push origin "$@"; }

[ -z "$(git status --porcelain)" ] || falha "há mudança não commitada; commite antes"

passo "1. merge da origin/main"
git fetch origin 2>&1 | tail -1
if ! git merge --no-edit origin/main >/dev/null 2>&1; then
  CONF="$(git diff --name-only --diff-filter=U)"
  for f in $CONF; do case " $GERADOS " in *" $f "*) ;; *) falha "conflito em arquivo que não é gerado: $f (resolva à mão, git add, git commit)";; esac; done
  echo "só arquivos gerados em conflito: pego os da main e regenero"
  git checkout --theirs $CONF && (cd services/agente && npm run cache:atualizar 2>&1 | tail -2) && git add -A && git commit -q -m "Merge origin/main: BASE do Vega regenerada (publicar.sh)" || falha "não consegui fechar o merge"
fi
git status --short | head -3

passo "2. testes"
(cd services/agente && npm test 2>&1 | grep -E "^ℹ (pass|fail)") || true
(cd services/agente && npx tsc -p tsconfig.json --noEmit) || falha "typecheck do agente"
[ "$(cd services/agente && npm test 2>&1 | grep -c '^ℹ fail 0')" = "1" ] || falha "testes do agente falharam"
if [ $TUDO = 1 ]; then
  DB="${PAINEL_TESTE_DB:-postgres://postgres@127.0.0.1:55437/postgres}"
  (cd services/painel-api && PAINEL_DATABASE_URL="$DB" cargo test 2>&1 | grep -E "test result|FAILED") || true
  (cd apps/painel && npx tsc --noEmit && npx vitest run 2>&1 | grep -E "Test Files|Tests ") || falha "painel"
fi

if [ $PUSH = 1 ]; then
  passo "3. push na main (Vercel publica a tela)"
  git fetch origin 2>&1 | tail -1
  git merge-base --is-ancestor origin/main HEAD || falha "a main andou de novo; rode de novo"
  push HEAD:main 2>&1 | tail -1
fi

if [ $FLY = 1 ]; then
  passo "4. Fly (a máquina do Vega reinicia ~1 min)"
  bash infra/deploy.sh 2>&1 | tail -4
  flyctl releases -a sintetica-painel 2>&1 | sed -n 2,3p
  curl -s https://sintetica-painel.fly.dev/readyz; echo
  curl -s -o /dev/null -w "tela: HTTP %{http_code}\n" https://sintetica-painel-olive.vercel.app/login
fi
echo; echo "pronto."
