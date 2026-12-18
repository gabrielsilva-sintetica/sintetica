# `apps/painel/tests/fixtures/`

| Arquivo | O que é |
|---|---|
| `spider-producao-2026-11-03.json` | Instantâneo REAL do banco de produção em 03/11/2026 05:30 UTC (casos do Spider, teia, dossiê de logs, conexões sem o nome do segredo, contas ativas e execuções do Spider). Alimenta `tests/unit/spider-ligacoes.test.ts`, que enumera as aranhas e falha se alguma ficar sem log ou sem conexão reais. Sem segredos (conferido). Para tirar outro: `scripts/spider/aranhas-ao-vivo.sh` (na VPS). |
