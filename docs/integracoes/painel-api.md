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
| `PAINEL_REPOS_PERMITIDOS` | Fly / Docker | Repositórios (`dono/nome`, separados por vírgula) que as rotas `repo*` e `repo-md` leem. **Padrão `*` = qualquer repositório que o token alcance** (sem filtro de caminho nem de segredo). |
| `GOOGLE_DRIVE_CLIENT_ID` · `GOOGLE_DRIVE_CLIENT_SECRET` · `GOOGLE_DRIVE_REFRESH_TOKEN` | `fly secrets` / `.env` | Credenciais do Google Drive para `/v1/interno/drive/*` e a verificação de conexão. Sem as três, as rotas do Drive respondem 503. |
| `GOOGLE_DRIVE_ROOT_FOLDER_ID` | Fly / Docker | Pasta padrão do Drive (opcional; não limita o acesso). |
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
- `GET/POST /v1/painel/tasks`, `GET/PATCH /v1/painel/tasks/{id}`, `POST /v1/painel/tasks/{id}/move` — Tarefas com máquina de estados. A lista e o detalhe trazem `assignee_slug`, `tags` e `acceptance`. `move` aplica direto (piloto automático `*`, o padrão); só com `PAINEL_AUTOAPROVAR=nenhum` ele responde **202** `{pending_confirmation: true, confirmation: {tool, task_id, from, to, message}}` sem mover nada, e a interface reenvia o mesmo corpo com `confirmed: true` (o clique).
- `GET/POST /v1/painel/packets`, `GET /v1/painel/packets/{code}`, `POST /v1/painel/packets/{code}/dispatch` — Despacho de pacotes de trabalho criando comandos. `POST /v1/painel/packets/{code}/send` `{to: cursor|colab|claude}` — botões da tarefa e da gaveta do packet (`acoes::mandar_packet`): o destino do clique manda, não o `assignee.tool`. `GET /v1/painel/packets/{code}/command` — último envio do packet e como o Grok o deixou (`status`, `error` vindo de `result.error`, `packet_status`; packet `claimed` conta como começado); a interface acompanha a cada 4 s até `done`/`failed`.
- **Frota do Grok (D1, `src/rotas/frota.rs`):** `GET /v1/painel/fleet` (bots por papel e agentes hospedados, com projeto, superfície, provedor, ref real, conta, execução atual e última mensagem), `GET /v1/painel/agents/{slug}/messages`, `POST /v1/painel/agents/{slug}/talk` (comando `send_message` ao Grok Bot que hospeda o agente, com pré-prompt, `focus` e `reply_to`), `POST /v1/painel/chat-threads/{id}/focus`, `GET /v1/painel/notices`. Interno: `GET /v1/interno/fleet`, `GET /v1/interno/agent-messages`, `POST /v1/interno/agents/talk`, `POST /v1/interno/notices`. Destino dos comandos (`acoes::resolver_destino`): o bot que hospeda o agente (`painel._host_bot`) ou, sem agente, o Task Giver (`painel._central_bot`); os dois caem no `grok-bot-1` enquanto o central não se registrou.
- **Velocidade, VMs e Workers (2026-10-30, `src/rotas/metricas.rs` e `frota.rs`):** `GET /v1/painel/metrics/speed?days=1..90` (`painel.metricas_de_velocidade`: tarefas, execuções por ferramenta, packets, demandas, por dia e por projeto, em minutos com p50 e p90) e `GET /v1/painel/compute?kind=vms|workers&project=&include_retired=true` (`painel.list_compute`). Interno: as mesmas em `/v1/interno/…`. Contrato: `painel-vms-e-workers.md`.
- **Central de Comando (2026-10-30, `src/rotas/central.rs`):** `GET /v1/painel/central?days=1..30` (padrão 7; fora disso 422) devolve de uma vez `{gerado_em, janela_dias, camadas[], diretores[], fila, vega{hoje,dias[],modelos[]}, rotinas[], contas[], pulsos[], series{metrica:[{em,valor}]}, saude, teia}`. `camadas`: total, online, trabalhando, offline, erro e último sinal por camada (`sol|diretor|gerente|fabrica|worker|agente`). `diretores`: pedidos, concluídos, falhos, pendentes e p50/p90 do pedido ao concluído, em minutos. `vega`: custo, tokens, % de cache e chamadas frias (as que regravaram mais de 100 mil tokens) por dia e por modelo. `pulsos`: as tarefas recorrentes (nome, descrição, executor `codigo|grok_machine|vega`, intervalo, última vez, resultado). `saude` e `teia` vêm de `painel.saude_varredura()` e `painel.spider_teia(24)` quando existem, senão `null`. Interno: `/v1/interno/central`. Escrita (só por RPC, `a2a central`): `painel.central_amostrar`, `painel.central_pulso`.
- **Rádio da galáxia (2026-10-30, `src/radio.rs`, `src/rotas/radio.rs`):** `GET /v1/painel/radio/{slug}?minutes=1..60` e `GET /v1/interno/radio/{slug}`. Resumo e falas dos personagens reais da janela, com texto e voz pelo Gemini gratuito e WAV no bucket `radio`. Cache de 5 min; sem novidade, volta a última transmissão. Contrato: `painel-radio.md`.
- `GET /v1/painel/agents`, `GET /v1/painel/agents/{slug}`, `GET /v1/painel/accounts`, `PATCH /v1/painel/accounts/{label}` — Agentes e rodízio de contas.
- `GET /v1/painel/runs`, `GET /v1/painel/runs/{id}`, `GET /v1/painel/runs/{id}/events` — Sessões de execução ao vivo.
- `GET /v1/painel/events` — Consulta de eventos com cursor `after_seq`.
- `GET /v1/painel/stream` — Streaming SSE com reconexão por `Last-Event-ID` e ping de 15s.
- `GET/POST /v1/painel/commands`, `GET /v1/painel/commands/pending`, `POST /v1/painel/commands/{id}/confirm`, `POST /v1/painel/commands/{id}/cancel` — Fila de saída de comandos. `commands/pending` lista só os que estão em `awaiting_confirmation` (com `target_agent_slug`, `kind`, `payload`, `created_by`, `thread_id`, `created_at`, `expires_at`).
- `GET /v1/painel/colab/jobs` (e `/{id}`) — Histórico de jobs Colab GPU/CPU, com `requested_by` (slug do agente que pediu) e `repo_log_path`.
- `GET /v1/painel/continuity` (e `/{id}`) — Documentos estruturados de continuidade; cada item com `project_slug` (null se não ligado a projeto) e, no detalhe, `content_md`.
- `GET/POST /v1/painel/connections`, `PATCH /v1/painel/connections/{slug}`, `POST /v1/painel/connections/{slug}/check` — Conexões de infraestrutura. A listagem traz `status`, `last_check_at`, `last_check_result` e `expires_at` (quando a credencial vence, ISO ou null = sem expiração; só aviso, nada trava). `POST` e `PATCH` aceitam `expires_at` (ISO 8601, `AAAA-MM-DD` = meia-noite UTC, ou `null` para limpar; no `PATCH`, campo ausente não mexe). A checagem do GitHub lê o cabeçalho `github-authentication-token-expiration` e grava `expires_at` sozinha (null se o token não expira; erro de checagem não mexe na data). `GET /v1/interno/connections` devolve o mesmo campo e `GET /v1/interno/state` traz `expiring` (até 5 conexões que vencem em até 14 dias ou já venceram: `slug`, `expires_at`, `days_left`, negativo = já venceu). A listagem traz `status`, `last_check_at` e `last_check_result` (`{status_code, latency_ms, message, checked_by, timestamp, service, probe}`); só o **nome** do segredo aparece.

