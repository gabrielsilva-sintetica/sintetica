#!/bin/bash
# vm.sh — terceiriza para uma VM do Google Colab o que pesa numa rodada de sites, apps e links: abrir páginas em
# Chromium nas duas larguras, capturar a primeira dobra, auditar imagem/ícone/vetor e conferir links e llms.txt.
# Modelo: tools/colab do Prompt-Lens (C:\dev\VELUNA-wt-main\tools\colab) e 04_recursos/toolkits/estudo-de-videos/vm.sh deste repositório.
#
# Linux nativo: bash 04_recursos/toolkits/pesquisa-na-vm/vm.sh <ação> <sessão> ... (a Colab CLI em ~/.local/bin entra no PATH sozinha).
# Chamar do PowerShell ou do Git Bash (no Git Bash, com MSYS_NO_PATHCONV=1, senão o /mnt/c vira C:/Program Files/Git/mnt/c):
#   wsl -e bash -l /mnt/c/dev/aprendizado_frontend/toolkits/pesquisa-na-vm/vm.sh <ação> <sessão> [...]
# Tempo-limite da ferramenta >= 180 s (o `colab exec` daqui usa --timeout 170).
#
# Ações:
#   abre <s>                        cria a sessão (CPU) se não existir e dispara, DESTACADO, a instalação de playwright 1.63.0,
#                                   requests 2.34.2 e do Chromium com as dependências; `estado <s>` mostra PREP_OK quando terminar
#   paginas <s> <lista.tsv> <RR>    sobe a lista ("<slug>\t<url>") e dispara o vm_paginas.py destacado (capturas 1440/375 + auditoria)
#   links <s> <links.txt>           sobe a lista (1 URL por linha) e dispara o vm_links.py destacado (status, data, llms.txt, robots)
#   alinha <s> <lista.tsv>          sobe a lista e dispara o vm_alinhamento.py destacado (bordas de início por seção; conceito 06)
#   estado <s>                      fim dos logs (prep, paginas, links), quantas capturas e auditorias prontas, RODANDO/PARADO
#   traz <s> <pasta_local>          um .tar só com capturas/*.png, auditoria/*.json, _resumo.tsv e links.tsv → <pasta_local>
#   para <s>                        colab stop da sessão e confere que só ela saiu (as de outras frentes continuam)
#
# Regras (herdadas do Prompt-Lens e da sessão 7B; ver README.md):
#   - sempre -s <nome>, uma sessão por frente (fe-r08-32, por exemplo); cada agente só desliga a sua;
#   - o que demora roda destacado (Popen + start_new_session + stdin desligado); o agente não espera a VM;
#   - `colab upload` para pasta que não existe falha em silêncio: a pasta é criada antes, pelo Python;
#   - a VM só guarda cópia: traga antes de `para`; mídia de terceiro (capturas) vai para o Drive, nunca para o Git.
set -u
export PATH="$HOME/.local/bin:$PATH"   # Colab CLI instalada com pip --user (Linux nativo); no WSL já está no PATH
ACAO="${1:-}"; S="${2:-}"
ajuda() { awk 'NR>1 && /^#/ {sub(/^# ?/, ""); print; next} NR>1 {exit}' "$0"; }
{ [ -z "$ACAO" ] || [ -z "$S" ]; } && { ajuda; exit 2; }
shift 2
AQUI="$(cd "$(dirname "$0")" && pwd)"
B=/content/pv
loc() { case "$1" in [A-Za-z]:\\*|[A-Za-z]:/*) if command -v wslpath >/dev/null; then wslpath -u "$1"; else printf '%s\n' "$1"; fi ;; *) printf '%s\n' "$1" ;; esac; }
py() { colab exec -s "$S" --timeout 170 2>&1 | grep -v -e '^\[colab\] A new version' -e "colab update" -e "enable_update_check" -e '^$'; }
sobe() { colab upload -s "$S" "$1" "$2" >/dev/null 2>&1 || { echo "upload FALHOU: $1"; return 1; }; }
dispara() {  # dispara um script Python da VM destacado, com log em /content/pv/<nome>.log
  py <<PY
import subprocess, os
env = dict(os.environ, PV_RODADA="${3:-00}")
log = open("$B/$1.log", "w")
p = subprocess.Popen(["python3", "-u", "$B/$2"], stdout=log, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL,
                     start_new_session=True, cwd="$B", env=env)
print("DISPAROU $1 pid", p.pid)
PY
}

case "$ACAO" in
abre)
  colab sessions 2>/dev/null | grep -q "\[$S\]" || colab new -s "$S" 2>&1 | grep -i -e ready -e error -e refused
  py <<'PY'
import subprocess, os
os.makedirs("/content/pv/capturas", exist_ok=True); os.makedirs("/content/pv/auditoria", exist_ok=True); os.makedirs("/content/pv/alinhamento", exist_ok=True)
cmd = ("pip install -q playwright==1.63.0 requests==2.34.2 && python3 -m playwright install --with-deps chromium "
       "&& echo PREP_OK || echo PREP_FALHOU")
p = subprocess.Popen(["bash", "-c", cmd], stdout=open("/content/pv/prep.log", "w"), stderr=subprocess.STDOUT,
                     stdin=subprocess.DEVNULL, start_new_session=True)
print("DISPAROU prep pid", p.pid, "(conferir com: estado)")
PY
  ;;
paginas)
  L="$(loc "${1:?lista.tsv}")"; RR="${2:?rodada, ex. 08}"
  sobe "$L" "$B/lista.tsv" && sobe "$AQUI/vm_paginas.py" "$B/vm_paginas.py" || exit 1
  dispara paginas vm_paginas.py "$RR"
  ;;
alinha)
  L="$(loc "${1:?lista.tsv}")"
  sobe "$L" "$B/lista.tsv" && sobe "$AQUI/vm_alinhamento.py" "$B/vm_alinhamento.py" || exit 1
  dispara alinhamento vm_alinhamento.py
  ;;
links)
  L="$(loc "${1:?links.txt}")"
  sobe "$L" "$B/links.txt" && sobe "$AQUI/vm_links.py" "$B/vm_links.py" || exit 1
  dispara links vm_links.py
  ;;
estado)
  py <<'PY'
import os, subprocess
for n in ("prep", "paginas", "links", "alinhamento"):
    f = f"/content/pv/{n}.log"
    if os.path.exists(f):
        t = open(f).read().strip().splitlines()
        print(f"== {n}: " + " | ".join(t[-4:])[-500:])
print("capturas:", len(os.listdir("/content/pv/capturas")), "| auditorias:", len([f for f in os.listdir("/content/pv/auditoria") if f.endswith(".json")]))
r = subprocess.run(["pgrep", "-f", "vm_paginas.py|vm_links.py|vm_alinhamento.py|playwright install"], capture_output=True, text=True)
print("RODANDO" if r.stdout.strip() else "PARADO")
PY
  ;;
traz)
  D="$(loc "${1:?pasta_local}")"; mkdir -p "$D"
  py <<'PY'
import tarfile, os
with tarfile.open("/content/pv/_saida.tar", "w") as t:
    for sub in ("capturas", "auditoria", "alinhamento"):
        for f in sorted(os.listdir(f"/content/pv/{sub}")):
            if f.endswith((".png", ".json", ".tsv")):
                t.add(f"/content/pv/{sub}/{f}", arcname=f"{sub}/{f}")
    if os.path.exists("/content/pv/links.tsv"):
        t.add("/content/pv/links.tsv", arcname="links.tsv")
print("TAR", os.path.getsize("/content/pv/_saida.tar"))
PY
  colab download -s "$S" "$B/_saida.tar" "$D/_saida.tar" >/dev/null 2>&1 || { echo "download FALHOU"; exit 1; }
  tar -xf "$D/_saida.tar" -C "$D" && rm -f "$D/_saida.tar"
  echo "capturas: $(ls "$D/capturas" 2>/dev/null | wc -l) · auditoria: $(ls "$D/auditoria" 2>/dev/null | wc -l) em $D"
  ;;
para)
  colab stop -s "$S" >/dev/null 2>&1
  colab sessions 2>/dev/null | grep -q "\[$S\]" && echo "AINDA NO AR: $S" || echo "PAROU $S"
  ;;
*) ajuda; exit 2 ;;
esac
