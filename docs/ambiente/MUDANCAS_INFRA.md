# Registro de mudanças de infraestrutura

```
Regra: toda mudança que afeta a próxima execução (servidor, banco/migration, variável de ambiente, deploy, DNS, registro) entra aqui,
       no mesmo commit do arquivo afetado, com commit e push na hora. Sem valor de segredo.
Linha:  ID · data · quem · o que mudou · onde · commit · como desfazer
Seções: uma por frente. Cada branch escreve só na própria seção (o merge não conflita).
```

## Fundação (A1)
| ID | Data | Quem | O que mudou | Onde | Commit | Como desfazer |
|---|---|---|---|---|---|---|
| INFRA-001 | 2026-10-28 | A1 (Claude Code) | Nascimento da tabela de variáveis (`ENV_E_CHAVES.md`) e deste registro; **nenhuma mudança remota** | `docs/ambiente/` | merge da onda A (ver `git log -- docs/ambiente/`) | apagar os arquivos |

## Banco (A2)
| ID | Data | Quem | O que mudou | Onde | Commit | Como desfazer |
|---|---|---|---|---|---|---|
| INFRA-A2-001 | 2026-10-28 | A2 (Claude Code) | Migrations do painel no repositório: `20261028040500_painel_schema` (contrato 01), `20261028040600_painel_funcoes_ingestao` (contrato 01b) e `20261028040700_painel_endurecimento_permissoes` (revoga tudo de `service_role` nas tabelas e sequências). Testadas em Postgres 16 local | `supabase/migrations/` | ver `git log -- supabase/migrations` | depois de aplicadas (INFRA-A2-003), só por migration nova |
| INFRA-A2-002 | 2026-10-28 | A2 (Claude Code), autorizado pelo Gabriel | Projeto Supabase `sintetica-painel` criado na organização Sintetica, região São Paulo (`sa-east-1`), Postgres 17. Variáveis novas: `SUPABASE_PROJECT_REF`, `SUPABASE_DB_PASSWORD`, `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `SUPABASE_ANON_KEY` (só nomes; valores em `.env.local`, fora do Git) | Supabase (conta do Gabriel); `docs/ambiente/ENV_E_CHAVES.md` | ver `git log -- docs/ambiente/MUDANCAS_INFRA.md` | pausar ou apagar o projeto no painel do Supabase (apaga os dados) |
| INFRA-A2-003 | 2026-10-28 | A2 (Claude Code) | Aplicadas no remoto as 3 migrations (`supabase db push`) e o `seed.sql` (4 projetos, 8 agentes, 8 contas); schema `painel` exposto na API (`supabase config push`, só a propriedade `api.schemas`). `verifica.sql` 83/83 e `rest_remoto.sh` 18/18 no remoto | projeto `sintetica-painel`; `supabase/` | ver `git log -- supabase/` | migration nova de reversão; para desexpor o schema, tirar `painel` de `[api] schemas` e rodar `config push` |

## Deploy: Fly, Vercel, DNS (C1)
| ID | Data | Quem | O que mudou | Onde | Commit | Como desfazer |
|---|---|---|---|---|---|---|
| INFRA-C1-001 | 2026-10-28 | Claude Code, autorizado pelo Gabriel | App Fly `sintetica-painel` (organização `personal`, região `gru`, uma máquina `shared-cpu-1x` 512 MB sempre ligada) com a API e o agente na mesma imagem (`infra/Dockerfile`). Segredos importados do arquivo local `~/.sintetica/painel-prod.env`: nomes em `ENV_E_CHAVES.md` (C1). | Fly | (commit do deploy) | `flyctl apps destroy sintetica-painel` |
| INFRA-C1-002 | 2026-10-28 | Claude Code, autorizado pelo Gabriel | Projeto Vercel `sintetica-painel` no time Sintetica Solutions (raiz `apps/painel`); login por perfil separado `~/.vercel-sintetica`. Variáveis: `PAINEL_API_URL`, `PAINEL_PROXY_KEY`. | Vercel | (commit do deploy) | apagar o projeto no painel da Vercel |
| INFRA-C1-003 | 2026-10-28 | Claude Code, autorizado pelo Gabriel | Volume Fly `painel_work` (1 GB, `gru`) montado em `/work` (pasta persistente do terminal do Vega); token de deploy do Fly `vega-agente` (validade de 100 anos) e `flyctl` dentro da imagem; cache de prompt de 1 hora (`AGENTE_CACHE_TTL`), `AGENTE_MAX_TOOL_ROUNDS=40`, `AGENTE_COST_CEILING_USD=20`. | Fly | main (1de10bc) | `flyctl volumes destroy`; remover as variáveis do `infra/fly.toml` |
| INFRA-C1-004 | 2026-10-28 | Claude Code, autorizado pelo Gabriel | Token da Vercel (criado pelo Gabriel, sem expiração) e `VERCEL_ORG_ID`/`VERCEL_PROJECT_ID` no arquivo local `~/.sintetica/painel-prod.env`; `infra/deploy-web.sh` passa a usar o token. | local | main | apagar o token na Vercel |
| INFRA-C1-005 | 2026-10-28 | Claude Code, autorizado pelo Gabriel | `GITHUB_READ_TOKEN`/`GITHUB_TOKEN` trocados pelo token OAuth do `gh` da conta gabrielsilva-sintetica (não expira; alcança `sintetica` e `aprendizado-frontend`) no Fly, no `.env.grok` e no `~/.config/a2a/colab.env` (WSL). O token fine-grained antigo (vencia em 2026-11-27) segue guardado no MD privado de acessos. | Fly, Grok, WSL | main | repor o token antigo nos três lugares |
| INFRA-C1-006 | 2026-10-28 | Claude Code, autorizado pelo Gabriel | Supabase: 4 buckets privados (`evidencias-agentes`, `logs-agentes`, `artefatos-painel`, `continuidade-agentes`) e migrations 20261028190000 (10 conexões), 200000 (`expires_at`), 210000 (endereços de checagem), 220000 (Colab via Grok: `upsert_colab_job`, `list_colab_jobs`), 230000 (sem regra de aceite em `upsert_task` e `complete_packet`), 240000 (`description` em `chat_threads`). | Supabase | main | migrations novas que desfaçam |

## Outras frentes
| ID | Data | Quem | O que mudou | Onde | Commit | Como desfazer |
|---|---|---|---|---|---|---|
| INFRA-F3-001 | 2026-10-28 | F3 (Claude Code), a pedido do Gabriel | **Variáveis novas lidas pela `painel-api`** (só nomes): `GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`, `GOOGLE_DRIVE_REFRESH_TOKEN`, `GOOGLE_DRIVE_ROOT_FOLDER_ID` (opcional, pasta padrão), `GOOGLE_DRIVE_TOKEN_URL`/`_API_BASE_URL`/`_UPLOAD_BASE_URL` (só testes), `ANTHROPIC_API_URL`, `FLY_API_URL`, `VERCEL_API_URL`, `SUPABASE_URL` (só testes). **Padrões que mudaram:** `PAINEL_REPOS_PERMITIDOS` passa a `*`; `AGENTE_COST_CEILING_USD` 1 → 20; `AGENTE_MAX_TOOL_ROUNDS` 12 → 40 (máximo 60); `AGENTE_REPOS_PERMITIDOS` passa a `*`. Para ligar o Drive em produção: `fly secrets set GOOGLE_DRIVE_CLIENT_ID=… GOOGLE_DRIVE_CLIENT_SECRET=… GOOGLE_DRIVE_REFRESH_TOKEN=…` na `painel-api` (valores nunca aqui). **Migration nova (precisa de commit+push e `supabase db push` na hora, regra R8):** `20261028200000_painel_conexoes_expiracao.sql` (`painel.connections.expires_at`; data real do token do GitHub na conexão `github`). Nenhum DNS, nenhum servidor tocado por esta branch | `services/painel-api`, `services/agente`, `docs/ambiente/ENV_E_CHAVES.md` | ainda sem commit (branch `feat/painel-agente-drive` aguarda merge) | remover as variáveis (as rotas do Drive voltam a responder 503) e voltar os padrões antigos |
| INFRA-F3-002 | 2026-10-28 | F3 (Claude Code), a pedido do Gabriel | **Duas migrations novas (precisam de commit + push e `supabase db push` na hora, regra R8):** `20261028220000_painel_colab_via_grok.sql` (funções `upsert_colab_job` e `list_colab_jobs`; colunas `metadata` e `updated_at` em `colab_jobs`) e `20261028230000_painel_sem_regra_de_aceite.sql` (`upsert_task` aceita `acceptance` em texto livre; `complete_packet` sem evidência obrigatória). Nenhuma variável de ambiente nova, nenhum DNS, nenhum servidor tocado | `supabase/migrations/`, `supabase/tests/verifica.sql` (224 itens ok no Postgres 16 local, também no pior caso de privilégios) | ainda sem commit | migration nova de reversão (as funções antigas estão nas migrations 0002 e 141500) |
