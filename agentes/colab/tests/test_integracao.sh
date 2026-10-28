#!/usr/bin/env bash
# Teste de integração do a2a-colab com a CLI `colab` FALSA e um repositório Git local no lugar do GitHub.
# Cobre: execução de ponta a ponta, log/checkpoint/eventos empurrados ao ramo logs/colab, segredos não vazam,
# queda da VM no meio do job com retomada do checkpoint, e a regra "só desliga quem criou".
# Rodar no WSL/Linux:  MSYS_NO_PATHCONV=1 wsl -e bash -l /mnt/c/dev/Sintetica-wt/colab-runner/agentes/colab/tests/test_integracao.sh
# Depois, no Windows:   node agentes/colab/tests/validar.mjs   (valida os eventos exportados contra o schema 02)
set -u
AQUI="$(cd "$(dirname "$0")" && pwd)"; RAIZ="$(cd "$AQUI/.." && pwd)"
EXPORTA="${1:-$AQUI/_tmp/saida}"; mkdir -p "$EXPORTA"; rm -f "$EXPORTA"/eventos-*.jsonl "$EXPORTA"/log-*.json
T="$(mktemp -d /tmp/a2a-colab-teste.XXXXXX)"
export A2A_COLAB_BIN="$AQUI/fake_colab.sh" A2A_PYTHON=python3 A2A_COLAB_STATE="$T/estado"
export A2A_HEARTBEAT_SECONDS=1 A2A_PUSH_SECONDS=1
export GITHUB_TOKEN="token-falso-de-teste" A2A_REPORTER="colab-vm"
unset A2A_SUPABASE_URL A2A_SUPABASE_KEY
OK=0; FALHAS=0
checa() { if [ "$2" = "0" ]; then echo "  OK    $1"; OK=$((OK+1)); else echo "  FALHA $1"; FALHAS=$((FALHAS+1)); fi; }
tem() { grep -q -- "$1" <<<"$2"; }
col() { bash "$RAIZ/a2a-colab.sh" "$@"; }
remoto() { git --git-dir="$T/remoto.git" "$@"; }
esperar_fim() {  # esperar_fim <sessao>  (até 90 s)
  for _ in $(seq 90); do col estado "$1" 2>/dev/null | grep -q FINALIZADO && return 0; sleep 1; done; return 1
}
limpar() { pkill -9 -f "$T" 2>/dev/null; rm -rf "$T"; }
trap limpar EXIT

