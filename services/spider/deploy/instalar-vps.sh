#!/usr/bin/env bash
# Instala o Spider numa VPS Ubuntu/Debian (Hostinger ou qualquer outra) como serviço do systemd. Idempotente: pode rodar de novo
# para atualizar o código. Uso, na VPS, como root, de dentro da pasta services/spider copiada:  bash deploy/instalar-vps.sh
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Rode como root: sudo bash deploy/instalar-vps.sh"; exit 1; }
ORIGEM="$(cd "$(dirname "$0")/.." && pwd)"
DEST=/opt/spider

# Node 20 ou mais novo (instala o 22 se faltar)
if ! command -v node >/dev/null 2>&1 || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  echo "== instalando Node 22"
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi

id spider >/dev/null 2>&1 || useradd --system --home /var/lib/spider --create-home --shell /usr/sbin/nologin spider
mkdir -p "$DEST" /etc/spider /var/lib/spider
cp -r "$ORIGEM/bin" "$ORIGEM/src" "$ORIGEM/prompts" "$ORIGEM/package.json" "$DEST/"
mkdir -p "$DEST/checagens" && cp -r "$ORIGEM/checagens/." "$DEST/checagens/"
chown -R spider:spider /var/lib/spider

if [ ! -f /etc/spider/spider.env ]; then
  cp "$ORIGEM/.env.example" /etc/spider/spider.env
  chown spider:spider /etc/spider/spider.env && chmod 600 /etc/spider/spider.env
  echo "== criei /etc/spider/spider.env: preencha os valores (os nomes estão lá) e rode este script de novo"
fi

cp "$ORIGEM/deploy/spider.service" /etc/systemd/system/spider.service
systemctl daemon-reload
systemctl enable spider >/dev/null

if grep -Eq '^A2A_SUPABASE_KEY=.+' /etc/spider/spider.env; then
  systemctl restart spider
  sleep 4
  systemctl --no-pager status spider | head -12
  echo "== logs ao vivo: journalctl -u spider -f      estado: sudo -u spider node /opt/spider/bin/spider.mjs status"
else
  echo "== o serviço está instalado e habilitado, mas só sobe depois que /etc/spider/spider.env tiver A2A_SUPABASE_KEY"
fi
