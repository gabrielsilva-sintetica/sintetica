# Método de eficiência — código antes de IA

```
Projeto:     Sintetica (estrutura multi-agêntica / A2A)
Família:     Execução (fundacional; cresce a cada rodada com medidas e melhorias)
Origem:      pedido do Gabriel Silva, 2026-10-30; check-up medido em docs/diario/execucoes/MET-metodo-eficiencia--MD_EXECUCAO.md
Regras:      as do Gabriel, na íntegra, em `06_REGRAS_DO_GABRIEL_NA_INTEGRA.md` (valem mais que este texto)
```

> **Este MD não cria regra.** As regras de eficiência e de segurança são as que o Gabriel definiu (`06`, e os resumos `01` a `04`). Aqui ficam: o objetivo dele, **o que foi medido**, **como a estrutura está montada hoje** e **propostas** (marcadas como proposta, sem efeito até ele aprovar). Quem achar que falta algo sugere em uma linha, sem implementar (R13).
> **Objetivo do Gabriel (30/10):** tudo que puder ser script, programa nas máquinas, dado no Supabase ou consulta com índice não deve ser feito por IA, para evitar uso desnecessário dela. A IA fica para o que o código não resolve.

## 1. Ordem de custo (do mais barato ao mais caro)
Consulta e script vêm do pedido de 30/10. Do DeepSeek para baixo é a ordem do Manual de Bordo §2 (decisão do Gabriel).
| # | Degrau | Serve para | Custo |
|---|---|---|---|
| 1 | Consulta ao banco (função SQL, índice, `a2a`) | resposta que já está em tabela | ~0 |
| 2 | Script ou programa salvo (`scripts/`, `infra/`, cron, exe nas máquinas) | regra fixa e repetível | ~0 |
| 3 | Worker gratuito (DeepSeek primeiro) | texto, pesquisa, resumo, JSON, código simples | cota grátis |
| 4 | Haiku 5.5 médio: o Vega, o Edwin (scout e worker em Haiku baixo: `delegar_leitura`, `delegar_redacao`) | conversar, reenviar tarefas, conectar, ler, redigir (desde 01/11, pedido do Gabriel) | ~US$ 0,001 por volta com o prompt abaixo de 100 mil tokens |
| 5 | Sonnet | Distilla (estratégia de front) em Sonnet 5.5 médio; Spider (depuração) e código na fila da VPS em Sonnet 5.5 baixo | API (Distilla) e assinatura (VPS) |
| 6 | Opus 5.5 baixo (`consultar_opus`) | o que é difícil de verdade | 89% do gasto de 28 a 30/10 (antes da troca) |
| 7 | Diretor, Gerente ou Indústria | trabalho longo de repositório, GPU, imagem | cota da conta ou do plano |

Repositório (qualquer degrau): pelo Cloud Cursor ou pelo Origin (L8, regra do Gabriel de 31/10).
O Despachante (seção 6) já calcula, por tipo de trabalho, quem usar e por quê.

## 2. Cache e custo: o que foi medido (28 a 30/10, `llm_usage`)
- US$ 46,07 em 3 dias; **66% (US$ 30,58) em 28 chamadas frias** que regravaram a BASE inteira (~214 mil tokens).
- Conversa nova com a BASE no cache: **US$ 0,044**; fria: US$ 0,84 (Sonnet) a US$ 1,50 (Opus).
- A BASE foi de 33 mil a 214 mil tokens em 2 dias; cada 1.000 tokens novos custam ~US$ 0,004 por regravação e ~US$ 0,0003 por chamada.
- Medido pelo chat do cache e pelo do Edwin: mudar a lista de ferramentas regrava tudo; mudar o esforço não invalida a BASE; com cache frio, N pedidos simultâneos pagam N regravações; o cache de 1 h é renovado a cada 50 min até 6 h sem uso.
- Como está montado hoje: BASE congelada e versionada (`services/agente/base/`), atualizada com `npm run cache:atualizar -w @sintetica/agente`; lista de ferramentas fixa; o que varia vai na mensagem e não no system; renovador de cache; `ENV_E_CHAVES.md` (22,7 mil caracteres) e o índice do repositório entram na BASE.
- Teste de cache: duas conversas seguidas; a segunda deve ler ~210 mil do cache e gravar menos de 1.000. `cache_read = 0` com `cache_write` alto indica que algo antes do system mudou.

