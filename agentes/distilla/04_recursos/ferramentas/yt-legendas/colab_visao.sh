#!/bin/bash
# colab_visao.sh — modelo de visão pequeno numa VM com GPU lê os quadros extraídos AQUI (quadros_local.py) e devolve
# TEXTO (analise.jsonl). Duas ações, porque o que demora roda DESTACADO e nada fica preso a um processo local:
#
#   wsl -e bash -l …/colab_visao.sh dispara <pasta_quadros> <sessao> [gpu=T4]   cria a VM, espera responder, sobe os
#                                                                              quadros, solta o modelo e RETORNA
#   wsl -e bash -l …/colab_visao.sh estado  <pasta_saida>   <sessao>           uma consulta: imprime o progresso e TRAZ
#                                                                              o analise.jsonl parcial; no FIM traz o
#                                                                              final e desliga a VM
# Chame `estado` a cada 1–2 min (uma consulta por chamada; laço longo no agente vai para segundo plano e pode ser
# encerrado). Medido em 2026-10-24: Qwen2.5-VL-3B numa T4, ~2 min para baixar o modelo e ~11 s por quadro.
#
# Por que assim (defeitos pagos em 2026-10-24):
#   - VM com GPU recém-criada responde "Connection was lost" por alguns minutos: `dispara` espera ela responder;
#   - o acompanhamento num processo local de ~30 min foi encerrado, e o `trap` desligou a VM ANTES de trazer as 135
#     análises: agora não há trap, e cada `estado` traz o parcial; a VM só é desligada depois do download final;
#   - "log ainda não existe" foi tratado como erro: só um Traceback dentro do log conta como erro.
set -u
ACAO="${1:?dispara|estado}"; shift
conv() { case "$1" in [A-Za-z]:\\*|[A-Za-z]:/*) wslpath -u "$1" ;; *) printf '%s\n' "$1" ;; esac; }
AQUI="$(cd "$(dirname "$0")" && pwd)"

if [ "$ACAO" = "dispara" ]; then
  QD="$(conv "${1:?pasta de quadros}")"; S="${2:?sessao}"; GPU="${3:-T4}"
  [ -d "$QD" ] || { echo "pasta de quadros não existe: $QD"; exit 2; }
  CX() { timeout 175 colab exec -s "$S" --timeout 170 "$@"; }
  if colab sessions 2>/dev/null | grep -qw "$S"; then
    echo "sessão $S já existe: reaproveitada"
  else
    colab new -s "$S" --gpu "$GPU" >/dev/null || { echo "colab new --gpu $GPU FALHOU (sem cota de GPU ou limite de 5 VMs)"; exit 3; }
    echo "sessão $S criada (GPU $GPU)"
  fi
  for i in $(seq 1 12); do
    CX <<'PY' 2>/dev/null | grep -q '^PRONTA' && { echo "VM respondeu"; break; }
print("PRONTA")
PY
    echo "VM ainda subindo ($i)"; sleep 30
  done
  tar -czf /tmp/yv_$$.tgz -C "$QD" .
  prep=""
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
    subprocess.Popen([sys.executable, "/content/yv/yt_visao_vm.py"], stdout=open("/content/yv/log.txt", "a"),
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
  printf '%s\n' "$prep" | grep -q ' DISPARADO$' || { echo "não consegui disparar o modelo (VM $S continua no ar: confira e desligue)"; exit 4; }
  echo "DISPARADO — acompanhe com: colab_visao.sh estado <pasta_saida> $S"
  exit 0
fi

if [ "$ACAO" = "estado" ]; then
  SAIDA="$(conv "${1:?pasta de saída}")"; S="${2:?sessao}"; mkdir -p "$SAIDA"
  colab sessions 2>/dev/null | grep -qw "$S" || { echo "sessão $S não está no ar"; exit 5; }
  est="$(timeout 175 colab exec -s "$S" --timeout 170 <<'PY' 2>&1
import os
log = open("/content/yv/log.txt").read() if os.path.exists("/content/yv/log.txt") else ""
ult = log.strip().splitlines()[-1][:120] if log.strip() else "(sem log ainda)"
print("ESTADO", "FIM" if os.path.exists("/content/yv/FIM") else ("ERRO" if "Traceback" in log else "rodando"), "|", ult)
if "Traceback" in log: print(log[-2500:])
PY
)"
  printf '%s\n' "$est" | grep '^ESTADO'
  printf '%s\n' "$est" | grep -q 'ESTADO ERRO' && printf '%s\n' "$est" | tail -25
  # traz sempre o parcial: nenhuma interrupção perde o que já foi analisado
  if timeout 300 colab download -s "$S" /content/yv/analise.jsonl "$SAIDA/analise.jsonl.novo" < /dev/null >/dev/null 2>&1; then
    mv "$SAIDA/analise.jsonl.novo" "$SAIDA/analise.jsonl"; echo "TRAZIDO: $(wc -l < "$SAIDA/analise.jsonl") análises"
  fi
  if printf '%s\n' "$est" | grep -q 'ESTADO FIM'; then
    colab stop -s "$S" >/dev/null 2>&1; echo "FIM — sessão $S desligada"
  fi
  exit 0
fi
echo "ação desconhecida: $ACAO (use dispara ou estado)"; exit 2
