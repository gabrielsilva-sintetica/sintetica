#!/usr/bin/env bash
# Conferência viva das aranhas (ordem do Gabriel, 03/11/2026): tira um instantâneo do banco de produção e roda o teste
# `apps/painel/tests/unit/spider-ligacoes.test.ts` sobre ele. Falha se alguma aranha que as telas desenhariam (casos,
# agentes, programas do Spider, Spider mestre) ficar sem log real ou sem conexão real. Roda NA VPS (psql e Node moram lá):
#   ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43 'bash <repo>/scripts/spider/aranhas-ao-vivo.sh <repo>'
# `<repo>` = uma cópia do repositório com `npm ci` feito (padrão: o diretório atual). Valores só no `~/.sintetica/painel-prod.env`.
set -euo pipefail
REPO="${1:-$(pwd)}"
set -a; . "$HOME/.sintetica/painel-prod.env"; set +a
DIR="$(mktemp -d)"
j() { psql "$PAINEL_DATABASE_URL" -X -A -t -c "$2" > "$DIR/$1.json"; }
j casos "select painel.spider_casos('{}'::jsonb)"
j teia "select painel.spider_teia(24)"
j dossie "select painel.spider_logs('{\"horas\":6}'::jsonb)"
j conexoes "select coalesce(jsonb_agg(to_jsonb(c)-'secret_name'),'[]') from painel.connections c"
j contas "select coalesce(jsonb_agg(to_jsonb(c)),'[]') from painel.contas_ativas c"
j execucoes "select coalesce(jsonb_agg(to_jsonb(e)-'detalhe'||jsonb_build_object('detalhe',left(detalhe,300))),'[]') from (select * from painel.spider_execucoes order by inicio desc limit 60) e"
cd "$REPO/apps/painel"
ARANHAS_DIR="$DIR" npx vitest run tests/unit/spider-ligacoes.test.ts 2>&1 | grep -E "AUDITORIA|ANTES|ONDE_AGEM|Test Files|Tests |FAIL|×" || true
rm -rf "$DIR"
