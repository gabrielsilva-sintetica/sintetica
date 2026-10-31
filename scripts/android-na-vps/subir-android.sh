#!/usr/bin/env bash
# Sobe um Android 15 de verdade na VPS (redroid em Docker, sem KVM) com o WebView do sistema, para conferir telas do
# painel como no celular e no APK. Roda NA VPS. Uso: bash subir-android.sh [porta-do-painel=3155]
# Depois: node galaxia-toque.mjs (nesta pasta). Para desligar: docker stop android-teste
set -euo pipefail
PORTA="${1:-3155}"
ADB="$HOME/android-sdk/platform-tools/adb"
S="$ADB -s 127.0.0.1:5555"

# o binder do Android vem do pacote de módulos extras do kernel (uma vez por kernel)
if ! lsmod | grep -q binder_linux; then
  sudo -n DEBIAN_FRONTEND=noninteractive apt-get install -y -q "linux-modules-extra-$(uname -r)" >/dev/null
  sudo -n modprobe binder_linux devices="binder,hwbinder,vndbinder"
fi

# Android 15: o 13 não serve (o Chromium novo cai sem ashmem neste kernel). Memória limitada: a VPS é dividida com os chats.
if ! docker ps --format '{{.Names}}' | grep -qx android-teste; then
  docker rm -f android-teste >/dev/null 2>&1 || true
  docker run -itd --privileged --memory=8g --memory-swap=8g --name android-teste -p 127.0.0.1:5555:5555 \
    redroid/redroid:15.0.0_64only-latest \
    androidboot.redroid_width=1080 androidboot.redroid_height=2340 androidboot.redroid_dpi=440 \
    androidboot.redroid_gpu_mode=guest androidboot.use_memfd=true >/dev/null
  sleep 35
fi
$ADB connect 127.0.0.1:5555 >/dev/null
$S root >/dev/null 2>&1 || true
sleep 3
$ADB connect 127.0.0.1:5555 >/dev/null
$S reverse "tcp:$PORTA" "tcp:$PORTA" >/dev/null

# O WebView do sistema (o mesmo motor do APK), pelo "WebView Browser Tester" que vem na imagem. O Chromium para Android
# (ChromePublic) abre, mas a GPU emulada cai ("Device is lost") em página pesada; o WebView pinta.
$S shell am start -n org.chromium.webview_shell/.WebViewBrowserActivity -d "http://localhost:$PORTA/login" >/dev/null
sleep 12
SOQUETE=$($S shell cat /proc/net/unix | grep -o 'webview_devtools_remote_[0-9]*' | head -1)
$S forward --remove tcp:9333 >/dev/null 2>&1 || true
$S forward tcp:9333 "localabstract:$SOQUETE" >/dev/null
echo "Android pronto; DevTools do WebView em 127.0.0.1:9333 ($SOQUETE)"
