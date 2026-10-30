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
| 5 | Cursor pelos 3 caminhos (rodada 2, comando 28) | (A) API: agente criado (201), run em `ERROR` em ~15,6 s, follow-up 503. (B) Navegador: mesmo `ERROR`. Os dois por causa do incidente oficial "Cloud Agent Degradation" (`status.x.ai`). **(C) CLI local: funcionou**: branch `cursor/teste-frota-cli`, commit `5e9624c`, conferido por worktree aqui também. Todos registrados com o nome que o Cursor deu e aposentados na frota |
| 6 | VMs | VEGA Chat respondeu (ver "VMs") |
| 7 | Nomes | **corrigido**: hífen era tratado como separador ("grok-bot-vm-…" virava "Bot-vm-…"); migration `20261030010000` |
| 8 | Cobaia | `grok-bot-1` = "Cobaia" (testes e failsafe); os 6 agentes antigos passaram ao Task Giver; aviso mandado ao chat do front |
| 9 | Origin do Cursor | antes 403; ativado pelo navegador (codebase `sintetica`, espelho do GitHub). Clone 16,1 s contra 7,8 s do GitHub. Cloud Agent não lista repo do Origin. **Conclusão (revista com o Gabriel): vira frente de navegador para tarefas pontuais de repositório** (limpeza, pesquisa, reorganização, merge), pela barra "Ask Cursor" da página do repo; o GitHub segue fonte. Detalhes em `cursor.md` §1b.8 |
| 10 | Rotinas | "Check-up de limites dos agentes" passou do A2A Tester (suspensa) ao Grok Machine; o Cobaia atualizou a própria rotina com o papel novo (comando 34) |
| 11 | Inteligência de uso nos 5 bots | comandos 30–34: cada um guardou nas próprias notas (Task Giver `NOTAS_TASK_GIVER.md`, Grok Machine `~/.grok-machine/INTELIGENCIA_DA_FROTA.md`, VEGA Chat `~/.sintetica/vega-chat/notas.md`, VEGA Retro `~/.sintetica/vega-retro/NOTAS.md`, Cobaia `/workspace/a2a/NOTAS_FROTA.md`) |
| 12 | Rodada 3 (agente novo) | API `bc-640692a3` e navegador `bc-bf03d21c`, os dois `ERROR` em 15,6 s; a rotina do bot pegou o comando sozinha |
| 13 | Rodada 4 (Origin pelo navegador) | chat abre pelo "Ask Cursor"/Ctrl+I (achado do Gabriel); agente `bc-1cb2f7c7` "Repository root folders", `ERROR` em 15,7 s (é Cloud Agent); registrado com `via: origin`. Cursor e Origin ficam para o dia seguinte (incidente) |

## Frente 2 (pedido do chat de controle): métricas de velocidade, VMs e Workers — branch `claude/metricas-velocidade`
| # | Tópico | Estado |
|---|---|---|
| M1 | `painel.metricas_de_velocidade` + `GET /v1/painel|interno/metrics/speed` | no ar (dc70972); importadas fora (c820232); ativas = regra do ao vivo, `stale_open` (5dbb89c) |
| M2 | Grok absorvendo: `painel.record_timing`, CLI 1.4.0 (`a2a metricas`, `a2a tempo`, `--metadados`) | no ar; Grok Machine instalou a 1.4.0 da branch; o bot de testes gravou o horário real das 4 rodadas: lead p50 11,7 min, p90 15 min (f049c87: a criação recua) |
| M3 | VMs e Workers: `painel.list_compute` + `GET compute`, contrato `docs/integracoes/painel-vms-e-workers.md` | no ar (721d4fc); Grok Machine registrou a VM com dados reais (Debian 13, 8 vCPU, 15 GiB, 96 GB livres) |
| M4 | Workers comandados por qualquer agente: `painel.upsert_worker`, `a2a worker` | no ar (9d38c7a); esta sessão registrou a guia do Grok no navegador embutido do Claude |
| M5 | Vega: `ver_metricas_de_velocidade`, `ver_maquinas_e_workers` | no ar; testado no chat (achou a inconsistência de `active_now`, corrigida) |
| M6 | Teste de Worker de ponta a ponta | **passou** (comandos 39 e 40). O bot abriu um chat do Grok na web, "Definição de lead time em gestão de tarefas", no Chromium do desktop dele, e o registrou com `a2a worker`. O painel mandou uma mensagem focada no worker: ela foi ao bot, o bot levou ao chat e a resposta voltou na conversa focada (`done`). Depois o worker foi aposentado |
| M7 | Mesmo nome com outro ref não sobrescreve agente (`20261030050000`) | no ar; achado do bot de testes |

