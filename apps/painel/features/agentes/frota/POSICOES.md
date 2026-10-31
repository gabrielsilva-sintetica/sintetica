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
| **Seções dos projetos** (bases na superfície do planeta: Admin, App e WebApp, Site do IOCUS; Sistema de Parcerias da K2CON) | Dentro do círculo do planeta, a partir de ~140 px de diâmetro na tela. **Lado do sol** = tem código no repositório (ou está em produção); **lado da noite** = frente que só existe no contexto do cliente. No lado do sol, a seção com mais commits nos 30 dias fica de frente para o sol e as outras se alternam para os dois lados (passo de até 40°), em ordem de commits | Dados da varredura dos repositórios (`scripts/galaxia/varrer_secoes.py` → `painel.project_sections`): **raio** = mais ativa (commits nos 30 dias antes do último commit do repositório), mais perto do centro (de 0,72 a 0,32 do raio); **tamanho** = número de arquivos (raiz quadrada, de 8% a 18% do diâmetro do planeta); sem medida, 0,6 do raio e 7%. Base acesa e pulsando = agente trabalhando nela (`section_id` do agente ou da execução). Arquivada não aparece. O `porque` de cada base junta o lugar e o dado do repositório (`secoesNoPlaneta` em `galaxia.ts`) |
| **Rádio** | O balão aparece em cima de quem fala (`data-corpo`), seguindo a órbita ou a nave; a fala da nave é a conversa da rota | Falas escritas pelo Grok a partir do que aconteceu naquele corpo ou rota (`radio_falas`); sem fala, o dado real encurtado. |

## Mais espaço entre os corpos (2026-10-30)
Pedido do Gabriel: "mais espaço entre os núcleos, para entender os movimentos e ler tudo". O mundo foi esticado em volta do sol por um fator (`ESPACO` em `galaxia.ts`: 1,4 na paisagem e 1,3 no retrato) que multiplica os raios dos anéis (172, 205, 272, 380, 430) e a distância dos cantos da sede e dos especialistas; as folgas entre vizinhos (estações da sede, leque dos especialistas) crescem 70% desse fator. Ângulos, ordem e `porque` não mudam (tudo gira em volta do sol), os corpos mantêm o tamanho e a câmera começa no quadro que mostra tudo (`caixaDoSistema`). A tela lê o quadro inicial, o minimapa e a busca da mesma lista de corpos.

## O que não vem de dado (dito, não escondido)
- A **ordem dos diretores centrais** em volta do sol é fixa por papel no código.
- Os **raios** dos anéis (172, 272, 380, 430, vezes o `ESPACO`), os tamanhos e a **abertura** dos cantos reservados são medidas de desenho.
- O **atraso** de cada nave (`i × 1,5 s`) só desencontra as naves para não voarem juntas.
- A **variação genérica** do planeta (`hash(slug)`) escolhe só a arte quando o cliente não tem planeta próprio; não mexe em posição.
- Os clientes **ainda prospects** (sem projeto no painel) não aparecem: não há trabalho deles na frota. Só entram como planeta quando ganham projeto.
- A data em que o cliente entrou **não serve** para ordenar hoje: todos os clientes foram importados no mesmo instante (2026-10-28 22:31:49), por isso a fila usa tarefas em aberto.

## Arquivos
`galaxia.ts` (posições e `porque`), `EstacoesDoPlaneta.tsx` (bases das seções; teste `tests/unit/galaxia-secoes.test.ts`), `useTarefasDosClientes.ts` (tarefas em aberto da Carteira), `CartaoFlutuante.tsx` e `PainelLateralDoProjeto.tsx` (mostram o porquê), `GalaxiaDaFrota.tsx` (títulos, tamanho da nave), teste `tests/unit/galaxia-posicoes.test.ts`.
