# scripts/galaxia — dados da galáxia tirados por código

| Arquivo | Para quê |
|---|---|
| `varrer_secoes.py` | Varredura das seções de cada planeta (projetos de cliente) nos repositórios: grava `painel.project_sections` pela RPC `upsert_project_section`. Sem IA, idempotente; a máquina viva chama quando surge projeto novo. Uso e saída no topo do arquivo |
| `rastros_das_secoes.py` | Rastro de quem trabalhou em cada seção: commits das últimas 48 h de todas as branches, ligados à seção pelas pastas, em `project_sections.metadata.rastro` (passagens: quem, Distilla/worker/pessoa, gesto, branch, telas, arquivos, assuntos). A galáxia mostra quem trabalha agora e o rastro de quem já foi. Sem IA. Critério em `apps/painel/features/agentes/frota/POSICOES.md` ("Rastro na seção") |
| `deploy/` | Timer da VPS do rastro (`rastros-das-secoes.service` e `.timer`, a cada 5 min) e `instalar-vps.sh` |
| `secoes.json` | O mapa: repositório de cada projeto, nome, tipo e pastas de cada seção, frentes que só existem no contexto e pastas ignoradas |

Contrato: `docs/integracoes/secoes-dos-projetos.md`. Variáveis lidas (só nomes): `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `GITHUB_READ_TOKEN` (opcional, clone na VPS).
