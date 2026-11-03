# Registro permanente de tarefas e troca de contas (contrato, 03/11/2026)

> Pedido do Gabriel em 03/11/2026 (a conta principal do Grok acabou os créditos e renova dia 5): reconfigurar os Grok Bots numa **conta secundária**, e o **Atlas** passar a gatilhar sozinho a troca de contas de qualquer camada, sem perder o que estava em andamento. Este MD é o contrato entre as frentes; nada aqui é regra nova: é o desenho do que ele pediu. Ajuste só com motivo e registre em `docs/memorias/`.

## 1. O que o Gabriel pediu (frases dele resumidas)
1. Reconfigurar por inteiro os 4 Grok Bots diretores + a Cobaia e ligá-los ao painel como **"conta secundária dos Grok Bots"** (a conta secundária já está logada no navegador).
2. Uma rotina **diária, uma vez por dia**: os Grok Bots salvam as memórias relevantes das últimas 24 h de execução num **MD no repositório**. O Atlas lê esse MD.
3. O **Atlas** gatilha as trocas: ao haver aviso de indisponibilidade de créditos, muda no painel **de onde vêm os dados** (máquinas Grok principais x secundárias, todas configuradas iguais, identificadas no Supabase), lê o MD de memórias, atualiza as máquinas do outro grupo e cria os chats necessários conforme os projetos que estavam em execução e rastreados pelas máquinas do Grok. Tudo segue "como se nada tivesse acontecido".
4. Trocas de conta dos **Gerentes** (Claude Code, Antigravity): se o Vega e o Atlas mandarem certo as regras de execução, eles já salvam MDs de continuidade nos repositórios de cada projeto; o Atlas só manda continuar nos Grok ou na VPS.
5. **Workers:** tarefa de salvar os links dos chats de Workers em ação, para a próxima máquina (Grok ou VPS) continuar os exatos mesmos chats. Ligar ao registro da tarefa em andamento e da máquina do Grok (IDs ligados sempre que possível para a leitura dinâmica do Atlas).
6. **VMs do Colab:** registro e garantia de não desligamento até o fim da tarefa (como já é ensinado).
7. O Atlas **cria e atualiza o tempo inteiro** o registro de cada tarefa (em andamento, finalizadas, paradas em algum ponto), com **dados permanentes**, e uma rotina diária lê a base e, ao fim de cada dia, **exclui as finalizadas** e registra a exclusão numa tabela de auditoria (o que excluiu, quando, em que horário, quantos registros, de quais projetos).

## 2. Desenho (usa o que já existe; só cria o que falta)
Já existem: `painel.agents` (tem `account_label`, `camada`, `host`, `metadata`, `external_ref`), `painel.ai_accounts` (`label`, `state`, `limit_resets_at`, `failover_order`; contas `grok-1`, `grok-2`, `cursor-1`, `cursor-2`, `claude-max-*`), `painel.tasks`, `painel.runs`, `painel.colab_jobs`, `painel.vps_pedidos`.

### 2.1 Grupos de máquinas Grok (principal x secundária)
- Cada Grok Bot (Grok Machine, Task Giver, VEGA Chat, VEGA Retro e a Cobaia) existe **duas vezes**, uma por conta, com slugs diferentes e `metadata.grupo = 'principal' | 'secundaria'` e `account_label` da conta. **Definido pelo Gabriel em 03/11 ("A conta que acabou créditos é a Grok 1"): grupo principal = `grok-1` (sem créditos até renovar em 05/11); grupo secundário = `grok-2` (a conta logada no navegador).** Convenção de slug do grupo secundário: sufixo `-b` (`grok-machine-b`, `grok-task-giver-b`, `grok-vega-chat-b`, `grok-vega-retro-b`, `grok-bot-1-b`). Todos configurados iguais.
- **Conta ativa por camada:** `painel.contas_ativas` (uma linha por `camada` e `provider`): `camada`, `provider`, `conta_ativa` (label em `ai_accounts`), `grupo_ativo` (`principal`|`secundaria`, só para o Grok), `motivo`, `trocada_em`, `trocada_por`. O painel e os Grok Bots leem aqui de onde vêm os dados e quem está valendo.
- Gatilho: `painel.ai_accounts.state` muda para limite/indisponível (ou o Grok registra o aviso de créditos via `a2a`): o Atlas troca. `painel.trocar_conta(p jsonb)` grava a troca em `contas_ativas`, marca a conta antiga com `limit_resets_at` e escreve a auditoria.

### 2.2 Registro permanente de tarefas
`painel.registro_tarefas` (nova): `id`, `task_id` (opcional, FK `tasks`), `projeto` (slug), `titulo`, `estado` (`em_andamento` | `parada` | `finalizada`), `camada` (diretor, gerente, worker, industria), `agente_slug`, `maquina` (host), `conta_label`, `grupo` (`principal`|`secundaria`|null), `run_id` (FK `runs`, opcional), `colab_job_id` (FK `colab_jobs`, opcional), `repo`, `branch`, `md_continuidade` (caminho do MD de execução/continuidade no repositório do projeto), `worker_links` (jsonb: lista de `{worker, url, titulo, conta_label, maquina}` para continuar o mesmo chat), `ultimo_ponto` (texto curto de onde parou), `criado_em`, `atualizado_em`, `finalizada_em`, `metadata`. Atualizada o tempo inteiro pelo Atlas (e pelas CLIs `a2a`); **permanente** até a limpeza diária.

