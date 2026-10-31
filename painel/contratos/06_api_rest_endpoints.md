# Contrato 06 — API do painel (`painel-api`, Rust/axum, no Fly)

> Contrato de comportamento. O Rust é a fonte da verdade: a API gera o OpenAPI (utoipa) e os tipos TypeScript saem dele; os formatos que **agentes externos** usam (evento, comando, packet, continuidade) têm como fonte os JSON Schemas desta pasta (`02` a `05`). Prefixo `/v1`. Corpo e resposta em JSON UTF-8.

## Quatro portas, quatro tipos de credencial
| Porta | Quem chama | Credencial | Alcance |
|---|---|---|---|
| **Supabase direto** — funções `painel.*` por RPC (contrato 01b) | **Grok Bot** (e quem o Gabriel autorizar a guardar a chave) | chave de serviço do projeto, só no ambiente do agente | só executa as funções do contrato 01b: o papel não tem permissão nas tabelas |
| `/v1/agent/*` e `/v1/ingest/*` — **porta secundária, opcional** | agentes que não devem guardar a chave de serviço (VM do Colab, nuvem) | **Token de agente** (`Authorization: Bearer`), um por agente, escopo mínimo, hash no banco | embrulho fino sobre as mesmas funções SQL |
| `/v1/painel/*` | o navegador, **sempre via proxy do Next.js** (BFF) | cookie de sessão HttpOnly (login e senha únicos) | tudo que a interface faz |
| `/v1/interno/*` | `services/agente` (loop do chat) | chave interna (`PAINEL_INTERNAL_KEY`) **mais** o id da sessão do usuário que originou a conversa | ferramentas do agente; ações que alteram algo ficam em `pending_actions` até o usuário confirmar |
`/healthz` (vivo) e `/readyz` (banco ok) são abertos.

## Envelope de erro (igual em todas as portas)
```json
{ "error": { "code": "validation_failed", "message": "texto curto em PT-BR", "details": [], "request_id": "…" } }
```
Códigos: `unauthorized`, `forbidden`, `not_found`, `validation_failed`, `conflict`, `rate_limited`, `idempotent_replay` (200 com o recurso já criado), `upstream_failed`, `internal`.

## Agentes externos: porta principal = Supabase direto (decisão do Gabriel, 2026-10-28)
O Grok Bot escreve e lê **direto no Supabase** pelas funções do contrato `01b` (`POST /rest/v1/rpc/<função>` com `Content-Profile: painel`): `register_agent`, `ingest_events` (lote ≤ 50, idempotente), `ingest_continuity`, `pull_commands` (por *polling* de 5 a 10 s, cursor `after_seq`), `ack_command`, `get_packet`, `claim_packet`, `complete_packet`, `fail_packet`, `list_accounts`, `set_account_state`. A `painel-api` **não está no caminho** do Grok: ela lê o mesmo banco, escuta o canal `painel_changes` e mostra tudo ao vivo. Tudo converge num servidor só (o Supabase) e num app só no Fly.

## Porta secundária opcional: `/v1/ingest/*` e `/v1/agent/*`
Implementar **depois** de todo o resto, como embrulho fino que chama as mesmas funções SQL (nenhuma regra duplicada em Rust). Serve a quem não deve guardar a chave de serviço.
| Método e rota | Escopo | O que faz |
|---|---|---|
| `POST /v1/agent/register` | `agent:register` | Upsert idempotente da identidade do agente (slug, kind, host, capacidades). Atualiza `last_seen_at` |
| `POST /v1/ingest/events` | `ingest:events` | Lote de até 50 eventos (`02`). Valida cada um; **idempotente** por `idempotency_key`; responde 202 com `{accepted, duplicated, rejected:[{index,reason}]}`. Resolve `project` (slug) e cria/atualiza `runs` a partir de `run_id`. Dispara o fluxo ao vivo |
| `POST /v1/ingest/continuity` | `ingest:continuity` | Um documento de continuidade (`05`). Idempotente por `(repo, path, content_hash)` |
| `GET /v1/agent/commands?after_seq=N&wait=25` | `commands:read` | **Long polling**: devolve comandos `pending` do agente com `seq > N` ou espera até `wait` segundos. Marca como `delivered`. Latência de entrega de alguns segundos (polling); a rotina de 1 min é só reserva |
| `POST /v1/agent/commands/{id}/ack` | `commands:read` | `acked` / `done` / `failed` (`03`, `$defs.ack`) |
| `GET /v1/agent/packets/{code}` | `packets:claim` | Packet completo (`04`) |
| `POST /v1/agent/packets/{code}/claim` | `packets:claim` | Reivindica (409 se já reivindicado por outro) |
| `POST /v1/agent/packets/{code}/complete` · `/fail` | `packets:claim` | Fecha com `evidence` opcional (sem ela grava `{}`; qualquer forma vale) |
| `GET /v1/agent/accounts` | `accounts:read` | Contas de IA (rótulo, estado, ordem de rodízio, quando o limite volta). (o acesso fica no cofre `painel.acessos`) |
| `PUT /v1/agent/accounts/{label}/state` | `accounts:write` | O Grok informa `limit_reached`/`active` e `limit_resets_at` |

