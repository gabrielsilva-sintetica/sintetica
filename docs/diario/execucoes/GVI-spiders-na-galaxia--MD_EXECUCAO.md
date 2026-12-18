# Galáxia viva 6: spiders na galáxia — MD de execução

Chat: "Galáxia viva 6: spiders na galáxia" (`local_3b7132a0`), worktree `gvi-spiders-na-galaxia-4e0dc1`, branch `claude/gvi-spiders-na-galaxia-4e0dc1`. Controle: `GVI-galaxia-viva--MD_EXECUCAO.md`. Início 31/10/2026.

## Pedido do Gabriel (31/10, palavras dele)
- "tem que ter os spiders também na galáxia viva! Pensa como fazer isso e conectar eles com a estação de spiders deles."
- No meio da execução: "aproveita esse nível de melhorias que fará no Spider para aplicar no próprio Mapa do Spider."
- E: "essas aranhas têm que ter designs diferentes e mais legais, com animações lógicas em cada caso, né? Se elas estão interagindo com algo, temos que ver de fato interação!"

## Feito
- [x] **Uma fonte só** (`apps/painel/features/spider/aranhas/`, README próprio):
  - `casos.ts` (tripulação, programa, ação e alvo de cada caso);
  - `quem.ts` (aranhas de agente e fila do Spider, tirados de `mapa/aranhas.ts`);
  - `mudancas.ts` (veio de `mapa/mudancas.ts`, que só repassa);
  - `ronda.ts`, `desenho.ts`, `gestos.ts`, `useCasosDoSpider.ts`.
  - O mapa da `/spider` e a galáxia leem daqui.
- [x] **Mapa da `/spider` com as mesmas aranhas:** uma aranha por caso aberto.
  - Ela sai de um braço da estação do mapa, presa por um fio de teia em vetor, até o nó ou o projeto do alvo.
  - No alvo, faz o gesto do caso com a cor e o tamanho do programa.
  - Rádio no fio quando a varredura vê o caso de novo.
  - Quando o caso fecha, recolhe o fio, volta e some.
  - O inspetor da aranha de caso tem "Ver na galáxia", que leva ao corpo onde ela age lá.
  - Os 24 testes antigos do mapa continuam passando.
- [x] **Aranhas na galáxia** (`features/agentes/frota/AranhasDaGalaxia.tsx` + `aranhas.module.css`):
  - descem do braço da estação até a seção onde o agente alvo age (hook `useAcoesDaFrota` da frente 3), o planeta, o diretor, o serviço da sede, a sede ou o Vega;
  - agem no corpo enquanto o caso está aberto e sobem recolhendo o fio quando ele fecha;
  - Ronda no ritmo da ronda real da VPS, aranhas em casa e a teia da estação de perto, com um ponto por caso aberto;
  - clique na aranha ou na estação abre o portal `/spider?foco=`.
- [x] **Desenho por programa e interação de verdade** (segundo pedido):
  - cada programa tem a sua silhueta: Ronda com olho, Sondas com antena, Auditor com lupa, Caça com presas, Capacidade com carga, Conserto com maçarico, Ciclo com anel;
  - pernas articuladas de dois tons e o tronco da peça `aranha-corpo`;
  - o gesto anima a interação no corpo: anda pela borda com a lente varrendo; solda a costura, que abre quente e esfria; dá voltas deixando fio; persegue o erro, enrola no casulo e o leva;
  - de perto, só as aranhas na tela animam (medição a cada 500 ms).
- [x] **Critério e porquê:** seção "Aranhas do Spider" no `POSICOES.md`; README da frota e do mapa.
- [x] **Peças 4K pedidas à fábrica** (frente 4), com brief PromptLens de 8 blocos: os 7 troncos (`aranha-<programa>`) e `estacao-spider-perto`, com alfa e sem texto. Enquanto não chegam, fica a `aranha-corpo` atual (no catálogo).
- [x] **Combinado com as frentes:** avisos ao `agentes-em-acao` (camada nova, só leio o hook) e ao `motor-lod` (não mexo no motor). Não precisei mexer em arquivo deles.
- [x] **Testes na VPS** (`~/build/gvi-spiders`): `tsc` limpo; 89 testes (`spider-aranhas` novo com 18, `spider-mapa`, `galaxia-acoes`, `galaxia-posicoes`, `universo`).
- [x] **Tela local** (`gvi-spiders-web`, porta 3197, API do Fly), com 24 casos reais abertos:
  - 1440: 25 aranhas descendo e agindo; o Grok Machine com duas soldadoras do Ciclo; Vega com Caça, Auditor e Ciclo na borda; a teia da estação com os casos e uma aranha em casa;
  - 375: aranhas no Grok Machine, sem rolagem lateral.

