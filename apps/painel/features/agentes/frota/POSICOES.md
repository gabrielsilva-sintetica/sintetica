# Por que cada coisa fica onde fica na galáxia

Pedido do Gabriel (2026-10-30): "cada lugar tem que ter um porquê, não é pra ser aleatório". Tudo nasce em `galaxia.ts` (`montarGalaxia`), é determinístico (mesma frota, mesmo desenho; nenhum `Math.random`, o teste `galaxia-posicoes.test.ts` confere) e cada corpo carrega um campo `porque` que a tela mostra: o cartão ao passar o mouse ("Por que aqui"), o painel do projeto focado ("Por que fica aqui") e o `<title>` de planetas, estações, sede e especialistas.

Geometria: o Vega (sol) no centro; as direções são ângulos em volta dele (o desenho é achatado, então a conta usa a mesma elipse que põe o corpo na tela). Paisagem e retrato seguem o mesmo critério.

## Critério de cada tipo de corpo

| Corpo | Onde fica | Por quê (dado real) |
|---|---|---|
| **Sol (Vega)** | Centro | Tudo na frota gira em torno do cérebro do painel. |
| **Diretores centrais** (Grok Machine, Task Giver, VEGA Chat, VEGA Retro) | Anel de 172 em volta do sol, em ordem fixa por papel | A ordem é fixa no código (não vem de dado). O que vem de dado: o anel inteiro gira para o **VEGA Retro ficar de frente para a sede**, porque ele atualiza o painel e a sede é o painel. |
| **Cobaia** | Anel um pouco mais fora (205), menor | Bot de testes, fora da linha de comando. |
| **Planeta de cliente com agente trabalhando** | Órbita de trabalho (380×270), **do lado do diretor que o comanda**: a direção média dos centrais cujos filhos diretos (bots de tarefa) têm esse projeto, a mesma conta das linhas de comando | O comandante vem de `pai` (quem criou o bot de tarefa). A vaga livre mais perto dessa direção; quem tem mais tarefa em aberto escolhe primeiro. Tamanho = nº de agentes. |
| **Planeta de cliente sem agente** | Cinturão de fora (430×304), menor | Sem trabalho agora, fica longe do Vega. Entra numa **fila que sai do Task Giver** (quem cria as tarefas), no sentido horário: **mais tarefas em aberto entra primeiro** (`tasks.open` da Carteira, `GET clients`). Sem esse dado, ordem alfabética e o cartão diz isso. |
| **Vagas dos planetas** | Espaçadas por igual no que sobra depois de reservar o canto da sede (±28°) e o canto dos especialistas (±25°) | Nenhum planeta de cliente cai onde moram a sede e os especialistas. |
| **Estações do Vega** (relés) | Raio 272, **no vão entre dois planetas vizinhos**, de preferência onde há tráfego agora; sem tráfego, de reserva nos maiores vãos; sem planetas vizinhos, nos maiores vãos entre diretores | A nave sai do relé mais perto do planeta com tráfego. Nunca em cima de um planeta nem nos cantos reservados. São duas (as duas peças do Vega). |
| **Sede (Painel A2A)** | Canto de baixo à direita, o mais longe dos clientes | É a casa da Sintetica (o próprio painel). Em órbita só os módulos reais (Supabase, Fly.io, Vercel, GitHub, Drive) e os agentes do painel; feixe até o sol. |
| **Estações de projetos da Sintetica** (Site; produto/interno que não é especialista) | Arco entre a sede e o sol | Não são clientes, por isso são estação, não planeta. Interno junto da sede (de casa); produto um pouco mais perto do Vega; dentro do tipo, por nome. |
| **Especialistas** (Spider, Distilla, Veluna, Zombee, Prompt-Lens) | Leque no canto de cima à esquerda, oposto à sede | Ficam fora da hierarquia: o Vega os chama direto (feixe ao sol). Ordem: Spider, homologados, em homologação (tracejados); dentro do grupo, por nome. O Spider fica mais para dentro porque dele sai a teia até todos os corpos. |
| **Estação de bot de tarefa** | Sem seção do projeto: orbita o planeta (ou a sede, ou o diretor) do projeto dela. **Com seção do projeto (`metadata.section` do cadastro): estaciona na doca da cidade dessa seção**, no chão do planeta | A tarefa é daquele projeto; quem a criou é o `pai`; a seção diz em que cidade ela trabalha (ver "O bot de tarefa na cidade dele"). |
| **Agentes (gerente, worker, indústria)** | Em volta do corpo do projeto deles; os hospedados por um bot de tarefa orbitam a estação dele | Cada agente fica junto de quem o comanda (`pai`, `projeto`). Ordem em volta: gerentes, agentes, workers, indústrias, depois por nome; o primeiro começa sempre no alto. |
| **Velocidade das órbitas** | Segundos por volta pelo tipo do corpo: worker 45 s, gerente 75 s, indústria 100 s, estação 130 s (em volta de uma estação, ×0,55) | Pelo peso do corpo, nunca pelo estado (o estado mudaria o giro no meio da tela). |
| **Nave** | Só na rota entre o relé do Vega (ou a sede) e um planeta com tráfego; no sentido dos dados (pedido indo, resultado voltando) | Tráfego = última mensagem do projeto nos últimos 30 min, ou agente trabalhando. Tamanho de 16 a 24 pelo nº de agentes do destino; duração 5 s se o destino está trabalhando, senão 10 s. Sem tráfego, sem nave. |
| **Linha de comando** | Do diretor central ao planeta onde estão os bots dele | `pai` → `projeto` dos filhos diretos do diretor. |
| **Feixes** (diretor, especialista, sede → sol) | Reta até o sol | O Vega é quem comanda e chama. |
| **Carga do worker** | Voa até quem o comanda quando ele entregou (mensagem de volta nos últimos 30 min) | Entrega real. |
| **Seções dos projetos** (estruturas vivas no chão do planeta: Admin, App e WebApp, Site do IOCUS; Sistema de Parcerias da K2CON) | **No chão da superfície**: giram com ela e recebem a mesma luz; aparecem quando a superfície aparece. **Núcleo** (centro) = a seção com mais arquivos; **anel de dentro** (0,62 do raio) = as outras com código; **anel da borda** (0,84) = frentes sem código. Cada anel na ordem fixa dos tipos a partir do alto, no sentido horário (admin, portal, app, site, API, agente, módulo), espaçado por igual | Dados da varredura dos repositórios (`scripts/galaxia/varrer_secoes.py` → `painel.project_sections`). **Forma pelo tamanho:** o núcleo é **região** (território com avenidas); fora dele, **cidade** com 150 arquivos ou mais, **complexo de prédios** com menos, **obra demarcada** sem código. Nada depende do sol, porque o chão gira. Teal = commits nos 30 dias; lavanda = parada. Cidade respirando = agente trabalhando nela (`section_id` do agente ou da execução). O desenho das luzes usa `hash` só para escolher a arte, nunca a posição. O `porque` junta o lugar, a forma e o dado do repositório (`secoesNoPlaneta` em `galaxia.ts`) |
| **Rádio** | O balão aparece em cima de quem fala (`data-corpo`), seguindo a órbita ou a nave; a fala da nave é a conversa da rota | Falas escritas pelo Grok a partir do que aconteceu naquele corpo ou rota (`radio_falas`); sem fala, o dado real encurtado. |

