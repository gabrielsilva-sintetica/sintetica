#!/usr/bin/env bash
# Frente NFC do Admin IOCUS na VPS (31/10): um chat focado, em worktree própria a partir da main.
# Termina com a verificação verde; quem publica (e aplica a migration antes, se houver) é o controle.
set -u
B=/home/sintetica/build/iocus-admin
E=$B/eventos4
R=$B/repo
L=$E/logs
mkdir -p "$L" "$E/briefs"
BUILD_ENV="NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=x NEXT_PUBLIC_API_URL=https://api.iocuspark.com.br"
WT=$E/wt-nfc
log() { echo "$(date -u +%FT%TZ) $*" | tee -a "$L/orquestrador.log"; }
estado() { tail -n 1 "$L/$1.jsonl" 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const j=JSON.parse(s);console.log(j.type==="result"?(j.subtype+(j.is_error?":erro":"")):"sem-resultado")}catch{console.log("sem-resultado")}})'; }
roda() {
  if [ -n "${2:-}" ]; then
    claude -p "$2" --resume "$(cat "$L/nfc.sid")" --model opus --permission-mode bypassPermissions --output-format stream-json --verbose --max-turns 500 >> "$L/nfc.jsonl" 2>> "$L/nfc.err"
  else
    claude -p "Leia $E/briefs/nfc.md e execute tudo, sem parar, até a entrega." -n "IOCUS NFC · Pesquisa, velocidade, registros, aparelho de origem e mapa de estações" --session-id "$(cat "$L/nfc.sid")" --model opus --permission-mode bypassPermissions --output-format stream-json --verbose --max-turns 500 >> "$L/nfc.jsonl" 2>> "$L/nfc.err"
  fi
}
git -C "$R" fetch -q origin main
[ -d "$WT" ] || git -C "$R" worktree add -q "$WT" -b feat/admin-nfc origin/main
[ -d "$WT/admin/node_modules" ] || (cd "$WT/admin" && npm ci --no-audit --no-fund --ignore-scripts > "$L/npm.log" 2>&1)
cd "$WT"
if [ -s "$L/nfc.sid" ] && [ -s "$L/nfc.jsonl" ]; then log "chat nfc retoma com o adendo (seção 9)"; roda x "Novo pedido do Gabriel: releia a seção 9 (Adendo: pesquisa funda e melhorar o máximo possível) de $E/briefs/nfc.md e aplique-a ao que já fez e ao que falta, sem parar. Depois continue o brief até a entrega completa."; else uuidgen > "$L/nfc.sid"; log "chat nfc inicia, sessão $(cat "$L/nfc.sid")"; roda; fi
t=0
while :; do
  st=$(estado nfc); [ "$st" = "success" ] && break
  t=$((t+1)); [ $t -gt 12 ] && { log "chat nfc desistiu ($st)"; echo "$st" > "$L/nfc.estado"; exit 1; }
  log "chat nfc parou ($st), retoma em 10 min (tentativa $t)"; sleep 600
  roda x "Continue de onde parou, seguindo o mesmo brief até a entrega completa, sem parar."
done
n=0
until (cd "$WT/admin" && npx tsc --noEmit > "$L/tsc.log" 2>&1 && npm test > "$L/test.log" 2>&1 && env $BUILD_ENV npx next build > "$L/build.log" 2>&1); do
  n=$((n+1)); [ $n -gt 3 ] && { log "reparo nfc esgotado"; echo falha-verificacao > "$L/nfc.estado"; exit 1; }
  log "verificação nfc: VERMELHA"
  roda x "A verificação ficou vermelha. Logs: $L/tsc.log, $L/test.log, $L/build.log. Conserte a causa (sem tirar função), commite com registro e termine."
done
log "verificação nfc: verde"
echo success > "$L/nfc.estado"
log "chat nfc concluído"
touch "$E/FIM"
