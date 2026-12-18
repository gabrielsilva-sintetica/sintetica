---
id: movimento
titulo: "Movimento (direção do olhar)"
familia: grafico
grupo: composicao
pergunta: "para onde o olho vai, sem nada se mexer?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.3 Movement (blur, diagonals, overlapping planes, typographic layering) — 2026-10-24"
  - "NN/g, K. Pernice, F-Shaped Pattern of Reading on the Web (2017-11-12, revisto 2026-08-19), nngroup.com/articles/f-shaped-pattern-reading-web-content — 2026-10-27"
  - "NN/g, K. Pernice, The Layer-Cake Pattern of Scanning Content on the Web (2019-08-04), nngroup.com/articles/layer-cake-pattern-scanning — 2026-10-27"
  - "NN/g, K. Pernice, Text Scanning Patterns: Eyetracking Evidence (2019-08-25), nngroup.com/articles/text-scanning-patterns-eyetracking — 2026-10-27"
  - "NN/g, K. Flaherty, Zigzag Image–Text Layouts Make Scanning Less Efficient (2017-11-26), nngroup.com/articles/zigzag-page-layout — 2026-10-27"
  - "NN/g, T. Fessenden, Scrolling and Attention (2018-04-15), nngroup.com/articles/scrolling-and-attention — 2026-10-27"
  - "Apple HIG, Layout (reading order: topo e lado inicial), developer.apple.com/design/human-interface-guidelines/layout — 2026-10-27"
  - "doc 30 (vídeos de direção de arte: teste do olhar semicerrado) — 2026-10-24"
medidas:
  - "proposta de valor e CTA principal dentro da 1ª tela (375×812 e 1440×900) | capturar-telas.mjs ou DevTools (getBoundingClientRect().top < altura da janela) | NN/g Scrolling and Attention"
  - "cada título e subtítulo dá o assunto nas 2 primeiras palavras | leitura da árvore de títulos | NN/g F-pattern"
  - "zigue-zague imagem/texto só com ≤ 3 linhas | contagem de linhas alternadas | NN/g Zigzag"
  - "o caminho do olhar termina na ação principal (teste do olhar semicerrado ou dos 5 segundos) | print + 5 pessoas | seção Como medir"
topicos: [11, 28, 36]
docs: [29, 30]
repos: []
vm: []
ferramentas: [capturar-telas.mjs]
toolkits: [geracao-de-imagens]
conceitos: [enfase-e-ponto-focal, ritmo-e-repeticao, gestalt, elementos-de-forma, animacao-e-transicao, preferencias-do-usuario]
tensoes: []
---

# 09 — Movimento (direção do olhar)

## Em uma frase
Movimento é o caminho que o olho percorre sem nada se mexer: diagonais, sobreposição, direção do olhar na foto,
títulos que se deixam escanear e a ordem dos blocos levam a atenção de um ponto a outro. Na tela, quase todo esse
caminho acontece na primeira e na segunda tela.

## Quando importa e quando não usar
- Importa quando o olho "não sabe para onde ir" depois do ponto focal, ao compor herói com foto, ao ordenar cartões e
  seções, e ao escrever títulos de página longa.
- Animação (coisas que de fato se mexem) é outro conceito: [18 — Animação e transição](18-animacao-e-transicao.md).
  Divisão feita em 2026-10-27 (frente A): este conceito ficou com a composição.
- Texto que precisa ser lido inteiro (contrato, termo) pede leitura completa, não escaneamento: aí o que manda é a
  [tipografia](05-tipografia.md).

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus §3.3] Movimento nasce de instabilidade visual: borrão, diagonais (subir à direita = avançar;
  descer à esquerda = voltar), planos sobrepostos que diminuem e clareiam (profundidade) e texto em camadas (que ganha
  energia e perde leitura).
- [LIDO 2026-10-27: NN/g, Fessenden 2018-04-15] Num estudo de 2018, 57% do tempo de olhar ficou na primeira tela e 74%
  nas duas primeiras (81% nas três primeiras); em 2010 eram 80% só na primeira. Recomendações: o topo para o que é
  prioridade, CTAs principais acima da dobra, sinais de que há mais abaixo (texto cortado), nada de falso fundo.
- [LIDO 2026-10-27: NN/g, Pernice 2017-11-12] O padrão em F aparece em blocos de texto sem formatação e é ruim para
  usuários e negócios: o que fica à direita e embaixo é pulado. Remédio: títulos e subtítulos que, lidas só as 2
  primeiras palavras, já dão o assunto; o essencial nos 2 primeiros parágrafos.
