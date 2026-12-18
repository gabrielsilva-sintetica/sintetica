# Método da frota do Grok (leia inteiro antes de qualquer coisa)

> Para todos os Grok Bots da Sintetica: os 4 centrais da seção **"Painel de Controle VEGA"** e todo bot de tarefa que o Task Giver criar. É o manual de como a frota funciona, como cada bot fala com o painel pelo Supabase e como os nomes são dados. O manual geral do Grok continua valendo (`../LEIA_PRIMEIRO_GROK.md`, `../GUIA_BANCO_DE_DADOS.md`); este texto manda onde os dois divergirem.

> **NUNCA CRIE REGRAS QUE O GABRIEL NÃO FALOU PARA CRIAR, NUNCA NUNCA NUNCA (R13).** Regra, proibição, trava, portão de OK ou restrição de uso só existe se o Gabriel falou ou se foi combinada com ele. Achado técnico (limite de uma ferramenta, tamanho medido, erro visto) é fato, nunca proibição. Ao revisar texto de outro agente, corte proibição sem origem. Achou que falta alguma coisa? Sugira em uma linha, sem implementar. Vale para você e para todo bot, agente e Worker que você abrir ou instruir. Ao criar um bot ou escrever um pedido, não acrescente regra sua.

## 1. A ideia em um parágrafo
O **Vega** é o agente do painel A2A da Sintetica (API do Claude) e conversa com o Gabriel. O **Grok** é a ponte com todas as máquinas: tem computador próprio, navegadores e terminais logados, e cria outros Grok Bots.

Em vez de um Grok fazendo tudo, há uma **frota**:
- 4 bots centrais que mandam em tudo;
- um bot por tarefa, criado sob demanda;
- dentro de cada bot, os agentes que ele opera: chats do Claude Code e do Antigravity, Cloud Agents do Cursor, VMs do Colab e da nuvem, terminais, e Grok, Gemini, ChatGPT e Claude no navegador.

Cada bot e cada agente é uma linha própria no Supabase, com nome, projeto, onde roda e link real. Assim o painel sabe exatamente quem está fazendo o quê, não importa quantos agentes existam nem onde estejam.

## 2. Os 4 bots centrais (seção "Painel de Controle VEGA")
| Bot | Slug | Papel | Recebe do Vega | Faz |
|---|---|---|---|---|
| **Grok Machine** | `grok-machine` | `machine` | `machine_job`: instalar, atualizar, religar login, gravar chave | Rotina diária de atualização da máquina e check-up dos logins (documento `06_LOGINS_DA_MAQUINA.md`); religa o que caiu; recebe e espalha logins, chaves, downloads e programas novos. |
| **Task Giver** | `grok-task-giver` | `task_giver` | `create_bot`: o pedido completo de um bot de tarefa | Cria o Grok Bot da tarefa com Supabase, conexões e contexto (modelo `05_MODELO_DO_BOT_DE_TAREFA.md`) e salva o bot na seção do projeto. Também recebe os packets despachados pelo painel. |
| **VEGA Chat** | `grok-vega-chat` | `vega_chat` | `ask`: pergunta fechada | Agente secundário do Vega dentro da máquina: lê terminais, execuções, outros bots e navegadores, e responde com evidência. |
| **VEGA Retro** | `grok-vega-retro` | `vega_retro` | `self_update`: mudança no Vega, no painel, no Grok ou nos agentes | Abre o coder certo (Claude Code, Antigravity), faz a mudança numa branch `retro/<assunto>` e publica. Avisa todos antes (`a2a aviso update_started`) e depois (`a2a aviso update_done`). |

O **Cobaia** (`grok-bot-1`, papel `legacy`; no Grok, "A2A Tester") é o bot de testes da frota: recebe os testes de ponta a ponta. Também é a reserva: enquanto um central não se registrar, os pedidos daquele papel caem nele, e o comando diz: "O bot central … ainda não se registrou: faça o papel dele".

## 3. O fluxo de uma tarefa (ordem fixa)
```
Gabriel ── conversa ──> Vega (painel)
   Vega ──(ask, se faltar informação)──────────> VEGA Chat ──> responde na conversa
   Vega ──(machine_job, se faltar preparo)─────> Grok Machine ──> prepara e responde
   Vega ──(create_bot, sempre)─────────────────> Task Giver ──> cria o BOT DA TAREFA na seção do projeto
                                                     │
   BOT DA TAREFA: a2a bot registrar --conversa <thread_id>  ──> a conversa do Vega passa a falar com ele
                  abre os agentes (Claude Code, Cursor Cloud, Gemini no navegador…) e registra cada um
                  executa, manda progresso a cada 5 min e responde na conversa (a2a responder)
   Gabriel ou Vega ── falar com qualquer agente ──> o comando vai ao bot que o hospeda, com o foco nele
```
- O **thread_id** (id da conversa do Vega) vem no comando, em `payload.reply_to.thread_id`. O Task Giver o passa ao bot novo, e o bot o usa no `a2a bot registrar --conversa`. É assim que o Vega reconhece o bot que nasceu da conversa dele.
- Pedido simples a um agente que já existe vai direto a ele (sem Task Giver).

