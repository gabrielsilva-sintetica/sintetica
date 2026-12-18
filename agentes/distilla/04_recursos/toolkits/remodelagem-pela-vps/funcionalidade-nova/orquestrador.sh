#!/usr/bin/env bash
# Orquestrador da "Planta dos salões" (Salões e Mesas do Admin IOCUS) na VPS (31/10).
# Onda 1: Motor + Dados + Ateliê em paralelo. Onda 2: Tela (Salões e Mesas) e conferência.
# Nada vai para a main nem para o GitHub daqui: a branch feat/admin-planta fica pronta.
set -u
B=/home/sintetica/build/iocus-admin
E=$B/eventos
R=$B/repo
L=$E/logs
REG=$E/REGISTRO_ORQUESTRADOR.md
mkdir -p "$L"
INT=feat/admin-planta
BUILD_ENV="NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=x NEXT_PUBLIC_API_URL=https://api.iocuspark.com.br"

log() { echo "$(date -u +%FT%TZ) $*" | tee -a "$L/orquestrador.log"; }
reg() { echo "$*" >> "$REG"; }

worktree() { # nome branch base
  [ -d "$E/wt-$1" ] || git -C "$R" worktree add -q "$E/wt-$1" -b "$2" "$3"
  [ -d "$E/wt-$1/admin/node_modules" ] || (cd "$E/wt-$1/admin" && npm ci --no-audit --no-fund --ignore-scripts > "$L/$1-npm.log" 2>&1)
}

estado() { tail -n 1 "$L/$1.jsonl" 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const j=JSON.parse(s);console.log(j.type==="result"?(j.subtype+(j.is_error?":erro":"")):"sem-resultado")}catch{console.log("sem-resultado")}})'; }

roda() { # slug modelo prompt [resume]
  if [ -n "${4:-}" ]; then
    claude -p "$3" --resume "$(cat "$L/$1.sid")" --model "$2" --permission-mode bypassPermissions \
      --output-format stream-json --verbose --max-turns 500 >> "$L/$1.jsonl" 2>> "$L/$1.err"
  else
    claude -p "$3" -n "$NOME_CHAT" --session-id "$(cat "$L/$1.sid")" --model "$2" --permission-mode bypassPermissions \
      --output-format stream-json --verbose --max-turns 500 >> "$L/$1.jsonl" 2>> "$L/$1.err"
  fi
}

chat() { # slug worktree brief nome modelo
  local slug=$1 wt=$2 brief=$3 modelo=$5 tentativa=0 st
  NOME_CHAT=$4
  cd "$wt"
  if [ -s "$L/$slug.sid" ] && [ -s "$L/$slug.jsonl" ]; then
    log "chat $slug ($NOME_CHAT) retoma"
    roda "$slug" "$modelo" "Continue de onde parou, seguindo o mesmo brief até a entrega completa." sim
  else
    uuidgen > "$L/$slug.sid"
    log "chat $slug ($NOME_CHAT) inicia, sessão $(cat "$L/$slug.sid")"
    roda "$slug" "$modelo" "Leia $brief e execute tudo, sem parar, até a entrega."
  fi
  while :; do
    st=$(estado "$slug")
    [ "$st" = "success" ] && break
    tentativa=$((tentativa+1)); [ $tentativa -gt 12 ] && { log "chat $slug desistiu ($st)"; echo "$st" > "$L/$slug.estado"; return 1; }
    log "chat $slug parou ($st), retoma em 10 min (tentativa $tentativa)"
    sleep 600
    roda "$slug" "$modelo" "Continue de onde parou, seguindo o mesmo brief até a entrega completa, sem parar." sim
  done
  echo success > "$L/$slug.estado"; log "chat $slug concluído"
}

verifica() { # worktree rotulo
  (cd "$1/admin" && npx tsc --noEmit > "$L/$2-tsc.log" 2>&1 && npm test > "$L/$2-test.log" 2>&1 \
    && env $BUILD_ENV npx next build > "$L/$2-build.log" 2>&1) && { log "verificação $2: verde"; return 0; } || { log "verificação $2: VERMELHA"; return 1; }
}

repara() { # slug worktree modelo rotulo
  local n=0
  until verifica "$2" "$4"; do
    n=$((n+1)); [ $n -gt 3 ] && { log "reparo $1 esgotado"; return 1; }
    NOME_CHAT=x roda "$1" "$3" "A verificação final ficou vermelha. Logs: $L/$4-tsc.log, $L/$4-test.log, $L/$4-build.log. Conserte a causa (sem tirar função), commite com registro e termine." sim
  done
}

mescla() { # branch
  cd "$E/wt-tela"
  if git merge --no-ff -q -m "Merge $1 na planta dos salões" "$1" >> "$L/merges.log" 2>&1; then
    log "mesclado $1"; reg "| $(git rev-parse --short HEAD) | merge de \`$1\` em \`$INT\` | $(date -u +%FT%TZ) | \`git revert -m 1 $(git rev-parse --short HEAD)\` |"
  else git merge --abort; echo "- $1 (conflito ao mesclar em $INT)" >> "$E/CONFLITOS.md"; log "CONFLITO $1"; fi
}

git -C "$R" fetch -q origin main
worktree tela "$INT" origin/main
if [ ! -s "$REG" ]; then
  { echo "# Registro do orquestrador (planta dos salões)"; echo
    echo "Partida: \`main\` em \`$(git -C "$E/wt-tela" rev-parse --short HEAD)\` ($(date -u +%FT%TZ)). Voltar tudo = reverter o merge da planta na main."; echo
    echo "| commit | o quê | quando (UTC) | como voltar |"; echo "|---|---|---|---|"; } > "$REG"
fi

# Onda 1
worktree motor feat/admin-planta-motor "$INT"
worktree dados feat/admin-planta-dados "$INT"
worktree atelie feat/admin-planta-elementos "$INT"
chat motor "$E/wt-motor" "$E/briefs/motor.md" "IOCUS Planta · Motor visual da planta" opus &
P1=$!
chat dados "$E/wt-dados" "$E/briefs/dados.md" "IOCUS Planta · Regras e dados de reserva" opus &
P2=$!
chat atelie "$E/wt-atelie" "$E/briefs/atelie.md" "IOCUS Planta · Ateliê de peças e animações" opus &
P3=$!
wait $P2; repara dados "$E/wt-dados" opus dados; mescla feat/admin-planta-dados
wait $P3; repara atelie "$E/wt-atelie" opus atelie; mescla feat/admin-planta-elementos
wait $P1; repara motor "$E/wt-motor" opus motor; mescla feat/admin-planta-motor

# Onda 2
chat tela "$E/wt-tela" "$E/briefs/tela.md" "IOCUS Planta · Tela de Salões e Mesas e conferência" opus
repara tela "$E/wt-tela" opus tela
log "FIM"
touch "$E/FIM"
