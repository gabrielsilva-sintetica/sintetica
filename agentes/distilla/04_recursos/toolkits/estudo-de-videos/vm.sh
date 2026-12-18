#!/bin/bash
# vm.sh — terceiriza para uma VM do Google Colab o que pesa no estudo de vídeos (legenda, quadros, ASR).
# Modelo: tools/colab do Prompt-Lens (C:\dev\VELUNA\tools\colab), reduzido ao que o estudo de vídeos precisa.
#
# Chamar do PowerShell (o PowerShell 5.1 mutila aspas internas: tudo vai por argumento simples ou por arquivo):
#   wsl -e bash -l /mnt/c/dev/aprendizado_frontend/toolkits/estudo-de-videos/vm.sh <ação> <sessão> [...]
# Tempo-limite da ferramenta >= 180 s (o `colab exec` daqui usa --timeout 170).
#
# Ações:
#   abre <s>                         cria a sessão (CPU) se não existir, instala youtube-transcript-api 1.2.4, yt-dlp 2026.8.19 e Pillow
#                                    (versões fixas, >= 2 semanas) e imprime PREP_OK
#   legendas <s> <ids.txt>           sobe a lista (1 ID por linha; o resto da linha é comentário) e dispara o vm_legendas.py DESTACADO
#                                    (volta na hora; o log fica em /content/ev/legendas.log)
#   estado <s>                       fim do log das legendas e quantos .txt já estão prontos
#   traz <s> <pasta_local>           traz /content/ev/saida/*.txt (um .tar só) para <pasta_local>/legendas/ e os mosaicos para <pasta_local>/quadros/
#   quadros <s> <id> <ini> <fim> [n=30] [pasta_local]
#                                    baixa SÓ o trecho (480p), tira n quadros, monta o mosaico com o instante e traz o .jpg (sem vídeo)
#   asr <s> <id> [modelo=small]      vídeo SEM legenda: baixa só o áudio na VM e transcreve com faster-whisper (CPU int8); grava em saida/<id>.txt
#   para <s>                         colab stop da sessão e confere que ela saiu da lista (as de outros projetos continuam)
#   busca <s> <consultas.txt> <vistos.txt>
#                                    busca no YouTube na VM (destacado): "<n> <termos>" por linha; descarta os IDs vistos; ler com `log <s> busca`
#   log <s> <nome>                   imprime /content/ev/<nome>.log (busca, legendas, asr_<id>)
#   roda <s> <script.py> [arquivos...]
#                                    sobe os arquivos extras para /content/ev/ e executa o .py local na VM (até 170 s)
#   baixa <s> <arquivo_remoto> <pasta_local>
#                                    traz um arquivo da VM
#
# Regras herdadas do Prompt-Lens (tools/colab/README.md e VM_COMO_USAR_NO_METODO.md):
#   - sempre -s <nome>; uma sessão por frente; cada agente só desliga a sua;
#   - o que demora roda destacado (Popen com start_new_session e pipes desligados); `colab exec` longo perde a conexão;
#   - todo ffmpeg/yt-dlp com stdin desligado (dentro de laço, o ffmpeg engole a linha seguinte da lista);
#   - a VM só guarda cópia: o que vale é o que voltou ao disco local. Traga antes de `para`.
set -u
ACAO="${1:-}"; S="${2:-}"
ajuda() { awk 'NR>1 && /^#/ {sub(/^# ?/, ""); print; next} NR>1 {exit}' "$0"; }
[ -z "$ACAO" ] || [ -z "$S" ] && { ajuda; exit 2; }
shift 2
AQUI="$(cd "$(dirname "$0")" && pwd)"
B=/content/ev
loc() { case "$1" in [A-Za-z]:\\*|[A-Za-z]:/*) wslpath -u "$1" ;; *) printf '%s\n' "$1" ;; esac; }
py() { colab exec -s "$S" --timeout 170 2>&1 | grep -v -e '^\[colab\] A new version' -e "colab update" -e "enable_update_check" -e '^$'; }
# sobe <local> <remoto>: `colab upload` para uma pasta que ainda não existe na VM falha EM SILÊNCIO (medido pela sessão 7B
# em 2026-10-24). Por isso sobe sempre para /content/ (que existe), move pelo Python com makedirs e confere o tamanho.
sobe() {
  local tmp="/content/_up_$$_$(basename "$1")" tam
  tam=$(wc -c < "$1")
  colab upload -s "$S" "$1" "$tmp" >/dev/null 2>&1 || { echo "upload FALHOU: $1"; return 1; }
  py <<PY | grep -q "^SUBIU $tam\$" || { echo "upload FALHOU (tamanho diferente ou arquivo ausente na VM): $1"; return 1; }
import os, shutil
os.makedirs(os.path.dirname("$2"), exist_ok=True)
shutil.move("$tmp", "$2")
print("SUBIU", os.path.getsize("$2"))
PY
}

case "$ACAO" in
abre)
  colab sessions 2>/dev/null | grep -qw "$S" || colab new -s "$S" 2>&1 | grep -i -e ready -e error -e refused
  py <<'PY'
import subprocess, sys, shutil, os
os.makedirs("/content/ev/saida", exist_ok=True); os.makedirs("/content/ev/quadros", exist_ok=True)
r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "youtube-transcript-api==1.2.4", "yt-dlp==2026.8.19", "Pillow"],
                   capture_output=True, text=True)
print("pip", r.returncode, r.stderr[-300:])
print("node", shutil.which("node"), "| ffmpeg", shutil.which("ffmpeg"))
print("PREP_OK" if r.returncode == 0 else "PREP_FALHOU")
PY
  ;;
legendas)
  L="$(loc "${1:?ids.txt}")"
  sobe "$L" "$B/ids.txt" && sobe "$AQUI/vm_legendas.py" "$B/vm_legendas.py" || exit 1
  py <<'PY'
import subprocess
log = open("/content/ev/legendas.log", "w")
p = subprocess.Popen(["python3", "-u", "/content/ev/vm_legendas.py"], stdout=log, stderr=subprocess.STDOUT,
                     stdin=subprocess.DEVNULL, start_new_session=True, cwd="/content/ev")
print("DISPAROU pid", p.pid)
PY
  ;;
busca)
  C="$(loc "${1:?consultas.txt}")"; V="$(loc "${2:?vistos.txt}")"
  sobe "$C" "$B/consultas.txt" && sobe "$V" "$B/vistos.txt" && sobe "$AQUI/vm_busca.py" "$B/vm_busca.py" || exit 1
  py <<'PY'
import subprocess
log = open("/content/ev/busca.log", "w")
p = subprocess.Popen(["python3", "-u", "/content/ev/vm_busca.py"], stdout=log, stderr=subprocess.STDOUT,
                     stdin=subprocess.DEVNULL, start_new_session=True, cwd="/content/ev")
print("DISPAROU busca pid", p.pid, "(ler com: log <s> busca)")
PY
  ;;
roda)
  F="$(loc "${1:?script.py}")"; shift
  for X in "$@"; do sobe "$(loc "$X")" "$B/$(basename "$X")" || exit 1; done   # arquivos extras vão para /content/ev/
  colab exec -s "$S" --timeout 170 -f "$F" 2>&1 | grep -v -e '^\[colab\] A new version' -e "colab update" -e "enable_update_check"
  ;;
baixa)
  R="${1:?arquivo_remoto}"; D="$(loc "${2:?pasta_local}")"; mkdir -p "$D"
  colab download -s "$S" "$R" "$D/$(basename "$R")" >/dev/null 2>&1 && echo "TROUXE $D/$(basename "$R")" || echo "download FALHOU: $R"
  ;;
log)
  N="${1:?nome}"
  py <<PY
import os
f = "/content/ev/$N.log"
print(open(f).read() if os.path.exists(f) else "sem log $N")
PY
  ;;
estado)
  py <<'PY'
import os, subprocess
print(open("/content/ev/legendas.log").read()[-1500:] if os.path.exists("/content/ev/legendas.log") else "sem log")
print("prontos:", len([f for f in os.listdir("/content/ev/saida") if f.endswith(".txt")]))
r = subprocess.run(["pgrep", "-f", "vm_legendas.py"], capture_output=True, text=True)
print("RODANDO" if r.stdout.strip() else "PARADO")
PY
  ;;
traz)
  D="$(loc "${1:?pasta_local}")"; mkdir -p "$D/legendas" "$D/quadros"
  py <<'PY'
import tarfile, os
with tarfile.open("/content/ev/_saida.tar", "w") as t:
    for sub in ("saida", "quadros"):
        p = f"/content/ev/{sub}"
        for f in sorted(os.listdir(p)):
            if f.endswith((".txt", ".jpg")):
                t.add(f"{p}/{f}", arcname=f"{'legendas' if sub == 'saida' else 'quadros'}/{f}")
print("TAR", os.path.getsize("/content/ev/_saida.tar"))
PY
  colab download -s "$S" "$B/_saida.tar" "$D/_saida.tar" >/dev/null 2>&1 || { echo "download FALHOU"; exit 1; }
  tar -xf "$D/_saida.tar" -C "$D" && rm -f "$D/_saida.tar"
  echo "legendas: $(ls "$D/legendas" | wc -l) · quadros: $(ls "$D/quadros" | wc -l) em $D"
  ;;
quadros)
  ID="${1:?id}"; INI="${2:?ini}"; FIM="${3:?fim}"; N="${4:-30}"; D="$(loc "${5:-.}")"
  sobe "$AQUI/vm_quadros.py" "$B/vm_quadros.py" || exit 1
  SAI=$(py <<PY
import os, subprocess
env = dict(os.environ, EV_ID="$ID", EV_INI="$INI", EV_FIM="$FIM", EV_N="$N")
r = subprocess.run(["python3", "/content/ev/vm_quadros.py"], env=env, capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=160)
print((r.stdout + r.stderr)[-600:])
PY
)
  echo "$SAI"
  ARQ=$(printf '%s\n' "$SAI" | awk '/QUADROS_OK/ {print $2}')
  [ -n "$ARQ" ] && mkdir -p "$D/quadros" && colab download -s "$S" "$ARQ" "$D/quadros/$(basename "$ARQ")" >/dev/null 2>&1 \
    && echo "TROUXE $D/quadros/$(basename "$ARQ")"
  ;;
asr)
  ID="${1:?id}"; MOD="${2:-small}"
  py <<PY
import subprocess, sys, os
log = open("/content/ev/asr_$ID.log", "w")
cmd = f"""pip install -q faster-whisper==1.2.1 && yt-dlp -f ba -x --audio-format m4a -o /content/ev/_a_$ID.%(ext)s https://www.youtube.com/watch?v=$ID < /dev/null && python3 - <<'EOF'
from faster_whisper import WhisperModel
m = WhisperModel("$MOD", device="cpu", compute_type="int8")
segs, info = m.transcribe("/content/ev/_a_$ID.m4a", vad_filter=True)
with open("/content/ev/saida/${ID}_asr.txt", "w") as f:
    f.write(f"ID: $ID\\nLEGENDA: ASR faster-whisper $MOD ({info.language})\\n\\n== TRANSCRIÇÃO ==\\n")
    for s in segs:
        f.write(f"[{int(s.start)//60:02d}:{int(s.start)%60:02d}] {s.text.strip()}\\n")
print("ASR_OK")
EOF
rm -f /content/ev/_a_$ID.*"""
p = subprocess.Popen(["bash", "-c", cmd], stdout=log, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, start_new_session=True)
print("DISPAROU ASR pid", p.pid, "log /content/ev/asr_$ID.log")
PY
  ;;
para)
  colab stop -s "$S" >/dev/null 2>&1
  colab sessions 2>/dev/null | grep -qw "$S" && echo "AINDA NO AR: $S" || echo "PAROU $S"
  ;;
*) ajuda; exit 2 ;;
esac
