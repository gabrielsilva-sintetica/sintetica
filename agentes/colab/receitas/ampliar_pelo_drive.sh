#!/usr/bin/env bash
# Ampliação das peças da galáxia na T4 com troca pelo Drive (pedido da máquina viva, 31/10/2026).
# Quem roda: o operador do Colab (Grok, no computador do Gabriel), do Git Bash. A VPS só sobe e espera no Drive:
#   pecas-ampliacao/entrada/<id>.png  -> (este script) -> pecas-ampliacao/saida/<id>.png ; depois do sucesso a entrada vai
#   para pecas-ampliacao/feitas (a que falhar fica na entrada para a próxima rodada)
# Uso: bash agentes/colab/receitas/ampliar_pelo_drive.sh [lado=4096]
# Variáveis: SESSAO (padrão ampliar-pecas), REF (ramo com a receita, padrão main), MANTER=1 não desliga a VM ao fim.
# Sem nada na entrada, sai sem criar VM. Receita: agentes/colab/receitas/ampliar_esrgan.py; detalhes em ESRGAN.md.
set -euo pipefail
RAIZ="$(cd "$(dirname "$0")/../../.." && pwd)"
LADO="${1:-4096}"; S="${SESSAO:-ampliar-pecas}"; REF="${REF:-main}"
TMP="$(mktemp -d)"; ENT="$TMP/entrada"; mkdir -p "$ENT"
A2A() { MSYS_NO_PATHCONV=1 wsl -e bash -lc "set -a; . ~/.config/a2a/colab.env; set +a; bash /mnt/c${RAIZ#/c}/agentes/colab/a2a-colab.sh $*"; }

python "$RAIZ/scripts/pecas/drive_baixar.py" pecas-ampliacao/entrada "$ENT"
N=$(ls "$ENT" | wc -l)
[ "$N" -eq 0 ] && { echo "nada em pecas-ampliacao/entrada"; exit 0; }
echo "$N peça(s) para ampliar a ${LADO}px"

WIN() { cygpath -m "$1" 2>/dev/null || echo "$1"; }
python - "$TMP/job.json" "$(WIN "$ENT")" "$S" "$REF" "$LADO" <<'PY'
import json, os, sys
saida, ent, nome, ref, lado = sys.argv[1:]
job = {
  "schema": "a2a.colab-job.v1", "name": nome, "project": "painel-a2a", "requested_by": "maquina-viva",
  "repo": {"url": "https://github.com/gabrielsilva-sintetica/sintetica.git", "ref": ref},
  "runtime": {"gpu": "T4"},
  "setup": {"pip": ["spandrel==0.4.1"]},
  "inputs": [{"local": f"{ent}/{f}", "dest": f"/content/in/ampliar/{f}"} for f in sorted(os.listdir(ent))],
  "run": {"script": "agentes/colab/receitas/ampliar_esrgan.py",
          "args": ["--entrada", "/content/in/ampliar", "--lado", lado], "timeout_minutes": 60},
  "outputs": {"paths": ["*.png", "resultado.json"]},
  "log": {"path": f"logs/colab/{nome}"},
}
json.dump(job, open(saida, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
PY
A2A executar "$(WIN "$TMP/job.json")"
until A2A estado "$S" | grep -q FINALIZADO; do sleep 20; done
A2A estado "$S" | head -1
A2A trazer "$S" "$(WIN "$TMP/volta")" --saida
ls "$TMP/volta/saida"/*.png >/dev/null 2>&1 && python "$RAIZ/scripts/pecas/drive_subir.py" pecas-ampliacao/saida "$TMP/volta/saida"/*.png
cat "$TMP/volta/saida/resultado.json" 2>/dev/null || true
# só agora a entrada vai para feitas, e só o que voltou ampliado (falha = a peça fica na entrada para a próxima rodada)
FEITAS=$(cd "$TMP/volta/saida" 2>/dev/null && for f in *.png; do b="${f%.png}"; ls "$ENT" | grep -m1 "^$b\." ; done | paste -sd, -)
[ -n "$FEITAS" ] && python "$RAIZ/scripts/pecas/drive_baixar.py" pecas-ampliacao/entrada "$TMP/descarte" --mover-para pecas-ampliacao/feitas --nomes "$FEITAS" >/dev/null
[ "${MANTER:-0}" = "1" ] || A2A parar "$S"
