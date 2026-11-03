# Integração: Grok Bot & Painel A2A

> **Responsável:** Grok Bot (`grok-bot-1`)
> **Padrão de Comunicação:** Supabase PostgREST RPC Direto (Contrato 01b)
> **Canal em Tempo Real do Painel:** PostgreSQL `LISTEN painel_changes` -> SSE (`GET /v1/painel/stream`)

---

## 1. Visão Geral da Arquitetura

O **Grok Bot** atua como os olhos e as mãos do painel A2A no computador persistente compartilhado. Ele monitora execuções locais (Claude Code, Antigravity, terminais, navegadores), audita o cumprimento de regras e conecta o estado operacional ao Supabase via RPC PostgREST.

A API Rust (`painel-api`, no Fly.io) **não fica no meio do caminho da escrita do Grok**. O Grok fala diretamente com as funções do schema `painel` no Supabase utilizando a chave de serviço (`A2A_SUPABASE_KEY`), que possui privilégios de execução estritos apenas nessas funções (sem acesso às tabelas sensíveis de usuários ou sessões).

```
[ Terminais / Agentes ]
   (Claude, Antigravity, Cursor, Colab)
              │
              ▼ (observa a cada 5 min / audita / troca contas)
        [ Grok Bot ]
              │
              ▼ CLI a2a (RPC POST /rest/v1/rpc/<func>)
        [ Supabase (PostgreSQL) ]
              │
              ▼ trigger painel.notify_change() -> canal painel_changes
        [ painel-api (Rust / Fly.io) ]
              │
              ▼ Server-Sent Events (SSE: /v1/painel/stream)
     [ Painel Web (Next.js / Vercel) ]
```

---

## 1b. Frota do Grok (D1, 2026-10-29)
- Vários Grok Bots, cada um com o próprio `A2A_AGENT_SLUG`: 4 centrais (`grok-machine`, `grok-task-giver`, `grok-vega-chat`, `grok-vega-retro`), os bots de tarefa (`task_bot`, criados pelo Task Giver) e o Cobaia (`grok-bot-1`, `legacy`, bot de testes). Cada agente que um bot opera é uma linha em `painel.agents` com `parent_agent_id` = o bot, `surface`, `provider`, `project_id`, `external_ref` e `account_label`.
- Ida: `talk_to_agent` grava `send_message` para o bot que hospeda o agente, com `intent`, `focus`, `reply_to` e `context` (contrato 03). Volta: `post_agent_message` (`a2a responder`) grava em `agent_messages`, na conversa do Vega. Avisos do VEGA Retro: `post_system_notice`.
- Envio e escuta (03/11/2026, CLI 1.17.0): sem rotina de 5 min e sem webhook por padrão; o `a2a ouvinte` também ENVIA ao Supabase o que o bot soltou com `--so-local` e coleta sem modelo (máquina, bots vivos, commits, `registro_tarefas`). Ver `agentes/grokbot/cli/README.md`.
- Escuta (30/10/2026, método anterior): toda rotina "Ciclo A2A <slug>" roda a cada 5 min, e o **ouvinte da fila** (`a2a ouvinte`, CLI 1.11.0, sempre ligado na máquina do Grok) acorda o bot na hora em que o comando chega: pelo webhook da rotina no cofre do painel (`webhook-ciclo-<slug>`, só nos 4 centrais e no Cobaia) ou, para os demais bots, pelo webhook do diretor, que repassa. A função de banco `peek_commands` só lê a fila. Entrega medida: 10 a 20 s (antes, mediana de 97 s). Detalhes em `agentes/grokbot/frota/00_METODO_DA_FROTA.md`, seção "Escuta".
- Método e prompts: `agentes/grokbot/frota/`. CLI: `a2a bot`, `frota`, `responder`, `conversa`, `falar`, `aviso`, `avisos` (v1.3.0). Lado do Vega: `services/agente/instrucoes/FROTA_DO_GROK.md`.

## 2. Mapeamento das Rotinas: O que Grava e Onde Aparece na Interface