## Mais espaço entre os corpos (2026-10-30)
Pedido do Gabriel: "mais espaço entre os núcleos, para entender os movimentos e ler tudo". O mundo foi esticado em volta do sol por um fator (`ESPACO` em `galaxia.ts`: 1,4 na paisagem e 1,3 no retrato) que multiplica os raios dos anéis (172, 205, 272, 380, 430) e a distância dos cantos da sede e dos especialistas; as folgas entre vizinhos (estações da sede, leque dos especialistas) crescem 70% desse fator. Ângulos, ordem e `porque` não mudam (tudo gira em volta do sol), os corpos mantêm o tamanho e a câmera começa no quadro que mostra tudo (`caixaDoSistema`). A tela lê o quadro inicial, o minimapa e a busca da mesma lista de corpos.

## Agentes agindo (galáxia viva, frente 3, 2026-10-31)
Pedido do Gabriel: numa execução o Distilla não aparecia agindo sobre o IOCUS; o planeta tem de responder, com as naves e as estações do Distilla repensando, reconstruindo e pintando, e elas indo embora quando acabar. Código: `acoes.ts` (estado), `AcaoNaSecao.tsx` (desenho), `acoes.module.css`; teste `tests/unit/galaxia-acoes.test.ts`.

**O dado que liga tudo:** a execução aberta do agente (`current_run` em GET fleet, criada e fechada por `ingest_event` `run_started` / `progress` / `run_ended`), com a seção onde age (`current_run.section`, pelo `data.section` do evento, migration `20261031220000`) e o resumo. Sem execução aberta, sem ação: a nave fica na órbita como antes.

