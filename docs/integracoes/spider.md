# Spider: a aranha que interconecta a teia dos agentes

> Especificação do Especialista **Spider** (pedido do Gabriel, 2026-10-30): interconecta as teias de todos os agentes, vigia erros e eficiência, conserta o que o código conserta e vira especialista em debugging. **Estado: homologado pelo Gabriel em 2026-10-30** (Especialista, Spider, prata-aço; decisões 1 a 3 da seção 9). Nasce depois do check-up e do método de eficiência (`processo/05_METODO_DE_EFICIENCIA.md`), que são a base dele. Espaço no repositório: `agentes/spider/`.

## 1. Função em uma frase
Spider é o **sentido e a mão** da frota: um conjunto de programas (SQL, scripts, cron) que enxerga onde a teia dos agentes está presa e conserta o que tem regra, e **uma IA vestida de Vega** que só entra para o que o código não resolve (causa de erro novo, decisão, conserto de código).

| Faz | Como | Quem |
|---|---|---|
| Interconectar | monta a teia: nós = agentes (com a saúde de cada um), fios = quem criou quem, quem conversou com quem, comandos do Vega | `painel.spider_teia` (SQL) |
| Vigiar erros | varredura a cada 15 min: comando parado, agente preso, rotina travada ou atrasada, execução parada, falha de comando, cache frio, custo do dia, memória sem embedding, acesso sem tutorial | `painel.saude_varredura` e `scripts/eficiencia/varredura-de-saude.mjs` |
| Vigiar eficiência | custo e cache por dia, conversa fria, tipo de conversa, candidatos a virar código | `painel.eficiencia_relatorio` e `relatorio-de-custo.mjs` |
| Consertar | agente preso → offline; rotina travada → destravada; execução aberta e parada → encerrada | `painel.saude_consertar` (`--consertar`) |
| Diagnosticar o que o código não vê | abre uma conversa "Spider: <achado>" com o achado, o histórico e o playbook | IA (Vega vestido), seção 5 |

## 2. Camada na hierarquia (recomendação)
**Especialista, fora da hierarquia, ligado direto ao Vega** (como Distilla, Veluna, Zombee e Prompt-Lens), com fios para todas as camadas.
- **Por que não Diretor:** Diretor orquestra trabalho (cria e opera outros agentes, 24 h, pela rotina de 5 min). O Spider não distribui trabalho: observa e conserta. Se fosse Diretor, entraria na fila de 22 min de latência média dos Grok Bots (medido), justamente ele, que existe para destravar fila.
- **Por que Especialista:** função fixa e treinada; o Vega o chama direto; o desenho da teia atravessa Diretores, Gerentes, Indústrias e Workers sem pertencer a nenhum. Na galáxia: estação própria no cinturão dos Especialistas com **fios a todos os corpos** (a teia).
- Se o Gabriel preferir Diretor, nada no código muda: só `camada` na ficha do Manual de Bordo e o lugar na galáxia.

## 3. Entradas e saídas
| Entrada | De onde |
|---|---|
| Estado dos agentes, comandos, mensagens, execuções | `painel.agents`, `commands`, `agent_messages`, `runs` |
| Rotinas | `painel.vega_routines` (`last_status`, `ultimo_precheck`) |
| Custo e cache | `painel.llm_usage` (`tool_names` desde esta versão) |
| Memória, cofre | `painel.memoria`, `painel.acessos` (só o tutorial e o estado, nunca o valor) |
| Logs da máquina e do Fly | (fase 3) |
| **Saída** | linha em `painel.saude_checks` (histórico, tendência); conserto aplicado (contagem); conversa "Spider: ..." quando precisa de IA; aviso no rádio da galáxia |

## 4. O que faz sozinho, só com código (estado em 30/10)
| Achado | Gravidade | Conserto | Estado |
|---|---|---|---|
| agente `busy`/`online` sem sinal há 2 h | aviso | marcar offline | **feito** (medido: 3 agentes presos há 16 h em produção) |
| rotina `running` há mais de 2 h | alerta | destravar (vira `error` com o motivo) | **feito** |
| execução aberta sem evento há 6 h | aviso | encerrar com o motivo | **feito** |
| rotina atrasada ou com erro | aviso | conferir agendador / IA | **feito** (detecta; o conserto de erro é da IA) |
| comando pendente/entregue há mais de 30 min, aceito há mais de 3 h | aviso | IA ou gente decide (reenviar ou cancelar) | **feito** (detecta) |
| comando falhou nas últimas 24 h | info | IA lê o `result` | **feito** (detecta) |
| 3 ou mais chamadas frias em 24 h | aviso | conferir BASE e renovador (playbook) | **feito** (detecta) |
| custo do dia acima do dobro da média de 7 dias | aviso | IA vê o que mudou | **feito** (só informa; nenhum teto) |
| memória sem embedding | info | `memoria:indexar` | **feito** (detecta) |
| chave de API vencida ou login caído | alerta | religar pelo cofre (Grok Machine) | proposta (fase 4): hoje o check-up diário do Grok Machine cobre os logins |
| Fly fora do ar, deploy de árvore velha | alerta | `flyctl status`, redeploy da main | proposta (fase 4) |
Nenhum conserto cria trava, confirmação ou limite (R10, R13): o Spider só muda o **estado preso**, e cada mudança fica escrita no texto da linha.