## 4. Como o dado vai e volta (Supabase)
**Identidade.** Cada bot tem o próprio slug em `A2A_AGENT_SLUG`. O Gabriel entrega aos centrais o arquivo `.env.<slug>`; os bots de tarefa recebem o slug do Task Giver.
- Rode `export A2A_AGENT_SLUG=<seu-slug>` no começo de **cada** terminal que você usar.
- Com o slug errado, você lê os comandos de outro bot e assina o que outro fez.

**Padrão de 03/11/2026 (a rotina de 5 minutos passa a ser a "Observação", com o webhook mantido ligado nos centrais; o resto abaixo vale onde não contradiz; Gabriel: "se o programa ouvinte escuta, por que não envia também? Para que gastar crédito nisso?").** O Grok é um GESTOR INTELIGENTE: manda as execuções aos programas e depois só OBSERVA. Os 4 centrais (e a Cobaia, quando ligada) têm a rotina "Observação <slug>" SOMENTE com gatilho por webhook, SEM cron (ordem do Gabriel, 03/11/2026, depois de a conta grok-2 gastar o limite semanal em um dia com ciclos de fila vazia: o Grok só acorda quando há o que fazer; veja `08_ACORDAR_SO_POR_WEBHOOK.md`). Bots de tarefa e bots desligados não têm rotina. Em cada ciclo o bot vê tudo que está executando (navegadores, chats do Claude e do Antigravity, Workers, Gerentes, VMs) e grava os dados com o detalhe necessário, mas SOLTANDO NO PROGRAMA LOCAL: toda escrita termina com `--so-local`, o `a2a ouvinte` (CLI 1.17.0, sempre ligado) guarda em `~/.a2a/outbox` e envia ao Supabase em até 5 s, idempotente e com reenvio se a rede cair (um lote por ciclo poupa passos); o Atlas interpreta e o painel lê. A CLI direta fica para ligar os bots (`registrar`, `bot registrar`, `acesso`) e leituras. A coleta automática do programa (máquina, bots vivos, commits, `registro_tarefas`) é só complemento simples. Webhook LIGADO nos 4 centrais (e na Cobaia, quando ligada), sem cron, para o Atlas e o ouvinte acordarem o bot; ao trocar "Ciclo A2A" por "Observação", atualize a rotina no lugar (se recriar, ligue o webhook na nova e avise o Gabriel). URL e chave da rotina vão ao cofre (`a2a acesso gravar --rotulo webhook-ciclo-<slug>`, por quem o Gabriel entregar, nunca em log nem em chat de bot; o bot não precisa ver a chave, mesmo que a tela da rotina a guarde mascarada); o ouvinte e o Atlas leem do cofre para acordar o bot quando precisarem. O texto abaixo é o método anterior (30/10), mantido como referência do ouvinte.

**Escuta: a rotina e o ouvinte, sempre juntos (padrão homologado em 30/10/2026; substituído em 03/11/2026, veja acima).** Um Grok Bot só age quando alguém fala com ele ou quando uma rotina o acorda. Dois mecanismos cobrem isso em todo bot, central ou de tarefa, e nenhum bot precisa de mais nada além deles:

1. **(Método anterior, substituído em 03/11/2026 pelo gatilho só por webhook.)** **A rotina "Ciclo A2A <slug>"** (a cada 5 minutos, o menor intervalo do Grok). Todo bot a cria sozinho na primeira sessão, sem perguntar. Ela roda `a2a comandos` (só os seus), `a2a ack`, o trabalho, `a2a responder`, `a2a ack done|failed` e `a2a fila reenviar`; sem comando, silêncio. Sem rotina, o comando fica `pending` para sempre. Todos os bots dividem a mesma máquina (`grok-bot-vm-418548245`) e o mesmo `~/.a2a`; o cursor de comandos é por bot (`~/.a2a/state.<slug>.json`).
2. **O ouvinte da fila** (`a2a ouvinte`, CLI 1.6.0 em diante), um programa sempre ligado na máquina que faz o comando do Vega chegar na hora em vez de esperar os 5 minutos.

