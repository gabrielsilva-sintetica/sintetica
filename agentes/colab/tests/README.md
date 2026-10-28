# tests/

| Arquivo | O que prova |
|---|---|
| `test_job_check.py`, `test_comando_para_job.py` | validador do job e conversor do comando (Python, sem dependências): `python -m unittest discover -s agentes/colab/tests` |
| `casos/` | 3 jobs válidos e 9 inválidos; o schema JSON e o validador Python têm de concordar em todos |
| `fake_colab.sh` | CLI `colab` falsa (imita `new/sessions/exec/upload/download/stop`, inclusive o defeito do upload em pasta inexistente) |
| `test_integracao.sh` | ponta a ponta no WSL com repositório Git falso: execução, log/checkpoint/eventos no ramo `logs/colab`, segredos não vazam, queda da VM e retomada, falha do job, regra "só desliga quem criou" (21 verificações) |
| `validar.mjs` | (Node + Ajv) concordância schema × validador, jobs de exemplo e eventos exportados contra o schema 02: `cd agentes/colab && npm install && node tests/validar.mjs` |
Ordem: `test_integracao.sh` (WSL) exporta evidências em `_tmp/saida/` (ignorada pelo Git); depois `validar.mjs`.