## 5. Quando chama IA, e como (sem inflar o cache)
- **Quando:** a varredura sai com achado de conserto `ia` que se repete (2 varreduras seguidas) ou com alerta que o código não conserta.
- **Como:** a painel-api abre uma conversa do Vega com título e descrição que batem (R12): `Spider: <achado resumido>`, Sonnet 5.5, esforço **médio**. É o padrão do Edwin: o Spider é o **Vega vestido**. **Mesma BASE e mesma lista de ferramentas do Vega**; a persona e o playbook vão **na mensagem**, nunca no `system` (um papel novo seria uma segunda BASE: US$ 0,84 por conversa em vez de US$ 0,044).
- **Custo esperado:** conversa com a BASE no cache, cerca de US$ 0,05 a US$ 0,15 com poucas voltas. Achados do mesmo tipo na mesma hora **entram na mesma conversa** (o primeiro aquece).
- **Gatilho:** é a fase 2 (precisa de painel-api); até lá, o Grok Machine ou o Gabriel abre a conversa colando o achado de `varredura-de-saude.mjs`.
- **BASE:** nenhum arquivo novo. Uma seção curta no guia `services/agente/instrucoes/METODO_DE_EFICIENCIA.md` (já está na BASE) diz que o Spider existe e como chamá-lo. O playbook de debugging (`agentes/spider/TREINAMENTO.md`) fica fora da BASE e vai na mensagem só quando o assunto é erro.

## 6. Treinamento
`agentes/spider/TREINAMENTO.md` é o playbook: sintoma → causa provável → checagem por código → conserto, tirado dos incidentes reais (deploy de árvore velha derrubando o Manual de Bordo, cache frio por mudança de ferramenta, `pull_commands` roubando comando, `FLY_API_TOKEN` quebrando o deploy, rotina de 5 min, migration negada pelo modo automático). **Cresce a cada incidente**: ao fim de toda execução que resolver um erro novo, o agente acrescenta uma linha lá (é a continuidade do Spider, junto de `docs/memorias/`).

## 7. Espaço no repositório e registro
| Onde | O quê |
|---|---|
| `agentes/spider/` | README, TREINAMENTO, `prompts/pedido-de-conserto.md` (a mensagem da conversa de IA), `rotinas/` (cron e comandos), `identidade/` (logo, tokens, protótipo da teia, sons) |
| `scripts/eficiencia/` | os programas do Spider (varredura, relatório) |
| `supabase/migrations/20261030300000_painel_metodo_de_eficiencia.sql` e `...300500_painel_spider.sql` | `saude_*`, `eficiencia_relatorio`, `spider_teia`, ficha `spider` no Manual de Bordo (candidato) |
| Manual de Bordo (`painel.manual_de_bordo`, slug `spider`, camada `agente`, status `candidato`) | já registrado pela migration; homologar: `a2a manual gravar --slug spider --status homologado` |

## 8. Identidade visual (proposta; protótipo em `agentes/spider/identidade/`)
- **Quem é:** aranha mecânica poderosa, metal frio com fios de luz. Corpo de placas facetadas, oito pernas articuladas com juntas, núcleo luminoso no abdômen e lentes no tórax; da ponta do abdômen sai o fio de luz que é a teia.
- **Cor própria:** **prata-aço frio** (`--spider: #aeb9ca`, fio `#eaf3ff`). Não colide com o roxo do Vega (`#a855f7`), o cobre do Edwin (`--warm`), o verde de sucesso (`--ok`), o verde-água (`#5eead4`) e o azul-céu (`#38bdf8`) já usados na galáxia: é a única cor **dessaturada e fria**. Faíscas de solda em âmbar (`--spider-solda: #ffcf70`) só durante o conserto; o alerta usa o vermelho do sistema.
- **Estados:** *tecendo* (fios pulsam devagar, aranha parada no centro da teia), *consertando* (aranha corre pelo fio até o nó preso, faíscas de solda, o fio volta a acender), *alerta* (pernas erguidas, pulso vermelho nos nós presos), *dormindo* (sem achados e tela parada: fios apagados a 30%).
- **Componente de teia:** SVG com os nós por camada (mesmos anéis da galáxia), fios `cria`, `conversa` e `comando` com espessura pela contagem, aranha animada, dados de `painel.spider_teia`. Protótipo autônomo em `agentes/spider/identidade/prototipo-teia.html` (abre no navegador, sem build, respeita `prefers-reduced-motion`).
- **Sons** (padrão de `apps/painel/lib/sons.ts`: chip de onda quadrada misturado com viagem espacial, Web Audio, sem arquivo): `spiderTece` (arpejo curto e suave descendo, fio sendo puxado), `spiderConserta` (rajada de bipes agudos e ruído curto de solda), `spiderAlerta` (dois pings graves com cauda), `spiderPairar` (servo baixo e tique de vidro). Parâmetros no README da pasta; o protótipo toca os quatro.
- **Só vira tela depois de aprovada, aplicada e conferida no ar** (decisão do Gabriel): hoje existe o protótipo e os dados, não há tela publicada.

