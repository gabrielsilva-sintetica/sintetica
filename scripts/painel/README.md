# scripts/painel/ — publicar e testar o painel sem gastar token

| Script | O que faz |
|---|---|
| `publicar.sh` | Junta a `origin/main` (conflito em arquivo gerado, como a BASE do Vega, é resolvido sozinho), roda os testes, empurra para a `main` (Vercel) e, com `--fly`, publica no Fly e confere `/readyz`, a release e a tela. `--tudo` roda também API Rust e painel; `--sem-push` não envia. |
| `testar-local.sh` | Testes locais da área Proposta (agente, painel e API Rust). Sem rede, sem crédito de API. |

O teste no ar da área Proposta, sem modelo, é `docs/comercial/modelos/ferramentas/teste_no_ar.py`.
Conexões: `infra/deploy.sh`, `services/agente/`, `services/painel-api/`, `apps/painel/`. Variáveis (só nomes): `PAINEL_TESTE_DB`.
