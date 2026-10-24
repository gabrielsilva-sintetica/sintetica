#!/bin/bash
# colab_visao.sh — sobe os quadros extraídos AQUI (quadros_local.py) para uma VM com GPU, roda o modelo de visão
# (yt_visao_vm.py) destacado, acompanha até o fim e traz SÓ o analise.jsonl. A VM é desligada no fim.
#
#   wsl -e bash -l /mnt/c/dev/aprendizado_frontend/ferramentas/yt-legendas/colab_visao.sh <pasta_quadros> <pasta_saida> [sessao=fe-visao] [gpu=T4]
# Tempo-limite da ferramenta: rode em segundo plano (o modelo baixa ~7 GB na 1.ª vez; ~5–15 s por quadro numa T4).
# Mesmo desenho dos outros scripts: upload para /content/ e o Python move; exec curto; o que demora roda destacado
# (Popen com sessão nova e pipes desligados — lição do colab-vm.sh do VELUNA); quem cria a sessão desliga.
set -u
QD="${1:?pasta de quadros}"; SAIDA="${2:?pasta de saída}"; S="${3:-fe-visao}"; GPU="${4:-T4}"
AQUI="$(cd "$(dirname "$0")" && pwd)"
conv() { case "$1" in [A-Za-z]:\\*|[A-Za-z]:/*) wslpath -u "$1" ;; *) printf '%s\n' "$1" ;; esac; }
QD="$(conv "$QD")"; SAIDA="$(conv "$SAIDA")"
[ -d "$QD" ] || { echo "pasta de quadros não existe: $QD"; exit 2; }
mkdir -p "$SAIDA"
CX() { timeout 175 colab exec -s "$S" --timeout 170 "$@"; }

if colab sessions 2>/dev/null | grep -qw "$S"; then
  echo "sessão $S já existe: reaproveitada (não será desligada)"; MANTER=1
else
  colab new -s "$S" --gpu "$GPU" >/dev/null || { echo "colab new --gpu $GPU FALHOU (sem cota de GPU ou limite de 5 VMs)"; exit 3; }
  echo "sessão $S criada (GPU $GPU)"; MANTER=0
  trap 'colab stop -s "$S" >/dev/null 2>&1; echo "sessão $S desligada"' EXIT
fi

# VM com GPU recém-criada pode responder "Connection was lost" por alguns minutos (GUIA do Prompt-Lens §4):
# espera responder antes de subir qualquer coisa
for i in $(seq 1 12); do
  CX <<'PY' 2>/dev/null | grep -q '^PRONTA' && { echo "VM respondeu"; break; }
print("PRONTA")
PY
  echo "VM ainda subindo ($i)"; sleep 30
done
tar -czf /tmp/yv_$$.tgz -C "$QD" .
# preparo idempotente, até 3 tentativas: sobe, extrai e dispara só se o modelo ainda não estiver rodando
for t in 1 2 3; do
  timeout 300 colab upload -s "$S" /tmp/yv_$$.tgz /content/_yv.tgz < /dev/null >/dev/null
  timeout 120 colab upload -s "$S" "$AQUI/yt_visao_vm.py" /content/_yt_visao_vm.py < /dev/null >/dev/null
  prep="$(CX <<'PY' 2>&1
import os, shutil, tarfile, subprocess, sys
os.makedirs("/content/yv/quadros", exist_ok=True)
if os.path.exists("/content/_yv.tgz"):
    with tarfile.open("/content/_yv.tgz") as t:
        t.extractall("/content/yv/quadros")
if os.path.exists("/content/_yt_visao_vm.py"):
    shutil.move("/content/_yt_visao_vm.py", "/content/yv/yt_visao_vm.py")
n = sum(1 for _, _, fs in os.walk("/content/yv/quadros") for f in fs if f.endswith(".jpg"))
gpu = subprocess.run(["nvidia-smi", "--query-gpu=name", "--format=csv,noheader"], capture_output=True, text=True).stdout.strip()
rodando = subprocess.run(["pgrep", "-f", "yt_visao_vm.py"], capture_output=True).returncode == 0
if n and not rodando and os.path.exists("/content/yv/yt_visao_vm.py"):
    subprocess.Popen([sys.executable, "/content/yv/yt_visao_vm.py"], stdout=open("/content/yv/log.txt", "w"),
                     stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, start_new_session=True)
    rodando = True
print("QUADROS", n, "GPU", gpu or "nenhuma", "DISPARADO" if rodando else "NAO_DISPARADO")
PY
)"
  printf '%s\n' "$prep" | grep '^QUADROS'
  printf '%s\n' "$prep" | grep -q ' DISPARADO$' && break
  echo "preparo falhou (tentativa $t)"; sleep 60
done
rm -f /tmp/yv_$$.tgz
printf '%s\n' "$prep" | grep -q ' DISPARADO$' || { echo "não consegui disparar o modelo"; exit 4; }
for i in $(seq 1 120); do          # até ~90 min
  sleep 45
  est="$(CX <<'PY' 2>&1
import os
log = open("/content/yv/log.txt").read() if os.path.exists("/content/yv/log.txt") else ""
ult = log.strip().splitlines()[-1][:120] if log.strip() else "(sem log ainda)"
print("ESTADO", "FIM" if os.path.exists("/content/yv/FIM") else ("ERRO" if "Traceback" in log else "rodando"), "|", ult)
if "Traceback" in log: print(log[-2500:])
PY
)"
  printf '%s\n' "$est" | grep '^ESTADO'
  printf '%s\n' "$est" | grep -q 'ESTADO FIM' && break
  printf '%s\n' "$est" | grep -q 'ESTADO ERRO' && { printf '%s\n' "$est" | tail -25; break; }
done
timeout 300 colab download -s "$S" /content/yv/analise.jsonl "$SAIDA/analise.jsonl" < /dev/null >/dev/null && \
  echo "TRAZIDO: $(wc -l < "$SAIDA/analise.jsonl") análises em $SAIDA/analise.jsonl" || echo "download FALHOU"
