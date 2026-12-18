#!/usr/bin/env bash
# Instala o executor na VPS como serviço systemd DE USUÁRIO (o mesmo usuário `sintetica` do painel-api e do Claude Code
# logado). Idempotente. Uso, na VPS, depois do `git pull` em /srv/sintetica/sintetica:
#   bash <pasta do repositório>/services/executor-vps/deploy/instalar-vps.sh
set -euo pipefail
ORIGEM="$(cd "$(dirname "$0")/.." && pwd)"
ENV_DIR="$HOME/.sintetica"
ENV="$ENV_DIR/executor-vps.env"
UNIT_DIR="$HOME/.config/systemd/user"

command -v node >/dev/null || { echo "Falta o Node (20 ou mais novo)"; exit 1; }
command -v claude >/dev/null || { echo "Falta o Claude Code (claude) no PATH deste usuário"; exit 1; }

mkdir -p "$ENV_DIR" "$UNIT_DIR"
if [ ! -f "$ENV" ]; then
  # a chave interna é a mesma da painel-api: copiada daqui mesmo, sem imprimir
  chave="$(grep -E '^PAINEL_INTERNAL_KEY=' "$ENV_DIR/painel-prod.env" | head -1 | cut -d= -f2-)"
  { grep -vE '^(PAINEL_INTERNAL_KEY|#)' "$ORIGEM/.env.example" | grep -v '^$'; echo "PAINEL_INTERNAL_KEY=$chave"; } > "$ENV"
  chmod 600 "$ENV"
  echo "== criei $ENV (600) com a chave interna do painel-prod.env"
fi

sed "s#@ORIGEM@#$ORIGEM#" "$ORIGEM/deploy/executor-vps.service" > "$UNIT_DIR/executor-vps.service"
for u in estudo-spider.service estudo-spider.timer atlas-limpeza-diaria.service atlas-limpeza-diaria.timer skills-das-camadas.service skills-das-camadas.timer; do sed "s#@ORIGEM@#$ORIGEM#" "$ORIGEM/deploy/$u" > "$UNIT_DIR/$u"; done
systemctl --user daemon-reload
systemctl --user enable --now estudo-spider.timer >/dev/null
systemctl --user enable --now atlas-limpeza-diaria.timer >/dev/null
systemctl --user enable --now skills-das-camadas.timer >/dev/null
systemctl --user enable executor-vps >/dev/null
systemctl --user restart executor-vps
sleep 3
systemctl --user status executor-vps --no-pager 2>/dev/null | head -12 || true
echo "== logs: journalctl --user -u executor-vps -f      estado: node $ORIGEM/bin/executor.mjs status"