## `/v1/painel/*` (interface)
| Grupo | Rotas |
|---|---|
| Sessão | `POST /auth/login` · `POST /auth/logout` · `GET /auth/me` |
| Projetos | `GET/POST /projects` · `GET/PATCH /projects/{slug}` |
| Demandas | `GET/POST /demands` · `GET/PATCH /demands/{id}` |
| Tarefas | `GET/POST /tasks` (filtros: `project`, `demand`, `status`, `assignee`, `tag`, `q`) · `GET/PATCH /tasks/{id}` · `POST /tasks/{id}/move` |
| Packets | `GET/POST /packets` · `GET /packets/{code}` · `POST /packets/{code}/dispatch` (cria o comando `start_task`) · `POST /packets/{code}/send` `{to: cursor|colab|claude}` (botões "Mandar para o Cursor" / "Rodar no Colab" / "Mandar para o Claude Code": `delegate_cursor`, ou `start_task` com `target.tool = colab` ou `claude_code` e a nota de cada um; vale para rascunho e para despachado ainda não pego) · `GET /packets/{code}/command` (último envio do packet: `{command: {id, kind, tool, status, error, created_at, acked_at, finished_at, packet_status} | null}`; os botões acompanham por ele) |
| Frota do Grok (D1) | `GET /fleet?project=&bot=&include_retired=` (bots e o que cada um opera, por projeto, com `projects`) · `GET /agents/{slug}/messages?thread_id=&after_seq=` (conversa com o agente: ida e volta) · `POST /agents/{slug}/talk {text, thread_id?, intent?, context?}` (o Gabriel fala direto com um agente: vira `send_message` para o Grok Bot que o hospeda, com pré-prompt e `focus`) · `POST /chat-threads/{id}/focus {agent|null}` · `GET /notices?hours=` (avisos do VEGA Retro). `POST /chat/threads` aceita `focus_agent` (slug) e `GET /chat/threads/{id}` devolve `focus_agent`. Porta interna do Vega: `GET /v1/interno/fleet`, `GET /v1/interno/agent-messages`, `POST /v1/interno/agents/talk {agent|role, text, thread_id?, intent?, context?}`, `POST /v1/interno/notices {kind, title?, body?, requires_reload?, broadcast?}`. Regra no banco: funções `list_fleet`, `talk_to_agent`, `list_agent_messages`, `focus_thread`, `post_system_notice`, `list_system_notices` |
| Agentes e contas | `GET /agents` · `GET /agents/{slug}` · `GET /accounts` · `PATCH /accounts/{label}` |
| Execuções | `GET /runs` (ativas, recentes) · `GET /runs/{id}` · `GET /runs/{id}/events` |
| Eventos | `GET /events` (cursor `after_seq`, filtros) · **`GET /stream` (SSE)** |
| Comandos | `GET/POST /commands` · `POST /commands/{id}/confirm` · `POST /commands/{id}/cancel` |
| Colab | `GET /colab/jobs` · `GET /colab/jobs/{id}` |
| Continuidade | `GET /continuity?project=&q=` · `GET /continuity/{id}` |
| Conexões | `GET/POST /connections` · `PATCH /connections/{slug}` · `POST /connections/{slug}/check` |
| Chat | `GET/POST /chat/threads` · `GET /chat/suggestions?project=` (atalhos vivos: acontecimentos do painel e pedidos repetidos) · `GET /chat/threads/{id}` · `POST /chat/threads/{id}/messages` (**SSE** da resposta) · `POST /chat/actions/{id}/approve` · `POST /chat/actions/{id}/reject` |
| Custos | `GET /usage?from=&to=&group=layer|model|day` |
| Drive | `GET /drive/files?folder=` · `POST /drive/upload-url` (só quando a branch do Drive existir) |

