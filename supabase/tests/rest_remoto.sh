#!/usr/bin/env bash
# Teste REST do banco REMOTO do painel (aceites A2-2, A2-3, A2-6).
# Lê SUPABASE_PROJECT_REF, A2A_SUPABASE_URL, A2A_SUPABASE_KEY (chave de serviço) e SUPABASE_ANON_KEY do .env.local.
# Nunca imprime chave. Cria o agente de teste `a2-teste` e apaga tudo o que criou no fim.
# Uso (a partir da raiz do worktree, com o projeto vinculado): bash supabase/tests/rest_remoto.sh
set -uo pipefail
cd "$(dirname "$0")/../.."
[ -f .env.local ] || { echo "falta .env.local"; exit 2; }
set -a; . ./.env.local; set +a
for v in A2A_SUPABASE_URL A2A_SUPABASE_KEY SUPABASE_ANON_KEY SUPABASE_PROJECT_REF; do
  [ -n "${!v:-}" ] || { echo "variavel ausente: $v"; exit 2; }
done

CLI="npx --yes supabase@2.121.0"
TMP="$(mktemp -d)"; chmod 700 "$TMP"
trap 'rm -rf "$TMP"' EXIT
OK=0; FAIL=0

# arquivos de configuração do curl: a chave fica fora da linha de comando
mkcfg() { printf 'header = "apikey: %s"\nheader = "Authorization: Bearer %s"\n' "$2" "$2" > "$TMP/$1.cfg"; chmod 600 "$TMP/$1.cfg"; }
mkcfg service "$A2A_SUPABASE_KEY"
mkcfg anon "$SUPABASE_ANON_KEY"

# rest <cfg> <GET|POST> <caminho> [corpo] [extra...]  -> $CODE e $BODY
rest() {
  local cfg="$1" method="$2" path="$3" body="${4:-}"; shift 4 2>/dev/null || shift $#
  local args=(-sS -K "$TMP/$cfg.cfg" -X "$method" "$A2A_SUPABASE_URL/rest/v1/$path"
              -H "Content-Profile: painel" -H "Accept-Profile: painel" -H "Content-Type: application/json"
              -o "$TMP/body" -w '%{http_code}')
  [ -n "$body" ] && args+=(-d "$body")
  [ $# -gt 0 ] && args+=("$@")
  CODE="$(curl "${args[@]}" 2>"$TMP/err")" || CODE="erro"
  BODY="$(cat "$TMP/body" 2>/dev/null)"
}
# funções de parâmetro único `p jsonb`: o corpo vai embrulhado como {"p": <json>} (o Prefer: params=single-object NÃO funciona com parâmetro nomeado)
single() { rest "$1" POST "rpc/$2" "{\"p\":$3}"; }

# sql "<consulta>" -> imprime uma linha JSON por registro (compacta)
sql() { # o npx.cmd do Windows corta o argumento na 1ª quebra de linha: achata o SQL
  $CLI db query --linked "$(printf '%s' "$1" | tr '\n' ' ')" 2>/dev/null | node -e '
    let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{
      const i=s.indexOf("{");const j=JSON.parse(s.slice(i, s.lastIndexOf("}")+1));
      for(const r of (j.rows||[])) console.log(JSON.stringify(r));
    })'
}

check() { # check "<descrição>" <0|1>
  if [ "$2" = 1 ]; then OK=$((OK+1)); echo "OK    $1"; else FAIL=$((FAIL+1)); echo "FALHA $1"; fi
}
has() { local h="${1// /}"; case "$h" in *"${2// /}"*) echo 1;; *) echo 0;; esac; }
short() { printf '%s' "$1" | head -c 220; }

SFX="$(date +%s)"
AG="a2-teste"
RUN="$(node -e 'console.log(require("crypto").randomUUID())')"
K1="A2-REST-$SFX-01"; K2="A2-REST-$SFX-02"; K3="A2-REST-$SFX-03"

ev() { # ev <chave> <tipo> <resumo> <data-json>
  printf '{"schema":"a2a.event.v1","idempotency_key":"%s","occurred_at":"%s","reporter":{"agent":"%s","host":"teste-a2"},"agent":"%s","project":"painel-a2a","type":"%s","summary":"%s","run_id":"%s","data":%s}' \
    "$1" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$AG" "$AG" "$2" "$3" "$RUN" "$4"
}

echo "== A2-2: papéis =="
rest anon GET "panel_users?select=*" ""
check "anon: GET painel.panel_users negado (HTTP $CODE, esperado 401/403)" "$([ "$CODE" = 401 ] || [ "$CODE" = 403 ] && echo 1 || echo 0)"
rest anon POST "rpc/list_accounts" "{}"
check "anon: rpc/list_accounts negada (HTTP $CODE, esperado 401/403)" "$([ "$CODE" = 401 ] || [ "$CODE" = 403 ] && echo 1 || echo 0)"
rest anon GET "events?select=*" ""
check "anon: GET painel.events negado (HTTP $CODE, esperado 401/403)" "$([ "$CODE" = 401 ] || [ "$CODE" = 403 ] && echo 1 || echo 0)"
rest service POST "rpc/list_accounts" "{}"
check "service: rpc/list_accounts = 200 (HTTP $CODE)" "$([ "$CODE" = 200 ] && echo 1 || echo 0)"
N="$(printf '%s' "$BODY" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const j=JSON.parse(s);console.log(Array.isArray(j)?j.length:(j.accounts||[]).length)}catch(e){console.log(-1)}})')"
echo "      contas devolvidas: $N"
rest service GET "panel_users?select=*" ""
check "service: select direto em painel.panel_users negado (HTTP $CODE, 42501 no corpo)" "$([ "$CODE" = 403 ] && [ "$(has "$BODY" 42501)" = 1 ] && echo 1 || echo 0)"
rest service GET "events?select=*" ""
check "service: select direto em painel.events negado (HTTP $CODE)" "$([ "$CODE" = 403 ] && echo 1 || echo 0)"

