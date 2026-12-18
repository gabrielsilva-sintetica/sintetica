#!/usr/bin/env bash
# Teste LOCAL do banco do painel: Postgres 16 no Docker, migrations, seed (duas vezes), verifica.sql e o aviso NOTIFY.
# Uso (a partir da raiz do worktree):  bash supabase/tests/run_local.sh
# PIOR_CASO=1  simula um ambiente em que os papéis recebem privilégios por padrão em tudo que o dono criar,
#              para provar que as migrations não dependem de o padrão ser restrito.
# Não toca em nenhum banco remoto e não usa segredo: o contêiner escuta só em 127.0.0.1 e é apagado no fim.
set -euo pipefail

NAME=${NAME:-painel-pg16-teste}   # outra sessão pode estar rodando a bateria: NAME e PORT próprios evitam derrubar o contêiner dela
PORT=${PORT:-55432}
IMAGE=${IMAGE:-pgvector/pgvector:pg16}   # Postgres 16 com a extensão vector (migration 20261030150000)
SQL=supabase

cleanup() { docker rm -f "$NAME" >/dev/null 2>&1 || true; }
trap cleanup EXIT
cleanup

docker run -d --name "$NAME" -e POSTGRES_HOST_AUTH_METHOD=trust -p 127.0.0.1:$PORT:5432 "$IMAGE" >/dev/null
for i in $(seq 1 60); do
  if docker exec "$NAME" pg_isready -U postgres -q 2>/dev/null; then break; fi
  sleep 1
done
sleep 2   # o servidor reinicia uma vez durante a inicialização da imagem
docker exec "$NAME" pg_isready -U postgres -q

psql_in() { docker exec -i "$NAME" psql -U postgres -v ON_ERROR_STOP=1 -q "$@"; }

echo "== versão"; psql_in -At -c "select version()" | cut -c1-40
psql_in < $SQL/tests/local_roles.sql
if [ "${PIOR_CASO:-0}" = "1" ]; then
  echo "== PIOR CASO: privilégios padrão para anon/authenticated/service_role"
  psql_in -c "alter default privileges for role postgres grant all on tables to anon, authenticated, service_role;
              alter default privileges for role postgres grant all on sequences to anon, authenticated, service_role;
              alter default privileges for role postgres grant all on functions to anon, authenticated, service_role;"
fi

echo "== migrations"
for f in $SQL/migrations/*.sql; do echo "  $f"; psql_in < "$f"; done

echo "== seed (1a vez)"; psql_in < $SQL/seed.sql
COUNT="select (select count(*) from painel.projects)||'/'||(select count(*) from painel.agents)||'/'||(select count(*) from painel.ai_accounts)"
A=$(psql_in -At -c "$COUNT")
echo "== seed (2a vez, idempotente)"; psql_in < $SQL/seed.sql
B=$(psql_in -At -c "$COUNT")
echo "  projetos/agentes/contas: 1a=$A 2a=$B"
# sem número fixo (o seed cresce a cada chat): idempotente e com os itens que o verifica.sql exige (seed_projetos/agentes/contas)
[ "$A" = "$B" ] || { echo "FALHA: seed não é idempotente"; exit 1; }

echo "== verifica.sql"
psql_in < $SQL/tests/verifica.sql

echo "== clientes_crm.sql (clientes, CRM e rotinas do Vega)"
psql_in < $SQL/tests/clientes_crm.sql

echo "== eficiencia.sql (índice do Drive, pré-checagem das rotinas, relatório e saúde)"
psql_in < $SQL/tests/eficiencia.sql

echo "== edwin.sql (pedidos, entrega da transcrição e blocos do Edwin)"
psql_in < $SQL/tests/edwin.sql

echo "== fila_vps.sql (fila painel -> VPS: reivindicar, retomar, concluir e llm_usage)"
psql_in < $SQL/tests/fila_vps.sql

echo "== central.sql (Central de Comando: pulsos, amostras e resumo)"
psql_in < $SQL/tests/central.sql

echo "== spider_logs.sql (Spider na VPS: dossiê de logs, achados e ronda na teia)"
psql_in < $SQL/tests/spider_logs.sql
echo "== spider_execucoes.sql (Spider auditor: registro das execuções na VPS)"
psql_in < $SQL/tests/spider_execucoes.sql
echo "== uso_por_conta.sql (llm_usage.conta, Spider na conta nova e reconciliação por conta)"
psql_in < $SQL/tests/uso_por_conta.sql

echo "== aviso NOTIFY no canal painel_changes"
OUT=$(docker exec -i "$NAME" psql -U postgres -q <<'EOF'
LISTEN painel_changes;
\! psql -U postgres -q -c "select painel.register_agent('{\"slug\":\"notify-teste\",\"kind\":\"gpt\"}'::jsonb)" >/dev/null
\! psql -U postgres -q -c "select painel.ingest_event('{\"schema\":\"a2a.event.v1\",\"idempotency_key\":\"notify-teste-0001\",\"occurred_at\":\"2026-10-28T12:00:00Z\",\"reporter\":{\"agent\":\"notify-teste\"},\"type\":\"progress\",\"summary\":\"teste de aviso\",\"run_id\":\"11111111-1111-1111-1111-111111111111\",\"data\":{\"state\":\"working\",\"tool\":\"shell\",\"current_step\":\"x\"}}'::jsonb)" >/dev/null
select pg_sleep(0.5);
EOF
)
echo "$OUT" | sed -E 's/ received from server process with PID [0-9]+\.//'
for t in agents events runs; do
  echo "$OUT" | grep -q "\"t\" : \"$t\"" || { echo "FALHA: sem aviso para a tabela $t"; exit 1; }
done
echo "OK: avisos recebidos para agents, events e runs"
echo "== FIM: tudo passou"
