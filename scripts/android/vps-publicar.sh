#!/usr/bin/env bash
# Roda NA VPS (timer `android-apk`, de 30 em 30 min): se o código do app Android mudou na main desde o último APK
# publicado, sobe o número do build, compila e assina com scripts/android/build-apk.sh, e publica o APK e o
# android.json na main (a Vercel serve; o app e o botão de download leem de lá).
# Usa um clone próprio (~/android-build/repo), separado do checkout da API. Só mexe em apps/android/versao.properties
# e em apps/painel/public/painel/app/.
#   bash scripts/android/vps-publicar.sh            # só se mudou
#   bash scripts/android/vps-publicar.sh --forcar   # publica mesmo sem mudança
set -euo pipefail

BASE="${ANDROID_BUILD_DIR:-$HOME/android-build}"
REPO="$BASE/repo"
URL="${ANDROID_REPO_URL:-git@github.com:gabrielsilva-sintetica/sintetica.git}"
FORCAR="${1:-}"
exec 9>"$BASE/.trava"; flock -n 9 || { echo "outra compilação em andamento"; exit 0; }

mkdir -p "$BASE"
[ -d "$REPO/.git" ] || git clone --depth 50 "$URL" "$REPO"
cd "$REPO"
git fetch -q origin main && git checkout -q -B main origin/main

# O que o app Android depende: o próprio projeto e o gerador. O painel (web) não conta: o app o carrega ao vivo.
ULTIMO="$(grep -o '"commit": *"[0-9a-f]*"' apps/painel/public/painel/app/android.json 2>/dev/null | grep -o '[0-9a-f]\{7,\}' || true)"
if [ -n "$ULTIMO" ] && git cat-file -e "$ULTIMO^{commit}" 2>/dev/null; then
  MUDOU="$(git diff --name-only "$ULTIMO" HEAD -- apps/android scripts/android | grep -v 'versao.properties' || true)"
else
  MUDOU="primeira publicação"
fi
if [ -z "$MUDOU" ] && [ "$FORCAR" != "--forcar" ]; then
  echo "Nada mudou no app Android desde $ULTIMO."; exit 0
fi

# Sobe o build (o Android só aceita atualização com versionCode maior).
BUILD="$(grep '^build=' apps/android/versao.properties | cut -d= -f2)"
PUBLICADO="$(grep -o '"build": *[0-9]*' apps/painel/public/painel/app/android.json 2>/dev/null | grep -o '[0-9]*$' || echo 0)"
if [ "$BUILD" -le "$PUBLICADO" ]; then BUILD=$((PUBLICADO + 1)); sed -i "s/^build=.*/build=$BUILD/" apps/android/versao.properties; fi

bash scripts/android/build-apk.sh
SHA="$(git rev-parse --short HEAD)"
sed -i "s/\"publicado\"/\"commit\": \"$SHA\",\n  \"publicado\"/" apps/painel/public/painel/app/android.json

git add apps/android/versao.properties apps/painel/public/painel/app
git -c user.name="Sintetica VPS" -c user.email="vps@sintetica.ai" commit -q -m "android: APK build $BUILD publicado pela VPS (de $SHA)"
# Vários chats empurram na main ao mesmo tempo: reaplica o commit do APK sobre a main nova e tenta de novo.
for tentativa in 1 2 3 4 5; do
  git push -q origin main && { echo ">> publicado: build $BUILD"; exit 0; }
  echo "push recusado (tentativa $tentativa); rebase sobre origin/main"
  git fetch -q origin main && git rebase -q origin/main || { git rebase --abort; exit 1; }
  sleep $((tentativa * 5))
done
echo "push do APK falhou 5 vezes"; exit 1
