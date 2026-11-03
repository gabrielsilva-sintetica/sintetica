# `scripts/spider/` — conferências do Spider

| Arquivo | O que faz |
|---|---|
| `aranhas-ao-vivo.sh` | Conferência viva das aranhas: tira o instantâneo do banco de produção (casos, teia, dossiê, conexões, contas ativas, execuções do Spider) e roda `apps/painel/tests/unit/spider-ligacoes.test.ts` sobre ele. Falha se alguma aranha desenhada ficar sem log real ou sem conexão real. Roda na VPS (psql e Node). Imprime `AUDITORIA {...}` com os números. |

Conexões usadas: banco (`PAINEL_DATABASE_URL` de `~/.sintetica/painel-prod.env`, só leitura). Texto da regra: `apps/painel/features/spider/aranhas/README.md`.
