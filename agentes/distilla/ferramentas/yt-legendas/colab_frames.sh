#!/bin/bash
# colab_frames.sh — terceiriza para a VM do Colab a extração de quadros de TRECHOS marcados e traz só os .jpg.
#
#   wsl -e bash -l /mnt/c/dev/aprendizado_frontend/ferramentas/yt-legendas/colab_frames.sh <trechos.txt> <pasta_saida> [sessao=fe-legendas] [--manter]
# <trechos.txt>: "<ID> <inicio mm:ss> <fim mm:ss> [quadros=30]" por linha — escolhidos DEPOIS de ler a legenda
# (README.md desta pasta, passo 4). Quadros de vídeo de terceiros ficam no scratchpad e são apagados no fim; nunca no Git.
# Mesmo desenho do colab_legendas.sh: VM em CPU, lotes idempotentes < 170 s, VM desligada no fim salvo --manter.
set -u
LISTA="${1:?trechos}"; SAIDA="${2:?pasta de saída}"; S="${3:-fe-legendas}"; MANTER="${4:-}"
[ "$S" = "--manter" ] && { S=fe-legendas; MANTER=--manter; }
AQUI="$(cd "$(dirname "$0")" && pwd)"
conv() { case "$1" in [A-Za-z]:\\*|[A-Za-z]:/*) wslpath -u "$1" ;; *) printf '%s\n' "$1" ;; esac; }
LISTA="$(conv "$LISTA")"; SAIDA="$(conv "$SAIDA")"
[ -f "$LISTA" ] || { echo "lista não existe: $LISTA"; exit 2; }
mkdir -p "$SAIDA"
CX() { timeout 175 colab exec -s "$S" --timeout 170 "$@"; }   # código pelo stdin (heredoc); sem </dev/null aqui, senão o heredoc some

if colab sessions 2>/dev/null | grep -qw "$S"; then
  echo "sessão $S já existe: reaproveitada (não será desligada)"; MANTER=--manter
else
  colab new -s "$S" >/dev/null || { echo "colab new FALHOU (limite de 5 VMs?)"; exit 3; }
  echo "sessão $S criada (CPU)"
fi
[ "$MANTER" = "--manter" ] || trap 'colab stop -s "$S" >/dev/null 2>&1; echo "sessão $S desligada"' EXIT

colab exec -s "$S" --timeout 170 <<'PY'
import subprocess, sys, shutil
r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "yt-dlp==2026.8.19"], capture_output=True, text=True)
print("PIP_OK" if r.returncode == 0 else "PIP_FALHOU", "ffmpeg:", bool(shutil.which("ffmpeg")))
PY
# upload para /content/ e move pelo Python (upload para pasta inexistente falha em silêncio — ver colab_legendas.sh)
tr -d '\r' < "$LISTA" > /tmp/yf_$$.txt
timeout 120 colab upload -s "$S" /tmp/yf_$$.txt /content/_yf_trechos.txt < /dev/null >/dev/null; rm -f /tmp/yf_$$.txt
conf="$(CX <<'PY' 2>&1
import os, shutil
os.makedirs("/content/yf/out", exist_ok=True)
if os.path.exists("/content/_yf_trechos.txt"):
    shutil.move("/content/_yf_trechos.txt", "/content/yf/trechos.txt")
print("LISTA", sum(1 for l in open("/content/yf/trechos.txt") if l.strip()) if os.path.exists("/content/yf/trechos.txt") else 0)
PY
)"
printf '%s\n' "$conf" | grep '^LISTA'
printf '%s\n' "$conf" | grep -q '^LISTA [1-9]' || { echo "lista NÃO chegou à VM — parei"; exit 5; }
for i in $(seq 1 20); do
  saida="$(timeout 175 colab exec -s "$S" --timeout 170 -f "$AQUI/yt_frames_vm.py" < /dev/null 2>&1)"
  printf '%s\n' "$saida" | grep -E '^(OK|ERRO|PAUSA|FIM)|Traceback|Error' | grep -v 'new version'
  printf '%s\n' "$saida" | grep -q '^FIM' && break
  printf '%s\n' "$saida" | grep -qE '^(OK|PAUSA)' || { echo "lote sem resposta do script — parei"; break; }
done
CX <<'PY' >/dev/null
import tarfile
with tarfile.open("/content/yf_out.tgz", "w:gz") as t:
    t.add("/content/yf/out", arcname="quadros")
PY
colab download -s "$S" /content/yf_out.tgz "$SAIDA/yf_out.tgz" >/dev/null || { echo "download FALHOU"; exit 4; }
tar -xzf "$SAIDA/yf_out.tgz" -C "$SAIDA" && rm -f "$SAIDA/yf_out.tgz"
echo "TRAZIDOS: $(ls -d "$SAIDA/quadros"/*/ 2>/dev/null | wc -l) trechos em $SAIDA/quadros"
