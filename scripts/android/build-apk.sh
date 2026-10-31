#!/usr/bin/env bash
# Gera o APK assinado do Painel A2A (apps/android). Roda igual na VPS (Linux) e no Windows (Git Bash).
#   bash scripts/android/build-apk.sh [pasta-de-saida]
# - instala o que faltar, sem custo: JDK 17 (apt, só Linux) e o Android SDK (command-line tools, plataforma 35);
# - assina com ~/.sintetica/android/keystore.properties (fora do Git, R5; cópia no cofre do painel);
# - entrega sintetica-painel.apk e android.json (versão, build, tamanho, sha256) na pasta de saída
#   (padrão: apps/painel/public/painel/app, de onde o painel serve o download).
set -euo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
SAIDA="${1:-$RAIZ/apps/painel/public/painel/app}"
ANDROID_DIR="$RAIZ/apps/android"
SO="$(uname -s)"

# ---- JDK 17
if ! command -v java >/dev/null 2>&1 || ! java -version 2>&1 | grep -q '"17\.'; then
  if [ "$SO" = "Linux" ]; then
    echo ">> instalando JDK 17"
    sudo apt-get update -qq && sudo apt-get install -y -qq openjdk-17-jdk-headless unzip curl >/dev/null
  else
    echo "JDK 17 não encontrado (instale o Microsoft OpenJDK 17)." >&2; exit 1
  fi
fi
if [ -z "${JAVA_HOME:-}" ] || [ ! -x "$JAVA_HOME/bin/java" ]; then
  JAVA_HOME="$(dirname "$(dirname "$(readlink -f "$(command -v java)")")")"
fi
export JAVA_HOME

# ---- Android SDK
if [ "$SO" = "Linux" ]; then
  export ANDROID_HOME="${ANDROID_HOME:-$HOME/android-sdk}"; PACOTE=linux
else
  export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"; PACOTE=win
fi
SDKMANAGER="$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
if [ ! -x "$SDKMANAGER" ] && [ ! -f "$SDKMANAGER.bat" ]; then
  echo ">> baixando o Android command-line tools ($PACOTE)"
  TMP="$(mktemp -d)"
  curl -fsSL -o "$TMP/cl.zip" "https://dl.google.com/android/repository/commandlinetools-${PACOTE}-11076708_latest.zip"
  mkdir -p "$ANDROID_HOME/cmdline-tools"
  unzip -q "$TMP/cl.zip" -d "$TMP/x"
  mv "$TMP/x/cmdline-tools" "$ANDROID_HOME/cmdline-tools/latest"
  rm -rf "$TMP"
fi
if [ ! -d "$ANDROID_HOME/platforms/android-35" ] || [ ! -d "$ANDROID_HOME/build-tools/35.0.0" ]; then
  echo ">> instalando plataforma 35 e build-tools"
  yes | "$SDKMANAGER" --licenses >/dev/null 2>&1 || true
  "$SDKMANAGER" --install "platform-tools" "platforms;android-35" "build-tools;35.0.0" >/dev/null
fi

# ---- chave de assinatura
if [ ! -f "$HOME/.sintetica/android/keystore.properties" ]; then
  echo "Falta ~/.sintetica/android/keystore.properties (a chave está no cofre do painel: a2a acesso ler android-keystore)." >&2
  exit 1
fi

# ---- build
cd "$ANDROID_DIR"
chmod +x gradlew
./gradlew assembleRelease --console=plain --no-daemon

APK="$ANDROID_DIR/app/build/outputs/apk/release/app-release.apk"
APKSIGNER="$(ls "$ANDROID_HOME"/build-tools/35.0.0/apksigner* | head -1)"
"$APKSIGNER" verify --verbose "$APK" | head -3

# ---- entrega
mkdir -p "$SAIDA"
cp "$APK" "$SAIDA/sintetica-painel.apk"
VERSAO="$(grep '^versao=' versao.properties | cut -d= -f2)"
BUILD="$(grep '^build=' versao.properties | cut -d= -f2)"
TAMANHO="$(wc -c < "$SAIDA/sintetica-painel.apk" | tr -d ' ')"
SHA="$(sha256sum "$SAIDA/sintetica-painel.apk" | cut -d' ' -f1)"
cat > "$SAIDA/android.json" <<EOF
{
  "versao": "$VERSAO",
  "build": $BUILD,
  "url": "/painel/app/sintetica-painel.apk",
  "tamanho": $TAMANHO,
  "sha256": "$SHA",
  "publicado": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF
echo ">> pronto: $SAIDA/sintetica-painel.apk ($TAMANHO bytes, v$VERSAO build $BUILD)"