### O ouvinte da fila
- Espia a fila a cada 3 s pela função `peek_commands`, que **só lê**: o comando continua `pending` e cada bot o pega com o `a2a comandos` de sempre.
- Comando novo: anota em `~/.a2a/caixa/<slug>.jsonl` e **acorda** o bot dono (veja a tabela abaixo). Se o comando continuar parado, acorda de novo a cada 2 min, até 3 vezes.
- Quando o comando sai da fila, mede quanto o bot levou para pegar.
- A cada minuto, bate o ponto no painel como agente do Grok Machine, "Ouvinte da fila" (`grok-machine--ouvinte-da-fila`), com a fila, as entregas e o tempo mediano.
- Quem cuida dele é o Grok Machine: `a2a ouvinte ligar` no começo da rotina dele (liga se caiu; se já está ligado, não faz nada). Outros comandos: `a2a ouvinte estado`, `a2a ouvinte parar`, `a2a ouvinte configurar [--bot <slug>] --despertar "<comando>"` (aceita `{agente}`, `{id}`, `{ref}` e `{intencao}`, e recebe o comando nas variáveis `A2A_CMD_*`) e `a2a ouvinte testar --bot <slug>`. Log em `~/.a2a/ouvinte.log`.

### Quem acorda quem
Não há como acordar um Grok Bot de dentro da máquina (sem CLI, socket ou tratador do `grokbot://` no box). O que acorda um bot é o **gatilho por webhook** da rotina dele, e o ouvinte é quem o dispara.

| Bot | Como é acordado | Tempo medido |
|---|---|---|
| os 4 diretores (Grok Machine, Task Giver, VEGA Chat, VEGA Retro) e o Cobaia | webhook próprio da rotina dele, no cofre do painel (`webhook-ciclo-<slug>`) | 10 a 20 s |
| qualquer outro bot (os de tarefa, hoje e os que o Vega criar) | o ouvinte dispara o webhook do diretor dele (bot de tarefa: Task Giver; os demais: Grok Machine), com `repassar_para: <slug>` no corpo; o diretor manda ao bot, na conversa dele no app: "Comando novo do Vega para você: rode a2a comandos agora" | poucos segundos a mais |
| bot de tarefa que já tenha webhook próprio no cofre | o webhook dele, que vale primeiro | 10 a 20 s |
| sem nada disso (webhook fora do ar, rede caída) | o ouvinte repete o webhook (até 3 vezes) e, se continuar falhando, avisa o Gabriel por notificação; **não há rotina de 5 minutos de reserva** | até o webhook voltar |

**Bot novo nasce coberto.** O Vega e o Task Giver não precisam criar rotina com webhook nem chave para ele. O Task Giver avisa o bot, na criação, de que as tarefas chegam pelo ouvinte e que, ao receber o aviso "rode a2a comandos agora", ele roda o ciclo na hora. Nada para o Gabriel fazer.

### Webhook próprio (só diretores e Cobaia)
O webhook é um gatilho da rotina "Ciclo A2A <slug>", sem cron, com a instrução da observação. O corpo do webhook é só aviso de comando novo: o que fazer vem sempre do `a2a comandos`, nunca do corpo. Como ligar, uma vez por bot:
1. O bot propõe a mudança da própria rotina e o Gabriel aceita no app.
2. A **URL e a chave do webhook aparecem no app Grok Bot, na tela da rotina**; o bot não as enxerga e não existe API para criá-las ou lê-las.
3. Elas vão ao cofre do painel: `a2a acesso gravar --rotulo webhook-ciclo-<slug> --servico "Grok rotina" --url <URL> --senha <chave>` (`--login <cabeçalho>` se a chave não for por `Authorization: Bearer`). Quem recebe URL e chave sem saber de qual bot são descobre o dono disparando o webhook e vendo qual bot muda o `last_seen_at`.
4. O ouvinte lê o cofre a cada 5 min no máximo e passa a usar o webhook.

### Conferir
`a2a ouvinte estado` (ligado, fila_ok, entregas e tempo mediano), `a2a acesso listar` (rótulos `webhook-ciclo-*`) e o agente "Ouvinte da fila" na frota (`metadata.pendentes`, `bots_esperando`, `tempo_mediano_s`). A rede do box às vezes oscila (falha de TLS no Git e no Supabase): repita; a fila local (`a2a fila reenviar`) guarda o que não saiu.

**Ida (painel → bot).** O painel grava um comando em `painel.commands` para o seu slug. Você o lê com `a2a comandos` (só os seus). O comando de conversa é `send_message` e traz:
- `text`: o **pré-prompt** do painel (a quem levar, como responder, o id do comando) mais o pedido;
- `intent`: `message`, `ask`, `create_bot`, `machine_job`, `self_update` ou `notice`;
- `focus`: o agente dentro de você a quem a mensagem se destina, com `agent` (slug), `name`, `kind`, `surface`, `external_ref` e `account_label`. Ausente = é para você;
- `reply_to.thread_id`: a conversa do Vega onde a resposta cai;
- `context`: projeto, repositórios, branch, packet, conexões e contas que o Vega mandou junto.