## 9. Decisões que dependem do Gabriel (recomendação em negrito)
1. Camada: **Especialista** (ou Diretor).
2. Nome de exibição: **Spider** (alternativas: Tecelão, Aracne).
3. Cor: **prata-aço `#aeb9ca`** (alternativa: um âmbar, que lembra aviso).
4. Autorizar a fase 2 (conversa de IA aberta pela painel-api) e a fase 3 (componente na galáxia).

## 10. Fases
| Fase | Entrega | Estado |
|---|---|---|
| 1 | dados e código: varredura, consertos, relatório, teia em SQL, histórico `saude_checks`, ficha no Manual | **feito na branch**, no ar depois da migration e do deploy |
| 2 | gatilho de IA: a `painel-api` (`spider.rs`) roda `painel.spider_ciclo` a cada 15 min e abre UMA conversa "Spider: ..." (Sonnet, esforço médio, mesma BASE) para os casos que apareceram em 2 varreduras seguidas e ainda não tiveram conversa nas últimas 12 h | **feito** (no ar depois do deploy) |
| 3 | componente de teia e estação do Spider na galáxia; sons em `sons.ts` | proposta (protótipo pronto) |
| 4 | sentidos novos: chave vencida, Fly e deploy, logs da máquina, sensor de fontes e repositórios dos clientes | proposta |

## 11. Rituais de sessão, Despachante e multiplicidade (backend, migration `20261030330000`)
- **Rituais:** `scripts/eficiencia/verificar-rituais.mjs` mede cada worktree com o git (sujo, commits à frente e atrás da origin/main, MD de execução mexido, memória em `docs/memorias/`, mesclada) e manda para `painel.ritual_registrar`; `painel.saude_rituais()` entra na `saude_varredura()` como achados que só informam (MD de execução ausente, memória ao fim, higiene candidata, checkout principal defasado, conversa sem nome). Não há alarme por árvore suja: trabalho em andamento sem commit é o método do Gabriel (B1). Os rituais são os dele (`processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md`).
- **Despachante:** `painel.despachar_sugestao` (rota `POST /v1/painel/spider/despachar`, `a2a despachar`) e `painel.lotacao` (`GET /v1/painel/spider/lotacao`, `a2a lotacao`). Dados de `painel.despacho_*`, que vêm do Manual de Bordo §2 e §3. Devolve o ranking com o motivo, as contas e **como multiplicar cada ferramenta**: toda conta aceita muitos chats ao mesmo tempo; todo Gerente, Worker e Indústria vale para várias frentes, cada uma com chat novo e, em código, branch e worktree próprias. Sessão em andamento é informação, nunca bloqueio.
- **Rotas** (`/v1/painel/spider/`): `teia`, `saude`, `casos`, `relatorio`, `consertar`, `ciclo`, `rituais`, `lotacao`, `despachar`.

## 11. Aplicação na VPS (2026-10-30, pedido do Gabriel)
"Quero que o Spider fique rodando o tempo inteiro, lendo os logs que cada Diretor envia (e pedindo logs também) para saber se regras de eficiência estão sendo seguidas, se execuções podem melhorar com multiplicidade de fluxo, se regras erradas foram criadas, se algum processo poderia ser melhor, se algum debugging pode acontecer por máquina interna." Com a VPS da Hostinger, o Spider ganhou a **aplicação executável** `services/spider/` (Node, sem dependências, systemd ou Docker):
- **sondas** (60 s) dos serviços e da máquina; **ronda** (5 min) com os analisadores sobre o dossiê `painel.spider_logs`; **pedido de logs** aos Diretores que trabalham sem escrever (`talk_to_agent`, `author: spider`); **revisão diária** com o agente de API Claude (`POST /v1/interno/spider/conversa`, o Vega vestido, mesma BASE);
- os achados (aviso e alerta) entram em `spider_casos` por `painel.spider_achar`; o ciclo da painel-api cuida do conserto por código e abre a conversa de IA se o caso repetir (um só caminho);
- nada cria trava: regras suspeitas só são apontadas ao Gabriel (R13). Instalação, comandos e arquivos: `services/spider/README.md`.