| Camada | Silhueta | Na órbita (parado) | Agindo (execução aberta) | No fim (`run_ended`) | Dado que liga |
|---|---|---|---|---|---|
| **Gerente** (cruzador: Claude Code, Antigravity, GPT de desktop, terminal) | casco alongado com a logo na placa | gira em volta do projeto (75 s por volta) | sai da órbita e voa até a seção (ida de 4,2 s), para sobre a obra e trabalha com um feixe até ela | volta para fora do planeta e retoma a órbita | `current_run`, `section`, resumo |
| **Especialista** (Distilla, Spider; e o agente da fila da VPS `vps-<especialista>-<projeto>`) | a estação dele (a destilaria da Distilla, a do Spider) | na estação dele, no canto dos especialistas | a estação estaciona sobre a obra e três naves dele giram em volta com feixes; um fio sai da estação do especialista até o planeta, com uma nave correndo nele | parte e some (o da fila da VPS só existe enquanto age) | slug `vps-<especialista>-…` ou pai especialista; `external_ref = vps:<pedido>` |
| **Worker** (drone: chat de navegador) | drone pequeno e ligeiro | gira rápido (45 s) | vai à obra e faz vai-e-volta com a carga até quem o comanda: o pai, se age na mesma obra; senão quem lidera a obra; senão o porto na borda | parte e volta à órbita | `pai`, obra do pai |
| **Indústria** (Cursor Cloud: agente que sobe numa VM e devolve branch) e **VM** (`cloud_vm`, VM do Colab) | indústria = fábrica orbital redonda (`pecas/industria-orbital`); VM = módulo de racks (`pecas/vm-modulo`); a logo da ferramenta num selo no canto; reserva: estaleiro/fundição do catálogo | gira devagar (100 s) | **pousa** na obra (desce do alto, com sombra), trabalha (o estaleiro gira o guindaste, a fundição solta faíscas) | **decola** (sobe e some) | camada `fabrica`, `industriaDo` |
| **Bot de tarefa** (estação) | estação | sem seção: orbita o planeta, com os agentes dele em volta. Com seção: estacionada na doca da cidade dele | a estação **fica na doca** (nunca voa); só os agentes dela saem. Ocupado ou com execução aberta: luz de obra e feixe até o centro da cidade | — (continua na doca; sem seção volta à órbita) | `section` do cadastro, `status`, `current_run`, `pai` |
| **Agente** (satélite) | satélite com a logo | gira (75 s) | vai à obra e trabalha com feixe, como o gerente | parte | `current_run` |
| **Aranha do Spider** (frente 6) | aranha de aço com oito pernas e o equipamento do programa que achou o caso; não é nave, pende de um fio de teia | em casa, no braço da estação do Spider, tecendo | desce pelo fio até o corpo ou a seção do alvo e faz o gesto do caso: inspeciona, solda, tece ou captura (seção "Aranhas do Spider") | sobe recolhendo o fio quando o caso fecha | caso aberto em `painel.spider_casos` |

