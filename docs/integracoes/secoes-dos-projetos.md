# Seções dos projetos: o contrato

> Galáxia viva, frente 2 (31/10/2026). Pedido do Gabriel: cada planeta mostra os projetos reais que tem dentro ("Tudo de todo projeto tá nos repositórios"): K2CON com o Sistema de Parcerias; IOCUS com Admin, WebApp e Site. Cada execução da frota diz em que seção age.

## 1. Em uma frase
Uma **seção** é uma parte real de um projeto do painel (app, admin, site, API, portal, módulo, agente), tirada do repositório por código, com o **porquê** e a **origem**. Na galáxia ela é uma base na superfície do planeta; na frota, o lugar onde um agente trabalha.

## 2. Banco (`supabase/migrations/20261031220000_painel_secoes_dos_projetos.sql`)
Tabela `painel.project_sections`, única por `(project_id, slug)`:

| Coluna | O quê |
|---|---|
| `slug`, `name` | kebab-case, único no projeto; nome que a pessoa lê |
| `kind` | `admin`, `app`, `site`, `api`, `portal`, `module`, `agent`, `package`, `infra` |
| `status` | `active` (commit nos 30 dias antes do último do repositório), `idle`, `planned` (só no contexto, sem código), `archived` (sumiu do repositório) |
| `summary`, `porque` | o que é; por que existe (o dado do repositório ou o MD de contexto) |
| `source_kind`, `repo_url`, `repo_paths[]`, `source_doc` | origem: `repo` (repositório e pastas) ou `context` (MD em `contexto/`) |
| `files`, `commits`, `commits_30d`, `last_commit_at`, `deploy` | medidas da varredura (`deploy.targets`: vercel, fly, docker, expo, android, instalador_windows) |
| `metadata`, `scanned_at` | `metadata.ref` (ref lido), `metadata.origem` (`mapa`, `pasta_nova`, `contexto`) |

Colunas novas `section_id` em `agents`, `runs` e `events`.

## 3. Como um agente ou uma execução diz onde age (retrocompatível)
- **Agente:** `metadata.section` no `upsert_hosted_agent` ou no `register_grok_bot` (`"admin"` ou `"iocus/admin"`). `null` limpa.
- **Execução:** `data.section` em qualquer evento do `ingest_event`. Marca o evento, a execução (`runs.section_id`) e o agente que executa. Evento sem `section` herda a seção da execução.
- **CLI e scripts:** `a2a evento ... --dados '{"section":"admin"}'`; no `scripts/frota/registrar_sessoes.py`, o campo `"secao"` da sessão.
- Slug sem projeto e sem `/` só resolve quando ele é único no banco. Seção que não existe: fica `null` (nada quebra).

## 4. Funções e rotas
- `painel.upsert_project_section(p)` (só `service_role`): idempotente por `project` + `slug`. Seção nova exige `name`, `kind` e `porque`. Resposta `{id, slug, project, action: created|updated}`; **`created` é o gatilho da máquina viva** para encomendar a arte.
- `painel.list_project_sections(p)`: filtros `project`, `kind`, `status`, `include_archived`. Devolve `{items: [cartão]}`; o cartão traz `project {slug,name,kind}`, `agents`, `agents_busy`, `runs_open`.
- `painel-api`: `GET /v1/painel/sections` e `GET /v1/interno/sections` (mesmos filtros na query). O `GET /v1/painel/fleet` traz `sections` (a lista) junto.
- Cartão da frota (`list_fleet`): `section {slug,name,kind}` do agente e `current_run.section` (slug).

## 5. Varredura (`scripts/galaxia/varrer_secoes.py`)
Por código, sem IA. Lê o mapa `scripts/galaxia/secoes.json` (nome, tipo, agrupamento de pastas, frentes do contexto) e o repositório de cada projeto; pasta com manifesto em `apps/*`, `services/*` ou na raiz que o mapa não cita nem ignora vira **seção nova sozinha**. Seção de repositório que sumiu vira `archived`. Pode rodar de novo à vontade (idempotente).
```
python scripts/galaxia/varrer_secoes.py [--projeto iocus] [--buscar] [--simular] [--raiz /srv/repos]
```
Saída: JSON `{secoes, novas, arquivadas}`. Na VPS, `--raiz` clona o repositório quando a pasta do mapa não existe (com `GITHUB_READ_TOKEN`).

## 6. Galáxia
- Chave de corpo do contrato de níveis de detalhe: `secoes/<projeto>--<seção>` (ex.: `secoes/iocus--admin`, `secoes/k2con--sistema-de-parcerias`). É também o `secao` de `painel.galaxia_pecas`.
- Posição e tamanho: `secoesNoPlaneta` em `apps/painel/features/agentes/frota/galaxia.ts`; critério em `POSICOES.md` ("Seções dos projetos"). Desenho: `EstacoesDoPlaneta.tsx` (desenho próprio até o manifesto da peça existir). Lista no painel do projeto focado.

## Conexões
`supabase/migrations/20261031220000_painel_secoes_dos_projetos.sql`, `services/painel-api/src/rotas/frota.rs`, `scripts/galaxia/`, `apps/painel/features/agentes/frota/` (`frota-api.ts`, `galaxia.ts`, `EstacoesDoPlaneta.tsx`, `PainelLateralDoProjeto.tsx`), `docs/integracoes/niveis-de-detalhe.md`, `docs/diario/execucoes/GVI-projetos-dos-planetas--MD_EXECUCAO.md`.
