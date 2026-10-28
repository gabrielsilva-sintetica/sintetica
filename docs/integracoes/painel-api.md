# Integração `painel-api`

Documento de integração do serviço `painel-api` (Rust / Axum), responsável pelo gerenciamento de dados, autenticação de sessão, barramento SSE e porta secundária de agentes.

## 1. Visão Geral
- **Linguagem & Framework:** Rust 1.82+ / Axum 0.8 / Tokio / SQLx (PostgreSQL, rustls).
- **Hospedagem de Produção:** Fly.io (ao lado do agente de chat).
- **Invariante Central:** O Grok Bot e agentes primários escrevem diretamente no Supabase via RPC (contrato `01b`); a `painel-api` escuta notificações PostgreSQL (`LISTEN painel_changes`) e repassa para clientes SSE em tempo real. A porta `/v1/agent/*` e `/v1/ingest/*` funciona como um wrapper fino sobre as mesmas funções SQL.

## 2. Variáveis de Ambiente
Conforme o Contrato 08, somente nomes de variáveis são documentados aqui:

| Variável | Onde vive | Papel |
|---|---|---|
| `PAINEL_DATABASE_URL` | `fly secrets` / `.env` | String de conexão com o PostgreSQL (Supabase em modo sessão/direto). |
| `PAINEL_SESSION_SECRET` | `fly secrets` / `.env` | Chave de assinatura e geração de cookies de sessão segura. |
| `PAINEL_INTERNAL_KEY` | `fly secrets` / `.env` | Chave compartilhada para chamadas entre `services/agente` e `/v1/interno/*`. |
| `PAINEL_PROXY_KEY` | Vercel / Fly | Chave opcional de proteção entre o BFF Next.js e o backend. |
| `PORT` | Fly / Docker | Porta HTTP da API (padrão: `8080`). |
| `HOST` | Fly / Docker | Host de binding da API (padrão: `0.0.0.0`). |

## 3. Portas e Rotas

### 3.1 Saúde (aberta)
- `GET /healthz` — 200 OK com status e versão.
- `GET /readyz` — 200 OK se conexão ao banco estiver ativa (`SELECT 1`); 503 se indisponível.

### 3.2 Painel Interface (`/v1/painel/*`) — Autenticação por Cookie HttpOnly
- `POST /v1/painel/auth/login` — Autenticação por usuário e senha (Argon2id). Rate limit: 5 tentativas / 15 min; 6ª retorna 429 com `Retry-After`.
- `POST /v1/painel/auth/logout` — Destrói a sessão e invalida o cookie.
- `GET /v1/painel/auth/me` — Dados do usuário logado.
- `GET/POST /v1/painel/projects`, `GET/PATCH /v1/painel/projects/{slug}` — Gestão de projetos.
- `GET/POST /v1/painel/demands`, `GET/PATCH /v1/painel/demands/{id}` — Demandas por prioridade e conceito.
- `GET/POST /v1/painel/tasks`, `GET/PATCH /v1/painel/tasks/{id}`, `POST /v1/painel/tasks/{id}/move` — Tarefas com máquina de estados.
- `GET/POST /v1/painel/packets`, `GET /v1/painel/packets/{code}`, `POST /v1/painel/packets/{code}/dispatch` — Despacho de pacotes de trabalho criando comandos.
- `GET /v1/painel/agents`, `GET /v1/painel/agents/{slug}`, `GET /v1/painel/accounts`, `PATCH /v1/painel/accounts/{label}` — Agentes e rodízio de contas.
- `GET /v1/painel/runs`, `GET /v1/painel/runs/{id}`, `GET /v1/painel/runs/{id}/events` — Sessões de execução ao vivo.
- `GET /v1/painel/events` — Consulta de eventos com cursor `after_seq`.
- `GET /v1/painel/stream` — Streaming SSE com reconexão por `Last-Event-ID` e ping de 15s.
- `GET/POST /v1/painel/commands`, `POST /v1/painel/commands/{id}/confirm`, `POST /v1/painel/commands/{id}/cancel` — Fila de saída de comandos.
- `GET /v1/painel/colab/jobs` — Histórico de jobs Colab GPU/CPU.
- `GET /v1/painel/continuity` — Documentos estruturados de continuidade.
- `GET/POST /v1/painel/connections`, `PATCH /v1/painel/connections/{slug}`, `POST /v1/painel/connections/{slug}/check` — Conexões de infraestrutura (segredos nunca são expostos).
- `GET /v1/painel/usage` — Agregado de custos e tokens LLM.
- `GET /v1/painel/audit-log` — Trilha imutável de auditoria.

### 3.3 Agentes Secundários (`/v1/agent/*`, `/v1/ingest/*`) — Bearer Token com Escopo
- `POST /v1/agent/register` (`agent:register`) — Registro e atualização de agente.
- `POST /v1/ingest/events` (`ingest:events`) — Lote de até 50 eventos com idempotência.
- `POST /v1/ingest/continuity` (`ingest:continuity`) — Registro de continuidade.
- `GET /v1/agent/commands` (`commands:read`) — Long polling com parâmetro `wait`.
- `POST /v1/agent/commands/{id}/ack` (`commands:read`) — Confirmação e encerramento de comando.
- `GET /v1/agent/packets/{code}`, `POST /claim`, `POST /complete`, `POST /fail` (`packets:claim`) — Ciclo de vida de pacotes com evidências obrigatórias.
- `GET /v1/agent/accounts`, `PUT /v1/agent/accounts/{label}/state` (`accounts:read`, `accounts:write`) — Consulta e controle de rodízio de contas.

### 3.4 Ferramentas Internas do Agente de Chat (`/v1/interno/*`) — `X-Painel-Internal-Key`
- Leitura: `/projetos`, `/demandas`, `/tarefas`, `/agentes`, `/contas`, `/execucoes`, `/eventos`, `/continuidade`, `/custos`.
- Escrita direta: `/classificar-e-organizar`, `/rascunhar-packet`, `/llm-usage`.
- Confirmação humana: `/pending-actions` cria ação pendente. Usuário aprova em `/v1/painel/chat/actions/{id}/approve` disparando a execução do comando correspondente.

## 4. Como Rodar os Testes

1. Subir o banco de testes PostgreSQL 16 (com contratos 01 e 01b pré-carregados):
```bash
docker compose -f services/painel-api/docker-compose.test.yml up -d
```

2. Executar testes unitários do crate de domínio:
```bash
cargo test -p a2a-core
```

3. Executar testes de integração da API:
```bash
cargo test -p painel-api
```