- [x] **Cartão do painel nas aranhas** (commit `2e8cc3ff`): aranha de caso, Ronda e aranhas em casa usam o `CartaoDoCorpo` (mouse e foco) no lugar do `<title>` nativo; `aria-label` mantém o texto.
- [x] **Retroativo, 31/10 (sessão 2): a estação do Spider na galáxia com o cartão do painel.** Era o último corpo da galáxia com `<title>` nativo.
  - `cartaoDaEstacaoDoSpider` (`AranhasDaGalaxia.tsx`) mostra:
    - o estado da teia (`TEXTO_DO_ESTADO`);
    - os casos abertos e as aranhas fora por programa;
    - quem está em casa e os nós presos;
    - a última ronda real da VPS (alerta, aviso e info) ou o último ciclo da painel-api;
    - em "agora", até 3 casos de alerta.
  - `EstacaoDoSpider` ganhou a prop opcional `cartao`. Sem ela, fica o `<title>` (é o caso do teste antigo). `GalaxiaDaFrota` passa os eventos, com o conteúdo montado pela teia e pela tripulação ao vivo.
  - O comentário do topo de `EstacaoDoSpider` foi corrigido: o clique abre `/spider`, não a teia.
  - Testes: 2 novos em `spider-aranhas`; em `spider.test.tsx`, a estação com cartão não tem `<title>`.
  - Conferido nesta worktree (Linux): `tsc` limpo e 162 testes passando (spider, spider-aranhas, spider-mapa, galaxia-*, universo).

## Achados (fatos)
- Os casos reais trazem alvo em formatos diferentes:
  - slug de agente;
  - nome de exibição ("Grok Machine");
  - `host:worktree`;
  - `srv<número>` (a VPS);
  - tabela (`llm_usage`);
  - arquivo de prompt;
  - branch `spider/...`.
  - `alvoDoCaso` cobre todos.
- Os checks `bug_*` (linter e testes) são da Caça.
- A arte de um corpo ocupa ~80% da caixa da peça. A aranha pousa nessa borda; sem isso, ficava flutuando fora do corpo.
- Com o painel do navegador escondido não há quadros (`requestAnimationFrame` parado). A fase da aranha anda por um relógio de reserva.
- A API do Fly devolveu 500 em `clients` e `spider/casos` por alguns minutos durante a conferência. Os casos voltaram na volta seguinte (30 s).

## Estado
- **Sessão 2 (31/10):** cartão da estação no commit desta sessão, na branch; o merge é de outro agente. Não conferido na tela (sem dev server nesta sessão).
- Publicado na main (`65b37a9b`, Vercel READY em produção). Registrado no Supabase (versão 3, fim).
- **Não conferido no Android da VPS:** o roteiro `scripts/android-na-vps/galaxia-toque.mjs` entra com o usuário `teste-local`, que não existe na API da VPS (`127.0.0.1:8080` devolveu 401); ele vive num banco descartável do chat que criou o roteiro. Para rodar: subir o painel com essa API de teste, depois `bash scripts/android-na-vps/subir-android.sh <porta>` e `BASE=http://localhost:<porta> node scripts/android-na-vps/galaxia-toque.mjs`, na VPS. As peças da aranha passam por `PecaNoSvg` (`decoding="sync"`), o mesmo caminho já corrigido para o Android.

