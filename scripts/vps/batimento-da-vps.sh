#!/usr/bin/env bash
# Batimento da VPS no painel (02/11, pedido do Gabriel: "TUDO precisa ser trackeado sempre"), por código, sem IA.
# Lê no banco quais unidades do systemd a frota acompanha (painel.agents.metadata.unidade), pergunta o estado de cada uma
# ao systemd e manda tudo a painel.vps_batimento: serviço ativo = online, timer com a última execução boa = idle, falha =
# error. Também leva o retrato da máquina (carga, memória, disco). Roda pelo timer batimento-da-vps (2 min).
# Banco: ~/.sintetica/vps-db-direta.env (PAINEL_DATABASE_URL). Uso: bash scripts/vps/batimento-da-vps.sh [--mostrar]
set -euo pipefail
ENVF="${BATIMENTO_ENV:-$HOME/.sintetica/vps-db-direta.env}"
set -a; . "$ENVF"; set +a
psqlq() { psql "$PAINEL_DATABASE_URL" -X -A -t -v ON_ERROR_STOP=1 "$@"; }

unidades=$(psqlq -F '|' -c "select metadata->>'unidade', coalesce(metadata->>'escopo','user'), coalesce(metadata->>'tipo','servico')
  from painel.agents where retired_at is null and metadata ? 'unidade' order by 1")

itens=()
while IFS='|' read -r unidade escopo tipo; do
  [ -n "$unidade" ] || continue
  sc=(systemctl); [ "$escopo" = "user" ] && sc=(systemctl --user)
  if [ "$tipo" = "timer" ]; then
    estado=$("${sc[@]}" show "$unidade.timer" -p ActiveState --value 2>/dev/null || echo desconhecido)
    sub=$("${sc[@]}" show "$unidade.timer" -p SubState --value 2>/dev/null || echo "")
    resultado=$("${sc[@]}" show "$unidade.service" -p Result --value 2>/dev/null || echo "")
    fim=$("${sc[@]}" show "$unidade.service" -p ExecMainExitTimestamp --timestamp=unix --value 2>/dev/null || echo "")
  else
    estado=$("${sc[@]}" show "$unidade.service" -p ActiveState --value 2>/dev/null || echo desconhecido)
    sub=$("${sc[@]}" show "$unidade.service" -p SubState --value 2>/dev/null || echo "")
    resultado=$("${sc[@]}" show "$unidade.service" -p Result --value 2>/dev/null || echo "")
    fim=$("${sc[@]}" show "$unidade.service" -p ActiveEnterTimestamp --timestamp=unix --value 2>/dev/null || echo "")
  fi
  quando=""
  [[ "$fim" =~ ^@([0-9]+)$ ]] && quando=$(date -u -d "@${BASH_REMATCH[1]}" +%Y-%m-%dT%H:%M:%SZ)
  itens+=("$(jq -nc --arg u "$unidade" --arg e "$escopo" --arg a "$estado" --arg s "$sub" --arg r "$resultado" --arg q "$quando" \
    '{unidade:$u, escopo:$e, estado:$a, sub:$s, resultado:$r, ultima_execucao:$q}')")
done <<< "$unidades"

maquina=$(jq -nc --arg carga "$(cut -d' ' -f1-3 /proc/loadavg)" \
  --arg mem "$(free -m | awk '/^Mem:/ {printf "%d/%d MB", $3, $2}')" \
  --arg disco "$(df -h / | awk 'NR==2 {print $3"/"$2" ("$5")"}')" \
  --arg ligada "$(uptime -p)" '{carga:$carga, memoria:$mem, disco:$disco, ligada:$ligada}')
corpo=$(printf '%s\n' "${itens[@]}" | jq -sc --argjson m "$maquina" '{maquina:$m, unidades:.}')
[ "${1:-}" = "--mostrar" ] && echo "$corpo" | jq .
psqlq -c "select painel.vps_batimento(\$\$$corpo\$\$::jsonb)"
