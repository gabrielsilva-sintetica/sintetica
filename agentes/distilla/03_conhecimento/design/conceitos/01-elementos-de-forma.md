---
id: elementos-de-forma
titulo: "Elementos de forma: ponto, linha, plano"
familia: grafico
grupo: elemento
pergunta: "de que a tela é feita?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.2 Visual Elements (point, line, plane) — 2026-10-24"
  - "butterick: rules and borders — 2026-10-24"
  - "NN/g, A. Harley, The Principle of Common Region (2020-07-12), nngroup.com/articles/common-region — 2026-10-27"
medidas:
  - "níveis de borda ou fundo aninhados num cartão ≤ 2 | inspeção no DevTools ou no print | seção Como medir"
  - "canvas decorativo = 0 onde CSS ou SVG resolvem | detectar-pilha.js (canvas ×N) | tópico 10"
topicos: [10, 11, 14, 25, 12]
docs: [15, 17, 33, 32]
repos: [cobe, three-js, rive-wasm, dotlottie-web, open-props, observable-plot, visx]
ferramentas: []
toolkits: [geracao-de-imagens, sistema-de-ilustracao]
conceitos: [espaco-negativo, textura-e-padrao, movimento, gestalt, alinhamento, imagem-ilustracao-e-iconografia]
tensoes: []
---

# 01 — Elementos de forma: ponto, linha, plano

## Em uma frase
Toda tela é feita de **pontos** (lugares que puxam o olho), **linhas** (caminhos e divisões) e **planos** (áreas com
borda que agrupam ou separam). Ícone, borda, card, gráfico e ilustração são combinações desses três.

## Quando importa e quando não usar
- Importa quando a tela parece "caixas dentro de caixas", quando há bordas e divisórias demais, ou ao desenhar ícone,
  gráfico e ilustração.
- Não é o conceito certo quando o problema é de agrupamento (use [Gestalt](11-gestalt.md)) ou de ordem de leitura
  (use [Hierarquia](14-hierarquia.md)).

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus §3.2] **Ponto** é uma posição. Visualmente é um pingo; na composição vira **ponto focal**, o
  primeiro lugar onde o olho pousa e onde costuma morar a mensagem principal.
- [LIDO 2026-10-24: BCcampus §3.2] **Linha** liga dois pontos ou desenha um percurso. Pode ser real (traço) ou **implícita**
  (objetos em fila). Linhas longas e retas dominam a cena porque são raras na natureza. Engrossada, a linha vira plano.
- [LIDO 2026-10-24: BCcampus §3.2] **Plano** é uma superfície com borda. Serve para **agrupar** elementos num campo visual ou
  **separar** uma informação da outra. Em vetor, plano = contorno + preenchimento.
- [LIDO 2026-10-24: Butterick, "rules and borders"] Prefira espaço a traço; linha decorativa sobre texto é ruído.

## Regras de decisão
- Se um cartão tem mais de 2 níveis de borda ou fundo aninhados → troque os internos por espaço e alinhamento (BCcampus
  §3.2: plano agrupa; Butterick: espaço antes de linha).
- Se um ponto de status informa algo → ele precisa de texto ou nome acessível além da cor (WCAG 1.4.1).
- Se um efeito de pontos ou linhas é desenhado em `canvas` só para decorar → troque por CSS ou SVG, ou corte
  ([tópico 10](../../topicos/10-canvas-fundo-reativo.md): canvas custa CPU e exige JS).
- Se é um grupo de verdade (pedido, bloco de ação) → aí sim use plano com fundo.

## Como vira interface
| Elemento | HTML/CSS | Cuidado |
|---|---|---|
| ponto | `border-radius: 50%` (indicador, badge, marcador de lista), `::marker`, pontos de status | ponto de status sem texto não informa a leitor de tela; cor sozinha não basta (WCAG 1.4.1) |
| linha | `border`, `outline`, `<hr>`, `text-decoration`, SVG `<line>/<path>`, `stroke-dasharray` (traço desenhado) | linha decorativa sobre texto vira ruído; prefira espaço antes de linha (Butterick, "rules and borders") |
| linha implícita | alinhamento de bordas em `grid` (`align-items`, mesma coluna) | é o alinhamento que cria a linha, não o traço — ver [06](06-alinhamento.md) |
| plano | `background`, `border-radius`, card, `section` com fundo, `clip-path` | plano demais vira "caixas dentro de caixas"; use espaço e alinhamento antes de borda |

## Tokens e componentes
- Tokens: espessura de borda (`--border-width`), raio (`--radius-*`), cor de borda semântica (`border`, `input`,
  `ring`). O SmoothUI audita o raio **por tipo de elemento** (input ~6px, botão ~8px, card 10px, modal 14px) em vez de um
  raio só para tudo [LIDO 2026-10-24: doc 33 §3.4].
