#!/usr/bin/env bash
# Onda 3 da reorganização de Eventos (31/10): espera a integração terminar e roda, na mesma branch,
# Check-up completo -> Polimento imersivo -> Regressão de integrações -> Publicação em produção (merge, push, deploy: ordem do Gabriel).
set -u
B=/home/sintetica/build/iocus-admin
E2=$B/eventos2
E=$B/eventos3
L=$E/logs
mkdir -p "$L"
WT=$E2/wt-integracao
BUILD_ENV="NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=x NEXT_PUBLIC_API_URL=https://api.iocuspark.com.br"

log() { echo "$(date -u +%FT%TZ) $*" | tee -a "$L/orquestrador.log"; }
estado() { tail -n 1 "$L/$1.jsonl" 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const j=JSON.parse(s);console.log(j.type==="result"?(j.subtype+(j.is_error?":erro":"")):"sem-resultado")}catch{console.log("sem-resultado")}})'; }
roda() { # slug prompt [resume]
  if [ -n "${3:-}" ]; then
    claude -p "$2" --resume "$(cat "$L/$1.sid")" --model opus --permission-mode bypassPermissions --output-format stream-json --verbose --max-turns 500 >> "$L/$1.jsonl" 2>> "$L/$1.err"
  else
    claude -p "$2" -n "$NOME_CHAT" --session-id "$(cat "$L/$1.sid")" --model opus --permission-mode bypassPermissions --output-format stream-json --verbose --max-turns 500 >> "$L/$1.jsonl" 2>> "$L/$1.err"
  fi
}
chat() { # slug brief nome
  local slug=$1 tentativa=0 st
  NOME_CHAT=$3
  cd "$WT"
  uuidgen > "$L/$slug.sid"
  log "chat $slug ($NOME_CHAT) inicia, sessão $(cat "$L/$slug.sid")"
  roda "$slug" "Leia $2 e execute tudo, sem parar, até a entrega."
  while :; do
    st=$(estado "$slug"); [ "$st" = "success" ] && break
    tentativa=$((tentativa+1)); [ $tentativa -gt 12 ] && { log "chat $slug desistiu ($st)"; echo "$st" > "$L/$slug.estado"; return 1; }
    log "chat $slug parou ($st), retoma em 10 min (tentativa $tentativa)"; sleep 600
    roda "$slug" "Continue de onde parou, seguindo o mesmo brief até a entrega completa, sem parar." sim
  done
  echo success > "$L/$slug.estado"; log "chat $slug concluído"
}
verifica() {
  (cd "$WT/admin" && npx tsc --noEmit > "$L/$1-tsc.log" 2>&1 && npm test > "$L/$1-test.log" 2>&1 \
    && env $BUILD_ENV npx next build > "$L/$1-build.log" 2>&1) && { log "verificação $1: verde"; return 0; } || { log "verificação $1: VERMELHA"; return 1; }
}
repara() { # slug
  local n=0
  until verifica "$1"; do
    n=$((n+1)); [ $n -gt 3 ] && { log "reparo $1 esgotado"; return 1; }
    NOME_CHAT=x roda "$1" "A verificação ficou vermelha. Logs: $L/$1-tsc.log, $L/$1-test.log, $L/$1-build.log. Conserte a causa (sem tirar função), commite com registro e termine." sim
  done
}

log "onda 3 aguardando a integração de Eventos"
until [ -f "$E2/FIM" ]; do sleep 60; done
log "integração terminou; onda 3 começa"
chat checkup2 "$E2/briefs/checkup2.md" "IOCUS Admin · Check-up completo pós-Eventos"
repara checkup2 || exit 1
chat polimento "$E2/briefs/polimento.md" "IOCUS Admin · Polimento imersivo, animações e conexões entre páginas"
repara polimento || exit 1
chat regressao "$E2/briefs/regressao.md" "IOCUS Admin · Regressão de integrações (pagamento, telas × APIs, totem Avatar, NFC)"
repara regressao || exit 1
chat publicacao "$E2/briefs/publicacao.md" "IOCUS Admin · Publicação de Eventos em produção"
log "FIM"
touch "$E/FIM"
