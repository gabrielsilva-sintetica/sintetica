#!/usr/bin/env bash
# a2a-colab — leva trabalho pesado para a VM do Google Colab e traz o resultado, com log no GitHub.
# Roda no WSL/Linux (a CLI `colab` não roda no Windows nativo). Do PowerShell ou Git Bash:
#   MSYS_NO_PATHCONV=1 wsl -e bash -l /mnt/c/dev/Sintetica/agentes/colab/a2a-colab.sh <ação> [...]
#
# Ações:
#   unidades                       saldo e consumo de unidades de computação (colab usage)
#   sessoes                        sessões ativas
#   validar <job.json>             confere o job sem gastar nada
#   iniciar <sessao> [--gpu T4|L4|G4|H100|A100] [--high-mem]
#                                  cria a sessão (CPU por padrão); se já existir, reaproveita e NÃO a desligará depois
#   executar <job.json>            valida, cria/reaproveita a sessão do job, envia o runner e as entradas, dispara o runner
#                                  DESTACADO (não espera a VM) e volta. Reexecutar o mesmo job retoma do checkpoint
#   estado <sessao>                estado do runner (fase, batimentos, fim do log) e RODANDO/FINALIZADO
#   logs <sessao> [-n N]           histórico da sessão (colab log)
#   trazer <sessao> <pasta> [--saida]   baixa o log (e com --saida os artefatos) para uma pasta local
#   parar <sessao>                 desliga SÓ se esta ferramenta criou a sessão; confere que só ela saiu
#
# Regras: uma sessão com nome próprio por frente; quem cria desliga, quem reaproveita não desliga; nunca mexer na sessão
# de outra frente; segredos só por ambiente (GITHUB_TOKEN, A2A_SUPABASE_URL, A2A_SUPABASE_KEY, A2A_REPORTER) e vão para a
# VM em arquivo temporário que o runner apaga; peso vai ao Drive, nunca ao Git; log e checkpoint vão ao GitHub (ramo logs/colab).
# Testes: A2A_COLAB_BIN aponta para uma CLI falsa; A2A_PYTHON escolhe o Python local.
set -u
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COLAB="${A2A_COLAB_BIN:-colab}"
PY="${A2A_PYTHON:-python3}"
ESTADO="${A2A_COLAB_STATE:-$HOME/.a2a/colab}"
mkdir -p "$ESTADO"