echo "== A2-6 (1/4): register_agent =="
single service register_agent "{\"slug\":\"$AG\",\"kind\":\"claude_code\",\"display_name\":\"Agente de teste A2\",\"host\":\"teste-a2\",\"capabilities\":{}}"
check "register_agent = 200 (HTTP $CODE) $(short "$BODY")" "$([ "$CODE" = 200 ] && echo 1 || echo 0)"

echo "== A2-3: idempotência pela função =="
single service ingest_event "$(ev "$K1" progress 'Primeiro envio' '{"state":"working","tool":"claude_code","branch":"teste","percent":10,"current_step":"teste REST"}')"
R1="$BODY"; C1="$CODE"
single service ingest_event "$(ev "$K1" progress 'Primeiro envio' '{"state":"working","tool":"claude_code","branch":"teste","percent":10,"current_step":"teste REST"}')"
R2="$BODY"; C2="$CODE"
check "1ª chamada: accepted (HTTP $C1)" "$([ "$C1" = 200 ] && [ "$(has "$R1" accepted)" = 1 ] && echo 1 || echo 0)"
check "2ª chamada: duplicated (HTTP $C2)" "$([ "$C2" = 200 ] && [ "$(has "$R2" duplicated)" = 1 ] && echo 1 || echo 0)"
LIN="$(sql "select count(*) as n from painel.events where idempotency_key = '$K1'")"
check "linhas no banco com a mesma chave = 1 ($LIN)" "$([ "$LIN" = '{"n":1}' ] && echo 1 || echo 0)"

echo "== A2-6 (2/4): ingest_events (lote) → events/runs =="
LOTE="[$(ev "$K2" progress 'Lote 1' '{"state":"working","tool":"claude_code","branch":"teste","percent":50}'),$(ev "$K3" run_ended 'Lote 2' '{}'),$(ev "$K1" progress 'Primeiro envio' '{"state":"working","tool":"claude_code","percent":10}')]"
single service ingest_events "$LOTE"
check "ingest_events = 200 e {accepted:2, duplicated:1} ($(short "$BODY"))" "$([ "$CODE" = 200 ] && [ "$(has "$BODY" '"accepted":2')" = 1 ] && [ "$(has "$BODY" '"duplicated":1')" = 1 ] && echo 1 || echo 0)"
EVN="$(sql "select count(*) as n from painel.events where idempotency_key like 'A2-REST-$SFX-%'")"
check "eventos gravados em painel.events = 3 ($EVN)" "$([ "$EVN" = '{"n":3}' ] && echo 1 || echo 0)"
RUNS="$(sql "select state from painel.runs where id = '$RUN'")"
check "run criado e encerrado em painel.runs ($RUNS)" "$([ "$RUNS" = '{"state":"finished"}' ] && echo 1 || echo 0)"

echo "== A2-6 (3/4): comando criado por SQL → pull_commands =="
CMD="$(sql "insert into painel.commands (target_agent_id, kind, payload, status, requires_confirmation, created_by)
            select id, 'send_message', '{\"text\":\"teste A2 pela API\"}'::jsonb, 'pending', false, 'human'
            from painel.agents where slug = '$AG' returning id" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(JSON.parse(s.trim().split("\n")[0]).id)}catch(e){console.log("")}})')"
check "comando criado por SQL (${CMD:-sem id})" "$([ -n "$CMD" ] && echo 1 || echo 0)"
rest service POST "rpc/pull_commands" "{\"p_agent\":\"$AG\",\"p_after_seq\":0,\"p_limit\":10}"
check "pull_commands = 200 e devolve o comando (HTTP $CODE)" "$([ "$CODE" = 200 ] && [ -n "$CMD" ] && [ "$(has "$BODY" "$CMD")" = 1 ] && echo 1 || echo 0)"

echo "== A2-6 (4/4): ack_command done =="
rest service POST "rpc/ack_command" "{\"p_id\":\"$CMD\",\"p_status\":\"done\",\"p_result\":{\"ok\":true},\"p_error\":null}"
check "ack_command done = 200 (HTTP $CODE) $(short "$BODY")" "$([ "$CODE" = 200 ] && echo 1 || echo 0)"
ST="$(sql "select status from painel.commands where id = '$CMD'")"
check "comando em painel.commands ficou done ($ST)" "$([ "$ST" = '{"status":"done"}' ] && echo 1 || echo 0)"

echo "== limpeza =="
sql "with a as (select id from painel.agents where slug = '$AG'),
     c as (delete from painel.commands where target_agent_id in (select id from a) returning 1),
     e as (delete from painel.events where idempotency_key like 'A2-REST-$SFX-%' returning 1),
     r as (delete from painel.runs where id = '$RUN' returning 1)
     delete from painel.agents where slug = '$AG' returning slug" > /dev/null
RES="$(sql "select (select count(*) from painel.agents) as agentes, (select count(*) from painel.events) as eventos, (select count(*) from painel.runs) as runs, (select count(*) from painel.commands) as comandos")"
check "banco sem resíduo ($RES)" "$([ "$RES" = '{"agentes":8,"comandos":0,"eventos":0,"runs":0}' ] && echo 1 || echo 0)"

echo
echo "REST remoto: passaram $OK · falharam $FAIL · total $((OK+FAIL))"
[ "$FAIL" = 0 ]