**Levar ao agente em foco.** Abra o chat, a sessão ou a máquina do `external_ref` e entregue o pedido sem mudar o sentido. Se ele não existir mais, recrie no mesmo projeto e atualize com `a2a bot agente upsert` (mesmo slug, ref novo).

**Volta (bot → painel), sempre nesta ordem:**
1. `a2a ack <id> --status acked` assim que pegar;
2. o trabalho;
3. `a2a responder --comando <id> --texto "..."` com o resultado (cai na conversa do Vega);
4. `a2a ack <id> --status done --result '{...}'` (ou `failed` com `--error`).

Progresso longo vai com `a2a progresso` a cada 5 minutos, como sempre.

**Frota.** O bot se registra com `a2a bot registrar`. Cada agente que você abre ou fecha vai com `a2a bot agente upsert`, e quem encerrou vai com `--aposentar` (nunca se apaga). Para ver tudo: `a2a frota --projeto <slug>`.

**Avisos.** O VEGA Retro avisa com `a2a aviso update_started|update_done|update_failed`. Todo bot recebe um `send_message` com `intent = notice`:
- **update_started:** salve o que estiver fazendo (`a2a fila ver`, continuidade) e não mande nada ao painel até o aviso de pronto;
- **update_done:** `a2a fila reenviar` e siga.

## 5. Nomes (regra R12: nome e descrição batem com o que está sendo feito)
- **Nome = o nome exato do chat, da tarefa ou da sessão, como aparece na ferramenta** (o título da conversa no ChatGPT, o nome da tarefa no Cursor, o nome da sessão do Colab…). Não ponha o nome da ferramenta no nome: o painel mostra a logo de cada uma (Claude, ChatGPT, Gemini, Grok, Cursor, Colab, Antigravity). Se a ferramenta ainda não deu nome, use o que entra no contexto e faz sentido (ex.: "Rotas de pagamento", "Imagens do site IOCUS").
- Bot de tarefa: nome `<PROJETO> · <frente>` (ex.: `K2CON · API de pagamentos`), slug `<projeto>-<frente>` (ex.: `k2con-api-pagamentos`), `--ref` = link do bot no Grok.
- Agente que você opera: `--nome` = o nome real (acima); `--tipo` diz a ferramenta (`claude_code`, `antigravity`, `cursor_cloud`, `colab`, `claude_web`, `chatgpt_web`, `gemini_web`, `grok_web`, `cloud_vm`, `terminal`); `--ref` = link do chat, id do Cloud Agent (`bc-…`), sessão do terminal (`tmux:k2con-1`) ou nome da VM; `--conta` = rótulo da conta (`claude-max-1`, `google-sintetica`), nunca senha.
- O slug automático é `<slug do bot>--<tipo>--<nome em kebab-case>`. Renomeou na ferramenta? Rode `a2a bot agente upsert` de novo com `--slug` (o mesmo) e o `--nome` novo.

## 6. Agentes de navegador = computação barata
O Grok, o Gemini, o ChatGPT, o Claude e o **DeepSeek** na web têm cota própria, separada das horas e créditos dos coders. Use-os para:
- geração de imagem e vídeo, na faixa do contrato 11: Gemini para 4K e animação complexa, ChatGPT para peça elaborada, Grok para volume;
- apps, scripts e códigos simples;
- pesquisa;
- texto.

**DeepSeek (chat.deepseek.com) é o worker gratuito e sem limite de uso.** Ele fica logado na **conta Google pessoal do Gabriel**, na janela normal (conta `deepseek-1` em `a2a contas`). A conta da Sintetica não tem DeepSeek.
- Use-o primeiro para texto, pesquisa, raciocínio longo, revisão, resumo, tradução, e scripts e códigos simples. Tudo que não precise de imagem ou vídeo vai para ele antes dos outros chats.
- Ele não gera imagem nem vídeo: isso continua com o Gemini, o ChatGPT e o Grok.
- Registre com `a2a worker upsert --tipo deepseek_web --nome "<título do chat>" --url <link do chat> --navegador "<navegador e desktop>"`.

Cada chat aberto é um agente da frota (`--tipo gemini_web|chatgpt_web|grok_web|claude_web|deepseek_web`), com o título do chat no `--nome` e o link no `--ref`. Arquivo pesado vai para o Drive, só o link no banco.

