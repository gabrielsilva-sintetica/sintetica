# `services/spider/` — o Spider como aplicação (VPS, 24 h)

O Spider é a aranha que interconecta a teia dos agentes. Esta é a **aplicação executável dele**: um programa Node 20+ **sem dependências** que fica no ar o tempo inteiro numa VPS (Hostinger ou qualquer Ubuntu/Debian), lê os logs que cada Diretor manda, pede os que faltam, confere eficiência e fluxo e chama o **agente de API Claude** (o Vega vestido) só no que o código não resolve. Especificação: `docs/integracoes/spider.md`. Execução: `docs/diario/execucoes/SPV-spider-vps--MD_EXECUCAO.md`.

## O que ele faz
| Relógio | O quê | Quem faz |
|---|---|---|
| **Sondas** (60 s) | painel (Vercel), painel-api (Fly) e Supabase no ar? lento? Serviço que cai dispara a ronda na hora | código |
| **Ronda** (5 min) | lê o dossiê de logs (`painel.spider_logs`), roda os analisadores, confere a máquina (memória, disco, carga) e as checagens de arquivo, **pede o log** de quem trabalha e não escreve, entrega avisos e alertas aos casos (`painel.spider_achar`) e grava o histórico (`saude_registrar`, origem `spider-vps`) | código |
| **Revisão diária** (07:15, Brasília) | o Spider gerenciado (turno da sessão do dia) lê o dossiê de 24 h, o custo e a saúde e responde as seis perguntas de `prompts/revisao-diaria.md`, conferindo pelo Atlas | **IA** (Spider gerenciado) |

O conserto de **estado preso** (agente preso, rotina travada, execução parada) e a abertura da conversa de IA quando um caso **repete** são do ciclo da painel-api (`services/painel-api/src/spider.rs`, `painel.spider_ciclo`, a cada 15 min no Fly). A aplicação alimenta os mesmos casos: um achado dos logs que persiste vira conversa por lá, sem caminho duplicado.

## Spider gerenciado, o tempo inteiro (03/11/2026)
Ordem do Gabriel: "a ideia principal do Spider é ser um agente que roda o tempo inteiro, independente dos demais, e não subagente de algum outro; mas claro, ele conecta o tempo inteiro no Atlas". O código daqui segue fazendo o que é de código; a cabeça é o **Spider gerenciado** (Claude Platform, conta do Fernando, Claude Sonnet 5.5 esforço baixo, conselheiro Opus 5.5; skill `spider-vigia`, memória fixa só leitura; `agentes/camadas-piloto/README.md`). `src/gerenciado.mjs` abre **uma sessão por dia** (Brasília) com a memória e o cofre do Atlas e a acorda:

| Quando | O quê |
|---|---|
| ronda dele (`SPIDER_GERENCIADO_MIN`, 240 min) | confere pelo Atlas contas, fila, custo, agentes parados e falhas; responde só o que mudou no dia |
| achado novo (`SPIDER_GERENCIADO_ACHADO_MIN`, 15 min de espera para juntar) | aviso ou alerta da ronda de código que ele não viu em 24 h: investiga, diz a causa provável e manda o conserto à fila da VPS pelo Atlas |
| revisão diária (`SPIDER_REVISAO_HORA`) | o mesmo pedido de sempre (`prompts/revisao-diaria.md`), agora como turno da sessão do dia |

Um turno por vez. Cada turno vira execução em `painel.spider_execucoes` (tipo `gerenciado`) e linha em `llm_usage` (conta `vega`, purpose `spider-gerenciado:<motivo>`, migration `20261103030000`). Sessão de outro dia, sem orçamento (`SPIDER_GERENCIADO_TETO_CENTAVOS`, 300) ou encerrada: abre outra. `SPIDER_GERENCIADO=off` volta a revisão para a API de mensagens. Turno manual: `spider gerenciado [ronda|achado]`. Teste sem rede: `test/gerenciado.test.mjs`.

## Auditor constante e modo conserto (31/10/2026)
Pedido do Gabriel: "o Spider deve funcionar constantemente na auditoria, consertando todos os processos, os prompts, melhorando tudo e corrigindo bugs". O que lê repositório roda como **Claude Code na VPS (assinatura, sem token de API)**; o que um script resolve é script.

