#!/bin/bash
# colab_legendas.sh — terceiriza a busca de legendas do YouTube para uma VM do Colab e traz SÓ os .txt.
#
# Chamar (Git Bash ou PowerShell; tempo-limite da ferramenta >= 600 s):
#   wsl -e bash -l /mnt/c/dev/aprendizado_frontend/ferramentas/yt-legendas/colab_legendas.sh <lista_ids> <pasta_saida> [sessao=fe-legendas] [--manter]
# <lista_ids>: um ID por linha (o resto da linha é ignorado). <pasta_saida>: de preferência o scratchpad (transcrição
# nunca entra no Git nem no Drive, AGENTS.md). Caminhos podem vir do Windows (C:\... ou C:/...) ou do WSL.
#
# Por que assim (aprendido no VELUNA, tools/colab/README.md e GUIA_VM_COLAB_WSL_E_RETOMADA.md):
#   - o IP local leva IpBlocked/429 do YouTube; a VM tem outro IP. É o que os sites de legenda fazem no servidor deles;
#   - `colab exec` desiste em 170 s: o trabalho vai em lotes idempotentes (yt_legendas_vm.py pula o que já existe);
#   - VM em CPU (2 vCPU) basta: não há vídeo nem áudio, só texto. Sem GPU, sem High-RAM;
#   - a VM é DESLIGADA no fim (trap), salvo --manter; se a sessão já existia (outra frente), ela é reaproveitada e NÃO desligada.
set -u
LISTA="${1:?lista de IDs}"; SAIDA="${2:?pasta de saída}"; S="${3:-fe-legendas}"; MANTER="${4:-}"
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
  colab new -s "$S" >/dev/null || { echo "colab new FALHOU (limite de 5 VMs? ver GUIA §4)"; exit 3; }
  echo "sessão $S criada (CPU)"
fi
[ "$MANTER" = "--manter" ] || trap 'colab stop -s "$S" >/dev/null 2>&1; echo "sessão $S desligada"' EXIT

colab exec -s "$S" --timeout 170 <<'PY'
import subprocess, sys
r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "youtube-transcript-api==1.2.4", "yt-dlp==2026.8.19"], capture_output=True, text=True)
print("PIP_OK" if r.returncode == 0 else "PIP_FALHOU " + r.stderr[-300:])
PY
# O upload vai para /content/ (pasta que sempre existe) e o Python move: `colab upload` para uma pasta que ainda não
# existe falhou EM SILÊNCIO na 1.ª execução (2026-10-24), e o laço rodou sem lista. Agora a lista é conferida na VM.
tr -d '\r' < "$LISTA" > /tmp/yl_ids_$$.txt
timeout 120 colab upload -s "$S" /tmp/yl_ids_$$.txt /content/_yl_ids.txt < /dev/null >/dev/null; rm -f /tmp/yl_ids_$$.txt
conf="$(CX <<'PY' 2>&1
import os, shutil
os.makedirs("/content/yl/out", exist_ok=True)
if os.path.exists("/content/_yl_ids.txt"):
    shutil.move("/content/_yl_ids.txt", "/content/yl/ids.txt")
print("LISTA", sum(1 for l in open("/content/yl/ids.txt") if l.strip()) if os.path.exists("/content/yl/ids.txt") else 0)
PY
)"
printf '%s\n' "$conf" | grep '^LISTA'
printf '%s\n' "$conf" | grep -q '^LISTA [1-9]' || { echo "lista NÃO chegou à VM — parei"; exit 5; }
for i in 1 2 3 4 5 6 7 8 9 10; do
  saida="$(timeout 175 colab exec -s "$S" --timeout 170 -f "$AQUI/yt_legendas_vm.py" < /dev/null 2>&1)"
  printf '%s\n' "$saida" | grep -E '^(OK|ERRO|FEITOS)|Traceback|Error' | grep -v 'new version'
  printf '%s\n' "$saida" | grep -q 'FALTAM 0' && break
  printf '%s\n' "$saida" | grep -q 'FEITOS' || { echo "lote sem resposta do script — parei"; break; }
done
# trechos em que a fala aponta para a tela (para a extração local de quadros): roda na VM, sobre as legendas
timeout 175 colab exec -s "$S" --timeout 170 -f "$AQUI/yt_marcar_trechos_vm.py" < /dev/null 2>&1 | grep -E '^TRECHOS|Traceback|Error'
CX <<'PY' >/dev/null
import tarfile
with tarfile.open("/content/yl_out.tgz", "w:gz") as t:
    t.add("/content/yl/out", arcname="out")
PY
colab download -s "$S" /content/yl_out.tgz "$SAIDA/yl_out.tgz" >/dev/null || { echo "download FALHOU"; exit 4; }
tar -xzf "$SAIDA/yl_out.tgz" -C "$SAIDA" && rm -f "$SAIDA/yl_out.tgz"
echo "TRAZIDOS: $(ls "$SAIDA/out"/*.txt 2>/dev/null | wc -l) arquivos em $SAIDA/out"