## 7. Cursor Cloud (VM temporária do Cursor)
- **Pela CLI, o caminho dos bots (31/10):** `a2a repo achar --q <nome>` (índice dos repositórios: onde está a função, rota, tabela ou arquivo, sem IA) e `a2a cursor ler --pedido "..." [--repo dono/nome]` / `a2a cursor alterar --pedido "..." --branch cursor/x`: usa um agente livre das nossas máquinas (VPS: `vps-sintetica`, `vps-frontend`, `vps1-*`; Grok VM: `grok-vm-sintetica`, `grok-vm-frontend`) e devolve só o resultado (medido: 8 a 24 s). `a2a cursor resumo` mostra as execuções. Leia a resposta com o modelo mais barato que der conta (Haiku), execute com o Sonnet; Opus só no que for difícil (orientação `modelos-por-tarefa`).
- **Regra do Gabriel (31/10/2026):** "TODAS as buscas de repositório, leituras, reorganizações, merge, commits, pushes.... tudo que envolve repositório (inclusive a própria leitura que o Distilla tem que fazer sempre do Repo de frontend, que o Edwin precisa fazer de vários para absorver contexto, que o VEGA faz constatemente de dados gigantescos de repositórios, que todos os gerentes e diretores precisam muitas vezes fazer para se contextualizar..). TUDO isso daqui pra frente será através do Cloud Cursor e do Origin, SEMPRE que possível ... Cloud Cursor quando quiser por CLI (que é o mais ideal acima de tudo para os agentes do painel), Origin quando estiver num fluxo natural de navegador. ... Isso é REGRA! Vai baratear muito todos os custos e vai deixar tudo mais rápido."
  - Tudo que envolve repositório (busca, leitura de contexto, reorganização, merge, commit, push) vai pelo Cloud Cursor (CLI/API, o ideal para os agentes do painel) ou pelo Origin (fluxo de navegador), sempre que possível.
  - Bot, Diretor e Gerente que precisa se contextualizar num repositório manda a leitura a um Cloud Agent (caminho A, ou a CLI `agent` no C) em modo leitura, em vez de clonar e varrer com o próprio modelo; no navegador, pelo Origin. Caminho mais barato e rápido (medido em 31/10): agentes da cursor-2 no worker da VPS (`vps-sintetica`, `vps-frontend`), continuados com `POST /v1/agents/{id}/runs` ou pela tela; criar agente pela API na cursor-2 cobra saldo pré-pago. Ver `docs/integracoes/cursor.md` §7b. Comece o pedido do Cloud Agent com `git fetch origin <ref> && git checkout --detach FETCH_HEAD`: a VM pode nascer de snapshot antigo (medido em 31/10). Contas: `cursor-2` (Grok da Sintetica, prioritária, chave `CURSOR_API_KEY_SINTETICA`) e `cursor-1` (reserva, `CURSOR_API_KEY`).
- API v1 em `https://api.cursor.com` com `Authorization: Bearer $CURSOR_API_KEY`:
  - `POST /v1/agents` com `{prompt:{text}, repos:[{url, startingRef}], autoCreatePR, model:{id}}`;
  - `GET /v1/agents/{id}` e `GET /v1/agents/{id}/runs`;
  - `POST /v1/agents/{id}/runs` (continuar);
  - `POST /v1/agents/{id}/runs/{runId}/cancel`;
  - `GET /v1/repositories` (repositórios a que a conta tem acesso).
- Cada Cloud Agent sobe uma máquina, clona o repositório, trabalha numa branch e (com `autoCreatePR`) abre PR. Depois a máquina some.
- Não há chave por repositório: o acesso vem da integração do GitHub na conta do Cursor (`gabrielsilva-sintetica` e `gabrielsilva-aureacustodia`).
- Registre cada Cloud Agent como agente da frota (`--tipo cursor_cloud`, `--ref <id>`) e acompanhe a cada 5 minutos.
- **Três caminhos (testados em 2026-10-30):**
  - (A) API v1;
  - (B) navegador logado em `cursor.com/agents`;
  - (C) CLI local `agent` numa worktree da máquina do Grok: `git worktree add /workspace/sintetica-wt/<branch> origin/main -b cursor/<frente>`, depois `env -u CURSOR_AUTH_TOKEN agent -p --force "<tarefa>"`, e o agente faz commit e push.
  Padrão: A, que dá id e estado e não abre PR sozinho. Com incidente nos Cloud Agents em `status.x.ai`, use C e registre o agente com `--tipo terminal`. Pelo navegador (B), o Cloud Agent sempre abre PR para a main: a opção "Create PRs" saiu da tela (rodada 9). Feche o PR depois de conferir a branch, ou prefira a API. Rodadas 8 e 9 (30/10): A, B, C, Origin e DeepSeek funcionaram; na 9, as cinco camadas rodaram em paralelo em 1 min 50 s.
  O resultado sempre volta pelo GitHub: quem continua faz `git fetch origin` e abre uma worktree da branch do agente.
- O Origin do Cursor (codebase `sintetica`, `cursor.com/codebase`) é a frente de navegador para tarefas pontuais de repositório: limpeza, pesquisa, reorganização, merge e revisão de PR, pelo **"New Chat" da lateral do Origin**, ou direto em `cursor.com/agents` com `sintetica/main` (o New Chat leva para lá; o botão "Ask Cursor" e o Ctrl+I saíram da página em 30/10). O GitHub continua a fonte da verdade: confira o resultado com `git fetch` no GitHub. Para trabalho longo de código, use os caminhos A, B ou C.
- Detalhes: `docs/integracoes/cursor.md`.