**O gesto** (o que a nave faz na obra) vem do resumo da execução: o executor da VPS abre o resumo com o verbo, tirado do que mudou de fato no worktree (nada mudou = **Repensando**; só aparência, CSS, tema, imagem = **Pintando**; código = **Reconstruindo**); os outros agentes descrevem o que fazem e o verbo é lido das palavras (planejar, analisar → repensar; CSS, cor, estilo, arte → pintar). Sem verbo: começo de execução é repensar, o resto reconstruir.
- **Repensar**: anéis de varredura girando sobre a obra (violeta).
- **Reconstruir**: andaime que sobe e desce e blocos assentando um a um (âmbar).
- **Pintar**: manchas de tinta acendendo e feixes correndo (rosa).

**O planeta responde:** luz na seção, na cor do gesto (mais fraca enquanto a nave ainda vai, inteira quando age, apagando quando ela parte) e, de perto, o anel de obra girando. De longe só a luz, a nave e a trilha; de perto (planeta com 640 px ou mais na tela, o mesmo limiar do pouso) entram andaime, feixes, tinta, carga, guindaste e faíscas. As peças passam por `PecaNoSvg`, então ganham os níveis da pirâmide (`docs/integracoes/niveis-de-detalhe.md`) quando a fábrica publicar.

**Onde fica a obra:** na base da seção na superfície; com a superfície inteira na tela, a ação é desenhada dentro do chão que gira (`SuperficieDoPlaneta` `children`), colada na base; antes disso, por cima do planeta. Posição da base: `secoesNoPlaneta` (frente 2, `Planeta.secoes`); seção que ainda não tem base no planeta fica num ponto estável pelo nome dela (mesmo nome, mesmo lugar) a 55% do raio; sem seção, o centro do planeta. Vários na mesma obra: o primeiro (especialista e gerente antes de worker e indústria; depois o nome) em cima dela, os outros num anel em volta, a passos iguais (72° até cinco; mais gente, anel maior e passo menor, para as naves não se cobrirem). A sede e as estações dos projetos da Sintetica também são obra: quem tem execução no projeto delas vem até elas e age por cima.

**Na sede e nas estações dos projetos da Sintetica** (corpo sem chão): quem tem execução no projeto delas também vem e age por cima. A nave mantém o tamanho que tem na órbita (para ser lida sobre a arte cheia da sede), sobre um disco escuro com o anel na cor do gesto, e o gesto de perto (andaime, tinta, guindaste, faíscas) entra quando o corpo passa de 240 px na tela. Conferido em 31/10 com as execuções reais do painel-a2a: dois gerentes, um worker com a carga indo e voltando até o gerente da obra e duas indústrias pousadas.

**Peças da fábrica (na órbita, no pouso e na ação), no catálogo desde 1/11:** gerente = cruzador de comando (`nave-gerente`), worker = drone de carga com garras (`nave-worker`), Cursor Cloud = fábrica orbital (`industria-orbital`), VM = módulo de racks (`vm-modulo`), Distilla = `nave-distilla-pintar` ou `-reconstruir` pelo gesto; andaime = `andaime-orbital`, anel de obra = `acao-anel-de-obra` (com o anel fino na cor do gesto por cima), faíscas = `acao-faiscas-de-fundicao`, guindaste = `acao-guindaste-de-estaleiro`, feixe de pintura = `acao-feixe-de-pintura`. Todas pelo `PecaNoSvg`, que acha a pirâmide `pecas/<id>` (até 4096 px) e não borra no zoom máximo.

