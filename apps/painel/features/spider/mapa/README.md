# `features/spider/mapa/` — o mapa do Spider

O mapa ao vivo da página `/spider`: zoom de 0,06× a 10×, empresas e projetos como clusters, **todas** as tarefas, a frota, várias aranhas reais e o rádio entre elas. Substitui a teia simples na página (a `TeiaViva` segue na janela da galáxia).

| Arquivo | O que faz |
|---|---|
| `MapaDoSpider.tsx` | o componente: canvas, câmera (mouse, toque, teclado), busca, camadas, filtro por situação, minimapa, inspetor, rádio e sons |
| `camera.ts` | conta pura da câmera: mundo ↔ tela, zoom sob o ponteiro, arrastar, enquadrar, voo suave |
| `mundo.ts` | onde cada coisa real mora: frota nos anéis da teia, empresa → projeto → tarefa (girassol), estradas agente → projeto, busca |
| `aranhas.ts` | quem vira aranha (atividade nos logs, tarefa em execução, o Spider) e por onde anda (agente → centro do projeto → tarefa) |
| `desenho.ts` | o desenho em canvas, em coordenadas de tela (texto sempre de 11 a 20 px), com nível de detalhe por zoom; pernas por cinemática inversa |
| `teia-vetorial.ts` | a teia de fundo em VETOR (raios e anéis que cedem para o Sol, gotas de luz): desenhada no canvas a cada quadro, nítida em qualquer zoom; o SVG sai de `scripts/pecas/teia_vetor.mjs` |
| `Retratil.tsx` | grupo de controles que recolhe (estado lembrado em `localStorage`); todos os controles do mapa usam |
| `narrativa.ts` | casa o mapa com a galáxia: a peça da galáxia de cada camada (Sol, estação, cruzador, drone, estaleiro ou fundição, satélite) vai no núcleo do painel circular; cada projeto mostra o planeta que tem na galáxia |
| `mudancas.ts` | o que MUDOU de verdade entre duas leituras (tarefa que trocou de situação ou andou 10 pontos, nó que ficou preso ou voltou): é o que manda as aranhas |
| `proximidade.ts` | o corpo (ou a estação, ou o cluster) mais perto do centro da tela abre o painel e o rádio sem clique |
| `viagem-minima.ts` | o hiperespaço mínimo da viagem para a galáxia (o chat Transições entrega o definitivo) |
| `radio-mapa.ts` | cada fala de uma transmissão vira um pulso entre as aranhas que se falam |
| `useDadosDoMapa.ts` | `GET tasks` (30 s) e `GET clients` (2 min) |
| `useRadioDoMapa.ts` | transmissões dos projetos mais ativos e do Vega (`lib/radio.ts`), a cada 90 s |
| `mapa.module.css` | palco, controles sobre o canvas, inspetor, rádio e celular |

Dados: tudo real (teia, dossiê de logs, casos, tarefas, carteira, rádio do Grok). Peças de arte em `public/painel/spider/mapa/` com ALFA de verdade (sem quadrado preto): `no-*` (1024), `placa-frota/empresa/projeto` (1280), `aranha-corpo` e `aranha-topo`, geradas no Gemini Pro em 2048 px e convertidas por `scripts/pecas/mapa_spider.py` (alfa = maior canal, cor = rgb/alfa); `teia-vetor.svg` é a teia em vetor. Sem a arte, o mapa desenha em código.
Níveis de zoom (0,025× a 14×): constelações → empresas → projetos → agentes → tarefas → títulos → núcleos de processo (arcos de eventos, execuções e mensagens e um satélite por tarefa do agente) → dossiê em texto. Textos: Archivo (exibição) e JetBrains Mono, lidos do CSS do site.
Links: `/spider?foco=<slug>` voa até o agente, projeto ou empresa; o inspetor tem "Ver na galáxia" (`/?foco=<slug-do-projeto>`) e mostra a narrativa com porquê do planeta.
Sons: `spiderZoomEntra`, `spiderZoomSai`, `spiderRadio`, `spiderRadioFim`, `spiderEscolher`, `spiderPairar` (`lib/sons.ts`).
Testes: `tests/unit/spider-mapa.test.ts`.

**Estação do Spider:** no fim da teia (acima de tudo no mapa) fica a estação do Spider, a mesma peça da galáxia; fios de cada empresa e da frota chegam nela, com pulsos de dados. Clicar (ou aproximar) abre as informações gerais, "Falar com a Spider" (conversa do Vega focada no Spider) e "Viajar para a galáxia" (`/?foco=spider`). É o primeiro portal real entre dois ambientes (ver `docs/diario/execucoes/UNI-universo-visao-e-chats.md`).

**Aranhas que consertam (31/10):** quando os dados mudam, `mudancas.ts` acha o que mudou e `despachar` (em `aranhas.ts`) manda a aranha dona da tarefa (ou o Spider, se for nó) ao lugar, pela estrada; ela solda lá (feixe de solda e faíscas no ponto da obra, anel de construção que se monta) e o corpo passa da cor antiga para a nova no fim da obra. O tamanho da aranha segue o mundo (corpo de 30 unidades, 45 o do Spider; mínimo de 11 px de longe). Ao aproximar, o planeta do projeto se dissolve nas tarefas, que brotam do centro; de perto a tarefa é uma joia num aro de titânio (`criarJoiaEmCodigo`, ou `tarefa-joia.webp` se existir).
