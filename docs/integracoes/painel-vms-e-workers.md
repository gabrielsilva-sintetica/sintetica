# Contrato: páginas "VMs" e "Workers" (e métricas de velocidade)

> Para o front (Antigravity e o chat do front) e para os bots que gravam os dados. Backend no ar desde 2026-10-30 (branch `claude/metricas-velocidade`). Tudo calculado no banco; a API só repassa. Campo sem dado **não vem** (o JSON sai sem nulos, exceto nas métricas, onde `null` quer dizer "sem amostra"). Nunca inventar valor na tela.

## 1. Rotas
| Rota | Para quê | Filtros |
|---|---|---|
| `GET /v1/painel/compute` | VMs, sessões do Colab e Workers numa chamada | `kind=vms` ou `kind=workers` (sem = tudo), `project=<slug>`, `include_retired=true` |
| `GET /v1/painel/metrics/speed` | métricas de velocidade (página inicial) | `days=1..90` (padrão 7) |
| `GET /v1/interno/compute`, `GET /v1/interno/metrics/speed` | as mesmas, para o Vega | iguais |

Pelo BFF do Next.js: o mesmo caminho depois de `/api/painel/` (como as outras rotas do painel). Valor inválido em `kind` ou `days` → 422.

Origem no banco: `painel.list_compute(p)` e `painel.metricas_de_velocidade(dias)` (migrations `20261030060000_painel_vms_e_workers` e `20261030040000_painel_metricas_velocidade`). O Grok lê as mesmas por RPC (`a2a metricas`, `a2a frota`).

## 2. `GET compute` → `{ generated_at, vms: [...], colab_sessions: [...], workers: [...] }`

### 2.1 `vms[]`: máquinas que executam código
Entram os agentes da frota com `kind` em `cloud_vm` (a máquina do Grok), `cursor_cloud` (Cloud Agent do Cursor, inclusive o chat do Origin), `colab` (VM do Colab) e `terminal` (CLI local, como o `agent` do Cursor numa worktree). Ordem: ativos primeiro, depois pelo `last_seen_at` mais recente.

| Campo | Tipo | O que é |
|---|---|---|
| `slug`, `name` | texto | identificador e nome real (o que a ferramenta deu; o hostname, para máquina) |
| `kind` | `cloud_vm` \| `cursor_cloud` \| `colab` \| `terminal` | tipo (a logo da ferramenta sai daqui e de `provider`) |
| `provider` | `xai` \| `cursor` \| `google` \| … | dono da máquina |
| `via` | `grok` \| `api` \| `navegador` \| `cli` \| `origin` \| `colab` | como a máquina foi acionada. `origin` = chat do Origin do Cursor (página do repositório) |
| `status` | `online` \| `idle` \| `busy` \| `offline` \| `error` | estado agora |
| `last_seen_at`, `retired_at` | ISO 8601 | último sinal; aposentado (só com `include_retired=true`) |
| `external_ref`, `link` | texto | id real (`bc-…`, hostname, sessão) e link clicável quando for URL |
| `host` | texto | onde roda (ex.: `grok-bot-vm-418548245`) |
| `machine`, `gpu` | texto | máquina e GPU, quando o bot souber (ex.: `"Debian 13, 8 vCPU, 15 GiB"`, `"T4"`) |
| `repo`, `branch` | texto | repositório (no Origin: `sintetica/sintetica`) e branch em uso (da última execução ou do registro) |
| `account_label` | texto | rótulo da conta (o acesso fica no cofre do painel) |
| `parent` | `{slug, name, role}` | bot que opera a máquina |
| `project` | `{slug, name}` | projeto (planeta) |
| `last_run` | `{id, tool, state, summary, branch, started_at, ended_at, last_event_at, duration_min}` | última execução |

Exemplo real (CLI local do Cursor que fez a branch `cursor/teste-frota-cli`, já aposentada):
```json
{ "slug": "painel-a2a-testes-frota--terminal--teste-frota-cli-agent-p", "name": "teste-frota-cli (agent -p)",
  "kind": "terminal", "surface": "cli", "via": "cli", "status": "offline",
  "external_ref": "e59639a5-82ac-4aa3-968a-6356bc8eab7d",
  "parent": { "slug": "painel-a2a-testes-frota", "name": "Testes da frota", "role": "task_bot" },
  "project": { "slug": "painel-a2a", "name": "Painel A2A" },
  "last_seen_at": "2026-10-30T01:44:05Z", "retired_at": "2026-10-30T01:44:05Z" }
```
Exemplo do chat do Origin (formato que o bot grava daqui em diante):
```json
{ "name": "Pastas da raiz", "kind": "cursor_cloud", "provider": "cursor", "surface": "browser", "via": "origin",
  "status": "busy", "repo": "sintetica/sintetica", "link": "https://cursor.com/agents/bc-…",
  "parent": { "slug": "painel-a2a-testes-frota", "name": "Testes da frota", "role": "task_bot" } }
```

### 2.2 `colab_sessions[]`: a última execução de cada sessão do Colab
| Campo | O que é |
|---|---|
| `session_name`, `runtime` | nome da sessão e ambiente (`cpu`, `gpu-t4`…) |
| `gpu` | o runtime, quando for GPU/TPU |
| `state` | `queued` \| `running` \| `succeeded` \| `failed` \| `canceled` |
| `cu_used` | unidades de computação gastas |
| `started_at`, `ended_at`, `duration_min` | tempo |
| `repo_log_path`, `requested_by`, `project` | log no repositório, bot que pediu, projeto |

Exemplo real:
```json
{ "session_name": "b4-teste-github", "runtime": "cpu", "state": "succeeded", "started_at": "2026-10-28T15:04:22Z",
  "ended_at": "2026-10-28T15:04:31Z", "duration_min": 0.2, "repo_log_path": "logs/colab/b4-teste-github/log.md",
  "project": { "slug": "painel-a2a", "name": "Painel A2A" } }
```

