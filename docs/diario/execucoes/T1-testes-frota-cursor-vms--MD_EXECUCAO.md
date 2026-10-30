# T1 — Testes da frota: Cursor Cloud, Origin, VMs e nomes (MD de Execução)

> **RETOMADA:** branch `claude/testes-frota-cursor-vms-509970` (worktree `.claude/worktrees/testes-frota-cursor-vms-509970`), base `main` em `b5c419e`. Conversa de teste no painel: "Testes da frota: Cursor Cloud, Origin e VMs" (`2e9fae59-b83d-4822-b79d-fb522d2465fe`, projeto `painel-a2a`). Bot de tarefa do teste: `painel-a2a-testes-frota` ("Testes da frota", criado pelo Task Giver).
> **Responsável:** Claude Code (sessão filha do chat "Painel | Clientes e CRM"). **Data:** 2026-10-30 (madrugada, BRT 29/10 à noite).
> **Não tocar:** front da galáxia (`apps/painel/features/agentes/frota/**`, `apps/painel/components/pecas/**`, `apps/painel/public/painel/galaxia/**`, `scripts/pecas/**`).

## Pedido do Gabriel (palavras dele)
"cria outro chat de outra branch, executando testes de funcionamento e conexão no Cloud Cursor, na conexão de Origin do Cursor (para descobrir se isso vira mais uma frente de terceirização de repositório junto com o Cloud Cursor), testes na conexão e compreensão de uso das VMs, testes das nomeações inteligentes, etc; teste da conexão disso tudo sempre através dos Bots do Grok já sendo criados através dos 4 Bots principais (já enviei os arquivos de cada um) claro, corrigir tudo que precisar; assim, quando o frontend acabar tudo realmente funciona no merge".
No meio: "o Grok-Bot-1 ... muda o nome dele no fluxo para Cobaia" e "não é pra ficar mandando coisa o tempo todo pro Grok-Bot-1 ... pode continuar sendo failsafe e cobaia de testes, mas não deve mais ser o principal".

## Tópicos
| # | Tópico | Estado |
|---|---|---|
| 1 | Fluxo real: Gabriel → Vega (conversa nova) → VEGA Chat, Grok Machine e Task Giver | feito: o Vega mandou os 3 pedidos (comandos 25, 26, 27) |
| 2 | Os centrais não escutavam | **corrigido**: nenhum tinha rotina no Grok (Task Giver e VEGA Chat perguntaram "quer a rotina?" e ficaram esperando). Com o OK do Gabriel, cada um criou "Ciclo A2A <slug>" a cada 5 min. Prompts 00–05 agora mandam criar a rotina sem perguntar |
| 3 | Cursor de comandos compartilhado entre bots | **corrigido** na CLI 1.3.1 (`~/.a2a/state.<slug>.json`); achado do VEGA Chat |
| 4 | Privacy Mode do Cursor | **trocado** (OK do Gabriel): estava "Share Data" na tela e "Legacy" na API; agora "Privacy Mode (no training)". `POST /v1/agents` passou a responder 201. `/v1/environments` ainda responde o erro antigo de Legacy |
| 5 | Cloud Agent pelo bot de tarefa | criado pelo bot `painel-a2a-testes-frota`: `bc-cd7ebcf1-…` "Readme repository overview", run em `ERROR` após 15 s (incidente do Cursor: "Cloud Agent Degradation" na página do agente). Registrado e aposentado na frota. **Repetir** |
| 6 | VMs | VEGA Chat respondeu (ver "VMs") |
| 7 | Nomes | **corrigido**: hífen era tratado como separador ("grok-bot-vm-…" virava "Bot-vm-…"); migration `20261030010000` |
| 8 | Cobaia | `grok-bot-1` = "Cobaia" (testes e failsafe); os 6 agentes antigos passaram ao Task Giver; aviso mandado ao chat do front |
| 9 | Origin do Cursor | em andamento (machine_job com `git ls-remote https://origin.cursor.com`) |

## VMs (resposta do VEGA Chat, com evidência)
- **Uma máquina só** para a frota inteira: `grok-bot-vm-418548245`, Debian 13, contêiner (8 vCPU, 15 GiB), o "box" que o Grok Bot (xAI) dá à conta. Persiste entre sessões (no ar desde 28/10 06:00 BRT); `/home/box` guarda logins, clones e `~/.a2a`.
- Os 4 centrais (e os bots de tarefa) **dividem a mesma máquina e o mesmo disco**; cada bot tem só o próprio desktop e navegador (um `start-desktop.sh` por bot).
- Nenhuma VM extra: Colab sem sessão ativa; Cloud Agents do Cursor sobem VM temporária própria do Cursor (fora da nossa máquina) e somem no fim.
- CLI do Cursor (`agent`) **não instalada** na máquina.
- Na frota: a máquina entra como agente `cloud_vm` (nome = hostname, ref = hostname) do bot que a usa; Cloud Agent entra como `cursor_cloud` (ref = `bc-…`).

## Histórico
- 01:05 conversa de teste criada; pedido ao Vega (custo da conversa ~US$ 1,7).
- 01:06 comandos 25–27 `pending`; centrais sem consultar a fila desde ~01:02.
- 01:13–01:16 Privacy Mode trocado; rotinas dos centrais criadas (Machine depois do login do GitHub da Áurea).
- 01:18 Task Giver e VEGA Chat responderam; bot "Testes da frota" registrado com a conversa.
- 01:20 Cloud Agent criado (201), run em ERROR (incidente do Cursor).
- 01:3x migrations `nomes_hifen`, `cobaia`, `sem_cobaia_no_fluxo` aplicadas; commit `836bc61` com push.