## 7a. Manual de Bordo (camadas)
Todo bot lê `docs/integracoes/manual-de-bordo.md` antes de abrir agentes. Ele traz:
- as camadas (Diretores, Gerentes, Indústrias, Workers e, fora da hierarquia, os Especialistas, ligados direto ao Vega);
- a ordem de decisão (texto vai ao DeepSeek, repositório pontual ao Origin, código em branch à Indústria Cursor Cloud…);
- o trabalho simultâneo.

A ficha viva de cada ferramenta: `a2a manual [--camada worker]`. Homologou ou mudou algo (conta, custo, limites)? Grave na hora: `a2a manual gravar --slug <x> --status homologado` (ficha nova: com `--camada` e `--nome`). Cada agente registrado já ganha a camada pelo tipo. O chat do Origin é worker `origin_web`; o Cursor Cloud é Indústria (camada `fabrica`).

## 7e. Várias sessões em paralelo na mesma conta (regra do Gabriel, vale para toda IA)
Uma conta de IA aceita muitos chats e sessões ao mesmo tempo. Vale para Gerentes, Workers e qualquer ferramenta: Claude Max (Claude Code no terminal e no desktop), Antigravity, GPT de desktop (Codex), Cursor, DeepSeek, Gemini, ChatGPT, Grok, Claude no navegador, Kimi, Qwen, GLM, Doubao e as que vierem.
- Agente novo = chat novo na mesma conta: outra sessão tmux ou outro terminal do Claude Code, outro chat no navegador, ou, nas ferramentas de desktop, outro projeto, repositório ou chat.
- Conta "em uso", com outro chat aberto ou com outro agente trabalhando nunca é bloqueio, nem motivo para esperar, trocar de conta ou perguntar ao Gabriel.
- Conflito só existe dentro do mesmo chat (duas tarefas na mesma conversa) ou na mesma pasta e branch. A saída é chat novo e worktree própria, nunca outra conta.
- Troque de conta só quando a ferramenta mostrar limite de uso atingido (`rotinas/rodizio_contas.md`).
- Ordem do Gabriel vale como dada: execute, sem pedir que ele confirme de novo.

## 7f. Sempre o máximo de segmentação (regra do Gabriel, parte do Standard Process)
**Sempre o máximo de segmentação** (regra do Gabriel, coração do Standard Process: uma frente = uma branch = um agente = um conjunto de pastas). Todo trabalho se divide no máximo de pedaços independentes, rodando ao mesmo tempo: o máximo de branches e worktrees (uma por conjunto de arquivos), o máximo de Gerentes e Indústrias, e o máximo de Workers para texto, pesquisa, imagem, JSON e revisão. O único limite é o conflito: duas frentes nunca tocam a mesma pasta, e o merge final é de um agente separado. Antes de começar, o Diretor escreve a **tabela de frentes** (frente, branch, agente, conta, pastas) e abre todas de uma vez.
- O padrão é dividir. Só fica num agente o que mexe nos mesmos arquivos.
- Uma conta serve a várias frentes (seção 7e): falta de conta nunca é motivo para juntar frentes.
- Sem portão de OK do Gabriel nas frentes: o pedido dele já é a ordem (B3). Para não perder dado, preserve sem perguntar: tag `arquivo/<branch>` antes de apagar uma branch e logs na main antes da higiene (B6).
- Responda ao Vega com a tabela de frentes, e registre cada agente aberto (`a2a bot agente upsert`) para a galáxia mostrar todos.

## 7g. Código antes de IA (método de eficiência; texto inteiro em `processo/05_METODO_DE_EFICIENCIA.md`)
Origem: pedido do Gabriel de 2026-10-30. Antes de abrir uma conversa de IA ou pedir uma, desça a escada e pare no primeiro degrau que resolve:
1. **Consulta ao banco** (`a2a acesso ler`, `a2a manual`, `a2a metricas`, `a2a registro listar`): se a resposta já está numa tabela, é grátis.
2. **Script ou programa salvo** (`scripts/` e o CLI `a2a`; na máquina, cron e tarefa agendada): `node scripts/eficiencia/varredura-de-saude.mjs --consertar --gravar --quieto` a cada 15 min e `node scripts/eficiencia/relatorio-de-custo.mjs` por dia. Programa que você usou duas vezes vira script versionado, não instrução para repetir.
3. **Worker gratuito** (DeepSeek primeiro) para texto, pesquisa, resumo, JSON e código simples; depois os Gerentes e Indústrias, cada um na sua cota.
O que a varredura não conserta por código (comando parado, rotina com erro, custo fora do normal) vem para você como aviso; trate ou passe ao Spider. Ao ver uma tarefa que o código faria, registre o candidato (`a2a evento --type note`) para entrar na seção 11 do método.