### 2.3 Auditoria do Atlas
`painel.atlas_auditoria` (nova): `id`, `quando` (timestamptz), `ator` (`atlas`), `acao` (`troca_de_conta`, `limpeza_diaria`, `criacao_de_chats`, `registro`...), `alvo`, `registros` (int), `projetos` (text[]), `detalhes` (jsonb), `criado_em`. Humanos e o próprio Atlas leem aqui o que ele fez.

### 2.4 Limpeza diária
`painel.atlas_limpar_finalizadas()` roda uma vez por dia (ao fim do dia): apaga de `registro_tarefas` as `finalizada`, grava em `atlas_auditoria` (`acao = 'limpeza_diaria'`, `quando`, `registros`, `projetos`, ids resumidos). Não apaga `em_andamento` nem `parada`.

### 2.5 Memórias diárias dos Grok Bots (MD no repositório)
Uma vez por dia cada bot grava as memórias relevantes das últimas 24 h de execução em `continuidade/grok/<slug>.md` (um arquivo por bot, no repositório Sintetica; arquivo por bot para não haver conflito de edição; o Atlas lê a pasta como "o MD de memórias"). Conteúdo: projetos e tarefas em curso (com `registro_tarefas.id`), chats e links de Workers, decisões, o próximo ato. O espelho `espelho-de-mds` leva esses MDs ao painel (o Atlas lê por `ler_md_repositorio`).

### 2.6 Workers e Colab
- Cada Worker em ação grava seu link (URL do chat) em `registro_tarefas.worker_links` e em `agents.external_ref`; a próxima máquina (Grok ou VPS) reabre o mesmo chat pelo link.
- VMs do Colab: cada `colab_jobs` fica ligada ao `registro_tarefas` (`colab_job_id`); regra já ensinada: não desligar até o fim da tarefa; o Atlas confere o estado antes de qualquer troca.

## 3. Frentes (uma sessão cada)
1. **Supabase** (migration, RPCs, testes): `contas_ativas`, `registro_tarefas`, `atlas_auditoria`, `trocar_conta`, `atlas_limpar_finalizadas`, funções de leitura e gravação para o Atlas e para a `a2a`, visões para o painel. Push imediato da migration.
2. **Atlas** (troca de contas e registro): ferramentas e rotina do Atlas em `services/agente/src/atlas/`: manter `registro_tarefas`, detectar indisponibilidade, trocar, ler os MDs, atualizar as máquinas do outro grupo, criar os chats, rodar a limpeza diária.
3. **Grok Bots na conta secundária:** reconfigurar os 5 bots, registrá-los no painel como grupo secundário, rotina diária de memórias, CLI `a2a` com `grupo` e aviso de créditos.
4. **Workers e Colab:** gravar links dos Workers e ligar as VMs do Colab ao registro; ensino aos bots (instruções) e teste.

## 4. Retorno do grupo antigo e notificações (pedido do Gabriel, 03/11/2026)
Quando a conta que estava sem créditos renova (grok-1, `limit_resets_at` = 05/11 00:00 de Brasília), o Atlas, em código (`services/agente/src/atlas/retorno-do-grupo.ts`, rotina de 5 min), conduz o grupo antigo de volta **sem mexer no grupo ativo**:
1. **E1:** manda a cada bot do grupo (comando na fila, a CLI `a2a` que ele já tem) a atualização com o programa novo (CLI 1.17, ouvinte que também envia, `--so-local`) e o fluxo novo, com a lista de MDs (método da frota, rotina diária de memórias, README da CLI, este contrato, o mapa das conexões, processo/08) e o prompt dele; ao Grok Machine pede também o ouvinte e a troca dos prompts dos bots no Grok.
2. **E2** (quando o Grok Machine confirma a E1): pede que confira o webhook de cada rotina dos centrais e envie ao cofre (`a2a acesso gravar --rotulo webhook-ciclo-<slug>`) só o que mudou ou faltar, respondendo `mantido`, `enviado` ou `sem_chave` no ack. A chave nunca vai a chat nem a log.
3. **Fim:** confere o cofre (`painel.acesso_rotulos`: só rótulo e data), marca a conta de volta como ativa, fecha o registro `retorno-<conta>-<data>` e grava uma notificação informativa.
4. **Passo manual = notificação URGENTE** em `painel.notificacoes` (tela `/notificacoes` e faixa vermelha no topo do painel): o grupo não confirmou em 3 h (créditos, login, `.env`) ou falta webhook com chave visível depois de 2 h. Cada notificação traz os passos exatos e se resolve sozinha quando a condição some.
Estado de cada etapa: `atlas_auditoria` (`retorno_grupo_e1`, `_e2`, `_concluido`, alvo `<conta>@<renovação>`). Ensaio sem enviar nada: `POST /rotinas/retorno?seco=1&forcar=1&conta=grok-1` no Atlas (bearer do MCP).