## 3. Dados e índices: o que existe
`memoria` (3.889 pedaços; 48% com embedding, Gemini grátis com cota diária), `manual_de_bordo` (33 fichas), `acessos` (cofre), `drive_arquivos` (índice do Drive por cliente, novo), `saude_checks` e `spider_casos` (histórico e casos da varredura), `ritual_estado` (rituais por worktree), `despacho_*` (Despachante), `llm_usage` (agora com `tool_names`). Regra de onde guardar cada dado: `docs/integracoes/supabase-guia-de-uso.md`.

## 4. Rotinas do Vega com pré-checagem
- `painel.rotina_precheck` decide em SQL se a conversa vale; o sensor do Drive (`painel-api/src/sensor.rs`) atualiza o índice de graça antes. Sem o que fazer, a conversa não abre e o motivo fica em `vega_routines.ultimo_precheck`. "Rodar agora" ignora a pré-checagem.
- Medido: `clientes-diario` custou US$ 2,56 (29/10) e US$ 3,68 (30/10) por execução. `crm-follow-up` tem os passos 1 e 2 em SQL.
- O piso de 3 dias em `clientes-diario` (fontes e repositórios ainda sem sensor) é uma configuração minha: `vega_routines.forcar_a_cada_dias`, o Gabriel muda ou apaga quando quiser.

## 5. Máquinas, programas e cron
`scripts/eficiencia/` (varredura de saúde, relatório de custo, verificador de rituais) roda na máquina do Grok por cron ou no Windows por tarefa agendada; a `painel-api` também roda a varredura sozinha a cada 15 min (Spider). Comandos prontos em `scripts/eficiencia/README.md`.

## 6. Delegação, multiplicidade e o Despachante
Sol (Vega) → Diretores (Grok Bots) → Gerentes (Claude Code, Antigravity, Codex, Cursor CLI), Indústrias (Cursor Cloud, Colab, máquina do Grok), Workers (chats de navegador) e Especialistas (Distilla, Veluna, Zombee, Prompt-Lens, Spider). Quem faz o quê: `docs/integracoes/manual-de-bordo.md`.

**Multiplicidade (regra do Gabriel, Manual de Bordo §3 e `06`: segmentar ao máximo):**
- **Toda conta de IA aceita muitos chats ao mesmo tempo**: Claude Max, Antigravity, Codex, Cursor e todos os Workers. Agente novo = chat novo na mesma conta (outra sessão ou terminal, outro chat no navegador, outro projeto). Conta "em uso" nunca é bloqueio.
- **Todo Gerente, Worker e Indústria vale para várias frentes ao mesmo tempo**, cada frente com a sua branch e a sua worktree: Claude Code com muitas sessões em cada uma das duas contas Max; Antigravity com vários projetos e chats por conta; Codex em várias sessões na cota do ChatGPT Plus; Cursor Cloud com várias Indústrias, cada uma na sua branch; Workers com um chat por pedaço (o DeepSeek não acaba). Um Diretor orquestra muitas frentes de uma vez.
- Conflito só existe no mesmo chat ou na mesma pasta e branch; a saída é chat novo e worktree própria.
- Pedido a Diretor leva em média 22 min (medido, 86 concluídos): por isso as frentes saem todas juntas.
- **Despachante** (backend, novo): `painel.despachar_sugestao` devolve, para um tipo de trabalho ou uma tarefa em texto, o ranking de ferramentas com o motivo (ordem do Manual de Bordo §2), as contas e sessões em andamento e **como multiplicar cada uma**, mais uma proposta de frentes (chat novo; branch e worktree para código). `painel.lotacao` mostra o quadro. Sessão em andamento é só informação, nunca bloqueio.