| Relógio | O quê | Quem faz |
|---|---|---|
| **Auditor** (30 min, `SPIDER_AUDITOR_MIN`) | audita os prompts (Vega, Worker, Scout, Estrategista, Distilla, os quatro Diretores, o próprio Spider) contra o método: numeração, conteúdo variável no system (cache), placeholder perdido, tamanho, BASE congelada em dia; audita custo e cache (`eficiencia_relatorio`: conversa fria, Opus dominante, cache baixo, conversa cara); junta a última caça a bugs; põe **causa provável e correção proposta** em cada achado | código |
| **Modo conserto** (um por ciclo) | achado de prompt, ficha, regra, script ou código da frota (`arquivo` + `conserto: 'spider-vps'`): worktree nova de `origin/main`, branch `spider/<achado>`, `claude -p` na VPS (`prompts/conserto.md`), confere por código (a auditoria não vê mais o achado; teste da área passa), commit, push **da branch**, execução registrada, nota no painel (caso `spider_proposta_de_conserto` até a branch entrar na main). **Nunca mescla na main: a decisão é do Gabriel** | Claude Code da VPS |
| **Caça a bugs** (04:30 Brasília, `SPIDER_CACA_HORA`) | testes do Spider, de `scripts/eficiencia`, do agente do chat e typecheck do agente; falha vira achado (`bug_teste_falhando`, `bug_linter_falhando`) e, se tem conserto, proposta | código |
| **Registro** | cada conserto, caça e revisão em `painel.spider_execucoes` (tipo, duração, modelo, tokens, equivalente em API, resultado) e uma linha em `llm_usage` com custo 0 e propósito `spider-vps:<tipo>`; sem a função no banco, a execução espera em `execucoes-pendentes.jsonl` e é reenviada | código |

Ritmo (padrões, em variável, nenhum é trava de segurança): 6 consertos por dia, 2 tentativas por achado, 25 min por conserto. Achado que o Spider conserta usa `conserto = 'spider-vps'`: a migration `20261030365000` tira esses casos do filtro de conversa de API do ciclo da painel-api (um só caminho, sem custo duplicado). `SPIDER_CONSERTOS=off` desliga o modo conserto; `SPIDER_CONSERTO_PUSH=off` deixa a branch só na VPS.

Comandos: `spider auditar [--seco]` (um ciclo agora; `--seco` não abre conserto), `spider prompts` (só a auditoria de prompts, sem rede), `spider caca [--seco]`, `spider propostas` (o estado de cada branch `spider/*`).
Decidir uma proposta: `git fetch && git diff main...spider/<achado>`; mesclar é com o Gabriel; branch mesclada ou apagada tira a nota sozinha.

## As perguntas do Gabriel (30/10/2026) e onde cada uma é respondida
| Pergunta | Onde |
|---|---|
| Os Diretores estão mandando log? (e pedir o que falta) | `silencio` + `pedidos.mjs` (`painel.talk_to_agent`, `author: spider`, `intent: ask`, no máximo 3 pedidos por ronda e um por agente a cada 120 min) |
| As regras de eficiência estão sendo seguidas? | `erros`, `execucoes`, `repetidos` + revisão diária (pergunta 1) |
| Dá para melhorar com multiplicidade de fluxo? | `fluxo` (fila aberta com agentes parados, cauda de latência) + revisão diária (pergunta 2) |
| Foram criadas regras erradas? | `regras`: frases restritivas em notas e fichas sem o Gabriel como origem (R13). **Só aponta**: quem corta é ele |
| Algum processo poderia ser melhor? | `latencia`, `repetidos`, `execucoes` + revisão diária (pergunta 4) |
| Algum debugging pode acontecer por máquina interna? | `sondas.mjs` (serviços e a própria máquina), `playbook.mjs` (dica anexada ao achado) e `checagens/` (cada incidente resolvido vira um arquivo) |

Nada aqui cria trava, confirmação ou limite (R10, R13): os números do tipo "3 pedidos por ronda" e "120 min" são **padrões de ritmo**, todos em variável.

## Comandos
```bash
node bin/spider.mjs ajuda
node bin/spider.mjs ronda --seco       # uma ronda agora; --seco não grava, não pede log, não abre conversa
node bin/spider.mjs sondas             # só serviços e máquina
node bin/spider.mjs pedir-log <slug>   # pede o log de um agente (--seco mostra o texto)
node bin/spider.mjs revisao --seco     # monta a revisão diária e mostra o tamanho
node bin/spider.mjs playbook "texto do erro"
node bin/spider.mjs status             # batimento (estado.json) e configuração em uso
node bin/spider.mjs rodar              # fica no ar (é o que o systemd roda)
node bin/spider.mjs auditar --seco     # auditor: prompts, BASE, custo e caça (sem abrir conserto)
node bin/spider.mjs prompts            # só a auditoria de prompts
node bin/spider.mjs propostas          # consertos propostos (branches spider/*)
npm test                               # 41 testes, sem rede e sem modelo
```
Saída de `ronda`: 0 limpo, 1 aviso, 2 alerta.

