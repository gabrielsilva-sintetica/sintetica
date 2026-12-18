# MD de Execução — A3 feat/painel-api-rust

> **Copiado no merge da onda A** (main, `C:\dev\Sintetica`). Os worktrees citados abaixo (`C:\dev\Sintetica-wt\...`) existiram só durante a onda e podem já ter sido removidos; os arquivos que eles citam estão no mesmo caminho relativo no caminho principal. O texto abaixo é o registro original da branch, sem edição de conteúdo.


```markdown
<!-- RETOMADA -->
- Estado atual: Todos os tópicos (T1 a T8) e todos os critérios de aceite (A3-1 a A3-10) 100% concluídos e testados.
- Próximo ato: Aguardar o agente de merge da onda A para integração na main. Pronta para o merge da onda.
- Bloqueios: Nenhum.
<!-- /RETOMADA -->
```

## Identificação
- ID: A3
- Onda: A (paralela)
- Branch: `feat/painel-api-rust`
- Slug: `painel-api-rust`
- Worktree: `C:\dev\Sintetica-wt\painel-api-rust`
- Ferramenta: Antigravity

## Ler
- `painel/contratos/01_schema_supabase_v1.sql`
- `painel/contratos/01b_funcoes_ingestao_v1.sql`
- `painel/contratos/02_evento.schema.json` a `05_continuidade.schema.json`
- `painel/contratos/06_api_rest_endpoints.md`
- `painel/contratos/07_agente_do_chat_ferramentas_e_roteamento.md` (§4)
- `painel/contratos/08_seguranca_acesso_e_segredos.md`
- `C:\dev\K2CON\services\parceiros-api\` e `C:\dev\K2CON\crates\k2con-core\`

## Touch
- `services/painel-api/**`
- `crates/a2a-core/**`
- `docs/integracoes/painel-api.md`

## Do not touch
- `supabase/`, `apps/`, `packages/`, `services/agente`, raiz do repositório, `painel/`.

## Tópicos e Estado
- [x] **T1** `crates/a2a-core`: máquinas de estado, validação de packet além do schema (`touch`/`do_not_touch`, `ref_commit`, `acceptance`, `budget_hint`), idempotência, testes unitários.
- [x] **T2** Esqueleto do serviço `services/painel-api`: config via env (contrato 08), tracing estruturado sem corpo de requisição, envelope de erro (contrato 06), `/healthz`, `/readyz`, pool sqlx com timeouts, `docker-compose.test.yml`.
- [x] **T3** Autenticação: argon2id, sessões por cookie HttpOnly de 12h (hash sha256 no banco), cli `criar-usuario` com senha no terminal, rate limiting de login (5 tentativas/15 min), token de agente com escopos, chave interna `PAINEL_INTERNAL_KEY`.
- [x] **T4** Porta secundária para agentes (`/v1/agent/*`, `/v1/ingest/*`): wrapper fino sobre funções SQL do contrato 01b (`register_agent`, `ingest_events`, `ingest_continuity`, `pull_commands` com long polling, `ack_command`, ciclo de vida de packets, rodízio de contas).
- [x] **T5** Porta da interface (`/v1/painel/*`): projetos, demandas, tarefas (inclui `move`), packets (`dispatch` cria comando), agentes/contas, execuções, eventos, comandos (`confirm`, `cancel`), colab, continuidade, conexões (zero segredos), usage, audit_log.
- [x] **T6** Streaming SSE (`GET /v1/painel/stream`): `LISTEN painel_changes`, broadcast em memória, suporte a `Last-Event-ID` para reenvio histórico ordenado por `seq`, ping de 15s, reconexão com backoff.
- [x] **T7** Porta interna (`/v1/interno/*`): ferramentas do agente de chat, `pending_actions` (criar, aprovar -> executa a ação criando comando em `pending`, rejeitar, expiração em 30 min), registro de `llm_usage`.
- [x] **T8** OpenAPI gerado (`services/painel-api/openapi.json`), Dockerfile multi-estágio (`rust:1-slim` -> `debian:bookworm-slim`), documentação `docs/integracoes/painel-api.md`.

## Aceite e Evidências
| id | verificação | estado | evidência |
|---|---|---|---|
| A3-1 | `cargo test -p a2a-core` passa | ok | 8 testes unitários passando em 0.08s |
| A3-2 | Reenviar o mesmo lote de eventos 2x -> 2º retorno `duplicated` e 1 linha por evento | ok | Teste `test_a3_2_idempotencia_lote_eventos` aprovado |
| A3-3 | Token sem escopo `ingest:events` recebe 403 em `/v1/ingest/events` | ok | Teste `test_a3_3_token_sem_escopo_recebe_403` aprovado |
| A3-4 | Long polling de comandos entregue rápido ou responde vazio após `wait` | ok | Teste `test_a3_4_commands_long_polling` aprovado |
| A3-5 | `claim` duplicado do mesmo packet por outro agente -> 409 | ok | Teste `test_a3_5_claim_duplicado_packet_409` aprovado |
| A3-6 | Fluxo de confirmação: ação cria `pending_action`; só após `approve` comando vira `pending` | ok | Teste `test_a3_6_confirmacao_pending_action_e_comando` aprovado |
| A3-7 | Evento via `painel.ingest_event` chega ao SSE em até 1 s; Last-Event-ID sem perda/duplicação | ok | Teste `test_a3_7_sse_recebe_evento_sql_e_last_event_id` aprovado |
| A3-8 | 6ª tentativa de login em 15 min -> 429 com `Retry-After` | ok | Teste `test_a3_8_login_rate_limiting_429` aprovado |
| A3-9 | `cargo build --release` e `docker build` passam; `openapi.json` gerado | ok | Build release (binários `painel-api` e `criar-usuario`) e `docker build` concluídos com sucesso (código 0) |
| A3-10 | `grep` de segredos sem achados e nenhuma rota devolve valor de segredo | ok | `git grep -rnE` com zero ocorrências; `test_a3_10_conexoes_nunca_devolve_segredo` aprovado |

## Sessões
- **Sessão 1 (2026-10-28):**
  - Feito: Abertura e sincronização da worktree `feat/painel-api-rust`. Implementação completa do crate puro `crates/a2a-core` (máquinas de estado, JSON schemas via `include_str!`, validação de invariantes e idempotência). Criação da infraestrutura de teste com Docker Compose (PostgreSQL 16 aplicando contratos 01 e 01b). Implementação do serviço `services/painel-api` em Axum (configurações por variáveis de ambiente, envelope de erro canônico, autenticação Argon2id/cookies/rate limiting, porta secundária de agentes, porta da interface, barramento SSE com LISTEN/NOTIFY e Last-Event-ID, porta interna com pending_actions e confirmação humana, OpenAPI e Dockerfile multi-estágio). Suíte completa de testes de integração e release build validados.
  - Testes rodados:
    - `cargo test -p a2a-core` (8 testes aprovados).
    - `cargo test -p painel-api -- --test-threads=1` (8 testes de integração aprovados).
    - `cargo build --release` (binários gerados com sucesso).
    - `docker build -f services/painel-api/Dockerfile -t painel-api:test .` (imagem construída com sucesso).
    - Grep de segredos: 0 achados.
  - Próximo ato: Aguardar o agente de merge da onda A. Branch pronta para o merge da onda.
