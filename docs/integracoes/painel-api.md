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
| `AGENTE_URL` | Fly / Docker | Endereço do serviço do agente do chat (`POST {AGENTE_URL}/v1/chat/turn`), sem barra final. Opcional: sem ele o envio de mensagem responde 502. |
| `PAINEL_REPOS_PERMITIDOS` | Fly / Docker | Repositórios (`dono/nome`, separados por vírgula) que `GET /v1/interno/repo-md` pode servir (padrão: `gabrielsilva-sintetica/sintetica`). |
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
- **Chat** (`rotas/chat.rs`): `POST /v1/painel/chat/threads` (cria; corpo opcional `{title?, project?}`) · `GET /v1/painel/chat/threads` (lista) · `GET /v1/painel/chat/threads/{id}` (mensagens, confirmações pendentes, gasto) · `POST /v1/painel/chat/threads/{id}/messages` `{text, mode?: chat|plan}` → **SSE** repassado do agente · `POST /v1/painel/chat/actions/{id}/approve | reject` (seção 3.4).
- `GET /v1/painel/audit-log` — Trilha imutável de auditoria.

### 3.3 Agentes Secundários (`/v1/agent/*`, `/v1/ingest/*`) — Bearer Token com Escopo
- `POST /v1/agent/register` (`agent:register`) — Registro e atualização de agente.
- `POST /v1/ingest/events` (`ingest:events`) — Lote de até 50 eventos com idempotência.
- `POST /v1/ingest/continuity` (`ingest:continuity`) — Registro de continuidade.
- `GET /v1/agent/commands` (`commands:read`) — Long polling com parâmetro `wait`.
- `POST /v1/agent/commands/{id}/ack` (`commands:read`) — Confirmação e encerramento de comando.
- `GET /v1/agent/packets/{code}`, `POST /claim`, `POST /complete`, `POST /fail` (`packets:claim`) — Ciclo de vida de pacotes com evidências obrigatórias.
- `GET /v1/agent/accounts`, `PUT /v1/agent/accounts/{label}/state` (`accounts:read`, `accounts:write`) — Consulta e controle de rodízio de contas.

### 3.4 Porta interna do agente de chat (`/v1/interno/*`) — contrato 06
Cabeçalhos: `Authorization: Bearer <PAINEL_INTERNAL_KEY>` e `X-Painel-Session` (sessão do usuário que originou a conversa); escritas com `Idempotency-Key` (reenvio devolve a resposta original com 200). Qualquer falha de credencial responde 401. Referência do que o agente chama: `services/agente/src/painel/client.ts` e `docs/integracoes/agente.md` §7. Os nomes antigos em português (`/projetos`, `/tarefas`, `/llm-usage`...) foram **removidos**.

| Rota | O que faz |
|---|---|
| `GET state` | estado compacto (cabe em ~1500 caracteres): `active_projects`, `live_runs`, `pending` (confirmações), `agents_online` |
| `GET projects · demands · tasks · tasks/{id} · agents · accounts · runs · events · continuity · usage` | leituras com filtros (`project`, `status`, `demand`, `assignee`, `tag`, `q`, `run_id`, `after_id`, `after_seq`, `limit` ≤ 200, `from`, `to`, `group`) |
| `GET repo-md?repo=&path=` | texto de um `.md` de repositório da lista permitida; vem do espelho em `continuity_docs` (a versão mais recente salva). Sem leitura direta do GitHub |
| `POST organize` | `classificar_e_organizar`: até 20 operações (`link_item`, `create_demand`, `create_task`, `update_task`), tudo ou nada. `update_task` não cancela (cancelar exige confirmação) |
| `POST packets` | `rascunhar_packet`: `{schema, status:"draft", packet}`; valida (contrato 04 + `a2a-core`), atribui `PKT-AAAAMMDD-NNN` (dia em São Paulo) e cria tarefa `ready` + packet `draft` |
| `POST pending-actions` | `{thread_id, tool, args, summary}` → `{id, expires_at}` (30 min, calculado). Falha cedo se os argumentos não servem. `tool_name` vale como apelido de `tool` |
| `GET pending-actions/{id}` | `{id, status, ...}`; vencida sem decisão passa a `expired` |
| `POST usage` | uma linha em `llm_usage` (`request_id` único, `purpose`, `cache_creation_input_tokens` → `cache_write_tokens`); 201 na primeira vez, 200 `duplicated` no reenvio |