- **L6. Terceirize com a frota, sempre.** *Origem (R13): pedido do Gabriel, 2026-10-30: "Por que caralhos iria gastar 3 dólares só pra isso ??? Tem que terceirizar tudo isso com as Grok Machines e etc uai, seja inteligente! Coloca isso como parte do método sempre".* Trabalho de redigir, montar, pesquisar, resumir, transcrever, gerar peça ou código simples **vai para a frota (Task Giver → Diretor → Workers gratuitos, Gerentes e Indústrias na cota da assinatura)**, e o painel retoma por código (agendador, RPC). A conversa do Vega (US$ 2 a 3 cada) fica para decidir, conversar e delegar. Antes de montar qualquer fluxo novo que usaria o Vega ou a API do Claude para produzir conteúdo, desenhe-o como **pedido à frota + entrega por `a2a`/RPC + passo por código**; o modelo de referência é o Edwin (`docs/integracoes/edwin.md`) e a proposta do CRM (`docs/comercial/propostas-e-contratos.md`, seção 3c).
- **L7. Teste sem modelo.** Teste no ar de fluxo com IA roda por script que troca o modelo pelo conteúdo pronto (`docs/comercial/modelos/ferramentas/teste_no_ar.py`, `scripts/painel/`), e cria e apaga os próprios dados. A geração real vai pela frota, não pelo Vega.

- **L8. Repositório pelo Cloud Cursor e pelo Origin.** *Origem (R13): Gabriel, 2026-10-31: "TODAS as buscas de repositório, leituras, reorganizações, merge, commits, pushes.... tudo que envolve repositório (inclusive a própria leitura que o Distilla tem que fazer sempre do Repo de frontend, que o Edwin precisa fazer de vários para absorver contexto, que o VEGA faz constatemente de dados gigantescos de repositórios, que todos os gerentes e diretores precisam muitas vezes fazer para se contextualizar..). TUDO isso daqui pra frente será através do Cloud Cursor e do Origin, SEMPRE que possível ... Cloud Cursor quando quiser por CLI (que é o mais ideal acima de tudo para os agentes do painel), Origin quando estiver num fluxo natural de navegador. ... Isso é REGRA! Vai baratear muito todos os custos e vai deixar tudo mais rápido."* Busca, leitura de contexto (Vega, Distilla, Edwin, Diretores e Gerentes), varredura, reorganização, merge, commit e push vão a um **Cloud Agent do Cursor** (API v1 ou CLI `agent`), que lê na VM dele e devolve só o resultado; no navegador, pelo **Origin**. No painel: `repo_pelo_cursor` (modo ler ou alterar) e `ver_agente_cursor`, conta `cursor-2` primeiro e `cursor-1` de reserva (troca sozinha quando uma recusa). Medido em 31/10: leitura de uma pasta em 16,5 s, sem token do Vega. O Spider audita (orientação `repositorio-pelo-cloud-cursor` e checagem `repo-pelo-cursor`). Detalhe: `docs/integracoes/cursor.md` §7.

## 7. Credenciais e continuidade (do Gabriel: R5, cofre, `06`)
Login, senha, 2FA e tutorial ficam no cofre (`painel.acessos`, `a2a acesso`); bot lê o cofre antes de pedir ao Gabriel; valor de segredo nunca em MD nem no Git (só rótulo e nome de variável). Medido: 22 acessos, 8 com senha no Vault, 0 em texto, 0 padrões de chave no Git. Troca de conta só com limite atingido (rodízio). Continuidade: MD de execução com bloco RETOMADA, `docs/memorias/` ao fim, `a2a continuidade enviar` (hoje 4 documentos contra 31 memórias).