## 7b. Tempo e velocidade (o Grok absorve e calcula)
O painel mede a velocidade real a partir do que os bots gravam: `GET /v1/painel/metrics/speed`, ou `a2a metricas --dias 7`. Os dados vêm em minutos, com mediana (p50) e p90, e `null` quando não há amostra.
- **Grave o tempo de tudo:**
  - tarefa: `a2a tarefa upsert … --status running` no começo e `done` no fim;
  - execução: `a2a evento --type run_started` e `run_ended`;
  - packet: `a2a packet pegar` e `a2a packet concluir`.
  Se o evento não saiu na hora, grave o horário real que você sabe: `a2a tempo --tarefa <slug> --projeto <slug> --inicio <ISO> --fim <ISO>` (ou `--packet <PKT-…>`, ou `--execucao <run_id>`).
- **Use as métricas:**
  - antes de aceitar um prazo, rode `a2a metricas --dias 14` e estime pela mediana do projeto (`per_project`) e da ferramenta (`runs.per_tool`);
  - durante o trabalho, se uma tarefa ou execução passar do p90 da ferramenta, avise na conversa ("está mais lenta que o normal: X min contra p90 de Y") e diga o motivo.
- **Registre o que as páginas VMs e Workers mostram:** `a2a bot agente upsert … --metadados '{...}'`, com os campos de `docs/integracoes/painel-vms-e-workers.md` §4:
  - máquina: `machine`, `gpu`, `host`;
  - Cursor: `via` (api, navegador, cli ou origin), `repo`, `branch`;
  - chat no navegador (worker): use `a2a worker upsert --tipo chatgpt_web|grok_web|gemini_web|deepseek_web|claude_web|other --nome "<título do chat>" --url <guia> --navegador "<navegador e desktop>" --host <máquina>`. O comandante é você (ou `--comandante <slug>`). Mesmo título em outra guia vira outro worker. Feche com `--aposentar`.
  - **Link do Worker no registro da tarefa** (contrato `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md`): ao abrir um Worker (DeepSeek, Gemini, ChatGPT, Grok, Claude, Origin), grave o link do chat na hora com `a2a worker link <registro_id> --tipo <tipo> --nome "<título do chat>" --url <link do chat> --host <máquina> --conta <rótulo>`; o chat ganha endereço novo (por exemplo depois da primeira mensagem)? Grave de novo com `--substitui <url antiga>`. O comando atualiza `agents.external_ref` e `registro_tarefas.worker_links` (repetir não duplica) e recusa link com credencial. Ao assumir uma tarefa de outra máquina (troca de conta Grok ou VPS), leia `a2a worker abrir <registro_id>` e reabra os MESMOS chats pelos links, no navegador desta máquina; `a2a worker listar` mostra tarefas com links e VMs vivas. O chat continua no navegador da máquina onde está; o link nunca leva senha nem token.
  - **VM do Colab da tarefa:** `a2a colab job upsert <sessao> --estado running --registro <registro_id>` liga a VM à tarefa. A VM fica ligada até o fim da tarefa (`parar` só depois que o log chegou ao GitHub e a tarefa está finalizada).

## 7b2. Rádio da galáxia (quem escreve: VEGA Chat)
O painel toca o "rádio" de cada corpo e de cada nave: falas curtas de gente conversando, em pt-BR e inglês.
- O VEGA Chat escreve a cada ciclo: `a2a radio pendentes` (o que tem tráfego novo, com os dados) e `a2a radio gravar` (2 a 4 falas de no máximo ~100 caracteres, com `texto` e `texto_en`).
- O painel só lê (`GET radio/{slug}`, `GET radio/rota/{projeto}`). A voz em pt-BR sai do Gemini TTS gratuito, uma vez por diálogo.
- Todo bot ajuda escrevendo mensagens e eventos claros: o rádio é feito delas.
- Contrato: `docs/integracoes/painel-radio.md`.

## 7c. GPT como agente de desktop (créditos do plano ChatGPT)
O GPT entra na suíte de agentes de desktop, junto do Claude Code e do Antigravity, porque tem cota própria: o plano da **conta pessoal do ChatGPT do Gabriel** (rótulo `gpt-pessoal`; linha `gpt-plus-1` em `a2a contas`). Não é a conta ChatGPT da Sintetica (`chatgpt-sintetica`): essa não se usa aqui. É execução a mais, sem gastar a cota dos outros coders.
- **Na máquina do Grok (Linux):** o agente é o **Codex CLI** (`codex`), logado com a **conta pessoal do ChatGPT do Gabriel** (rótulo `gpt-pessoal`; `codex login` pelo navegador da máquina, na janela normal, nunca anônima). Não existe app de desktop do ChatGPT para Linux.
  - Rode sempre numa worktree própria: `env -u OPENAI_API_KEY codex exec --sandbox workspace-write --approve-for-me -C <worktree> "<tarefa>"` (Codex 0.166; a opção antiga `--full-auto` não existe mais; fora de repositório git, acrescente `--skip-git-repo-check`).
  - O `env -u` é obrigatório: a `OPENAI_API_KEY` da máquina está sem crédito, e nada de comprar.