## Peças finais da fábrica (01/11)
- As 7 aranhas (`aranhas/aranha-<programa>`) e a estação de perto (`pecas/estacao-spider-perto`) estão no bucket `galaxia-lod` (índice `2026-10-31f`).
- O tronco de cada aranha vem pela pirâmide do programa dela (`PecaNoSvg` com `corpoProprio`; reserva: `aranha-corpo`).
- A estação de perto entra na teia da estação quando a câmera se aproxima (reserva: `estacao-spider`).
- Conferido na tela local:
  - os ladrilhos `aranhas/aranha-ciclo` (níveis 0 e 1) e `estacao-spider-perto` carregam;
  - em x54 a estação fica nítida, sem emenda, depois de os ladrilhos chegarem;
  - em x100 a soldadora do Ciclo aparece no Grok Machine com o tronco blindado;
  - 1440 e 375 sem rolagem lateral.
- **Rodar testes nesta worktree (Linux):** `npm ci --prefer-offline --ignore-scripts -w apps/painel` na raiz (4 s, cache do npm) e `PATH=/usr/local/bin:$PATH npx vitest run ...` em `apps/painel`. O `node` padrão (`~/.local/bin`) é o 20, e o vitest 5 não sobe nele ("Failed to start forks worker"). Em `/usr/local/bin` está o 24.

## Acabamento do fio e da animação (01/11, pedido do Gabriel)
Pedido (com as imagens da estação e da Distilla): "as linhas das spiders não conectam no centro corretamente; elas deveriam ficar em baixo da camada dos outros elementos, pois acabam tampando alguns; o tamanho delas nas estruturas e estações deveria ser menor, não faria sentido serem maiores que as naves; as teias poderiam ter uma renderização mais bacana e as aranhas uma animação mais legal quando interagem com as estações, planetas, setores. Melhora isso tudo e gera o que precisar."
- **Fios no centro e por baixo de tudo:** o fio de cada aranha nasce no CENTRO da estação e vai por uma camada própria, a mais de baixo da galáxia (`<g ref={setCamadaDosFios}>` logo depois do cinturão; `AranhasDaGalaxia` desenha nela por portal, prop `camadaDeBaixo`). Estações, planetas e naves cobrem o fio; só fica por cima um rabo curto preso na aranha. A aranha começa a andar na borda da estação, do lado do alvo (`inicioNoFio`).
- **Menores que as naves:** corpo de 8 unidades (9,5 em alerta) em vez de 13 (16). Com as pernas, ~13 de envergadura, menos que o drone do worker (16).
- **Seda:** duas fibras que se cruzam, brilho que corre, gotas de orvalho ao longo do fio (`FioDeSeda`); o fio da Ronda é tracejado. A estação de perto ganhou a teia orbital: 16 raios e fios com barriga para dentro entre eles, gotas nas junções e um anel que brilha. O mapa da `/spider` ganhou a mesma seda no canvas (fibra dupla, gotas, brilho que corre).
- **Animação:**
  - marcha em tripé (um grupo de pernas avança enquanto o outro apoia);
  - quem desce ou sobe pelo fio balança como pêndulo e surge crescendo ao sair da estação;
  - cada pose tem o seu jeito: inspecionar apalpa e vira a cabeça; soldar firma as dianteiras e treme com o maçarico; tecer pulsa o abdômen e as traseiras puxam o fio; capturar dá o bote com as dianteiras;
  - onde a aranha toca o corpo sai uma onda de contato (`contato`).
- **Peças a gerar:** nada além do que já está no ar. Seda, orvalho, teia e pernas são vetor, nítidos em qualquer zoom; os troncos e a estação de perto são da fábrica.
- **Testes:** `tests/unit/spider-aranhas.test.ts` (21 casos, com `inicioNoFio`, `pontoNoFio` e o tamanho); `tsc` limpo e a suíte do painel na VPS.
- **Conferido na tela local** (1440 e 375, caso real): fios convergem no centro e passam por trás do corpo da estação do Vega; aranhas pequenas na borda do Grok Machine, com o fio chegando por trás e a costura âmbar; teia orbital na estação; sem rolagem lateral em 375. Para rodar local foi preciso `npm ci --prefer-offline --ignore-scripts -w apps/painel` neste worktree (os outros `node_modules` estavam sem `lucide-react`).