**Zoom máximo:** a luz da obra, a tinta, o andaime em vetor e o rastro dos commits foram pensados para a média distância; de perto virariam um véu sobre a arte. De 3000 px de diâmetro do planeta na tela em diante eles somem aos poucos, até 15% a 9000 px, e ficam as naves e as peças da fábrica, que têm pirâmide até 4096 px e não borram (conferido a 412x em 1/11).

## O bot de tarefa na cidade dele (galáxia viva, frente 3, 2026-11-01)
Pedido do Gabriel: "quando tem esse Grok Bot dentro do planeta, na cidade do projeto, seria ideal a nave dele estar estacionada e trabalhando, mostrando Workers indo pra cidade, Spiders entrando (pequenas, dentro da proporção)". Código: `acoes.ts` (`estacionavel`, `ANCORAS_DA_CIDADE`, `ancorasDaCidade`, `raioDaObra`), `AcaoNaSecao.tsx` (`DocaDaCidade`, vai-e-volta), `AranhasDaGalaxia.tsx` (`escala`); teste `tests/unit/galaxia-doca-do-bot.test.ts`.

| Quem | O que faz | Dado real que liga |
|---|---|---|
| **Estação do bot** | Mora na doca da cidade da seção dele, na escala da cidade (32% do diâmetro dela). Ocupada: luz de obra, gesto e feixe até o centro da cidade. Ligada e parada: descansa, com a luz do portão acesa. Offline: apagada (55%) | `section` do cadastro do bot (`metadata.section`), `status`, `current_run` |
| **Workers do bot** com execução aberta | Saem da doca, vão até o **portão** da cidade e voltam, levando e trazendo carga (7 s por volta, parados no portão e na doca; cada um começa num ponto diferente da volta, pelo `hash` do slug) | `pai` = o bot; `current_run` do worker; a seção vem do bot quando a execução não diz outra |
| **Hospedados parados** | Pequenos, em volta da doca, com a peça da camada deles (`nave-worker`, `nave-gerente`, `industria-orbital`, `vm-modulo`) | `pai` = o bot, sem execução aberta |
| **Aranhas do Spider** | Descem pelo fio até a cidade do caso e entram **em escala** (~16% do diâmetro da cidade, no máximo o tamanho normal), porque a estação, os agentes e a aranha seguem a proporção da cidade | caso aberto do Spider com alvo = o bot ou um hospedado dele |
| **A cidade** | Acende (luz, anel de obra) só enquanto o bot trabalha; a luz, o andaime e a tinta são medidos pela cidade (`raioDaObra`: nunca passam dela) | `ativo` da seção, `trabalhando` do bot |

**As âncoras da cidade** (frações do diâmetro, a partir do centro; 0° à direita, 90° para baixo): **pouso** a 45° e 30% do diâmetro (clareira de 17% de largura) e **portão** a 180° e 40%. São a convenção entre o front e a máquina viva: o brief de toda cidade pede à imagem essa clareira livre e esse arco aceso (família `terreno` da fábrica, `scripts/pecas/fabrica.py`), o manifesto da pirâmide registra `origem.ancoras = pouso:45:0.30:0.085;portao:180:0.40` e o front desenha a doca (disco escuro, anel tracejado e quatro marcas) e o portão (arco com dois pilares) por cima, exatamente nessas posições, mesmo que a arte antiga não tenha a clareira. Cidade publicada antes de 1/11 não tem a clareira na arte: refaz-se com `scripts/pecas/refazer_cidade.py <id>` (a Landing Pages da K2CON foi a primeira).

**O dado do bot:** o cadastro do bot de tarefa leva a seção do projeto (`a2a bot registrar ... --secao-do-projeto <slug>`; `--secao` continua sendo a seção do Grok). O Task Giver passa a informá-la quando a tarefa é de uma seção só. O "Testes de LP e fluxo WP→RD→PipeRun" (K2CON) foi ligado a `landing-pages` ("LPs por parceiro ligadas ao WordPress, RD Station e Piperun": é a descrição da própria seção).