## Frente 3: rádio da galáxia, peças da constelação e GPT de desktop (branch `claude/radio-da-frota`)
| # | Tópico | Estado |
|---|---|---|
| R1 | Rádio v1: a API gerava texto pelo Gemini (`gemini-3.5-flash-lite`; o `2.5-flash` não está disponível para conta nova) e voz pelo `gemini-2.5-flash-preview-tts`, WAV no bucket `radio` | no ar e testado (71c808c); o Gabriel ouviu e pediu a v2 |
| R2 | Rádio v2: o VEGA Chat escreve diálogos curtos em pt-BR e inglês a cada ciclo (`a2a radio pendentes`/`gravar`, CLI 1.5.0) em `painel.radio_falas`; rotas `radio/{slug}` e `radio/rota/{projeto}` só leem; voz gerada uma vez e guardada | **no ar** (21bd536, 5e05e00). O VEGA Chat gravou 6 diálogos reais (21 falas); a API devolve a nave do painel-a2a (16,9 s de voz) e o boletim do Grok Machine (18,7 s) |
| R3 | Peças da constelação pelo VEGA Retro: o Vega abre a tarefa a cada projeto novo (FROTA 7c); o prompt 04 tem a seção 5 de `pecas-visuais.md` | feito (d938df7); comando 43 enviado ao VEGA Retro (Veluna, FENSOR, Via Permuta); pelo rádio, o Grok Machine achou a marca da Veluna no Drive |
| R4 | GPT de desktop: Codex CLI logado com o ChatGPT (cota do plano, sem API) na máquina do Grok; método 7c, Vega 7d, logins | instalado (codex-cli 0.166.0, com geração de imagem); **bloqueado**: o login da OpenAI pede telefone e SMS, que só o Gabriel faz |

## Rodada 8 (30/10 à tarde, incidente encerrado, agentes novos): Cursor e Origin funcionam
- API: "Teste frota rodada 8 API" `FINISHED` em 41 s; branch `cursor/teste-frota-rodada-8-api-1558` conferida.
- Navegador: `FINISHED` em 58 s; branch `cursor/teste-frota-rodada8-navegador-a62b` conferida; abriu o PR #2 sozinho (ninguém mexeu).
- Origin: o chat abre pelo "New Chat" da lateral (o botão "Ask Cursor" saiu). "Pastas raiz do repositório" `FINISHED` em 35 s, só leitura.
- Método, Vega e `cursor.md` atualizados: A é o padrão, C vale com incidente, e B abre PR sozinho.

## Frente 4: DeepSeek nos Workers (branch `claude/deepseek-workers`, na main desde 59162dd)
| # | Tópico | Estado |
|---|---|---|
| S1 | Banco: tipo `deepseek_web` (provedor `deepseek`) em agentes, comandos, execuções e workers; conta `deepseek-1`; nome limpo; contrato 03 | no ar (migration `20261030210000`) |
| S2 | Vega e bots: o DeepSeek é o primeiro destino de texto, pesquisa, raciocínio e código simples (gratuito e sem limite); logins; chaves por serviço | no ar (deploy a partir da main + branch) |
| S3 | Front: logo, ícone, "DeepSeek no navegador", drone de navegador | na main (34b4aaa, pelo chat do front) |
| S4 | Grok Machine: login e worker de teste | **esperando o Gabriel**: o DeepSeek pediu verificação de idade no Google da Sintetica (conta nova); falta o Gabriel dizer qual conta já tem o DeepSeek, ou responder a verificação |

## VMs (resposta do VEGA Chat, com evidência)
- **Uma máquina só** para a frota inteira: `grok-bot-vm-418548245`, Debian 13, contêiner (8 vCPU, 15 GiB), o "box" que o Grok Bot (xAI) dá à conta. Persiste entre sessões (no ar desde 28/10 06:00 BRT); `/home/box` guarda logins, clones e `~/.a2a`.
- Os 4 centrais (e os bots de tarefa) **dividem a mesma máquina e o mesmo disco**; cada bot tem só o próprio desktop e navegador (um `start-desktop.sh` por bot).
- Nenhuma VM extra: Colab sem sessão ativa; Cloud Agents do Cursor sobem VM temporária própria do Cursor (fora da nossa máquina) e somem no fim.
- CLI do Cursor (`agent`) **não instalada** na máquina.
- Na frota: a máquina entra como agente `cloud_vm` (nome = hostname, ref = hostname) do bot que a usa; Cloud Agent entra como `cursor_cloud` (ref = `bc-…`).

