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
4. Graças à chave de idempotência (`idempotency_key` em eventos e `content_hash` em continuidade), reenvios nunca duplicam dados no painel.

---

## 5. Segurança e Gestão de Segredos

- A chave `A2A_SUPABASE_KEY` reside exclusivamente nas variáveis de ambiente do computador do Grok ou no arquivo com permissão restrita `~/.a2a/env`.
- Contas de IA são referenciadas unicamente por rótulos públicos (`claude-max-1`, `claude-max-2`, etc.), nunca por credenciais ou tokens.
- O Grok Bot nunca processa dados confidenciais nos resumos nem armazena segredos em artefatos versionados.