## Instalar na VPS da Hostinger
1. **Banco (feito em produção em 30/10; só para outro ambiente):** `supabase/migrations/20261030340000_painel_spider_logs.sql` (funções `spider_logs`, `spider_achar` e a ronda em `spider_teia`) aplicada: `supabase db push` com `PAINEL_DATABASE_URL`. Sem ela a aplicação sobe, mas só mostra sondas e máquina e avisa que falta a migration.
2. **Fly (feito em produção em 30/10; só para outro ambiente):** deploy da painel-api com a rota `POST /v1/interno/spider/conversa` (`bash infra/deploy.sh`, depois de `git fetch` e `git merge origin/main`). Sem ela a revisão diária falha com 404; o resto funciona.
3. **Copiar e instalar** (da máquina do Gabriel, com o IP da VPS):
   ```bash
   scp -r services/spider root@IP_DA_VPS:/root/spider
   ssh root@IP_DA_VPS 'cd /root/spider && bash deploy/instalar-vps.sh'
   ```
4. **Preencher** `/etc/spider/spider.env` (os nomes já estão lá: `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `PAINEL_INTERNAL_KEY`; os valores ficam nos `.env` e no cofre do painel, nunca no Git) e rodar `bash deploy/instalar-vps.sh` de novo.
5. **Conferir:** `journalctl -u spider -f` (uma linha JSON por evento) e `sudo -u spider node /opt/spider/bin/spider.mjs status`. Em alguns minutos a janela da teia na galáxia mostra "Ronda da VPS: há X min".
6. **Atualizar:** copiar de novo e rodar o mesmo script (idempotente). Alternativa em contêiner: `cp .env.example .env`, preencher e `docker compose up -d --build`.

## Custo
Código: zero de IA. IA: **uma conversa por dia** (revisão) e as conversas que o ciclo da painel-api abre quando um caso repete, tudo na mesma BASE do Vega (cache quente, cerca de US$ 0,05 a US$ 0,15 cada, Sonnet 5.5, esforço médio). `SPIDER_IA=off` desliga a revisão.

## Arquivos
| Arquivo | Para quê |
|---|---|
| `bin/spider.mjs` | a CLI |
| `src/config.mjs` | variáveis (ambiente > `/etc/spider/spider.env` > `~/.spider/env` > `~/.a2a/env` > `~/.sintetica/*.env`) |
| `src/analise.mjs` | os analisadores (puros): silêncio, erros, execuções, fluxo, repetidos, regras |
| `src/playbook.mjs` | sintoma → causa → checagem → conserto (espelho de `agentes/spider/TREINAMENTO.md`) |
| `src/sondas.mjs` | sondas HTTP, recursos da máquina e as checagens de arquivo |
| `src/pedidos.mjs` | o pedido de log aos Diretores |
| `src/ronda.mjs` | a ronda inteira |
| `src/daemon.mjs` | os três relógios, recuo em falha de rede, parada limpa |
| `src/ia.mjs` | a conversa com o agente de API Claude (revisão diária) |
| `src/auditor.mjs` | o ciclo do auditor: prompts, BASE, custo, caça; abre um conserto por ciclo; devolve os achados para a ronda renovar nos casos |
| `src/auditoria-prompts.mjs`, `src/auditoria-custo.mjs` | as auditorias determinísticas (funções puras) |
| `src/conserto.mjs`, `prompts/conserto.md` | o modo conserto (`claude -p`, worktree, branch `spider/*`, proposta) |
| `src/caca.mjs` | a caça a bugs em horário fixo; `reconferirCaca` roda de novo (no máximo a cada 30 min) só o que falhou, e o que passou sai dos achados, então o caso `bug_teste_falhando` fecha sozinho no ciclo seguinte do painel (antes a falha ficava valendo por 36 h) |
| `src/execucoes.mjs` | registro das execuções no painel, com fila local |
| `src/relatorio.mjs` | Markdown da ronda em `~/.spider/relatorios/AAAA-MM-DD.md` e `estado.json` |
| `prompts/revisao-diaria.md` | a mensagem da revisão (persona e perguntas vão na mensagem, nunca no system: mesma BASE do Vega) |
| `checagens/` | checagens por arquivo (ver o README da pasta) |
| `deploy/` | `instalar-vps.sh` e `spider.service` (systemd); `Dockerfile` e `docker-compose.yml` na raiz |
| `test/` | `spider.test.mjs` |

## Conexões
Banco: `supabase/migrations/20261030330000_painel_spider_backend.sql` (casos e ciclo), `...340000_painel_spider_logs.sql` (dossiê e achados), teste `supabase/tests/spider_logs.sql`. API: `services/painel-api/src/rotas/frota.rs` (`/spider/teia`, `/spider/conversa`) e `spider.rs` (ciclo). Tela: `apps/painel/components/spider/`. Playbook: `agentes/spider/TREINAMENTO.md`.