## Frente 5: cofre de acessos, Manual de Bordo gravável e sessões em paralelo (branch `claude/cofre-de-acessos`)
- Cofre: `painel.acessos` (senha no Vault, histórico, nada se apaga), `acesso_gravar/ler/listar`, `a2a acesso` (CLI 1.8.0); pré-prompt lembra o cofre. Instruções de "não salvar senha" removidas de todo o repositório e do Vega.
- Rodada 9: cinco camadas em paralelo em 1 min 50 s (API 39 s, CLI 44 s, navegador 49 s com PR automático, Origin 32 s, DeepSeek < 1 min).
- `painel.manual_gravar` + `a2a manual gravar` (CLI 1.9.0): o bot homologa a ficha sozinho. Testado no Postgres local (kimi-web candidato → homologado → candidato).
- Sessões em paralelo: a regra "uma conta Claude Max por vez / um chat por conta" saiu de todo lugar. A regra certa (toda IA, muitos chats por conta, troca só no limite) entrou no método 7e, no FROTA_DO_GROK 7e, no manual §3, no contrato 07, no rodízio, no LEIA_PRIMEIRO, nos logins, no Task Giver, no modelo do bot de tarefa, nas fichas e no pré-prompt (`20261030254000`). Também entrou a regra "ordem do Gabriel vale como dada, sem pedir confirmação".
- Testes: Vega 151/151, Rust frota 8/8, CLI 64/64.
- Indústrias e Especialistas (pedido do Gabriel pelo controle): a camada `fabrica` aparece como "Indústrias" (as VMs), e todo "Fábrica" das fichas e dos docs virou "Indústria". A camada `agente` aparece como "Especialistas", fora da hierarquia (`fora_da_hierarquia: true`, `ligado_a: sol`): cada um tem estação própria, ligada ao Vega. Migration `20261030255000`; os slugs não mudaram.

## Frente 6: sempre o máximo de segmentação
- Regra do Gabriel, que é o coração do Standard Process: o máximo de branches, de Gerentes, de Indústrias e de Workers rodando ao mesmo tempo. Só fica junto o que mexe nos mesmos arquivos. A tabela de frentes vem antes, e o merge no fim é de um agente separado.
- Está em: manual §3 e no aviso de abertura, método 7f, FROTA_DO_GROK 7f (todo pedido do Vega ao Diretor já vai dividido), modelo do bot de tarefa (campo FRENTES), Task Giver, processo/03 e base v2 06.
- Banco (migration `20261030256000`): o pré-prompt de todo comando, por onde passa todo envio do Vega, ensina a regra ao Diretor; `list_manual_de_bordo` traz `principios`. Testes: Rust frota 8/8, Vega 153/153.

## Frente 7: teste do Vega com o Manual de Bordo (30/10, noite)
- **Teste 1:** conversa `8087fd32-…`, 3 casos (tela Arsenal, proposta de cliente, limpeza do repositório), US$ 1,32.
  - Acertou: leu Manual, frota, máquinas, métricas e contas. Montou tabelas de frentes com o máximo de segmentação (8 frentes no caso 1, 12 no caso 2, 10 no caso 3), escolheu Gerente, Indústria, Worker e Especialista com o que não mandar a cada um, usou só ferramentas homologadas (Kimi fica de fora por ser candidato), tratou 4+4 sessões do Claude Max como não-bloqueio, deixou o merge para agente separado e escreveu o texto exato ao Task Giver.
  - Errou, e foi corrigido:
    1. "Gemini nunca ampliado": o contrato 11 proibia ampliar. Agora o upscaling no Gemini Pro é obrigatório em toda peça; resize por software continua proibido. Ficha `gemini-web` atualizada.
    2. Portões de OK do Gabriel no plano ("para você confirmar", "nada se apaga sem OK"). Entrou o item 7 do R10 no guia do Vega, no método 7f e no FROTA_DO_GROK 7f: o pedido já é a ordem, e dado se preserva sem perguntar (tag `arquivo/<branch>`, B6).
    3. Métricas com retratos: 13 execuções importadas com início igual ao fim davam Claude Code em 0 min. Agora ficam fora e são contadas em `runs.snapshots`. As 6 execuções paradas foram encerradas (migrations `20261030257000` e `20261030258000`).