**O que não vem de dado (medida de desenho):** as durações da ida (4,2 s) e da partida (6,5 s), as três naves do especialista, as cores dos gestos, o anel e o passo entre vizinhos na obra, o tamanho das naves na sede (o da órbita), o limiar de 240 px, o véu de 3000 a 9000 px e o ponto provisório da seção.

## Rastro na seção: quem trabalha e quem trabalhou (galáxia viva, agentes visíveis, 2026-10-31)
Pedido do Gabriel: "ainda não vejo os workers, o que tá sendo mudado, as naves da Distilla que estiveram ali logo antes porque fiz mudanças de frontend hoje ... Precisa fazer sentido de verdade". **Por que nada aparecia:** o trabalho de hoje nos projetos dos clientes (143 commits no IOCUS, Admin e App; a Áurea) foi feito por chats do Claude Code commitando direto no Git; eles não passam pela fila da VPS nem pelo `ingest_event`, então a frota não tinha execução com seção, e quem terminava sumia sem deixar marca. Código: `scripts/galaxia/rastros_das_secoes.py` (dado), `rastros.ts` (estado), `AcaoNaSecao.tsx` (desenho); teste `tests/unit/galaxia-rastros.test.ts`.

**O dado:** a cada 5 min a VPS lê os commits das últimas 48 h de todas as branches de cada repositório e grava na seção cujas pastas eles tocaram (`project_sections.metadata.rastro`); o cartão da seção traz junto as últimas execuções marcadas nela (`recent_runs`, migration `20261031250000`). Os dois chegam por GET fleet → `sections`.

| Critério | Regra | Por quê |
|---|---|---|
| seção do commit | a de `repo_paths` que contém o arquivo; um commit pode passar por várias | é a pasta que diz que parte do projeto mudou |
| passagem | commits seguidos da mesma branch, até 90 min entre um e outro | um chat trabalha numa branch; 90 min separa duas sessões |
| quem | coautoria ou autor Claude = chat do Claude Code; se mexe em tela (tsx, jsx, css, svg, imagem, fora de teste) numa seção de front-end (admin, app, site, portal) = **Distilla**; o resto do chat = **worker** (drone); sem Claude = a pessoa (satélite) | a Distilla é o subagente e o método de front-end que esses chats seguem (IOCUS: "5 passadas da Distilla", `remodelagem-pela-vps`) |
| gesto | só MD = repensar; só aparência = pintar; resto = reconstruir | o mesmo critério do executor da VPS |
| telas | rota do Next/Expo pelo caminho (`app/(grupo)/parties/crm/page.tsx` → `/parties/crm`) | é o que o Gabriel reconhece na tela |
| trabalhando agora | commit há menos de 20 min: a nave vai à seção e age como na execução da frota (Distilla com a estação e as naves dela; drone do Claude Code) | o rastro é refeito a cada 5 min e um chat commita a cada poucos minutos |
| rastro | terminou há menos de 12 h; até 4 por seção, os mais novos | a obra não vira cemitério de naves |

**Desenho:** depois de partir, fica a **pegada** no chão da seção (luz na cor do último gesto, mais forte quanto mais nova) e, de perto, a **nave apagada** de cada um num leque abaixo da obra, com a trilha de saída; a opacidade cai com a idade. O foco (mouse, toque) diz quem foi, há quanto tempo, o que fez (assuntos dos commits ou resumo da execução), as telas, os arquivos e a branch. Sem texto fixo. As naves vêm da fábrica pelo índice do bucket (`pecas/nave-distilla-reconstruir`, `nave-distilla-pintar`, `nave-worker`, `nave-gerente`, `industria-orbital`), e até a fábrica publicar, a peça do catálogo (nave, worker, cruzador, estaleiro).