#### Verificação de conexão (`POST …/check`, F3/B9 T6b)
Checagem de verdade, sem confirmação (é o botão "verificar agora"). Prazo de 5 s por chamada. Escolha pelo serviço (olha o `slug`, o `base_url` e o `secret_name`):
- **GitHub** `GET /user`, **Supabase** `GET /rest/v1/`, **Anthropic** `GET /v1/models`, **Vercel** `GET /v2/user`, **Fly** `POST /graphql {viewer}`: prova o token. O endereço é a origem do `base_url` da conexão (ou o padrão em `ANTHROPIC_API_URL`/`FLY_API_URL`/`VERCEL_API_URL`/`GITHUB_API_URL`/`SUPABASE_URL`). O token vem da variável de ambiente cujo **nome** está em `connections.secret_name` (depois nomes comuns: `GITHUB_READ_TOKEN`, `GH_TOKEN`, `ANTHROPIC_API_KEY`, `A2A_SUPABASE_KEY`, `VERCEL_TOKEN`, `FLY_API_TOKEN`).
- **Google Drive**: o conector lista a pasta padrão.
- **Outras com `base_url` http(s)**: `GET` no endereço.
- **MCP, CLI ou sem endereço HTTP**: `unknown`, com o motivo.

Estados: `ok` (respondeu bem em até 2 s), `degraded` (lento acima de 2 s, ou erro 4xx que não é de credencial), `down` (erro de rede, 5xx, ou 401/403 com credencial), `unknown` (sem como checar; serviço conhecido sem token no ambiente e endereço que exige login). Serviço conhecido sem credencial no ambiente e endereço que responde 2xx fica `ok` com o aviso "Token não validado: defina X". Sem filtro de segredo no resultado, mas a rota nunca grava o token: a mensagem cita só o nome da variável.
- `GET /v1/painel/usage?group=layer|model|day&period=today|7d|30d|month|all|AAAA-MM-DD..AAAA-MM-DD` (também `from`/`to`) — Custos e tokens LLM: `{total: {cost_usd, input_tokens, output_tokens, cache_write_tokens, cache_read_tokens, calls}, groups: [{key, cost_usd, input_tokens, output_tokens, cache_write_tokens, cache_read_tokens, calls}]}`. Sem `group`, `groups` vem vazio. Os campos antigos `total_cost_usd`, `input_tokens`, `output_tokens` e `cache_read_tokens` continuam na raiz. O dia (`group=day`) é o de São Paulo.
- **Chat** (`rotas/chat.rs`): `POST /v1/painel/chat/threads` (cria; corpo opcional `{title?, project?}`) · `GET /v1/painel/chat/threads` (lista) · `GET /v1/painel/chat/suggestions?project=` (atalhos da tela vazia, `sugestoes.rs`: erros 24 h, tarefas travadas e em revisão, comandos parados, follow-ups vencidos, execuções; e pedidos parecidos em 2+ conversas nos últimos 60 dias) · `GET /v1/painel/chat/threads/{id}` (mensagens, confirmações pendentes, gasto) · `POST /v1/painel/chat/threads/{id}/messages` `{text, mode?: chat|plan, attachments?: [{url, nome, tipo, tamanho}], options?: {web?, codigo?, esforco?}}` → **SSE** repassado do agente (anexos só do bucket `anexos-vega`, até 20) · `POST /v1/painel/chat/anexos` `{nome, tipo, tamanho}` → `{upload_url, url}` (URL assinada do Storage para o navegador subir direto, até 50 MB; usa `SUPABASE_URL`/`SUPABASE_SERVICE_KEY` ou `A2A_SUPABASE_URL`/`A2A_SUPABASE_KEY`) · `POST /v1/painel/chat/actions/{id}/approve | reject` (seção 3.4).
- `GET /v1/painel/drive/files?folder=&limit=&page_token=` · `POST /v1/painel/drive/upload-url` `{name, folder_id?, mime?, size?}` — Drive na porta do painel (cookie de sessão; 401 sem ele, 503 sem credencial do Drive, com os nomes que faltam). `files` lista a pasta (sem `folder`, a pasta padrão; `folder_id` também vale) na forma de `GET /v1/interno/drive/list`. `upload-url` abre a sessão de upload retomável no Google e devolve `201 {upload_url, expires_hint, folder_id}`: o navegador envia direto ao Google, a mídia nunca passa pela API. Grava `painel.drive.upload-url` em `audit_log` (sem a URL da sessão).
- `GET /v1/painel/audit-log` — Trilha imutável de auditoria.