#### Clique do usuário: `POST /v1/painel/chat/actions/{id}/approve | reject`
Só no `approve` a API cria o comando. Tudo numa transação: se a execução falhar, nada fica e a ação vira `failed` (a resposta HTTP é o erro). Sucesso → ação `executed` com o resultado. Todo comando é validado no schema do contrato 03 antes de gravar (`created_by = panel_agent`, `requires_confirmation = true`, `confirmed_at = now()`).

| Ferramenta (args) | Resultado ao aprovar |
|---|---|
| `despachar_packet {packet_code, agent_slug?}` | packet `draft`→`dispatched` (tarefa `backlog`→`ready`); comando `start_task {packet_code}` com `target.tool` = `packet.assignee.tool`; `cursor_cloud` vira `delegate_cursor {packet_code}`; `colab` é recusado (422, use `iniciar_job_colab`); packet que não é rascunho → 409 |
| `enviar_comando_agente {agent_slug, action, message?}` | `send_message {text}` / `pause` / `resume` / `stop` |
| `trocar_conta {agent_slug, account_label}` | `switch_account {to_account}` (a conta precisa existir) |
| `iniciar_job_colab {project, session_name, script, repo?, ref?, runtime?, inputs?, log_path?, agent_slug?}` | `run_colab_job` com `session_name`, `script`, `repo`, `ref`, `runtime`, `inputs`, `log_path` como payload (`project` e `agent_slug` não entram); `target.tool = colab` |
| `delegar_cursor {project, packet_code}` | `delegate_cursor {packet_code}`, `target.tool = cursor_cloud`; o packet (deve ser do projeto) vai a `dispatched` se estava em rascunho, porque o Grok só reivindica packet despachado |
| `cancelar_tarefa {task_id, reason}` | tarefa `canceled` (transição validada); packets `draft`/`dispatched` da tarefa viram `canceled`; se há execução ativa da tarefa, comando `stop {reason}` |
| `arquivar_projeto {project, reason?}` | `projects.status = archived` |

#### Chat: repasse do agente (`AGENTE_URL`)
- `POST .../threads/{id}/messages`: a API monta `{thread_id, message:{kind:"user_text", text}, mode, history, thread_spent_usd}` (histórico = texto visível das últimas 40 mensagens; gasto = soma de `llm_usage` da conversa) e chama `POST {AGENTE_URL}/v1/chat/turn` com `Authorization: Bearer <PAINEL_INTERNAL_KEY>` e `X-Painel-Session` (hash do cookie `painel_session`, que é o `panel_sessions.id`; sem cookie, `painel-sem-sessao`: a segurança de `/v1/painel/*` é prioridade baixa). A resposta `text/event-stream` é repassada **evento a evento**. Uma tarefa lê o agente até o fim, mesmo que o navegador saia (o agente aborta o turno se a conexão cair), e grava em `chat_messages` a mensagem do usuário (só depois que o agente aceitou o turno) e a resposta visível do manager (`text_delta` da camada não delegada). Erros do agente voltam no envelope: 409 conversa ocupada, 422 pedido inválido, 502 agente fora do ar ou sem `AGENTE_URL`.
- `approve` / `reject`: executam (ou recusam) a ação e avisam o agente com `{kind:"action_result", action_id, decision: approved|rejected|expired|failed, detail?}`; o agente confere `GET /v1/interno/pending-actions/{id}`. Com `Accept: text/event-stream` a resposta é um SSE: um evento `action` (`{id, status, tool, result, error?}`) seguido da continuação do agente. Sem esse cabeçalho a resposta é JSON (`{id, status, result, agent_notified}`; erro de execução ou confirmação vencida = HTTP de erro) e a continuação do agente roda em segundo plano, gravada na conversa. Sem `AGENTE_URL` (ou com o agente fora do ar) a decisão vale do mesmo jeito (`agent_notified: false`).

**Destinatário e execução.** O comando vai ao `grok-bot-1` (agente que opera a máquina). Se `agent_slug` nomeia um agente do tipo `grok_bot`, ele é o destinatário. Nas ferramentas que falam com um agente observado (`enviar_comando_agente`, `trocar_conta`), `agent_slug` é o agente observado: a API procura a execução ativa dele (`runs` sem `ended_at` e fora de `finished`, a mais recente) e preenche `target.run_id` e `target.tool` (a ferramenta da execução; sem execução, o tipo do agente quando for uma ferramenta válida).
A rota da interface `POST /v1/painel/packets/{code}/dispatch` usa o mesmo caminho (`acoes.rs`): `start_task {packet_code}`, sem o corpo do packet dentro do comando.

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
