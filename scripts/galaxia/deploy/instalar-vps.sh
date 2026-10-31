#!/bin/bash
# Instala o timer do rastro das seções na VPS (usuário sintetica). Clone próprio só com scripts/galaxia, na main,
# porque /srv/sintetica/sintetica pode estar em outra branch de outro chat. Os repositórios dos clientes são os da
# máquina viva (~/.sintetica/maquina-viva/repos); as chaves vêm de ~/.sintetica/painel-prod.env.
set -e
R=~/rastros-repo
if [ ! -d $R/.git ]; then
  git clone -q --filter=blob:none --no-checkout "$(git -C /srv/sintetica/sintetica remote get-url origin)" $R
  git -C $R sparse-checkout set scripts/galaxia
  git -C $R checkout -q main
fi
git -C $R pull -q --ff-only
mkdir -p ~/.config/systemd/user
cp $R/scripts/galaxia/deploy/rastros-das-secoes.{service,timer} ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now rastros-das-secoes.timer
systemctl --user start rastros-das-secoes.service
journalctl --user -u rastros-das-secoes -n 5 --no-pager