## 8. Rituais e higiene (do Gabriel: `06`)
O Spider (varredura e `painel.ritual_estado`) só **mostra** o estado dos rituais por worktree: MD de execução mexido, memória em `docs/memorias/`, higiene, nomes. Medido em 30/10: 19 worktrees; o checkout principal estava 288 commits atrás da origin/main. Limpeza de worktrees e branches segue a higiene dele: depois de merge e testes, ele é consultado antes de apagar, e os logs vão para a main antes.

## 9. Como medir (sem IA)
| O quê | Como |
|---|---|
| Custo e cache por dia, conversa fria, tipo de conversa | `node scripts/eficiencia/relatorio-de-custo.mjs --dias 7` ou `GET /v1/painel/spider/relatorio` |
| Saúde de comandos, agentes, rotinas, cache, custo, rituais | `node scripts/eficiencia/varredura-de-saude.mjs` ou `GET /v1/painel/spider/saude` |
| Rituais por worktree | `node scripts/eficiencia/verificar-rituais.mjs` |
| Quem usar para um trabalho | `POST /v1/painel/spider/despachar`, `a2a despachar` |
| Tamanho da BASE em tokens | `npm run base:contar -w @sintetica/agente -- --env <arquivo>` |
| Velocidade por ferramenta | `a2a metricas --dias 14` |

## 10. Propostas (nada disto está em vigor; o Gabriel decide)
| Proposta | Hoje | Ganho |
|---|---|---|
| Sensor de hash de página e de commit para fontes e repositórios na `clientes-diario` | a IA relê site e commits | tirar o piso de 3 dias |
| `ENV_E_CHAVES.md` fora da BASE, como consulta | 22,7 mil caracteres lidos do cache em toda chamada | BASE menor |
| `memoria:indexar` agendado | 48% de cobertura | busca vetorial completa |
| Evento por tarefa de Worker com a ferramenta | não existe contagem de Workers grátis × Claude | medir a delegação |
| BASE menor: tabelas de referência (variáveis, rotas) como índice na BASE, texto inteiro sob demanda (sugestão do chat do cache, 31/10; itens 2.6 de `docs/integracoes/vps-catalogo-de-softwares.md`) | 400 mil caracteres (~228 mil tokens) lidos em toda volta, US$ 0,046 por volta no Sonnet; os 5 maiores arquivos somam 32% | menos tokens por volta; só com teste de respostas antes e depois, junto de um `cache:atualizar` |
| Batch API (50% mais barato, soma com o cache) para o que ainda for API e puder esperar (sugestão do chat do cache, item 2.7) | chamadas síncronas | metade do preço no que esperar |
| Rotinas do Vega pela fila da VPS (`claude -p`, assinatura) depois da pré-checagem, em vez de conversa pela API (sugestão do chat do cache, item 3.6) | conversa pela API | tirar a rotina do custo da API |

