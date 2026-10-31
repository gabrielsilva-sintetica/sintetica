# scripts/galaxia — dados da galáxia tirados por código

| Arquivo | Para quê |
|---|---|
| `varrer_secoes.py` | Varredura das seções de cada planeta (projetos de cliente) nos repositórios: grava `painel.project_sections` pela RPC `upsert_project_section`. Sem IA, idempotente; a máquina viva chama quando surge projeto novo. Uso e saída no topo do arquivo |
| `secoes.json` | O mapa: repositório de cada projeto, nome, tipo e pastas de cada seção, frentes que só existem no contexto e pastas ignoradas |

Contrato: `docs/integracoes/secoes-dos-projetos.md`. Variáveis lidas (só nomes): `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `GITHUB_READ_TOKEN` (opcional, clone na VPS).
