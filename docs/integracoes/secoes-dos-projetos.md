# Seções dos projetos: o contrato

> Galáxia viva, frente 2 (31/10/2026). Pedido do Gabriel: cada planeta mostra os projetos reais que tem dentro ("Tudo de todo projeto tá nos repositórios"): K2CON com o Sistema de Parcerias; IOCUS com Admin, WebApp e Site. Cada execução da frota diz em que seção age.

## 1. Em uma frase
Uma **seção** é uma parte real de um projeto do painel (app, admin, site, API, portal, módulo, agente), tirada do repositório por código, com o **porquê** e a **origem**. Na galáxia ela é uma **estrutura viva no chão do planeta** (região, cidade, complexo de prédios ou obra, pelo tamanho); na frota, o lugar onde um agente trabalha.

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
- **Execução sem marca (antigas ou de quem ainda não manda):** a galáxia deduz a seção pela branch e pelo resumo (`secaoPelaPista` em `apps/painel/features/agentes/frota/frota-api.ts`: slug, nome ou fim da pasta da seção, palavra inteira, uma seção só). Fica só no cliente, com `secaoDeduzida: true`; a marca do banco vence.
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
- Pedido do Gabriel (31/10): "quero tudo dentro do planeta, dentro da estrutura viva da narrativa, até as cidades ou prédios ou continentes... ALTO NÍVEL SEMPRE", sempre na identidade visual da galáxia.
- As seções moram **no chão da superfície** (`SuperficieDoPlaneta`, dentro do grupo que gira) e aparecem com ela. Núcleo = seção com mais arquivos (região); anel de dentro (0,62 do raio) = cidades (150 arquivos ou mais) e complexos; anel da borda (0,84) = obras (sem código); ordem fixa dos tipos a partir do alto. Função `secoesNoPlaneta` em `apps/painel/features/agentes/frota/galaxia.ts`; critério em `POSICOES.md`.
- Chave de corpo do contrato de níveis de detalhe: `secoes/<projeto>--<seção>` (ex.: `secoes/iocus--admin`, `secoes/k2con--sistema-de-parcerias`); é também o `secao` de `painel.galaxia_pecas`. `EstacoesDoPlaneta.tsx` envolve cada uma em `<CorpoEmNiveis desdeZero limita={false}>`: sem manifesto, vale o desenho próprio (luzes de cidade, território, avenidas, prédios, na paleta das superfícies).
- **Arte:** sai do recorte da textura de superfície do próprio cliente (img2img), com borda em alfa. Recorte na textura (fração do lado): centro `u = 0,5 + (x/R) / (2 × 0,97 × 1,45)`, lado `(tamanho/R) / (2 × 0,97 × 1,45)`.
- Lista "Seções do projeto" no painel do projeto focado (teal = commits nos 30 dias, lavanda = parada, tracejada = obra); cada uma abre o painel da seção.
- **Clique na seção dentro do planeta** (31/10, pedido do Gabriel: "tem que mostrar aquele projeto! E não tirar o zoom"): abre o painel da seção (o que é, de quem é, agora, por último, porquê, pastas, commits, último commit, deploy, execuções abertas, agentes e as 6 últimas execuções) e a câmera não muda; fechar o painel e Esc também não. Mouse, toque ou foco: cartão de quem é (`CartaoDoCorpo.tsx`), sem `<title>`.
- O cartão (`_section_card`) traz `recent_runs` desde a migration `20261031250000_painel_secao_ultimas_execucoes.sql`: `{id, state, summary, branch, tool, started_at, last_event_at, ended_at, agent {slug, name, kind}}`, da mais recente.

## Conexões
`supabase/migrations/20261031220000_painel_secoes_dos_projetos.sql`, `services/painel-api/src/rotas/frota.rs`, `scripts/galaxia/`, `apps/painel/features/agentes/frota/` (`frota-api.ts`, `galaxia.ts`, `EstacoesDoPlaneta.tsx`, `PainelLateralDoProjeto.tsx`), `docs/integracoes/niveis-de-detalhe.md`, `docs/diario/execucoes/GVI-projetos-dos-planetas--MD_EXECUCAO.md`.