- [LIDO 2026-10-27: NN/g, Pernice 2019-08-25 e 2019-08-04] Padrões de escaneamento, do menos ao mais eficaz: F,
  pontilhado (o olho pula para palavras que se destacam), bolo em camadas (títulos e subtítulos, depois o corpo da
  seção que interessa — "de longe o mais eficaz"), compromisso (lê tudo, quando motivado). Não há número de "um
  subtítulo a cada N parágrafos" nas fontes.
- [LIDO 2026-10-27: NN/g, Flaherty 2017-11-26] Zigue-zague imagem/texto (eyetracking em 4 sites, ~30–35 pessoas por
  versão) torna o escaneamento menos eficiente quando as imagens são decorativas; é aceitável em páginas curtas, com só
  2–3 linhas. Muitos começam pela esquerda; se a direita da 1ª linha fica mais alta, começam pela direita.
- [LIDO 2026-10-27: Apple HIG, Layout] As pessoas leem na ordem de leitura: o mais importante perto do topo e do lado
  inicial; no macOS, evitar controle ou informação crítica na borda de baixo da janela.
- [SEM TRANSCRIÇÃO 2026-10-24: texto-base, doc 30] [SEM VISUAL 2026-10-27: não confirmado] Os vídeos de direção de arte
  recomendam o teste do olhar semicerrado. Os quadros dos trechos não foram vistos; vale como método de teste, não
  como regra visual.

## Regras de decisão
- Proposta de valor e CTA principal dentro da 1ª tela, em 375 e 1440 px (NN/g, Fessenden 2018: 57% do olhar na 1ª tela,
  74% nas 2 primeiras).
- O que é prioridade fica nas 2 primeiras telas; o resto pode descer (NN/g, Fessenden 2018).
- Todo título e subtítulo dá o assunto nas 2 primeiras palavras (NN/g, Pernice 2017); os pontos principais vão nos
  2 primeiros parágrafos.
- Página longa → subtítulo visível e descritivo em cada seção, para o leitor fazer o bolo em camadas (NN/g, Pernice
  2019). [NÃO CONFIRMADO 2026-10-27] "Um subtítulo a cada 1–3 parágrafos" (pacote do orquestrador) não está na fonte.
- Zigue-zague imagem/texto só com ≤ 3 linhas e imagens que informam; com mais linhas ou imagem decorativa, alinhe as
  imagens de um lado só (NN/g, Flaherty 2017).
- Na 1ª linha de um zigue-zague, a informação mais importante à esquerda e o bloco da direita não mais alto que o da
  esquerda (NN/g, Flaherty 2017).
- Abaixo da dobra deve haver sinal de continuação (texto ou cartão cortado); faixa de largura total sem continuação
  parece o fim (NN/g, Fessenden 2018; ver [11](11-gestalt.md), região comum).
- Foto com pessoa: o olhar dela aponta para o título ou o CTA, nunca para fora da tela; diagonais idem (BCcampus §3.3:
  direção da diagonal = avançar ou voltar).

## Como vira interface
- **Primeira tela**: título (`h1`), proposta e CTA no primeiro bloco do HTML, com altura que caiba em 812 px no celular
  (nada de herói `100vh` que empurra o CTA para baixo).
- **Títulos escaneáveis**: `h2`/`h3` com a palavra-chave no início; listas e negrito pontual para o padrão pontilhado.
- **Composição** (sem animar nada): diagonais (`transform: rotate`, `clip-path` com corte inclinado), sobreposição
  (`grid` com áreas sobrepostas, `z-index`), direção do olhar na foto (`object-position`).
- **Zigue-zague** só em páginas curtas; acima de 3 linhas, `grid` com imagens sempre do mesmo lado e alinhadas ao topo
  do texto.

## Tokens e componentes
- Não há token próprio; usa os de espaço e de grade. Componentes: herói, seção com título e corpo, cartões em sequência.
- Peças do repositório e para quê: herói em camadas com coreografia de olhar
  ([tópico 11](../../topicos/11-hero-aneis-orbitas-coreografia.md)); ordem da landing
  ([tópico 28](../../topicos/28-receita-nova-landing-page.md)); herói editorial das grandes marcas
  ([tópico 36](../../topicos/36-padroes-de-grandes-marcas.md), passo 17); captura da 1ª tela em 375 e 1440 para os
  testes (`04_recursos/ferramentas/capturar-telas.mjs`); imagem gerada com a direção do olhar pedida no prompt
  (`04_recursos/toolkits/geracao-de-imagens`).