## 12. Orientações do Gabriel: o Spider soma o que ele fala e audita se seguem (migration `20261030370000`)
Pedido do Gabriel (31/10): o que ele repete aos chats (Gerente não chama o Vega, todo prompt no método do Prompt-Lens, só pedir a ele o que realmente não dá para fazer sozinho, baixar elementos de Workers por link de compartilhamento e limpar depois) deve ficar guardado e ser conferido o tempo todo.
- **Guardar:** `painel.orientacoes` (`a2a orientacao gravar`). **Só grava com as palavras do Gabriel e a origem** (a função recusa sem elas: nenhuma orientação é invenção de agente, R13). O documento vivo `processo/07_ORIENTACOES_DO_GABRIEL.md` sai do banco (`a2a orientacao md`), e o `CLAUDE.md` aponta para ele.
- **Somar:** `painel.orientacao_candidatas` lê as mensagens do Gabriel (chat do Vega e mensagens a agentes) com marcas de repetição ("sempre", "nunca", "já falei", "não faz sentido"...) e a revisão diária do Spider transforma o que for orientação em registro, com a frase dele.
- **Lembrar (impedir antes):** o trigger `trg_commands_orientacoes` acrescenta os lembretes ao texto de todo comando de texto (`send_message`, `start_task`) para os agentes, por camada.
- **Auditar:** `painel.orientacoes_varrer` procura desvios em mensagens, comandos, resultados e eventos (regex guardada na própria orientação); `orientacoes_perguntar` manda **uma mensagem só** ao Grok Machine com as perguntas vencidas (a cada 24 h), e `orientacoes_respostas` lê o formato `<n>: CONFORME`, `<n>: VIOLACAO: <onde>` ou `<n>: SEM_DADOS`. Desvio vira achado e entra na `saude_varredura` (a `painel-api` roda `orientacoes_ciclo` a cada 15 min); o que repete abre a conversa "Spider: ...". Rotas: `GET/POST /v1/painel/spider/orientacoes`, `GET .../orientacoes/candidatas`.
- **Limites reais:** os detectores são texto (regex), servem de suspeita; a pergunta aos Diretores é o que confirma. VMs e outras máquinas entram como mais um destino de pergunta quando o Grok Machine ou o Spider da VPS (`services/spider/`) as chamarem.

## 13. Auditor constante e modo conserto (2026-10-31, pedido do Gabriel)
"O Spider deve funcionar constantemente na auditoria, consertando todos os processos, os prompts, melhorando tudo e corrigindo bugs." A aplicação da VPS (seção 11) ganhou o **auditor**, o **modo conserto**, a **caça a bugs** e o **registro das execuções**. Detalhe, comandos e variáveis: `services/spider/README.md`.
- **Audita sem IA:** prompts (numeração, conteúdo variável no system, placeholder perdido, tamanho, BASE congelada em dia), custo e cache (conversa fria, Opus dominante, cache baixo, conversa cara), logs, máquina, serviços da VPS e testes e linters da frota (04:30). Cada achado sai com causa provável e correção proposta; cada incidente resolvido vira um arquivo em `services/spider/checagens/`.
- **Conserta com o Claude Code da VPS (assinatura, sem token de API):** achado de prompt, ficha, regra, script ou código da frota abre `claude -p` numa worktree, na branch `spider/<achado>`; o Spider confere por código (o achado sumiu, o teste da área passa), comita, empurra a branch e deixa a nota no painel. **Nunca mescla na main: a decisão é do Gabriel.** Nenhuma trava, confirmação ou expiração criada (R10, R13); os números (6 por dia, 2 tentativas, 25 min) são ritmo, em variável.
- **Visível no painel:** `painel.spider_execucoes` (tipo, duração, modelo, tokens, equivalente em API) e `llm_usage` com custo 0 e propósito `spider-vps:<tipo>`; casos `spider_proposta_de_conserto` até a branch entrar na main.
- **Custo:** código, zero de IA; conserto, assinatura (o equivalente em API de cada um fica registrado só como informação).
- Primeiro conserto real (31/10): item "14." duplicado no prompt do Vega (`services/agente/src/papeis.ts`), com a referência "item 17" atualizada para 18, em 41 s na branch `spider/prompt-numeracao-41ade94c`.