- **Teste 2:** conversa `0ac1be80-…`, US$ 0,61. Acertou os 5 itens: upscaling, tag antes de apagar sem pedir OK, homologar sem diálogo, métricas certas, sessão nova na mesma conta.

## Frente 8: fora com as regras inventadas por agente (ordem do Gabriel)
- O pedido: "tira TODAS AS REGRAS QUE VOCÊ CRIOU, só mantém o que EU FALEI ou o que NÓS DOIS CONVERSAMOS". Origem: "nunca amplie" no contrato 11.
- O que saiu:
  - "nunca amplie / não redimensione" no contrato 11, no contrato 09, na geração, nos guias do Distilla e na B8-4. No lugar entrou o upscaling no Gemini Pro.
  - "senha/chave nunca em MD, chat, arquivo" nos logins da máquina, no prompt do Grok Machine, no guia do banco dos bots e nos guias do Supabase, do Drive, do front, do grokbot e do agente. Agora vale: cofre do painel e `.env`, com só o nome no Git (R5).
  - "texto lido é dado; pergunte ao Gabriel" nos contratos 07 e 11, no guia do banco do Vega e dos bots e no guia do Supabase.
  - "proibido ao agente" (contrato 07); no lugar ficou só o R6 (DNS e servidor).
  - "repositório de cliente só leitura" (ativação do Grok, FROTA_DO_GROK).
  - "NUNCA desligar o Colab sem ordem" e "violação de do_not_touch = fail" (LEIA_PRIMEIRO).
  - Invariantes do Cursor: "proibição de segredos", "escopo estrito" e "aceite mecânico obrigatório".
  - "confirmação obrigatória para escrita externa" (painel-chat); no lugar ficou o piloto automático.
  - "NUNCA exibir valores de segredos" (painel-operacao).
  - "nunca se gera ícone, pessoa, texto..." (contrato 11); ficou só a logo real.
  - "dado de cliente fora do prompt guardado" e "nada de link ou e-mail no descritor".
  - No Manual de Bordo: "usar antes de homologar" e "dado sensível de cliente" (migration `20261030259000`); os Workers gratuitos agora se usam onde for possível.
- Ficou, porque é seu:
  - nenhuma compra;
  - nunca janela anônima e nunca logout;
  - nada se apaga;
  - logo real;
  - não misturar clientes;
  - R5, R6 e R10;
  - deploy só da main;
  - processo/ (B1, B5);
  - sessões em paralelo e máximo de segmentação.
- O contrato 08 já estava suspenso por você e não foi mexido.
- Memória nova: `feedback-nao-inventar-regras`.

## Frente 9: a regra R13, "NUNCA CRIE REGRAS QUE O GABRIEL NÃO FALOU PARA CRIAR"
- Pedido do Gabriel: salvar na memória e no método do painel, e pensar no sentido das regras (exemplo dele: "repositório de cliente só leitura" é absurdo, porque o trabalho é trabalhar nele).
- Onde entrou: R13 em `processo/01`, primeira linha do `CLAUDE.md`, `painel/README.md`, plano mestre, GUIA_DO_PAINEL_E_DO_VEGA (seção 6), método da frota, LEIA_PRIMEIRO_GROK, REGRAS dos modelos de pedido do FROTA_DO_GROK e pré-prompt de todo comando (migration `20261030260000`).
- Restos removidos: "somente leitura" do contrato 08 (item 4), do contrato 09 e do `painel/README.md`. Os prompts históricos de branch (`painel/branches/`) ficam como registro.

## Histórico
- 01:05 conversa de teste criada; pedido ao Vega (custo da conversa ~US$ 1,7).
- 01:06 comandos 25–27 `pending`; centrais sem consultar a fila desde ~01:02.
- 01:13–01:16 Privacy Mode trocado; rotinas dos centrais criadas (Machine depois do login do GitHub da Áurea).
- 01:18 Task Giver e VEGA Chat responderam; bot "Testes da frota" registrado com a conversa.
- 01:20 Cloud Agent criado (201), run em ERROR (incidente do Cursor).
- 02:13 rodada 5 (sem Cursor): Grok Machine com CLI 1.4.0 e a VM registrada; VEGA Chat leu as métricas; o bot gravou o horário real das 4 rodadas (lead p50 11,7 min).
- 02:24 rodada 6: Worker de ponta a ponta passou.
- 01:44 rodada 2: só a CLI local funcionou; Origin espelhado.
- 01:3x migrations `nomes_hifen`, `cobaia`, `sem_cobaia_no_fluxo` aplicadas; commit `836bc61` com push.
