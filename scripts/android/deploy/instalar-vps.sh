#!/usr/bin/env bash
# Na VPS, como usuário sintetica: prepara o clone próprio e liga o timer do APK.
#   bash scripts/android/deploy/instalar-vps.sh
# Pré-requisito: ~/.sintetica/android/{sintetica-release.jks,keystore.properties} (cópia do cofre) e a chave de deploy do GitHub no ssh.
set -euo pipefail
BASE="$HOME/android-build"
mkdir -p "$BASE"
[ -d "$BASE/repo/.git" ] || git clone --depth 50 git@github.com:gabrielsilva-sintetica/sintetica.git "$BASE/repo"
cd "$BASE/repo" && git fetch -q origin main && git checkout -q -B main origin/main
sudo cp scripts/android/deploy/android-apk.service scripts/android/deploy/android-apk.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now android-apk.timer
systemctl list-timers android-apk.timer --no-pager
