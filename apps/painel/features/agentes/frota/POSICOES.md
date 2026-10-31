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
| **Estação de bot de tarefa** | Orbita o planeta (ou a sede, ou o diretor) do projeto dela | A tarefa é daquele projeto; quem a criou é o `pai`. |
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
| **Indústria** (estaleiro: Cursor Cloud, VM; fundição: Colab e GPU) | estaleiro/fundição, a maior | gira devagar (100 s) | **pousa** na obra (desce do alto, com sombra), trabalha (o estaleiro gira o guindaste, a fundição solta faíscas) | **decola** (sobe e some) | camada `fabrica`, `industriaDo` |
| **Bot de tarefa** (estação) | estação | orbita o planeta, com os agentes dele em volta | a estação **fica**: só os agentes que agem saem dela | — | `pai` |
| **Agente** (satélite) | satélite com a logo | gira (75 s) | vai à obra e trabalha com feixe, como o gerente | parte | `current_run` |

**O gesto** (o que a nave faz na obra) vem do resumo da execução: o executor da VPS abre o resumo com o verbo, tirado do que mudou de fato no worktree (nada mudou = **Repensando**; só aparência, CSS, tema, imagem = **Pintando**; código = **Reconstruindo**); os outros agentes descrevem o que fazem e o verbo é lido das palavras (planejar, analisar → repensar; CSS, cor, estilo, arte → pintar). Sem verbo: começo de execução é repensar, o resto reconstruir.
- **Repensar**: anéis de varredura girando sobre a obra (violeta).
- **Reconstruir**: andaime que sobe e desce e blocos assentando um a um (âmbar).
- **Pintar**: manchas de tinta acendendo e feixes correndo (rosa).

**O planeta responde:** luz na seção, na cor do gesto (mais fraca enquanto a nave ainda vai, inteira quando age, apagando quando ela parte) e, de perto, o anel de obra girando. De longe só a luz, a nave e a trilha; de perto (planeta com 640 px ou mais na tela, o mesmo limiar do pouso) entram andaime, feixes, tinta, carga, guindaste e faíscas. As peças passam por `PecaNoSvg`, então ganham os níveis da pirâmide (`docs/integracoes/niveis-de-detalhe.md`) quando a fábrica publicar.

**Onde fica a obra:** na base da seção na superfície; com a superfície inteira na tela, a ação é desenhada dentro do chão que gira (`SuperficieDoPlaneta` `children`), colada na base; antes disso, por cima do planeta. Posição da base: `secoesNoPlaneta` (frente 2, `Planeta.secoes`); seção que ainda não tem base no planeta fica num ponto estável pelo nome dela (mesmo nome, mesmo lugar) a 55% do raio; sem seção, o centro do planeta. Vários na mesma obra: o primeiro (especialista e gerente antes de worker e indústria; depois o nome) em cima dela, os outros em volta a cada 72°.

**O que não vem de dado (medida de desenho):** as durações da ida (4,2 s) e da partida (6,5 s), as três naves do especialista, as cores dos gestos, os 72° entre vizinhos na obra e o ponto provisório da seção.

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

## O que não vem de dado (dito, não escondido)
- A **ordem dos diretores centrais** em volta do sol é fixa por papel no código.
- Os **raios** dos anéis (172, 272, 380, 430, vezes o `ESPACO`), os tamanhos e a **abertura** dos cantos reservados são medidas de desenho.
- O **atraso** de cada nave (`i × 1,5 s`) só desencontra as naves para não voarem juntas.
- A **variação genérica** do planeta (`hash(slug)`) escolhe só a arte quando o cliente não tem planeta próprio; não mexe em posição.
- Os clientes **ainda prospects** (sem projeto no painel) não aparecem: não há trabalho deles na frota. Só entram como planeta quando ganham projeto.
- A data em que o cliente entrou **não serve** para ordenar hoje: todos os clientes foram importados no mesmo instante (2026-10-28 22:31:49), por isso a fila usa tarefas em aberto.

## Arquivos
`galaxia.ts` (posições e `porque`), `EstacoesDoPlaneta.tsx` (bases das seções; teste `tests/unit/galaxia-secoes.test.ts`), `useTarefasDosClientes.ts` (tarefas em aberto da Carteira), `CartaoFlutuante.tsx` e `PainelLateralDoProjeto.tsx` (mostram o porquê), `GalaxiaDaFrota.tsx` (títulos, tamanho da nave), teste `tests/unit/galaxia-posicoes.test.ts`.
