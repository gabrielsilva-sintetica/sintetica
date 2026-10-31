#!/usr/bin/env bash
# Orquestrador v2 da remodelagem do Admin IOCUS na VPS (31/10).
# Onda 1: Fundação + Ateliê + Bancada em paralelo. Onda 2: três chats de telas sobre Fundação+Ateliê.
# Onda 3: Integração, polimento e conferência (com reparo automático se a verificação ficar vermelha).
# Nada vai para a main nem para o GitHub daqui: a branch feat/admin-remodelagem fica pronta.
set -u
B=/home/sintetica/build/iocus-admin
R=$B/repo
L=$B/logs
REG=$B/REGISTRO_ORQUESTRADOR.md
mkdir -p "$L"
INT=feat/admin-remodelagem
BUILD_ENV="NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=x NEXT_PUBLIC_API_URL=https://api.iocuspark.com.br"
ADENDO="Novo pedido do Gabriel: releia a seção 6 (Adendo: alto nível, elementos gerados, registro de reversão) de /home/sintetica/build/iocus-admin/briefs/_comum.md e aplique-a a tudo o que já fez e ao que falta (registro REGISTRO_<seu-slug>.md desde o primeiro commit). Depois continue o seu brief até a entrega completa, sem parar."

log() { echo "$(date -u +%FT%TZ) $*" | tee -a "$L/orquestrador.log"; }
reg() { echo "$*" >> "$REG"; }

worktree() { # nome branch base
  [ -d "$B/wt-$1" ] || git -C "$R" worktree add -q "$B/wt-$1" -b "$2" "$3"
  [ -d "$B/wt-$1/admin/node_modules" ] || (cd "$B/wt-$1/admin" && npm ci --no-audit --no-fund --ignore-scripts > "$L/$1-npm.log" 2>&1)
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

chat() { # slug worktree brief nome modelo [prompt-de-retomada]
  local slug=$1 wt=$2 brief=$3 modelo=$5 retomada=${6:-} tentativa=0 st
  NOME_CHAT=$4
  cd "$wt"
  if [ -s "$L/$slug.sid" ] && [ -s "$L/$slug.jsonl" ]; then
    log "chat $slug ($NOME_CHAT) retoma, sessão $(cat "$L/$slug.sid")"
    roda "$slug" "$modelo" "${retomada:-Continue de onde parou, seguindo o mesmo brief até a entrega completa.}" sim
  else
    uuidgen > "$L/$slug.sid"
    log "chat $slug ($NOME_CHAT) inicia, sessão $(cat "$L/$slug.sid")"
    roda "$slug" "$modelo" "$(cat "$brief")"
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
  cd "$B/wt-integracao"
  if git merge --no-ff -q -m "Merge $1 na remodelagem" "$1" >> "$L/merges.log" 2>&1; then
    log "mesclado $1"; reg "| $(git rev-parse --short HEAD) | merge de \`$1\` em \`$INT\` | $(date -u +%FT%TZ) | \`git revert -m 1 $(git rev-parse --short HEAD)\` |"
  else git merge --abort; echo "- $1 (conflito ao mesclar em $INT; mesclar e resolver)" >> "$B/CONFLITOS.md"; log "CONFLITO $1"; fi
}

git -C "$R" fetch -q origin main
[ -d "$B/wt-integracao" ] || git -C "$R" worktree add -q "$B/wt-integracao" -b "$INT" origin/main
if [ ! -s "$REG" ]; then
  { echo "# Registro do orquestrador (remodelagem do Admin)"; echo
    echo "Partida: \`main\` em \`$(git -C "$B/wt-integracao" rev-parse --short HEAD)\` ($(date -u +%FT%TZ)). Voltar tudo = voltar a esse commit (ou reverter o merge da remodelagem na main)."; echo
    echo "| commit | o quê | quando (UTC) | como voltar |"; echo "|---|---|---|---|"; } > "$REG"
fi

# Onda 1
worktree fundacao feat/admin-remodelagem-fundacao "$INT"
worktree atelie feat/admin-remodelagem-elementos "$INT"
chat bancada "$R" "$B/briefs/bancada.md" "IOCUS Admin · Bancada de teste" sonnet "$ADENDO" &
P_BANCADA=$!
chat atelie "$B/wt-atelie" "$B/briefs/atelie.md" "IOCUS Admin · Ateliê de elementos" opus &
P_ATELIE=$!
chat fundacao "$B/wt-fundacao" "$B/briefs/fundacao.md" "IOCUS Admin · Fundação visual" opus "$ADENDO"
repara fundacao "$B/wt-fundacao" opus fundacao
mescla feat/admin-remodelagem-fundacao
wait "$P_ATELIE"
repara atelie "$B/wt-atelie" opus atelie
mescla feat/admin-remodelagem-elementos

# Onda 2
declare -A NOME=( [operacao]="Operação" [festas]="Festas e Atendimento" [gestao]="Gestão e Resultados" )
declare -A ESCOPO=(
 [operacao]="Rotas: (dashboard)/pos, checkins, wristbands, participants (e /ativos, /lotacao), tickets, sales, bookings (e /schedule), nfc-test. Componentes: src/components/pos, checkins, customer-checkin, wristbands, tickets, bookings. Cuidado redobrado: PDV (5 passos, pagamento, caixa) e NFC (gravação/leitura de pulseira, PWA no Android) são o coração da operação."
 [festas]="Rotas: (dashboard)/parties e todas as subrotas (agenda, schedule, halls, reservations, pricing, refunds, addons, tables, menu, leads, checkin), support (e chat/[id]), leads (e [id]), customers (e [id]), restaurants. Componentes: src/components/parties, customers, leads, identity."
 [gestao]="Rotas: (dashboard)/results (e /financeiro, /dre), finance, settings (empresa, pagamentos, notificacoes, termos, termos/novo, termos/[id]), team (e /roles), audit. Componentes: src/components/settings, team, notifications. Gráficos e números: dinheiro sempre de centavos pelos formatadores de src/lib/money.ts."
)
PIDS=()
for g in operacao festas gestao; do
  worktree "$g" "feat/admin-remodelagem-$g" "$INT"
  sed -e "s|__NOME__|${NOME[$g]}|g" -e "s|__SLUG__|$g|g" "$B/briefs/telas.md" | awk -v e="${ESCOPO[$g]}" '{gsub("__ESCOPO__", e); print}' > "$B/briefs/telas-$g.md"
  chat "$g" "$B/wt-$g" "$B/briefs/telas-$g.md" "IOCUS Admin · Telas: ${NOME[$g]}" opus &
  PIDS+=($!)
done
for p in "${PIDS[@]}"; do wait "$p"; done
for g in operacao festas gestao; do repara "$g" "$B/wt-$g" opus "$g"; mescla "feat/admin-remodelagem-$g"; done

wait "$P_BANCADA"
[ -n "$(git -C "$R" branch --list feat/admin-remodelagem-bancada)" ] && mescla feat/admin-remodelagem-bancada

# Onda 3
(cd "$B/wt-integracao/admin" && npm ci --no-audit --no-fund --ignore-scripts > "$L/integracao-npm.log" 2>&1)
chat integracao "$B/wt-integracao" "$B/briefs/integracao.md" "IOCUS Admin · Integração e conferência" opus
repara integracao "$B/wt-integracao" opus integracao
log "FIM"
touch "$B/FIM"