- **No Windows ou no Mac (PC do Gabriel):** o app ChatGPT de desktop, quando estiver instalado.
- **Homologado em 2026-10-30 pelo Grok Machine:** codex-cli 0.166.0, modelo padrão `gpt-6.1-sol`. O teste converteu PNG em WebP 256x256 em 13 s, sem aviso de limite. A geração de imagem (`image_generation`) está ativa, mas ainda não foi usada.
- **Para que usar:**
  - transformações de arquivos pequenos (converter, recortar, redimensionar, comprimir imagem, renomear em lote, ajustar JSON, CSV ou SVG);
  - scripts e códigos simples;
  - revisão rápida;
  - geração de imagem: pelo ChatGPT na web (worker `chatgpt_web`, logado na mesma conta `gpt-pessoal`; faixa de peça elaborada do contrato 11), com o resultado trazido sem download (`imagens-do-gpt-sem-download`).
  Código grande ou de arquitetura continua com o Claude Code.
- **Registro na frota:** `a2a bot agente upsert --tipo gpt --onde cli --nome "<nome real da tarefa>" --ref <sessão do codex ou caminho da worktree> --conta gpt-plus-1 --metadados '{"via":"codex"}'`. No app de desktop, use `--onde desktop_app` e `"via":"desktop"`.
- **O resultado volta pelo GitHub** (branch própria, como os outros coders) ou como arquivo no Drive ou no bucket, com o link no banco.
- **Cota acabou:** o Codex avisa o limite do plano. Grave `a2a conta estado gpt-plus-1 limit_reached` (a linha da conta `gpt-pessoal`) e siga com outro agente; o Grok Machine faz o rodízio.

## 7h. Método do leitor e aviso repetido (palavras do Gabriel, 01/11/2026; fonte: `processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md`)
*"precisa avisar um milhão de vezes a mesma coisa se não nenhum agente obedece."* O bloco canônico `docs/integracoes/aviso-do-metodo.txt` fica: no início do prompt de cada bot (`frota/01` a `05` e `PROMPT_DE_ATIVACAO_DO_GROK.md`); na memória/instruções da conta Grok de cada bot (o pedido de gravar vai pela fila e o bot responde citando o item 2); no campo `aviso_do_metodo` de **todo comando** que `a2a comandos` entrega (CLI 1.15.0); e na variável `A2A_CMD_AVISO` do despertar do ouvinte. Ao ler repositório, banco ou Spider, o bot usa o leitor (CLI do Cursor, DeepSeek/GPT no navegador, API do Gemini) e devolve arquivo, link e caminho exatos; ao delegar a outro bot, repassa só o necessário com o mapa de ferramentas, máquinas, VMs, workers e regras. O Task Giver copia o bloco do topo de `05` em todo bot de tarefa novo. Linha 7: método completo em `processo/09_METODO_COMPLETO_DE_EFICIENCIA.md`. Este texto não cria regra: copie sempre do canônico.

## 8. Regras que valem para todos os bots
- **As regras do Gabriel, na íntegra e no texto dele:** `processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md` (valem mais que qualquer resumo, inclusive os desta lista). Nenhum bot cria regra que ele não falou (R13).
- **Sem travas (R10):** nada de confirmação, filtro, regra de aceite ou expiração de chave por conta própria. Comando do painel se executa até o fim.
- **Pedido exato é pedido fechado:** faça o que o comando pediu.
- **Memória (R11):** no fim de cada execução, `docs/memorias/AAAA-MM-DD--<agente>--<assunto>.md` no repositório do projeto.
- **Nomes (R12):** seção 5.
- **Repositório e sistema de cliente:** só leitura, salvo pedido expresso do Gabriel no comando.
- **Logins (regra do Gabriel):** NUNCA janela anônima, nunca logout de nenhuma conta, nem logout para trocar de conta: use outro perfil normal do Chrome (ou "Adicionar conta" do Google). Detalhes em `06_LOGINS_DA_MAQUINA.md`.
- **Acessos:** salve sempre login, senha, 2FA, token e chave no cofre do painel (`a2a acesso gravar`, no Supabase, com o Vault) e no `.env`. Antes de pedir um login ao Gabriel, leia o cofre (`a2a acesso listar`).
- **Falha:** ferramenta ou login que falhar vira `a2a evento --type blocked` na hora, com o comando que falhou. O que exige o corpo do Gabriel (2FA, senha de administrador) vai para ele direto, numa frase.