### 2.3 `workers[]`: chats em guias de navegador
Entram `claude_web`, `chatgpt_web`, `gemini_web`, `grok_web`, `deepseek_web` (DeepSeek, provedor `deepseek`, desde 2026-10-30) e qualquer agente com `surface = browser` que não seja máquina (ex.: o navegador embutido de um agente).

| Campo | O que é |
|---|---|
| `slug`, `name`, `kind`, `provider` | identificador, título real do chat, ferramenta |
| `status`, `last_seen_at`, `retired_at` | estado |
| `browser` | navegador (o que o bot gravou, ex.: `"Chrome do Grok"`, `"navegador embutido do Claude"`; sem isso e com bot pai do Grok, `"navegador do Grok"`) |
| `host` | máquina do navegador (do registro ou do bot pai) |
| `tab_url` | URL da guia ou do chat, quando for link |
| `external_ref`, `account_label` | ref real e rótulo da conta |
| `parent`, `project` | bot pai e projeto |
| `last_message` | `{direction, text, at}`: última troca da conversa focada |

Exemplo real (agente antigo, ainda sem guia registrada):
```json
{ "slug": "gpt-1", "name": "Chat de texto e análise", "kind": "gpt", "provider": "openai", "status": "offline",
  "browser": "navegador do Grok", "parent": { "slug": "grok-task-giver", "name": "Task Giver", "role": "task_giver" } }
```

## 3. `GET metrics/speed?days=7`
```json
{ "window_days": 7, "generated_at": "…",
  "tasks":   { "delivered": 14, "lead_time_p50_min": 0.0, "lead_time_p90_min": 0.0, "cycle_time_p50_min": null,
               "cycle_time_p90_min": null, "in_progress": 7,
               "per_day": [{ "day": "2026-10-29", "delivered": 3, "lead_time_p50_min": 12.5 }] },
  "runs":    { "finished": 1, "errored": 0, "active_now": 3, "duration_p50_min": 297.1, "duration_p90_min": 297.1,
               "per_tool": [{ "tool": "colab", "finished": 1, "errored": 0, "duration_p50_min": 297.1, "duration_p90_min": 297.1 }] },
  "packets": { "completed": 1, "failed": 0, "dispatch_to_claim_p50_min": 708.7, "claim_to_done_p50_min": 4.6, "total_p50_min": 713.3 },
  "demands": { "delivered": 0, "open": 3, "lead_time_p50_min": null, "lead_time_p90_min": null },
  "per_project": [{ "slug": "k2con", "name": "K2CON", "delivered": 3, "lead_time_p50_min": 0.0, "active_runs": 1, "finished_runs": 0 }] }
```
(números reais da produção em 2026-10-30; `per_day` traz os 7 dias, com zero onde não houve entrega).
- **Lead time** da tarefa: criada → entregue (`status = done`). **Cycle time**: iniciada → entregue. **Demanda**: criada → última tarefa entregue dela.
- **Tarefa importada** (concluída sem `started_at`, com menos de 1 min entre criada e concluída) não é entrega: fica fora de `delivered`, do lead time, do cycle time, do `per_day` e do `per_project`, e é contada em `tasks.imported`. Com o Grok gravando o horário real (`a2a tempo`), as entregas passam a medir trabalho de verdade.
- Dias no fuso de Brasília.
- `runs.active_now` segue a regra do "ao vivo" do painel: execução aberta com sinal nas últimas 12 h. As abertas há mais tempo sem sinal vêm em `runs.stale_open`; mostre como "esquecidas", não como ativas.

## 4. O que cada bot grava (para as páginas terem dado)
`a2a bot agente upsert … --metadados '{...}'` (CLI 1.4.0):
- **VM / máquina:** `{"machine":"Debian 13, 8 vCPU, 15 GiB","gpu":"T4","host":"<hostname>"}`.
- **Cursor:** `{"via":"api|navegador|cli|origin","repo":"<dono/repo>","branch":"cursor/…"}`. No Origin, `--onde browser` e `via: origin`.
- **Worker (chat no navegador):** `a2a worker upsert --tipo chatgpt_web --nome "<título do chat>" --url <guia> --navegador "<navegador>" --host <máquina>` (função `painel.upsert_worker`).
  - O comandante pode ser qualquer agente: um Grok Bot (padrão: o slug do terminal) ou uma sessão do Claude Code. Quem ainda não existe se apresenta com `commander_kind` e `commander_name` (RPC) ou `--tipo-do-comandante` e `--nome-do-comandante` (CLI).
  - Exemplo real: a sessão `claude-code-testes-da-frota` registrou a guia do Grok aberta no navegador embutido do Claude (`browser`: "navegador embutido do Claude (app desktop)", `host`: "PC do Gabriel").
  - Sem `browser` gravado, o navegador sai do comandante: "navegador do Grok", "navegador do Claude" ou "navegador do Antigravity".
  - Mensagem a um worker vai ao Grok Bot acima dele; sem Grok Bot na linha, ao Task Giver.
- **Tempo real:** `a2a tempo --tarefa <slug> --projeto <slug> --inicio <ISO> --fim <ISO>` (ou `--packet`, ou `--execucao`), sempre que o evento não tiver saído na hora.

## Conexões
`docs/integracoes/cursor.md` (caminhos do Cursor e Origin), `agentes/grokbot/frota/00_METODO_DA_FROTA.md`, `services/painel-api/src/rotas/frota.rs` e `metricas.rs`, testes `services/painel-api/tests/frota.rs` (`vms_e_workers_da_frota`) e `metricas.rs`.
