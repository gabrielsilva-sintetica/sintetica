#!/usr/bin/env bash
# CLI `colab` FALSA para testes: imita new/sessions/exec/upload/download/stop/usage/log usando uma pasta local
# como se fosse a VM ($FAKE_ROOT/content = /content). Fiel a um defeito real: `upload` para pasta que não existe
# falha em silêncio (não copia e sai com 0), para o wrapper ser obrigado a criar as pastas antes.
set -u
: "${FAKE_ROOT:?defina FAKE_ROOT}"
mkdir -p "$FAKE_ROOT/content" "$FAKE_ROOT/sessoes"
PY="${A2A_PYTHON:-python3}"
cmd="${1:-}"; shift || true
sess=""; args=(); envs=(); arquivo=""
while [ $# -gt 0 ]; do
  case "$1" in
    -s|--session) sess="$2"; shift 2 ;;
    -f|--file) arquivo="$2"; shift 2 ;;
    --timeout) shift 2 ;;
    --env) envs+=("$2"); shift 2 ;;
    --gpu|-n|--lines|-t|--type|-o|--output) args+=("$1" "$2"); shift 2 ;;
    *) args+=("$1"); shift ;;
  esac
done
remoto() { printf '%s' "$FAKE_ROOT/content${1#/content}"; }
echo "$cmd ${sess:+-s $sess} ${args[*]:-}" >> "$FAKE_ROOT/chamadas.log"
case "$cmd" in
  new)     touch "$FAKE_ROOT/sessoes/$sess"; echo "[colab] session $sess ready" ;;
  sessions)
    if ls "$FAKE_ROOT/sessoes" 2>/dev/null | grep -q .; then for s in $(ls "$FAKE_ROOT/sessoes"); do echo "[$s] CPU"; done
    else echo "[colab] No active sessions found on server."; fi ;;
  stop)    rm -f "$FAKE_ROOT/sessoes/$sess"; echo "[colab] stopped $sess" ;;
  usage)   echo "Compute units: 100.0 (fake)" ;;
  log)     echo "(histórico falso de $sess)" ;;
  upload)  dest="$(remoto "${args[1]}")"; [ -d "$(dirname "$dest")" ] && cp "${args[0]}" "$dest" || true ;;
  download) src="$(remoto "${args[0]}")"; cp "$src" "${args[1]}" ;;
  exec)
    export A2A_CONTENT_DIR="$FAKE_ROOT/content"
    for kv in "${envs[@]:-}"; do [ -n "$kv" ] && export "$kv"; done
    if [ -n "$arquivo" ]; then "$PY" "$arquivo"; else "$PY" -; fi ;;
  *) echo "fake: comando não suportado: $cmd" >&2; exit 2 ;;
esac
