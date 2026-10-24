---
id: elementos-de-forma
titulo: "Elementos de forma: ponto, linha, plano"
familia: elemento
fontes:
  - "bc: 3.2 Visual Elements (point, line, plane)"
topicos: [10, 11, 14, 25, 12]
docs: [15, 17, 33, 32]
repos: [cobe, three-js, rive-wasm, dotlottie-web, open-props, observable-plot, visx]
ferramentas: []
toolkits: [geracao-de-imagens, sistema-de-ilustracao]
conceitos: [espaco-negativo, textura-e-padrao, movimento, gestalt]
---

# 01 — Elementos de forma: ponto, linha, plano

## Em uma frase
Toda tela é feita de **pontos** (lugares que puxam o olho), **linhas** (caminhos e divisões) e **planos** (áreas com
borda que agrupam ou separam). Ícone, borda, card, gráfico e ilustração são combinações desses três.

## O que a apostila diz (palavras próprias) [LIDO: BCcampus §3.2]
- **Ponto** é uma posição. Visualmente é um pingo; na composição vira **ponto focal**, o primeiro lugar onde o olho
  pousa e onde costuma morar a mensagem principal.
- **Linha** liga dois pontos ou desenha um percurso. Pode ser real (traço) ou **implícita** (objetos em fila). Linhas
  longas e retas dominam a cena porque são raras na natureza. Engrossada, a linha vira plano.
- **Plano** é uma superfície com borda. Serve para **agrupar** elementos num campo visual ou **separar** uma informação
  da outra. Em vetor, plano = contorno + preenchimento.

## Como vira web
| Elemento | HTML/CSS | Cuidado |
|---|---|---|
| ponto | `border-radius: 50%` (indicador, badge, marcador de lista), `::marker`, pontos de status | ponto de status sem texto não informa a leitor de tela; cor sozinha não basta (WCAG 1.4.1) |
| linha | `border`, `outline`, `<hr>`, `text-decoration`, SVG `<line>/<path>`, `stroke-dasharray` (traço desenhado) | linha decorativa sobre texto vira ruído; prefira espaço antes de linha (Butterick, "rules and borders") |
| linha implícita | alinhamento de bordas em `grid` (`align-items`, mesma coluna) | é o alinhamento que cria a linha, não o traço — ver [06](06-alinhamento.md) |
| plano | `background`, `border-radius`, card, `section` com fundo, `clip-path` | plano demais vira "caixas dentro de caixas"; use espaço e alinhamento antes de borda |

## Tokens e componentes
- Tokens: espessura de borda (`--border-width`), raio (`--radius-*`), cor de borda semântica (`border`, `input`,
  `ring`). O SmoothUI audita o raio **por tipo de elemento** (input ~6px, botão ~8px, card 10px, modal 14px) em vez de um
  raio só para tudo [LIDO: doc 33 §3.4].
- Componentes: `Separator` (shadcn/Radix), `Badge`, `Card`, `Avatar`; ilustração e ícone vêm de SVG.

## No repositório
- Linha desenhada no hero: [tópico 11](../../topicos/11-hero-aneis-orbitas-coreografia.md) (anéis SVG) e o "draw de
  traço" do [tópico 14](../../topicos/14-animacoes-css-marquee-blur-reveal.md).
- Campo de pontos que reage ao cursor: [tópico 10](../../topicos/10-canvas-fundo-reativo.md); globo de pontos:
  `repos_ref/cobe`.
- Diagramas com ponto/linha/plano em SVG: [tópico 25](../../topicos/25-diagramas-svg-e-mockups.md); gráficos:
  `repos_ref/observable-plot`, `repos_ref/visx`.
- Ícone gerado → vetor: `toolkits/geracao-de-imagens` (`vetorizar.py`) e `toolkits/sistema-de-ilustracao`
  (`auditar_svg.py`).

## Observado em sites
- **Pentagram**: a home empilha 186 imagens e 24 vídeos — o plano é a própria peça do portfólio [MEDIDO: doc 29 §3].
- **Rijksmuseum**: 626 nós no HTML inteiro; poucos elementos, planos grandes de foto [MEDIDO: doc 29 §3].

## Como medir
- Conte bordas aninhadas: mais de 2 níveis de borda/fundo dentro de um card = sinal de excesso de plano.
- `detectar-pilha.js` acusa `canvas ×N` (pontos/linhas desenhados por script) — confira se há alternativa em CSS/SVG.

## Treino
1. Pegue um print de um site de marca (Drive, `capturas/r07-*`) e redesenhe só com pontos, linhas e planos cinza. A
   hierarquia ainda aparece? Se não, ela dependia de cor ou de imagem.
2. Troque 3 bordas de um card por espaço e alinhamento. Ficou mais claro ou mais solto?

## Tensões e erros comuns
- Usar plano (caixa) para resolver o que é problema de proximidade ([11](11-gestalt.md)).
- Linha decorativa animada em toda seção: custa movimento e atenção sem informar ([09](09-movimento.md)).

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
uma área logada: separar seções do painel com **espaço e alinhamento** antes de borda; reservar plano com fundo
para o que é de fato um grupo (cartão de pedido, bloco de ação). Sem `canvas` decorativo: CSP estrita e sem JS
obrigatório.