## Piso técnico
- Composição parada: zero JS, funciona com movimento reduzido por definição.
- A ordem do DOM é a ordem de leitura; sobreposição não esconde texto nem alvo de clique.
- Títulos reais (`h2`/`h3`), não texto estilizado: o leitor de tela também faz o "bolo em camadas" pela lista de títulos.

## Evidência de mercado
[LIDO 2026-10-27: NN/g, Flaherty 2017-11-26] Sites medidos com eyetracking:
- **Waze** e **HelloFresh**: zigue-zague com imagens decorativas — o olho tropeça nas imagens ao rolar.
- **Splitwise**: o pior caso — fotos com texto e capturas complexas perto do corpo competem com o texto.
- **Boxycharm**: fotos de produto informativas funcionam tanto em zigue-zague quanto alinhadas.

[LIDO 2026-10-27: NN/g, Pernice 2017 e 2019] Mapas de calor: busca do número de tigres-de-sumatra (47 pessoas, padrão F
em texto sem formatação) e Wikipedia (6 pessoas, padrão pontilhado nos números "1960").

[MEDIDO 2026-10-24: doc 29]
- **Tate**: trilho horizontal de 6480 px — o caminho do olhar é imposto pelo carrossel, não pela composição.

- **Lacuna:** nenhum site deste repositório foi medido para a posição do CTA na 1ª tela. Próximo passo: rodar
  `capturar-telas.mjs` nos 20 sites da rodada 7 e anotar se o CTA aparece em 375×812.

## Como medir
- 1ª tela: `capturar-telas.mjs` (1440×900 e 375×812) ou, no DevTools, `el.getBoundingClientRect().top < innerHeight`
  para o `h1` e o CTA principal.
- Títulos: liste os `h2`/`h3` (painel de acessibilidade); leia só as 2 primeiras palavras de cada — dá para saber de que
  trata a seção?
- Zigue-zague: conte as linhas alternadas; acima de 3, confira se as imagens informam.
- Teste do olhar semicerrado ou dos 5 segundos no print: onde o olho entra e onde termina.

## Treino
1. Reescreva os títulos de uma página longa para passar no teste das 2 primeiras palavras.
2. Pegue uma landing com zigue-zague de 6 linhas e refaça com imagens alinhadas; compare no teste dos 5 segundos.
3. Meça a posição do CTA em 375×812 em 3 sites; quantos ficam fora da 1ª tela?

## Tensões e erros comuns
- Herói de tela cheia (`100vh`) com o CTA embaixo: bonito no desktop, fora da 1ª tela no celular.
- Diagonal decorativa que aponta para fora da tela: leva o olho embora.
- Usar animação para resolver composição ruim ([18](18-animacao-e-transicao.md)).
- Faixas coloridas de largura total que parecem o fim da página (falso fundo).

## Onde aplicar
- **Landing e loja:** proposta e CTA na 1ª tela; títulos de seção com a palavra-chave no início; zigue-zague só curto.
- **Painel ou área logada:** sequência previsível (topo e lado inicial primeiro); sem diagonais.
- **Conteúdo longo e documentação:** subtítulos descritivos em cada seção, para o leitor escanear em camadas.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [11](../../topicos/11-hero-aneis-orbitas-coreografia.md) · [28](../../topicos/28-receita-nova-landing-page.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md)
- **Docs:** [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [30](../../../02_estudos/05_videos-ux/30_rodada7_videos.md)
- **Ferramentas:** [capturar-telas.mjs](../../../04_recursos/ferramentas/capturar-telas.mjs)
- **Toolkits:** [geracao-de-imagens](../../../04_recursos/toolkits/geracao-de-imagens)
- **Vizinhos:** [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Gestalt](11-gestalt.md) · [Elementos de forma: ponto, linha, plano](01-elementos-de-forma.md) · [Animação e transição](18-animacao-e-transicao.md) · [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](41-preferencias-do-usuario.md)
- **Quem aponta para cá:** [Elementos de forma: ponto, linha, plano](01-elementos-de-forma.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Gestalt](11-gestalt.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Animação e transição](18-animacao-e-transicao.md) · [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](41-preferencias-do-usuario.md)
<!-- ligacoes:fim -->