### 3.3 Agentes Secundários (`/v1/agent/*`, `/v1/ingest/*`) — Bearer Token com Escopo
- `POST /v1/agent/register` (`agent:register`) — Registro e atualização de agente.
- `POST /v1/ingest/events` (`ingest:events`) — Lote de até 50 eventos com idempotência.
- `POST /v1/ingest/continuity` (`ingest:continuity`) — Registro de continuidade.
- `GET /v1/agent/commands` (`commands:read`) — Long polling com parâmetro `wait`.
- `POST /v1/agent/commands/{id}/ack` (`commands:read`) — Confirmação e encerramento de comando.
- `GET /v1/agent/packets/{code}`, `POST /claim`, `POST /complete`, `POST /fail` (`packets:claim`) — Ciclo de vida de pacotes; a evidência de `complete`/`fail` é opcional (sem ela grava `{}`).
- `GET /v1/agent/accounts`, `PUT /v1/agent/accounts/{label}/state` (`accounts:read`, `accounts:write`) — Consulta e controle de rodízio de contas.

### 3.4 Porta interna do agente de chat (`/v1/interno/*`) — contrato 06
Cabeçalhos: `Authorization: Bearer <PAINEL_INTERNAL_KEY>` e `X-Painel-Session` (sessão do usuário que originou a conversa); escritas com `Idempotency-Key` (reenvio devolve a resposta original com 200). Qualquer falha de credencial responde 401. Referência do que o agente chama: `services/agente/src/painel/client.ts` e `docs/integracoes/agente.md` §7. Os nomes antigos em português (`/projetos`, `/tarefas`, `/llm-usage`...) foram **removidos**.

