# `features/spider/mapa/` — o mapa do Spider

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

O mapa ao vivo da página `/spider`: zoom de 0,06× a 10×, empresas e projetos como clusters, **todas** as tarefas, a frota, várias aranhas reais e o rádio entre elas. Substitui a teia simples na página (a `TeiaViva` segue na janela da galáxia).

| Arquivo | O que faz |
|---|---|
| `MapaDoSpider.tsx` | o componente: canvas, câmera (mouse, toque, teclado), busca, camadas, filtro por situação, minimapa, inspetor, rádio e sons |
| `camera.ts` | conta pura da câmera: mundo ↔ tela, zoom sob o ponteiro, arrastar, enquadrar, voo suave |
| `mundo.ts` | onde cada coisa real mora: frota nos anéis da teia, empresa → projeto → tarefa (girassol), estradas agente → projeto, busca |
| `aranhas.ts` | as aranhas no mundo do mapa: por onde andam (agente → centro do projeto → tarefa), a simulação passo a passo e a **tripulação do Spider** (uma aranha por caso aberto: sai do braço da estação, age no alvo com o gesto do caso enquanto ele está aberto e volta quando ele fecha; rádio no fio quando a varredura vê o caso de novo). Quem vira aranha, a fila do Spider, a tripulação, o desenho e o gesto vêm do módulo comum `../aranhas/` (o mesmo da galáxia) |
| `desenho.ts` | o desenho em canvas, em coordenadas de tela (texto sempre de 11 a 20 px), com nível de detalhe por zoom; pernas por cinemática inversa |
| `teia-vetorial.ts` | a teia de fundo em VETOR (raios e anéis que cedem para o Sol, gotas de luz): desenhada no canvas a cada quadro, nítida em qualquer zoom; o SVG sai de `scripts/pecas/teia_vetor.mjs` |
| `Retratil.tsx` | grupo de controles que recolhe (estado lembrado em `localStorage`); todos os controles do mapa usam |
| `narrativa.ts` | casa o mapa com a galáxia: a peça da galáxia de cada camada (Sol, estação, cruzador, drone, estaleiro ou fundição, satélite) vai no núcleo do painel circular; cada projeto mostra o planeta que tem na galáxia |
| `mudancas.ts` | repassa `../aranhas/mudancas.ts`: o que MUDOU de verdade entre duas leituras (tarefa que trocou de situação ou andou 10 pontos, nó que ficou preso ou voltou): é o que manda as aranhas |
| `proximidade.ts` | o corpo (ou a estação, ou o cluster) mais perto do centro da tela abre o painel e o rádio sem clique |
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

**Tripulação do Spider (31/10, galáxia viva frente 6):** cada caso aberto do Spider tem a sua aranha no mapa e na galáxia, a mesma pelo mesmo dado (`../aranhas/`). No mapa ela sai de um braço da estação (`vagaNaEstacao`), presa por um fio de teia em vetor (`fioDaEstacao` em `desenho.ts`), vai até o nó ou o projeto do alvo e faz o gesto do caso: anda pela borda inspecionando, solda a costura, tece em volta ou caça o erro (`acaoDaAranha` e `feixeDeSolda`). A cor e o tamanho vêm do programa que abriu o caso. Quando o caso fecha, ela recolhe o fio e volta; já em casa, some. O inspetor da aranha de caso tem "Ver na galáxia", que leva ao corpo onde a mesma aranha age lá.

**Ligação das aranhas (03/11/2026):** `reconciliar` só põe no mapa a aranha com log e conexão reais (`../aranhas/ligacoes.ts`); o inspetor mostra "O que ela é e por quê", "Último log" (hora e texto reais), "Conexão" (link para `/agentes` ou `/conexoes`) e "Próximo passo", e o "Estado vivo" de quem foi reorganizado (gerenciado da Claude Platform, Atlas, conta do Grok). `semLigacaoDoMapa(mapa)` lista quem ficou de fora e por quê.
