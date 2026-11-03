#!/usr/bin/env bash
# Conferência e publicação de um ramo da Distilla gerenciada, na VPS e sem IA (ordem do Gabriel, 03/11: a Distilla
# gerenciada "nos mesmos moldes" do VEGA e do Edwin, com build, testes e publicação pela fila da VPS).
# A Distilla edita no repositório montado na sessão da Claude Platform e empurra um ramo `distilla/<nome>`; o Atlas
# pede à fila (agente atlas, tipo comando): bash scripts/distilla/conferir-e-publicar.sh distilla/<nome> [--build] [--publicar]
# 1. cópia própria em ~/build/distilla-gerenciada (nunca a pasta dos serviços); 2. ramo + main atual juntos;
# 3. dependências só quando o package-lock muda; 4. typecheck e testes do painel (e do pacote do Vega/UI se mudaram);
# 5. --build: next build do painel; 6. --publicar: push do resultado na main (a Vercel publica) e apaga o ramo.
set -euo pipefail

RAMO="${1:-}"
[[ -n "$RAMO" && "$RAMO" == distilla/* ]] || { echo "uso: conferir-e-publicar.sh distilla/<nome> [--build] [--publicar]"; exit 2; }
shift
BUILD=0; PUBLICAR=0
for a in "$@"; do
  case "$a" in
    --build) BUILD=1 ;;
    --publicar) PUBLICAR=1 ;;
    *) echo "opção desconhecida: $a"; exit 2 ;;
  esac
done

PASTA="${DISTILLA_CONFERENCIA_DIR:-$HOME/build/distilla-gerenciada}"
REMOTO="git@github.com:gabrielsilva-sintetica/sintetica.git"
t0=$(date +%s)
passo() { echo "== $1 ($(( $(date +%s) - t0 )) s)"; }

if [[ ! -d "$PASTA/.git" ]]; then
  passo "clonando em $PASTA"
  git clone -q "$REMOTO" "$PASTA"
fi
cd "$PASTA"
git config user.name gabrielsilva-sintetica
git config user.email 312646356+gabrielsilva-sintetica@users.noreply.github.com

passo "ramo $RAMO sobre a main atual"
git fetch -q origin main "$RAMO"
git checkout -q -B conferencia "origin/$RAMO"
if ! git merge -q --no-edit origin/main; then
  git merge --abort || true
  echo "CONFLITO: o ramo $RAMO não junta com a main atual. Refaça o ramo a partir da main."
  exit 1
fi
MUDOU=$(git diff --name-only origin/main...HEAD)
echo "$MUDOU" | sed 's/^/  mudou: /'

LOCK_HASH=$(sha256sum package-lock.json | cut -c1-16)
if [[ ! -d node_modules || "$(cat .lock-instalado 2>/dev/null)" != "$LOCK_HASH" ]]; then
  passo "npm ci (package-lock mudou ou primeira vez)"
  npm ci --no-audit --no-fund --loglevel=error
  echo "$LOCK_HASH" > .lock-instalado
fi

passo "typecheck do painel"
npm run -s typecheck -w apps/painel
if echo "$MUDOU" | grep -q '^packages/vega/'; then passo "typecheck do pacote do Vega"; npm run -s typecheck -w packages/vega; fi
if echo "$MUDOU" | grep -q '^packages/ui/'; then passo "typecheck do packages/ui"; npm run -s typecheck -w packages/ui; fi

passo "testes do painel"
npm run -s test -w apps/painel 2>&1 | tail -n 8

if [[ $BUILD == 1 ]]; then
  passo "next build do painel"
  npm run -s build -w apps/painel 2>&1 | tail -n 15
fi

if [[ $PUBLICAR == 1 ]]; then
  passo "publicando na main"
  git push -q origin HEAD:main
  git push -q origin --delete "$RAMO" || true
  echo "PUBLICADO: main em $(git rev-parse --short HEAD) (a Vercel publica a partir daqui)"
else
  echo "CONFERIDO: $RAMO passou; nada publicado (sem --publicar)"
fi
passo "fim"