## 11. Registro de melhorias (uma linha por rodada, com número)
| Data | Melhoria | Antes | Depois |
|---|---|---|---|
| 2026-10-30 | BASE congelada, lista de ferramentas fixa (chat do cache) | conversa nova US$ 1,55 | US$ 0,044 com cache quente |
| 2026-10-30 | Sonnet no chat, Opus só no complexo (chat do cache) | Opus = 89% do gasto | a medir em 7 dias |
| 2026-10-30 | MET: check-up, índice do Drive, pré-checagem, relatório, varredura, `tool_names` (no ar, Fly v52) | rotinas de US$ 2,56 a US$ 3,68 por dia, sem relatório nem varredura | rotina sem mudança = US$ 0 (a medir amanhã); varredura achou 8 avisos reais |
| 2026-10-30 | MET 2: Spider roda sozinho, rituais por worktree, Despachante com multiplicidade | Spider só por script; sem quadro de rituais nem de lotação | ver `MET-metodo-eficiencia--MD_EXECUCAO.md` |
| 2026-10-30 | **L6 e L7 (C4):** proposta do CRM pela frota (Task Giver → DeepSeek → `a2a proposta entregar`; o painel monta o .docx por código) e teste no ar sem modelo | gerar uma proposta = conversa do Vega de US$ 2 a 3 (medido: 9 a 11 rodadas a US$ 0,28 a 0,38) | geração na cota do Grok, sem crédito de API; montagem do .docx e Drive por código (US$ 0) |
| 2026-10-31 | **L8:** repositório pelo Cloud Cursor e pelo Origin (`repo_pelo_cursor`, contas cursor-2 e cursor-1, Spider auditando) | Vega lia arquivos do GitHub para o próprio contexto (`ler_arquivo_repo` 12 e `buscar_no_repo` 10 chamadas em 7 dias, cada arquivo entrando no Sonnet) | Cloud Agent lê e devolve só a resposta (16,5 s medido); a medir em 7 dias com a checagem `repo-pelo-cursor` |
| 2026-10-31 | **L8 rodada 2, pool do banco:** cache leve (`painel.cache_leve`) nas leituras pesadas; painel-api com 6 conexões e nenhuma presa; Spider vigia (`pool-do-banco`) | pooler lotado (15/15, "max clients reached"), `spider_teia` 1,6 s (89 min de banco), até 44 s na contenção; `list_fleet` 1,1 s | `spider_teia` 20 ms, `list_fleet` 34 ms, seções 17 ms; pooler 7 de 15 |
| 2026-10-31 | **L8 rodada 3, índice dos repositórios:** `painel.repo_arquivos` + `repo_achar` (timer da VPS, sem IA) e `achar_no_repo` no núcleo; árvore e busca do GitHub fora do núcleo | busca do GitHub: 813 a 884 ms e 19,6 mil a 56 mil caracteres por busca | índice: 313 a 520 ms (209 ms dentro do Fly) e 340 a 2.369 caracteres (17 a 115 vezes menos texto); 2.501 + 422 arquivos |
| 2026-10-31 | **L8 rodada 4, BASE com referência sob demanda:** 8 documentos técnicos entram só com título e seções | BASE 419.911 caracteres (~237 mil tokens): ~US$ 0,047 por volta (leitura do cache) e US$ 0,95 a cada esfriada | BASE 281.935 (~159 mil tokens): ~US$ 0,032 por volta (−33%) e ~US$ 0,64 a cada esfriada (cálculo pelo preço medido; sem conversa de teste, por ordem do Gabriel) |
| 2026-11-01 | **Rodada 6, modelos por tarefa (pedido do Gabriel: "Percebo que até o modelo Sonnet é demais para as tarefas cotidianas, para tudo que é reenvio de tarefas, conexões do VEGA, 90% de tudo, pode deixar o Haiku, as tarefas são muito simples, não faz sentido o custo. O Edwin, como ele vai redirecionar as tarefas para outras IAs, para Workers, etc, Haiku também. Só o Distilla que realmente faz sentido para fazer estratégia de alto nível, assim como o Spider para debugging, mas todos eles com baixo nível de esforço (o esforço mínimo possível ...)"):** Vega e Edwin no Haiku; Distilla (Opus) e Spider (Sonnet) mantidos; todos em esforço mínimo; BASE 283 mil → 186 mil caracteres e núcleo de ferramentas 68 → 20 (uso real de 14 dias) para o prompt do Vega ficar abaixo de 100 mil tokens (o Haiku cobra 5x acima disso) | Vega no Sonnet em esforço alto: prompt 166 mil tokens, ~US$ 0,033 por volta, ~US$ 0,95 por esfriada | prompt 98.352 tokens (contagem da API), ~US$ 0,001 por volta (−97%) e ~US$ 0,02 por esfriada; conversa longa passa de 100 mil e paga a faixa longa do Haiku (~US$ 0,005 a 0,008 por volta) |
| 2026-11-01 | **Rodada 6, ajuste do Gabriel ("NÃO NÃO NÃO, Distilla no Sonnet também, Sonnet alto, entendeu ?"):** Distilla no Sonnet em esforço alto (agente do painel e fila da VPS); o resto igual | Distilla no Opus | Sonnet 5.5 alto |