ajuda() { awk 'NR>1 && /^#/ {sub(/^# ?/, ""); print; next} NR>1 {exit}' "$0"; }
filtrar() { grep -v -e 'new version' -e 'colab update' -e 'enable_update_check' -e 'uv tool' -e '^$' || true; }
loc() { case "$1" in [A-Za-z]:\\*|[A-Za-z]:/*) command -v wslpath >/dev/null 2>&1 && wslpath -u "$1" || printf '%s\n' "$1" ;; *) printf '%s\n' "$1" ;; esac; }
nome_ok() { printf '%s' "$1" | grep -Eq '^[a-z0-9][a-z0-9-]{2,40}$'; }
existe_sessao() { "$COLAB" sessions 2>/dev/null | grep -q "\[$1\]"; }
vm() {  # vm <sessao> <timeout> : executa o Python lido da entrada padrão dentro da VM
  local out; out="$("$COLAB" exec -s "$1" --timeout "${2:-120}" 2>&1)"; local rc=$?
  printf '%s\n' "$out" | filtrar; return $rc
}
sobe() {  # sobe <local> <remoto> : a pasta remota já deve existir (o upload falha em silêncio se não existir)
  "$COLAB" upload -s "$S" "$1" "$2" >/dev/null 2>&1 || { echo "upload FALHOU: $1"; return 1; }
}

ACAO="${1:-}"; [ -z "$ACAO" ] && { ajuda; exit 2; }
shift

case "$ACAO" in
unidades) "$COLAB" usage 2>&1 | filtrar ;;
sessoes)  "$COLAB" sessions 2>&1 | filtrar ;;
validar)
  J="$(loc "${1:?job.json}")"
  "$PY" "$AQUI/vm/job_check.py" "$J" && echo "job válido: $("$PY" "$AQUI/vm/job_check.py" "$J" name)"
  ;;
iniciar)
  S="${1:?sessao}"; shift
  nome_ok "$S" || { echo "nome de sessão inválido: $S (use a-z, 0-9 e '-', 3 a 41 caracteres)"; exit 2; }
  if existe_sessao "$S"; then
    [ -f "$ESTADO/$S.json" ] || printf '{"name":"%s","criada_por_mim":false}\n' "$S" > "$ESTADO/$S.json"
    echo "sessão $S já existe: reaproveitando"; exit 0
  fi
  out="$("$COLAB" new -s "$S" "$@" 2>&1)"; rc=$?; printf '%s\n' "$out" | filtrar
  { [ $rc -eq 0 ] && existe_sessao "$S"; } || { echo "FALHOU criar a sessão $S"; exit 1; }
  printf '{"name":"%s","criada_por_mim":true,"criada_em":"%s"}\n' "$S" "$(date -u +%FT%TZ)" > "$ESTADO/$S.json"
  echo "sessão $S criada (será desligada por esta ferramenta ao fim)"
  ;;
executar)
  J="$(loc "${1:?job.json}")"
  "$PY" "$AQUI/vm/job_check.py" "$J" || exit 2
  S="$("$PY" "$AQUI/vm/job_check.py" "$J" name)"
  GPU="$("$PY" "$AQUI/vm/job_check.py" "$J" runtime.gpu)"
  HM="$("$PY" "$AQUI/vm/job_check.py" "$J" runtime.high_mem)"
  FL=(); [ -n "$GPU" ] && FL+=(--gpu "$GPU"); [ "$HM" = "sim" ] && FL+=(--high-mem)
  "$0" iniciar "$S" "${FL[@]}" || exit 1
  # pastas remotas ANTES dos uploads (o upload falha em silêncio se a pasta não existe)
  DESTS_JSON="$("$PY" - "$J" <<'PYX'
import json, os, sys
job = json.load(open(sys.argv[1], encoding="utf-8"))
print(json.dumps(sorted({os.path.dirname(i["dest"]) for i in job.get("inputs", [])})))
PYX
)"
  vm "$S" 60 >/dev/null <<PYX
import json, os
root = os.environ.get("A2A_CONTENT_DIR", "/content")
B = root + "/a2a"
for d in [B, B + "/vm"] + [root + x[len("/content"):] for x in json.loads('$DESTS_JSON')]:
    os.makedirs(d, exist_ok=True)
PYX
  RB="/content/a2a"
  sobe "$AQUI/vm/runner.py" "$RB/vm/runner.py" && sobe "$AQUI/vm/a2a_colab.py" "$RB/vm/a2a_colab.py"     && sobe "$AQUI/vm/job_check.py" "$RB/vm/job_check.py" && sobe "$J" "$RB/job.json" || exit 1
  mapfile -t ENTRADAS < <("$PY" - "$J" <<'PYX'
import json, sys
for i in json.load(open(sys.argv[1], encoding="utf-8")).get("inputs", []):
    print(i["local"] + "	" + i["dest"])
PYX
)
  for linha in "${ENTRADAS[@]:-}"; do
    [ -z "$linha" ] && continue
    L="${linha%%$'	'*}"; D="${linha#*$'	'}"
    sobe "$(loc "$L")" "$D" || exit 1
  done
  ENVF="$(mktemp)"; chmod 600 "$ENVF"; trap 'rm -f "$ENVF"' EXIT
  for v in GITHUB_TOKEN A2A_SUPABASE_URL A2A_SUPABASE_KEY A2A_REPORTER; do
    [ -n "${!v:-}" ] && printf '%s=%s\n' "$v" "${!v}" >> "$ENVF"
  done
  if [ -s "$ENVF" ]; then sobe "$ENVF" "$RB/.env" || exit 1; else echo "aviso: sem segredos no ambiente (GITHUB_TOKEN/A2A_SUPABASE_*): o log não sobe ao GitHub nem os eventos ao Supabase; use 'trazer'"; fi
  vm "$S" 120 <<'PYX'
import os, subprocess, sys
root = os.environ.get("A2A_CONTENT_DIR", "/content")
B = root + "/a2a"
env = dict(os.environ, A2A_CONTENT_DIR=root)
if os.path.exists(B + "/.env"):
    env["A2A_ENV_FILE"] = B + "/.env"
p = subprocess.Popen([sys.executable, "-u", B + "/vm/runner.py", "--job", B + "/job.json"],
                     stdout=open(B + "/runner.log", "a"), stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL,
                     start_new_session=True, cwd=B, env=env)
print("DISPAROU runner pid", p.pid)
PYX
  echo "acompanhe com: a2a-colab.sh estado $S   (quando FINALIZADO: trazer $S <pasta> --saida  e  parar $S)"
  ;;
estado)
  S="${1:?sessao}"
  vm "$S" 60 <<'PYX'
import json, os
B = os.environ.get("A2A_CONTENT_DIR", "/content") + "/a2a"
try:
    st = json.load(open(B + "/state.json", encoding="utf-8"))
except Exception:
    st = None
if st is None:
    print("SEM_ESTADO (o runner ainda não gravou nada)")
else:
    print(json.dumps(st, ensure_ascii=False))
    rl = B + "/runner.log"
    if os.path.exists(rl):
        print("== runner.log (fim):")
        print("".join(open(rl, encoding="utf-8", errors="replace").readlines()[-8:]), end="")
    print("FINALIZADO" if st.get("phase") == "encerrado" else "RODANDO")
PYX
  ;;
logs)
  S="${1:?sessao}"; shift
  "$COLAB" log -s "$S" "$@" 2>&1 | filtrar
  ;;
trazer)
  S="${1:?sessao}"; DEST="$(loc "${2:?pasta_local}")"; COM_SAIDA="${3:-}"
  mkdir -p "$DEST"
  vm "$S" 170 <<PYX
import json, os, tarfile
B = os.environ.get("A2A_CONTENT_DIR", "/content") + "/a2a"
st = json.load(open(B + "/state.json", encoding="utf-8"))
com_saida = "$COM_SAIDA" == "--saida"
with tarfile.open(B + "/trazer.tar.gz", "w:gz") as t:
    t.add(st["log_dir"], arcname="log")
    if com_saida and os.path.isdir(st["output_dir"]):
        t.add(st["output_dir"], arcname="saida")
print("TAR_PRONTO")
PYX
  "$COLAB" download -s "$S" /content/a2a/trazer.tar.gz "$DEST/trazer.tar.gz" >/dev/null 2>&1 || { echo "download FALHOU"; exit 1; }
  tar -xzf "$DEST/trazer.tar.gz" -C "$DEST" && rm -f "$DEST/trazer.tar.gz" && echo "trazido para $DEST"
  ;;
parar)
  S="${1:?sessao}"
  nome_ok "$S" || { echo "nome de sessão inválido: $S"; exit 2; }
  if ! grep -q '"criada_por_mim": *true' "$ESTADO/$S.json" 2>/dev/null; then
    echo "não desligo $S: não foi criada por esta ferramenta (reaproveitada ou de outra frente)"; exit 0
  fi
  "$COLAB" stop -s "$S" 2>&1 | filtrar
  if existe_sessao "$S"; then echo "ATENÇÃO: $S ainda aparece em sessoes"; exit 1; fi
  rm -f "$ESTADO/$S.json"; echo "sessão $S desligada. Sessões restantes:"; "$COLAB" sessions 2>&1 | filtrar
  ;;
-h|--help|ajuda) ajuda ;;
*) echo "ação desconhecida: $ACAO"; ajuda; exit 2 ;;
esac