| Rotina | Função RPC Chamada | Tabelas Afetadas | Onde e Como Aparece no Painel Web |
|---|---|---|---|
| **Observar** (`observar.md`) | `painel.ingest_event` / `ingest_events` | `painel.events`, `painel.runs`, `painel.tasks`, `painel.agents` | • **Card de Execução ao Vivo:** percentual (0-100%), etapa atual, arquivos tocados e ferramenta.<br>• **Quadro Kanban de Tarefas:** a tarefa muda de status para `running` e a barra de progresso atualiza.<br>• **Status de Agentes:** indicador verde/âmbar (`busy`/`online`) com `last_seen_at`.<br>• **Feed de Eventos ao Vivo (SSE):** linha do tempo atualizada em tempo real. |
| **Comandos** (`comandos.md`) | `painel.pull_commands`, `painel.ack_command` | `painel.commands`, `painel.agents` | • **Gaveta de Comandos / Chat:** feedback visual da entrega do comando (`pending` -> `delivered` -> `acked` -> `done`/`failed`).<br>• Se falhar, exibe o balão vermelho de erro retornado pelo agente. |
| **Auditar** (`auditar.md`) | `painel.ingest_event` (tipo `audit_finding`) | `painel.events`, `painel.runs` | • **Badge de Auditoria no Card da Run:** verde (`ok`), amarelo (`atenção`) ou vermelho pulsante (`falha`).<br>• **Aba de Auditoria e Qualidade:** lista de desvios (ex.: violação de `do_not_touch`, commits precoces, segredos detectados).<br>• Se severidade for `critical`, exibe banner de alerta no topo do painel. |
| **Continuidade** (`continuidade.md`) | `painel.ingest_continuity` | `painel.continuity_docs` | • **Tela de Continuidade e Sessões:** listagem de snapshots de sessões ordenados por data.<br>• Botão de visualização do Markdown renderizado com resumo estruturado, decisões e botão de cópia do "Próximo Ato" para o Gabriel. |
| **Rodízio de Contas** (`rodizio_contas.md`) | `painel.set_account_state`, `painel.list_accounts`, `ingest_event` | `painel.ai_accounts`, `painel.events`, `painel.runs` | • **Tabela de Contas de IA:** badge da conta esgotada muda para `Limite Atingido` com contador regressivo até `limit_resets_at`.<br>• A conta reserva assumida muda para badge verde `Ativa`.<br>• No card da run, o rótulo da conta é atualizado (ex.: de `claude-max-1` para `claude-max-2`). |
| **Ciclo de Packets** | `get_packet`, `claim_packet`, `complete_packet`, `fail_packet` | `painel.packets`, `painel.tasks` | • **Detalhe do Task Packet:** status do pacote transiciona de `dispatched` -> `claimed` -> `completed`/`failed`.<br>• Exibição das evidências de conclusão registradas pelo Grok. |

---

## 2b. Formato das chamadas RPC (corrige o contrato 01b)
As funções de um único parâmetro `jsonb` chamado `p` (`register_agent`, `ingest_event`, `ingest_events`, `ingest_continuity` e as de uso rápido) recebem o JSON embrulhado em `{"p": ...}` (objeto, ou **array** no `ingest_events`), **sem** o cabeçalho `Prefer: params=single-object`. Com o cabeçalho, o PostgREST responde `PGRST202` (404). Provado contra PostgREST real local: o `simular-sessao.mjs --real` passa os 9 passos e todos os eventos chegam ao banco. O CLI `a2a` já usa o formato certo; o servidor falso dos testes (`cli/test/mock-supabase.js`) recusa o formato antigo como o PostgREST. As funções de parâmetros nomeados (`pull_commands`, `ack_command`, `get_packet`, `claim_packet`, `complete_packet`, `fail_packet`, `list_accounts`, `set_account_state`) recebem os parâmetros soltos no corpo. Exemplos: `agentes/grokbot/exemplos/curls.md`.

## 2c. Organização e dados (uso rápido)
O Grok também organiza o trabalho e guarda dados pelo CLI, sem DDL. Guia curto: `agentes/grokbot/GUIA_BANCO_DE_DADOS.md`; referência única: `docs/integracoes/supabase-guia-de-uso.md`.