| Rota | O que faz |
|---|---|
| `GET state` | estado compacto (cabe em ~1500 caracteres): `active_projects`, `live_runs`, `pending` (confirmações), `agents_online` |
| `GET projects · demands · tasks · tasks/{id} · agents · accounts · runs · events · continuity · usage` | leituras com filtros (`project`, `status`, `demand`, `assignee`, `tag`, `q`, `run_id`, `after_id`, `after_seq`, `limit` ≤ 200, `from`, `to`, `group`) |
| `GET colab-jobs?state=&session_name=&project=&since=&limit=` | jobs do Colab que o **Grok reportou** (`a2a colab job upsert` → `painel.upsert_colab_job`), os mais recentes primeiro; o Colab nunca é conectado direto |
| `GET repo-md?repo=&path=` | texto de um `.md` de repositório (qualquer um, com `PAINEL_REPOS_PERMITIDOS=*`); vem do espelho em `continuity_docs` (a versão mais recente salva). Sem filtro de caminho de segredo |
| `GET repo/tree · repo/file · repo/search · repo/commits` | repositório vivo pelo GitHub (`GITHUB_READ_TOKEN`); qualquer caminho, inclusive `.env`; só as pastas de dependência ficam fora da árvore e da busca |
| `GET drive/list · drive/search · drive/file` | Google Drive (F3): listar pasta, buscar por nome (Drive inteiro sem `folder_id`) e ler texto (200 KB, com `truncated`; Docs/Slides como texto, Planilhas como CSV). 503 sem credencial |
| `POST drive/upload-text` `{name, content, folder_id?, mime?}` · `POST drive/mkdir` `{name, parent_id?}` | criam arquivo de texto novo e pasta (com `Idempotency-Key`, auditadas). As ferramentas do agente chegam aqui pelas ações (`salvar_texto_no_drive`, `criar_pasta_drive`) |
| `POST organize` | `classificar_e_organizar`: até 20 operações (`link_item`, `create_demand`, `create_task`, `update_task`), tudo ou nada. `update_task` também cancela (só a máquina de estados conta; `cancelar_tarefa` continua existindo e também para a execução ativa) |
| `POST packets` | `rascunhar_packet`: `{schema, status:"draft", packet}`; valida só o formato (contrato 04 + `a2a-core`: `acceptance`, `read`, `touch` e `do_not_touch` são opcionais, e `acceptance` é texto livre ou lista), atribui `PKT-AAAAMMDD-NNN` (dia em São Paulo) e cria tarefa `ready` + packet `draft` |
| `POST pending-actions` | `{thread_id, tool, args, summary}` → `{id, expires_at}` (30 min, calculado). Falha cedo se os argumentos não servem. `tool_name` vale como apelido de `tool` |
| `GET pending-actions/{id}` | `{id, status, ...}`; vencida sem decisão passa a `expired` |
| `POST usage` | uma linha em `llm_usage` (`request_id` único, `purpose`, `cache_creation_input_tokens` → `cache_write_tokens`); 201 na primeira vez, 200 `duplicated` no reenvio |

#### Clique do usuário: `POST /v1/painel/chat/actions/{id}/approve | reject`
Só no `approve` a API cria o comando. Tudo numa transação: se a execução falhar, nada fica e a ação vira `failed` (a resposta HTTP é o erro). Sucesso → ação `executed` com o resultado. Todo comando é validado no schema do contrato 03 antes de gravar (`created_by = panel_agent`, `requires_confirmation = true`, `confirmed_at = now()`).

| Ferramenta (args) | Resultado ao aprovar |
|---|---|
| `despachar_packet {packet_code, agent_slug?}` | packet `draft`→`dispatched` (tarefa `backlog`→`ready`); comando `start_task {packet_code}` com `target.tool` = `packet.assignee.tool`; `cursor_cloud` vira `delegate_cursor {packet_code}`; **`colab` também despacha**: vira `start_task {packet_code, note}` para o `grok-bot-1` com `target.tool = colab` e a instrução de rodar na VM do Colab em `note` (o Colab é sempre operado pelo Grok); packet que não é rascunho → 409 |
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