**Medida de desenho, não dado:** os 20 min, as 12 h, os 4 por seção, os 90 min, o leque de 34° e a opacidade pela idade.
## Aranhas do Spider (galáxia viva, frente 6, 2026-10-31)
Pedido do Gabriel: "tem que ter os spiders também na galáxia viva! Pensa como fazer isso e conectar eles com a estação de spiders deles". Depois: "essas aranhas têm que ter designs diferentes e mais legais, com animações lógicas em cada caso. Se elas estão interagindo com algo, temos que ver de fato interação!".

Código:
- módulo comum `features/spider/aranhas/` (o mesmo do mapa da `/spider`);
- desenho em `AranhasDaGalaxia.tsx` e `aranhas.module.css`;
- teste `tests/unit/spider-aranhas.test.ts`.

**O dado que liga tudo:** cada caso aberto em `painel.spider_casos` (`GET spider/casos`, a cada 30 s) é uma aranha. Caso resolvido não tem aranha. Ninguém é sorteado.

| O quê | Critério (dado real) | Porquê na tela |
|---|---|---|
| **Quem sai** | o programa do Spider que achou o caso, pelo nome do check como está no código (`services/spider/src`: ronda, sondas, auditor, caça, capacidade, conserto; migrations: ciclo da painel-api) | "<Programa> abriu o caso <check> (<gravidade>, visto N×)" |
| **De onde sai** | o braço da estação do Spider desse programa (sete braços, na ordem dos programas, a partir do alto) | a casa dela |
| **Até onde desce** | o alvo do caso. Agente: o corpo onde ele está ou, se ele age numa seção agora (execução real), essa seção do planeta. Projeto e seção. Serviço da sede (Fly, Vercel, Supabase…). Sede (máquina, VPS, worktrees). Vega (tabelas, prompts, BASE, cache) | o nome do corpo no `<title>` |
| **O que faz lá** | pela ação do caso. Conserto em curso (`em_ia` ou proposta de conserto) = soldar; alerta = capturar o erro; aviso = inspecionar; info = tecer | o verbo no `<title>` |
| **Quanto fica** | enquanto o caso está aberto (o fio fica ligado à estação) | — |
| **Volta** | quando o caso fecha: sobe recolhendo o fio (3,6 s) e some | "voltando: o caso fechou" |
| **Rádio** | o `ultima_vez` do caso andou (a varredura viu de novo): um pulso desce pelo fio | — |
| **Ronda** | a última ronda real da VPS (`teia.ronda.em`, ciclo de 5 min) com até 15 min. A volta passa pelos corpos em ordem horária em volta da estação; sem ronda recente, ela fica em casa | "volta de varredura no ritmo da ronda real" |
| **Em casa** | programa sem caso fora fica no braço dele, tecendo (de perto da estação) | o que o programa faz |
| **Teia da estação** | de perto, raios e anéis em vetor e um ponto por caso aberto, na cor da gravidade | — |

**Silhueta e tamanho:** a aranha não é nave. Pende de um fio de teia, desce por ele e anda no corpo; não voa como worker, gerente ou indústria. Tem oito pernas articuladas em vetor e o tronco de aço da peça `aranha-corpo`. Mede 13 unidades do mundo (16 em alerta), menor que o drone do worker (16), o cruzador do gerente (20 a 26) e a indústria (28). Cada programa tem o seu desenho (`features/spider/aranhas/desenho.ts`):

| Programa | Desenho | Destaque |
|---|---|---|
| Ronda | pernas longas e finas, olho grande | azul-gelo |
| Sondas | pequena, antena parabólica | verde-água |
| Auditor | lupa | violeta-claro |
| Caça | presas e listras | vermelho |
| Capacidade | módulos de carga | verde |
| Conserto | braço-maçarico | âmbar |
| Ciclo | blindada, com anel que gira | branco-fio |

