#!/usr/bin/env bash
# Constrói e publica o instalador do Painel A2A para Windows na VPS (ou numa VM do Colab), para a máquina do Gabriel
# não gastar processamento com isso. Pedido do Gabriel (31/10/2026): "a VPS vai gastar o processamento para coisas como
# essa, gerar aplicativos e executáveis, para não sobrecarregar a máquina local nem as demais máquinas; atrelar VMs do
# Colab onde for útil".
#
# Uso, como root (ou usuário no grupo docker), de qualquer pasta:
#   bash construir-app.sh                 # versão do package.json de apps/desktop na main
#   bash construir-app.sh --colab         # sem Docker: usa Wine e Node instalados na VM (Colab: !apt-get install -y wine64)
#
# Credenciais (só nomes; valores em /etc/spider/spider.env): GH_TOKEN (conta gabrielsilva-sintetica, leitura do repositório
# privado e escrita nas releases do repositório público de binários). Opcional: CSC_LINK e CSC_KEY_PASSWORD (certificado de
# assinatura de código; sem eles o instalador sai sem assinatura).
#
# Como funciona: clona (ou atualiza) o repositório numa pasta de trabalho, constrói dentro da imagem
# electronuserland/builder:wine (tem Wine, o que o electron-builder precisa para gerar o instalador do Windows num Linux),
# e `npm run publicar` envia instalador, blockmap e latest.yml para a release. Os programas instalados se atualizam sozinhos.
set -euo pipefail

[ -r /etc/spider/spider.env ] && set -a && . /etc/spider/spider.env && set +a
: "${GH_TOKEN:?Falta GH_TOKEN (conta gabrielsilva-sintetica) em /etc/spider/spider.env ou no ambiente}"

REPO="${PAINEL_REPO:-gabrielsilva-sintetica/sintetica}"
TRABALHO="${PAINEL_BUILD_DIR:-/var/lib/spider/build/sintetica}"
CACHE="${PAINEL_BUILD_CACHE:-/var/lib/spider/build/cache}"
mkdir -p "$(dirname "$TRABALHO")" "$CACHE/home"

if [ -d "$TRABALHO/.git" ]; then
  git -C "$TRABALHO" fetch --depth=1 origin main
  git -C "$TRABALHO" reset --hard origin/main
else
  git clone --depth=1 "https://x-access-token:${GH_TOKEN}@github.com/${REPO}.git" "$TRABALHO"
fi

if [ "${1:-}" = "--colab" ] || ! command -v docker >/dev/null 2>&1; then
  command -v wine64 >/dev/null 2>&1 || command -v wine >/dev/null 2>&1 || { echo "Sem Docker e sem Wine: instale (apt-get install -y wine64) ou use a VPS"; exit 1; }
  cd "$TRABALHO/apps/desktop"
  npm ci --no-audit --no-fund
  GH_TOKEN="$GH_TOKEN" npm run publicar
else
  docker run --rm \
    --user "$(id -u):$(id -g)" -e HOME=/cache/home \
    -e GH_TOKEN -e CSC_LINK -e CSC_KEY_PASSWORD -e ELECTRON_CACHE=/cache/electron -e ELECTRON_BUILDER_CACHE=/cache/builder \
    -v "$TRABALHO":/projeto -v "$CACHE":/cache \
    -w /projeto/apps/desktop \
    electronuserland/builder:wine \
    /bin/bash -c "npm ci --no-audit --no-fund && npm run publicar"
fi
echo "Pronto: https://github.com/gabrielsilva-sintetica/painel-a2a-desktop/releases/latest"
