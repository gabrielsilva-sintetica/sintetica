#!/usr/bin/env bash
# Instala a máquina viva na VPS como serviço systemd DE USUÁRIO (o mesmo usuário `sintetica` do executor e da Oficina GPT).
# Idempotente. Uso, na VPS, depois do `git pull` em /srv/sintetica/sintetica:
#   bash services/maquina-viva/deploy/instalar-vps.sh
set -euo pipefail
ORIGEM="$(cd "$(dirname "$0")/.." && pwd)"
ENV="$HOME/.sintetica/maquina-viva.env"
UNIT_DIR="$HOME/.config/systemd/user"

command -v node >/dev/null || { echo "Falta o Node (20 ou mais novo)"; exit 1; }
python3 -c "import PIL, numpy" 2>/dev/null || { echo "Falta Pillow/numpy no python3 (fábrica e pirâmide)"; exit 1; }

mkdir -p "$UNIT_DIR" "$HOME/.sintetica/maquina-viva"
if [ ! -f "$ENV" ]; then
  # só os nomes e padrões; as chaves (A2A_SUPABASE_*) vêm do painel-prod.env, lido pelo próprio serviço
  cp "$ORIGEM/.env.example" "$ENV"
  chmod 600 "$ENV"
  echo "== criei $ENV (600) a partir do .env.example"
fi

sed "s#@ORIGEM@#$ORIGEM#" "$ORIGEM/deploy/maquina-viva.service" > "$UNIT_DIR/maquina-viva.service"
cp "$ORIGEM/deploy/maquina-viva.timer" "$UNIT_DIR/maquina-viva.timer"
systemctl --user daemon-reload
systemctl --user enable --now maquina-viva.timer >/dev/null
systemctl --user list-timers maquina-viva.timer --no-pager | head -3
echo "== um ciclo agora: systemctl --user start maquina-viva    logs: journalctl --user -u maquina-viva -f"
echo "== estado: node $ORIGEM/bin/maquina-viva.mjs status       plano: node $ORIGEM/bin/maquina-viva.mjs plano"