**A interação no corpo** (`features/spider/aranhas/gestos.ts`, a mesma no mapa):
- **inspecionar:** anda pela borda de um lado para o outro, com a lente acesa varrendo a superfície;
- **soldar:** parada na borda, o maçarico corre pela costura, que abre quente (âmbar, com faíscas) e esfria para o aço;
- **tecer:** dá voltas no corpo deixando fio, e as voltas prontas ficam;
- **capturar:** o erro (bicho vermelho) corre na superfície; ela persegue, enrola no casulo e o leva pendurado no fio.

De longe fica só a luz no ponto, o fio e um ponto na cor da ação. Só as aranhas na tela ganham o desenho inteiro e a animação de perto.

**O que não vem de dado (medida de desenho):**
- descida e subida de 3,6 s;
- pulso de rádio de 2,4 s;
- ciclos do gesto: solda 7 s, captura 9 s, volta de tecedura 20 s;
- até 32 aranhas fora;
- 22° entre aranhas no mesmo corpo;
- borda visível do corpo a 80% da caixa da peça;
- as cores de destaque.

## O que não vem de dado (dito, não escondido)
- A **ordem dos diretores centrais** em volta do sol é fixa por papel no código.
- Os **raios** dos anéis (172, 272, 380, 430, vezes o `ESPACO`), os tamanhos e a **abertura** dos cantos reservados são medidas de desenho.
- O **atraso** de cada nave (`i × 1,5 s`) só desencontra as naves para não voarem juntas.
- A **variação genérica** do planeta (`hash(slug)`) escolhe só a arte quando o cliente não tem planeta próprio; não mexe em posição.
- Os clientes **ainda prospects** (sem projeto no painel) não aparecem: não há trabalho deles na frota. Só entram como planeta quando ganham projeto.
- A data em que o cliente entrou **não serve** para ordenar hoje: todos os clientes foram importados no mesmo instante (2026-10-28 22:31:49), por isso a fila usa tarefas em aberto.

## Arquivos
`galaxia.ts` (posições e `porque`), `EstacoesDoPlaneta.tsx` (bases das seções; teste `tests/unit/galaxia-secoes.test.ts`), `useTarefasDosClientes.ts` (tarefas em aberto da Carteira), `CartaoFlutuante.tsx` e `PainelLateralDoProjeto.tsx` (mostram o porquê), `GalaxiaDaFrota.tsx` (títulos, tamanho da nave), teste `tests/unit/galaxia-posicoes.test.ts`.

## Agentes do painel e estado vivo do reorganizado (03/11/2026)
| Corpo | Onde fica | Por quê (dado real) |
|---|---|---|
| **Agentes gerenciados da Claude Platform** (`spider-gerenciado`, `distilla-gerenciada`) | Lua do especialista de que são a versão gerenciada (Spider, Distilla) | `painel.agents` (kind `panel_agent`, host Claude Platform, `pai` = o VEGA gerenciado); o cartão mostra dormindo, trabalhando ou degradado (conexão `claude-platform`), a conta e o último log |
| **VEGA gerenciado, Edwin gerenciado, Atlas, o agente do Vega** | Luas da sede | O que o painel roda mora na sede; o Atlas é o servidor MCP no Fly (`sintetica-atlas`) e o cartão dele segue a conexão `atlas` |
| **Diretores do Grok (dois grupos de contas)** | Onde sempre ficaram | Não mudam de lugar; o cartão mostra a conta ativa (`painel.contas_ativas`) e o outro grupo "sem créditos até <data>", com o motivo da troca |
| **Cartão do Vega (sol)** | Centro | Junta Claude Platform, Atlas, contas do Grok, custo por conta (7 dias) e registro de tarefas, só com o que existe no banco |
| **Aranhas do Spider** | Ver `features/spider/aranhas/README.md` | Só existem com log e conexão reais; o corpo onde agem vem do alvo do caso ou, sem alvo, da conexão real do caso |