| Comando | Função RPC / API | Para quê |
|---|---|---|
| `a2a projeto upsert\|listar` | `upsert_project`, `list_projects` | projetos |
| `a2a demanda upsert\|listar` | `upsert_demand`, `list_demands` | demandas |
| `a2a tarefa upsert\|listar` | `upsert_task`, `list_tasks` | tarefas (estado, responsável, tags, progresso, `metadata`) |
| `a2a colecao criar\|listar` | `upsert_collection`, `list_collections` | "tabelas" flexíveis (`json_schema` leve opcional) |
| `a2a registro gravar\|consultar\|apagar` | `put_records`, `query_records`, `delete_record` | linhas das coleções (lote até 200; apagado lógico) |
| `a2a bucket criar\|listar\|enviar\|baixar` | Storage REST (`/storage/v1/bucket`, `/storage/v1/object/...`) | arquivos de agente em bucket **privado** (até 50 MB; mídia pesada vai para o Drive) |
| `a2a schema nova-migration "<nome>"` | script `supabase/scripts/nova-migration.mjs` | coluna ou tabela de verdade (só cria o arquivo; aplicar exige a senha do banco) |

Saída sempre em JSON. Entrada por flags, `--json`, `--arquivo` ou `--stdin`. Códigos de saída: 0 ok, 1 erro de execução, 2 entrada inválida (nada enviado), 3 Supabase fora do ar (escrita guardada na fila local), 4 algum registro recusado pela regra. A fila local (`~/.a2a/outbox`) agora também guarda as escritas de uso rápido (upserts, registros, apagar); `a2a fila reenviar` entrega. Arquivos de bucket **não** entram na fila. Essas funções só existem no Supabase (chave de serviço); a porta secundária da API (`A2A_API_URL`) ainda não as tem. **Dependem da migration `painel_uso_rapido` aplicada no remoto.**

## 3. Formato dos Eventos e Schemas

Todos os dados enviados pelo Grok Bot respeitam rigorosamente os contratos oficiais da Sintetica:
- **Eventos:** `painel/contratos/02_evento.schema.json` (`a2a.event.v1`)
- **Comandos:** `painel/contratos/03_comando.schema.json` (`a2a.command.v1`)
- **Continuidade:** `painel/contratos/05_continuidade.schema.json` (`a2a.continuity.v1`)

A validação é feita localmente pelo CLI `a2a` com a biblioteca `Ajv` antes de qualquer envio de rede, garantindo que nenhum payload corrompido atinja o banco de dados.

---

## 4. Resiliência Offline (Outbox Local)

Caso o Supabase esteja temporariamente indisponível ou ocorra interrupção de conexão de rede no computador do Grok:
1. O CLI intercepta a falha de rede (`isOffline = true`).
2. O payload validado é persistido na pasta local `~/.a2a/outbox/<tipo>_<chave>.json`.
3. Na próxima iteração de observação ou ao rodar `a2a fila reenviar`, a fila é descarregada em lote.
4. Graças à chave de idempotência (`idempotency_key` em eventos, `content_hash` em continuidade, `slug` em projeto, demanda, tarefa e coleção, `key` em registro), reenvios nunca duplicam dados no painel. Registro sem `key` pode duplicar se a primeira tentativa chegou ao banco e só a resposta se perdeu: use sempre `key`.
5. Só entra na fila quem está **fora do ar** (falha de rede, 408, 429, 502, 503, 504). Erro de regra do banco (HTTP 400, 404 ou 500 de função) **não** entra: o CLI mostra a mensagem em PT-BR e sai com erro.

---

## 5. Segurança e Gestão de Segredos

- A chave `A2A_SUPABASE_KEY` reside exclusivamente nas variáveis de ambiente do computador do Grok ou no arquivo com permissão restrita `~/.a2a/env`.
- Logins, senhas e chaves das contas ficam no cofre do painel (`a2a acesso`); nos MDs, as contas aparecem pelo rótulo (`claude-max-1`, `claude-max-2`, `claude-max-4`...).