- Componentes: `Separator` (shadcn/Radix), `Badge`, `Card`, `Avatar`; ilustração e ícone vêm de SVG.
- Peças do repositório e para quê:
  - linha desenhada no herói: [tópico 11](../../topicos/11-hero-aneis-orbitas-coreografia.md) (anéis SVG) e o "draw
    de traço" do [tópico 14](../../topicos/14-animacoes-css-marquee-blur-reveal.md);
  - campo de pontos que reage ao cursor: [tópico 10](../../topicos/10-canvas-fundo-reativo.md); globo de pontos:
    `05_terceiros/repos_ref/cobe`; 3D: `05_terceiros/repos_ref/three-js`;
  - diagramas com ponto, linha e plano em SVG: [tópico 25](../../topicos/25-diagramas-svg-e-mockups.md); gráficos:
    `05_terceiros/repos_ref/observable-plot`, `05_terceiros/repos_ref/visx`;
  - ícone gerado → vetor: `04_recursos/toolkits/geracao-de-imagens` (`vetorizar.py`) e `04_recursos/toolkits/sistema-de-ilustracao`
    (`auditar_svg.py`).

## Piso técnico
- Ponto, linha e plano em CSS ou SVG inline: zero JS, compatível com CSP estrita.
- `canvas` e WebGL (tópicos 10 e 12) exigem JS e custam CPU; só com fallback estático e movimento reduzido.
- Estado nunca só por cor ou forma: texto ou `aria-label` junto.

## Evidência de mercado
- **Pentagram**: a home empilha 186 imagens e 24 vídeos — o plano é a própria peça do portfólio [MEDIDO 2026-10-24: doc 29 §3].
- **Rijksmuseum**: 626 nós no HTML inteiro; poucos elementos, planos grandes de foto [MEDIDO 2026-10-24: doc 29 §3].
- [LIDO 2026-10-27: NN/g, Harley 2020-07-12] **Food Network** (app de tablet): a troca da grade solta por cartões
  (planos) resolveu de qual receita era cada autor e nota; **Backcountry** (anti-exemplo): filtros encaixotados sem
  necessidade — plano onde o espaço bastava.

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

## Onde aplicar
- **Painel ou área logada:** separar seções com espaço e alinhamento antes de borda; plano com fundo só para o que é
  grupo (cartão de pedido, bloco de ação).
- **Landing e loja:** linha e ponto como guia do olhar no herói, em SVG; sem `canvas` decorativo.
- **App:** separadores finos só entre itens de lista longa; o resto por espaço.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [10](../../topicos/10-canvas-fundo-reativo.md) · [11](../../topicos/11-hero-aneis-orbitas-coreografia.md) · [14](../../topicos/14-animacoes-css-marquee-blur-reveal.md) · [25](../../topicos/25-diagramas-svg-e-mockups.md) · [12](../../topicos/12-globo-webgl.md)
- **Docs:** [15](../../../02_estudos/06_componentes-e-ferramentas/15_templates_landing_estudados.md) · [17](../../../02_estudos/03_sites-e-marcas/17_sites_e_repos_similares_estudados.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md) · [32](../../../02_estudos/07_rodadas-5-a-8/32_rodada8_links_sites_apps.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [cobe](https://github.com/shuding/cobe) · [three-js](https://github.com/mrdoob/three.js) · [rive-wasm](https://github.com/rive-app/rive-wasm) · [dotlottie-web](https://github.com/LottieFiles/dotlottie-web) · [open-props](https://github.com/argyleink/open-props) · [observable-plot](https://github.com/observablehq/plot) · [visx](https://github.com/airbnb/visx)
- **Toolkits:** [geracao-de-imagens](../../../04_recursos/toolkits/geracao-de-imagens) · [sistema-de-ilustracao](../../../04_recursos/toolkits/sistema-de-ilustracao)
- **Vizinhos:** [Espaço negativo e figura/fundo](03-espaco-negativo.md) · [Textura e padrão](04-textura-e-padrao.md) · [Movimento](09-movimento.md) · [Gestalt](11-gestalt.md) · [Alinhamento](06-alinhamento.md) · [Imagem, ilustração e iconografia](48-imagem-ilustracao-e-iconografia.md)
- **Quem aponta para cá:** [Espaço negativo e figura/fundo](03-espaco-negativo.md) · [Textura e padrão](04-textura-e-padrao.md) · [Alinhamento](06-alinhamento.md) · [Movimento](09-movimento.md) · [Gestalt](11-gestalt.md) · [Imagem, ilustração e iconografia](48-imagem-ilustracao-e-iconografia.md)
<!-- ligacoes:fim -->