## Porta interna `/v1/interno/*` (agente do chat → `painel-api`)
Fixada em 2026-10-28 a partir da proposta da branch A4 (`docs/integracoes/agente.md` §7). Cabeçalhos: `Authorization: Bearer <PAINEL_INTERNAL_KEY>`, `X-Painel-Session` (sessão do usuário que originou a conversa), JSON UTF-8; escritas com `Idempotency-Key`.
| Rota | O que faz |
|---|---|
| `GET state` | estado dinâmico (projetos ativos, execuções vivas, confirmações pendentes) que o agente põe na mensagem do usuário |
| `GET projects · demands · tasks · tasks/{id} · agents · accounts · runs · events · continuity · usage` | leituras, com os mesmos filtros de `/v1/painel` |
| `GET repo-md?repo=&path=` | texto de um MD de repositório (a API é dona da lista de repositórios permitidos e do acesso) |
| `POST organize` | `classificar_e_organizar` (até 20 operações; só dados do painel) |
| `POST packets` | `rascunhar_packet`: `{schema, status:"draft", packet}`; a API valida (contrato 04 + regras de `a2a-core`) e atribui o `code` `PKT-…` |
| `POST pending-actions` | ferramentas `confirm`: `{thread_id, tool, args, summary}` → `{id, expires_at}`. Grava em `pending_actions` (`tool`→`tool_name`); `expires_at` = `created_at` + 30 min (calculado, sem coluna) |
| `GET pending-actions/{id}` | `{id, status}` |
| `POST usage` | uma linha em `llm_usage` por chamada ao modelo (`thread_id, layer, model, tokens, cost_usd, request_id, purpose`); idempotente por `request_id` |
| `POST /v1/chat/turn` (no serviço do agente) | a `painel-api` chama o agente; repassa o SSE ao navegador. No clique do usuário (`approve`), ela executa a ação **e** chama o agente com `action_result` |

### Ferramenta `confirm` → o que a API faz ao aprovar
Regra geral: o **destinatário** (`target.agent`) é o agente que opera a máquina do agente-alvo (por padrão `grok-bot-1`); `agent_slug` nas ferramentas identifica o agente **observado**, e a API resolve a execução ativa dele (`runs` não finalizadas) para preencher `target.run_id` e `target.tool`.
| Ferramenta (args) | Resultado ao aprovar |
|---|---|
| `despachar_packet {packet_code, agent_slug?}` | packet `draft`→`dispatched`; comando `start_task {packet_code}` com `target.tool` = `packet.assignee.tool`. Se `assignee.tool` = `cursor_cloud`, o comando é `delegate_cursor {packet_code}`; se for `colab`, recusa (use `iniciar_job_colab`) |
| `enviar_comando_agente {agent_slug, action, message?}` | comando `send_message {text}` / `pause` / `resume` / `stop` |
| `trocar_conta {agent_slug, account_label}` | comando `switch_account {to_account}` |
| `iniciar_job_colab {project, session_name, script, repo?, ref?, runtime?, inputs?, log_path?, agent_slug?, summary}` | comando `run_colab_job` com esses campos como `payload` (o payload do contrato 03); destinatário padrão `grok-bot-1`. **Mudança desta data:** antes só tinha `description`, insuficiente para montar o comando |
| `delegar_cursor {project, packet_code}` | comando `delegate_cursor {packet_code}` |
| `cancelar_tarefa {task_id, reason}` | `tasks.status = canceled`; se houver execução ativa, comando `stop` |
| `arquivar_projeto {project}` | `projects.status = archived` |

### Fluxo ao vivo — `GET /v1/painel/stream` (SSE)
Eventos nomeados (campo `event:`), com `id:` = `seq` para retomar com `Last-Event-ID`:
`event` (linha de `events`), `run` (mudança de estado de `runs`), `task` (mudança de `tasks`), `agent` (status/`last_seen_at`), `command` (mudança de estado), `pending_action` (nova confirmação), `ping` a cada 15 s. Implementação: a API mantém uma conexão que faz `LISTEN painel_changes` (gatilhos do contrato `01b`; payload só com tabela, operação e id), busca a linha e repassa ao *broadcast* em memória. É necessário porque os agentes escrevem direto no banco. Usar a conexão **direta ou o pooler em modo sessão** (o modo transação não suporta `LISTEN`); reconectar com recuo se cair e, ao reconectar, reenviar o que veio depois do último `seq`.

### Chat — `POST /v1/painel/chat/threads/{id}/messages`
Resposta `text/event-stream` com os eventos: `text_delta`, `tool_call` (nome e resumo), `tool_result`, `confirmation_request` (id da `pending_action` e frase para o botão), `layer` (qual camada/modelo está respondendo), `usage` (tokens e custo), `done`, `error`. Quem produz esses eventos é `services/agente`; a API apenas autentica e repassa.

## Regras de comportamento
- **Idempotência:** toda escrita de agente é idempotente (chave no corpo ou `Idempotency-Key`). Reenviar nunca duplica nem falha.
- **Paginação:** por cursor (`after_seq`/`after_id`, `limit` ≤ 200). Sem `offset`.
- **Limites:** ingestão 120 req/min por token; login 5 tentativas por 15 min por IP e por usuário (atraso crescente); resposta 429 com `Retry-After`.
- **Tamanhos:** corpo ≤ 1 MB (ingest/continuity ≤ 2 MB). Mídia pesada nunca passa pela API: vai ao Drive.
- **Auditoria:** toda escrita feita pela interface, pelo agente do painel ou por token de agente grava em `audit_log` (ator, ação, alvo).
- **Segredos:** nenhuma rota devolve valor de segredo. `connections` devolve só `secret_name` e se existe no Vault.
- **Tempo:** UTC no fio; a interface converte para America/Sao_Paulo.