# ---- repositório "GitHub" falso com o script do job
git init -q --bare "$T/remoto.git"
git clone -q "$T/remoto.git" "$T/src" 2>/dev/null
( cd "$T/src" && git checkout -q -b main && mkdir scripts && cat > scripts/processar.py <<'PYX'
import os, sys, time
from a2a_colab import Checkpoint, progresso, pasta_de_saida
cp = Checkpoint()
print("TOKEN_VISIVEL=" + ("sim" if os.environ.get("GITHUB_TOKEN") else "nao"), flush=True)
itens = ["item%d" % n for n in range(1, 6)]
falhar = os.environ.get("FALHAR_NO_ITEM")
pausa = float(os.environ.get("PAUSA_APOS_2", "0"))
for i, it in enumerate(itens, 1):
    if cp.is_done(it):
        print("PULANDO " + it, flush=True)
        continue
    if falhar and it == "item" + falhar:
        print("FALHANDO EM " + it, flush=True)
        sys.exit(3)
    time.sleep(0.4)
    open(os.path.join(pasta_de_saida(), it + ".txt"), "w").write("ok " + it)
    cp.mark(it)
    print("PROCESSADO " + it, flush=True)
    progresso(percent=100 * i // len(itens), etapa="feito " + it, feito=[it])
    if i == 2 and pausa:
        time.sleep(pausa)
print("FIM", flush=True)
PYX
  git add -A && git -c user.name=t -c user.email=t@t.t commit -q -m inicial && git push -q origin main ) || { echo "falha ao montar o repositório falso"; exit 2; }

novo_job() {  # novo_job <nome> -> escreve $T/<nome>.job.json
  cat > "$T/$1.job.json" <<JSON
{ "schema": "a2a.colab-job.v1", "name": "$1", "project": "painel-a2a", "requested_by": "claude-code-a",
  "repo": { "url": "$T/remoto.git", "ref": "main" },
  "run": { "script": "scripts/processar.py", "timeout_minutes": 3 },
  "outputs": { "paths": ["*.txt"] },
  "log": { "path": "logs/colab/$1" } }
JSON
}
no_ramo() { remoto show "logs/colab:logs/colab/$1/$2" 2>/dev/null; }

echo "== Cenário A: execução completa"
export FAKE_ROOT="$T/vm1"; novo_job teste-colab
touch_dir() { mkdir -p "$FAKE_ROOT/sessoes"; }; touch_dir; touch "$FAKE_ROOT/sessoes/outra-frente"
col executar "$T/teste-colab.job.json" > "$T/a.out" 2>&1; checa "executar dispara o runner (saída: $(grep -c DISPAROU "$T/a.out") DISPAROU)" $?
esperar_fim teste-colab; checa "runner chegou a FINALIZADO" $?
tem '"state": "succeeded"' "$(no_ramo teste-colab log.json)"; checa "log.json no ramo logs/colab do GitHub com state succeeded" $?
tem 'Últimas linhas da saída' "$(no_ramo teste-colab log.md)"; checa "log.md no ramo logs/colab" $?
[ "$(no_ramo teste-colab checkpoint.json | grep -c item)" = "5" ]; checa "checkpoint com 5 itens no GitHub" $?
tem 'TOKEN_VISIVEL=nao' "$(no_ramo teste-colab stdout.log)"; checa "o token NÃO é repassado ao script do job" $?
[ ! -e "$FAKE_ROOT/content/a2a/.env" ]; checa "arquivo .env com segredos apagado da VM" $?
! remoto grep -q "token-falso-de-teste" logs/colab 2>/dev/null; checa "o token não aparece em nenhum arquivo do ramo de logs" $?
[ "$(no_ramo teste-colab eventos.jsonl | grep -c '"type"')" -ge 4 ]; checa "eventos.jsonl com pelo menos 4 eventos" $?
col trazer teste-colab "$T/trazido" --saida > "$T/t.out" 2>&1
[ -f "$T/trazido/saida/item5.txt" ] && [ -f "$T/trazido/log/log.md" ]; checa "trazer --saida baixa artefatos e log" $?
col parar outra-frente > "$T/p1.out" 2>&1; tem 'não desligo' "$(cat "$T/p1.out")"; checa "parar recusa sessão que esta ferramenta não criou" $?
col parar teste-colab > "$T/p2.out" 2>&1
[ ! -e "$FAKE_ROOT/sessoes/teste-colab" ] && [ -e "$FAKE_ROOT/sessoes/outra-frente" ]; checa "parar desliga só a sessão criada por mim; a de outra frente continua" $?
no_ramo teste-colab eventos.jsonl > "$EXPORTA/eventos-teste-colab.jsonl"; no_ramo teste-colab log.json > "$EXPORTA/log-teste-colab.json"

echo "== Cenário B: queda da VM no meio do job e retomada"
export FAKE_ROOT="$T/vm2" PAUSA_APOS_2=60; novo_job teste-queda
col executar "$T/teste-queda.job.json" > "$T/b1.out" 2>&1; checa "primeiro executar dispara" $?
for _ in $(seq 60); do [ "$(no_ramo teste-queda checkpoint.json | grep -c item)" -ge 2 ] && break; sleep 1; done
[ "$(no_ramo teste-queda checkpoint.json | grep -c item)" -ge 2 ]; checa "checkpoint com 2 itens chegou ao GitHub antes da queda" $?
pkill -9 -f "$T/vm2"; sleep 1; rm -rf "$T/vm2"          # a VM morre: disco e processos somem
export FAKE_ROOT="$T/vm3" PAUSA_APOS_2=0
col executar "$T/teste-queda.job.json" > "$T/b2.out" 2>&1; checa "segundo executar (VM nova) dispara" $?
esperar_fim teste-queda; checa "runner da VM nova chegou a FINALIZADO" $?
SAIDA2="$(no_ramo teste-queda stdout.log)"
tem 'PULANDO item1' "$SAIDA2" && tem 'PULANDO item2' "$SAIDA2" && tem 'PROCESSADO item5' "$SAIDA2" && ! tem 'PROCESSADO item1' "$SAIDA2"; checa "retomou: pulou item1 e item2, processou o resto (sem refazer)" $?
[ "$(no_ramo teste-queda log.json | grep -o '"resumed_items": [0-9]*' | grep -o '[0-9]*$')" -ge 2 ]; checa "log.json registra itens retomados (>= 2)" $?
[ "$(no_ramo teste-queda checkpoint.json | grep -c item)" = "5" ]; checa "checkpoint final com 5 itens" $?
no_ramo teste-queda eventos.jsonl > "$EXPORTA/eventos-teste-queda.jsonl"; no_ramo teste-queda log.json > "$EXPORTA/log-teste-queda.json"
col parar teste-queda >/dev/null 2>&1

echo "== Cenário C: falha do job"
export FAKE_ROOT="$T/vm4" FALHAR_NO_ITEM=3 PAUSA_APOS_2=0; novo_job teste-falha
col executar "$T/teste-falha.job.json" > "$T/c.out" 2>&1
esperar_fim teste-falha
tem '"state": "failed"' "$(no_ramo teste-falha log.json)"; checa "job que falha fecha com state failed e o log chega ao GitHub" $?
tem '"state": "failed"' "$(no_ramo teste-falha eventos.jsonl)"; checa "evento colab_job com state failed emitido" $?
no_ramo teste-falha eventos.jsonl > "$EXPORTA/eventos-teste-falha.jsonl"; no_ramo teste-falha log.json > "$EXPORTA/log-teste-falha.json"
col parar teste-falha >/dev/null 2>&1

echo; echo "resultado: $OK ok, $FALHAS falha(s)"
[ "$FALHAS" = "0" ]
