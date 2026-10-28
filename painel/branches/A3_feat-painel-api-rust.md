# A3 — feat/painel-api-rust

```
ID: A3            Onda: A (paralela)            Ferramenta: **Antigravity** (escrita de API e estrutura em Rust)
Branch: feat/painel-api-rust    Slug: painel-api-rust    ref_commit: ponta de `origin/main` no corte (onda A)
Depende de: nada (usa o contrato SQL num Postgres local)      Libera: A4, A7, B1–B3, C1 (pela API)
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Objetivo
Implementar o `painel-api` (Rust, axum) exatamente como o contrato 06 descreve, mais o crate de domínio `a2a-core` com as regras puras (estados, validação de packet, idempotência).

## Ler (exatamente)
- `painel/contratos/01_schema_supabase_v1.sql`, `02`–`05` (JSON Schemas), `06_api_rest_endpoints.md`, `07_agente_do_chat_ferramentas_e_roteamento.md` (§4, para as rotas internas), `08_seguranca_acesso_e_segredos.md`
- Somente leitura (se o ambiente enxergar): `C:\dev\K2CON\services\parceiros-api\` (estrutura de rotas, erro, config) e `C:\dev\K2CON\crates\k2con-core\` (estilo de domínio puro). Sem acesso a eles, siga os contratos.

## Touch
`services/painel-api/**` · `crates/a2a-core/**` · `docs/integracoes/painel-api.md`.
## Do not touch
`supabase/` (o schema é o contrato; não crie migration paralela), `apps/`, `packages/`, `services/agente`, raiz do repositório, `painel/`.

## Invariantes
- Os JSON Schemas são lidos de `painel/contratos/*.schema.json` por `include_str!`; nenhuma cópia à mão.
- O banco é acessado só por consultas parametrizadas (sqlx). Segredo nunca é logado nem devolvido por rota.
- Toda escrita de agente é idempotente; todo erro usa o envelope do contrato 06; logs estruturados (`tracing`) sem corpo de requisição.
- Dinheiro/custo em `numeric`; tempo em UTC.
- Stack: axum, tokio, sqlx (Postgres, rustls), serde, utoipa, `jsonschema`, argon2, tower-http. Versões fixas com 2+ semanas.

## Tópicos
- **T1** `crates/a2a-core`: máquinas de estado (tarefa, packet, comando, execução) com transições válidas; validação de packet além do schema (`touch` e `do_not_touch` sem interseção, `branch` e `ref_commit`, `acceptance` não vazio, camada de orçamento); chave de idempotência; testes unitários.
- **T2** Esqueleto do serviço: config só por variáveis de ambiente (nomes do contrato 08), `tracing`, envelope de erro, `/healthz`, `/readyz`, pool sqlx, `docker-compose.test.yml` com Postgres 16 que aplica o contrato 01.
- **T3** Autenticação: argon2id, sessões por cookie (hash no banco), comando `painel-api criar-usuario` (senha pedida no terminal), limite de tentativas, token de agente com escopos e hash, chave interna.
- **T4** Porta de agentes: `register`, `ingest/events` (lote, validação por schema, idempotência, upsert de `runs`, atualização de `agents.last_seen_at`), `ingest/continuity`, `agent/commands` com **long polling**, `ack`, packets (`get`, `claim`, `complete`, `fail`), contas (`get`, `state`).
- **T5** Porta da interface: projetos, demandas, tarefas (inclui `move`), packets (`dispatch` cria o comando), agentes/contas, execuções, eventos, comandos (`confirm`, `cancel`), colab, continuidade, conexões, usage, e a trilha de `audit_log`.
- **T6** `GET /stream` (SSE): broadcast em memória, `Last-Event-ID`, `ping` de 15 s; todos os handlers de escrita publicam.
- **T7** Porta interna para o agente do chat: as ferramentas do contrato 07 §4, incluindo `pending_actions` (criar, aprovar → executa a ação, rejeitar, expirar em 30 min) e registro de uso (`llm_usage`).
- **T8** OpenAPI gerado (`services/painel-api/openapi.json`), `Dockerfile` multi-estágio, `docs/integracoes/painel-api.md` (rotas, variáveis, como rodar os testes).

## Aceite (testes de integração contra o Postgres do Docker)
| id | verificação |
|---|---|
| A3-1 | `cargo test -p a2a-core` passa (comando) |
| A3-2 | Reenviar o mesmo lote de eventos 2x → 2º retorno `duplicated` e o banco tem 1 linha por evento (teste) |
| A3-3 | Token sem o escopo `ingest:events` recebe 403 em `/v1/ingest/events` (teste) |
| A3-4 | Long polling: comando criado durante a espera é entregue em < 1 s; sem comando, responde vazio após `wait` (teste) |
| A3-5 | `claim` duplicado do mesmo packet por outro agente → 409 (teste) |
| A3-6 | Fluxo de confirmação: ação do agente cria `pending_action`; só após `approve` o comando existe como `pending` (teste) |
| A3-7 | Cliente SSE recebe o evento até 1 s depois do ingest e retoma por `Last-Event-ID` sem perder nem duplicar (teste) |
| A3-8 | 6ª tentativa de login em 15 min → 429 com `Retry-After` (teste) |
| A3-9 | `cargo build --release` e `docker build` passam; `openapi.json` gerado (comandos) |
| A3-10 | `grep` de segredos sem achados e nenhuma rota devolve valor de segredo (teste) |

## Orçamento
Antigravity (cota da conta Google; avisar o Gabriel do consumo ao fim). Custo de API paga: zero. Docker Desktop precisa estar ligado para os testes.
