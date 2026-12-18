---
id: grade-responsiva
titulo: "Grade responsiva e adaptação"
familia: layout
grupo: adaptacao
pergunta: "o layout muda quando o conteúdo pede, de 320 px a telas largas, sem perder nada nem esticar o texto?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "IBM Carbon, 2x Grid overview (320/672/1056/1312/1584 px; 4/8/16 colunas; máx. 1584), carbondesignsystem.com/elements/2x-grid/overview — 2026-10-28"
  - "GitHub Primer, Layout (320/544/768/1012/1280/1400 px; página cheia até 1280; margem 16/24 px), primer.style/foundations/layout — 2026-10-28"
  - "Android Developers, Use window size classes (compact < 600, medium < 840, expanded < 1200, large < 1600 dp; atualizado 2026-10-23) — 2026-10-28"
  - "GOV.UK Design System, Layout (largura máx. 1020 px; coluna de dois terços; ≤ 75 caracteres por linha), design-system.service.gov.uk/styles/layout — 2026-10-28"
  - "WCAG 2.2, 1.4.10 Reflow (320 px CSS; exceções), w3.org/WAI/WCAG22/Understanding/reflow — 2026-10-28"
  - "MDN, CSS container queries (última modificação 2026-07-08) — 2026-10-28"
  - "Apple HIG, Layout (classes de tamanho compacta/regular; base na largura, não no aparelho) — 2026-10-28"
  - "tópico 04 (container, grid intrínseco, svh/dvh, overflow: clip) e tópico 05 (mobile-first, container queries, larguras de teste) — 2026-10-01"
  - "doc 10 §1–§4, §11 (Every Layout, Utopia, Open Props; problema responsivo → solução CSS) — 2026-10-01"
  - "doc 35 §5 (barra lateral só a partir de lg: em 768 px deixava 504 px ao conteúdo) — 2026-10-24"
  - "medição própria: medir-qualidade-layout.py na VM do Colab, pontos de quebra nas folhas legíveis, caracteres por linha e rolagem horizontal em 14 páginas — 2026-10-28"
medidas:
  - "a 320 px CSS: 0 rolagem horizontal fora de tabela, mapa ou diagrama | medir-qualidade-layout.py, DevTools | WCAG 1.4.10"
  - "texto corrido com 45–75 caracteres por linha em todas as larguras | medir-qualidade-layout.py (cpl), DevTools | GOV.UK layout"
  - "pontos de quebra ≤ 5, nomeados, de uma escala | inventário do CSS | Carbon e Primer"
  - "testado em 320, 375, 768, 1024, 1440 px e zoom 200% | capturar-telas.mjs, Playwright | tópico 05"
topicos: [04, 05, 22]
docs: [10, 35, 13]
repos: [open-props, utopia-core-scss, smolcss, cq-demos, cssremedy]
vm: []
ferramentas: [medir-qualidade-layout.py, capturar-telas.mjs]
toolkits: []
starter_kit: [vanilla, nextjs]
links: [css-e-layout.md, design-systems.md]
mcp: [@playwright/mcp]
conceitos: [grid-e-sistemas, alinhamento, primeira-dobra-e-heroi, densidade, dados-densos, preferencias-do-usuario, estrutura-e-sequencia-de-secoes, arquitetura-de-informacao-e-navegacao]
tensoes: []
---

# 22 — Grade responsiva e adaptação

## Em uma frase
A grade se adapta à largura disponível — da tela e do contêiner — com poucos pontos de quebra de uma escala, colunas
intrínsecas onde der e um teto de largura para o texto; a 320 px nada se perde e nada rola de lado.

## Quando importa e quando não usar
- Importa em toda página e todo componente reutilizável (cartão que vive no corpo, na barra lateral e no modal).
- Sinais: um ponto de quebra por aparelho; `max-width` e `min-width` com buracos (900 × 767 × 700); barra lateral que
  come metade do tablet; linha de texto de 120 caracteres no desktop; rolagem horizontal a 375 px;
  `overflow-x: hidden` tapando o problema.
- A grade como **sistema gráfico** (colunas, módulos, proporção) é o [15 — grid e sistemas](15-grid-e-sistemas.md);
  aqui é o **comportamento** quando a largura muda.

## O que a evidência diz
- [LIDO 2026-10-28: Carbon 2x Grid] Pontos 320 / 672 / 1056 / 1312 / 1584 px; 4, 8 e 16 colunas; gutter de 32 px;
  largura máxima 1584 px.
- [LIDO 2026-10-28: Primer, Layout] Pontos 320 / 544 / 768 / 1012 / 1280 / 1400 px; estreito < 768 (1 coluna), regular
  ≥ 768 (até 2), largo ≥ 1400 (até 3); página cheia limitada a 1280 px para a linha não ficar longa; margem 16 px até
  "large" e 24 px acima.
- [LIDO 2026-10-28: Android, window size classes] Compacta < 600 dp; média 600–840; expandida 840–1200; grande 1200–1600;
  extragrande ≥ 1600.
- [LIDO 2026-10-28: GOV.UK, Layout] Largura máxima 1020 px; conteúdo principal sempre na coluna de dois terços; em geral
  ≤ 75 caracteres por linha; desenhar primeiro para tela pequena, por tamanho e não por aparelho.
- [LIDO 2026-10-28: Apple HIG, Layout] Base o layout na classe de tamanho (compacta/regular), não no aparelho nem na
  orientação; a função é a mesma em todos os tamanhos, muda só quanto se mostra (barra de abas vira barra lateral).
- [LIDO 2026-10-28: WCAG 1.4.10] A 320 px CSS (= 1280 a 400%), sem perda e sem rolagem nos dois eixos; tabelas de dados,
  mapas, diagramas e barras de edição são exceção só na parte que precisa.
- [LIDO 2026-10-28: MDN, container queries] `container-type: inline-size` + `@container (width > …)` e unidades `cqi`;
  com fallback por media query.
- [LIDO 2026-10-01: tópicos 04 e 05; doc 10] `min()` no contêiner, `repeat(auto-fit, minmax(min(100%, X), 1fr))`,
  `gap` em escala, `svh/dvh` no lugar de `vh`, `overflow: clip` no lugar de `overflow-x: hidden` (que quebra `sticky`);
  testar em 320/375/768/1024/1440 e zoom 200%.
- [MEDIDO 2026-10-24: doc 35 §5] Barra lateral a partir de 768 px deixava 504 px ao conteúdo; só a partir de `lg`, o
  conteúdo ganhou a largura toda.

## Regras de decisão
- **Mobile primeiro; ≤ 5 pontos de quebra nomeados de uma escala** (Carbon usa 5, Primer 6, Android 4 limiares);
  componente reutilizável muda por **contêiner**, não pela tela (MDN; tópico 05).
- **Use uma escala testada em vez de inventar**: ≈ 600 / 840 / 1200 (Android) ou 672 / 1056 / 1312 (Carbon) ou
  544 / 768 / 1012 / 1280 (Primer); acrescente ponto só quando o conteúdo quebra (tópico 05).
- **Texto corrido com 45–75 caracteres por linha** — teto ≤ 75 (GOV.UK, layout); contêiner de leitura ≈ 65ch (tópico 04).
- **Largura máxima da página: 1020–1584 px** conforme a densidade (GOV.UK 1020, Primer 1280, Carbon 1584); acima
  disso, margens crescem, o texto não.
- **A 320 px: 0 rolagem horizontal** fora de tabela de dados, mapa ou diagrama (WCAG 1.4.10).
- **Barra lateral só quando sobram ≥ 600 px ao conteúdo** [INFERÊNCIA 2026-10-28: 600 = início da classe "média" do
  Android aplicado ao conteúdo; o caso medido é o doc 35 §5 com 504 px]; abaixo disso vira gaveta ou topo.
- **Nunca `overflow-x: hidden` em `html/body` para "corrigir"**: ache o culpado; se precisar, `overflow: clip` (tópico 04;
  doc 13 §3).
- **Mesma função em todas as larguras; muda a quantidade visível** (Apple HIG, Layout).

## Como vira interface
```css
.conteiner { width: min(100% - 2rem, 80rem); margin-inline: auto; }
.leitura   { max-width: 65ch; }
.grade     { display: grid; gap: var(--espaco-entre); grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); }
.cartao-host { container-type: inline-size; }
@container (width > 30rem) { .cartao { grid-template-columns: 8rem 1fr; } }
@media (width >= 64rem) { .com-lateral { grid-template-columns: 16rem 1fr; } }   /* sobra ≥ 600 px ao conteúdo */
.heroi { min-height: 100vh; min-height: 100svh; }
```

## Tokens e componentes
- Tokens: `--quebra-media`, `--quebra-expandida`, `--quebra-grande` (uma escala), `--conteiner-max`, `--medida-leitura: 65ch`,
  `--margem-pagina` (16 → 24 px).
- Componentes: `Conteiner`, `Grade` (intrínseca), `Pilha`, `Alternador` (lado a lado ↔ empilhado), `LayoutComLateral`
  (vira gaveta) — o vocabulário do Every Layout (doc 10 §4).
- Peças: [tópico 04](../../topicos/04-layout-container-grid-espacamento.md), [tópico 05](../../topicos/05-responsividade-breakpoints-container-queries.md),
  [tópico 22](../../topicos/22-organizacao-css.md) (camadas de CSS); `04_recursos/ferramentas/medir-qualidade-layout.py` (pontos de
  quebra, caracteres por linha e rolagem horizontal em lote), `04_recursos/ferramentas/capturar-telas.mjs` (larguras de teste);
  MCP `@playwright/mcp` (matriz de larguras); referências **não clonadas nesta máquina**:
  [open-props](https://github.com/argyleink/open-props), [utopia-core-scss](https://github.com/trys/utopia-core-scss) (escala
  fluida), [smolcss](https://github.com/5t3ph/smolcss) (padrões intrínsecos), [cq-demos](https://github.com/ResponsiveImagesCG/cq-demos)
  (container queries); Every Layout é site, não repositório (every-layout.dev, lido no doc 10 §4).

## Piso técnico
- Reflow a 320 px e zoom 200% (WCAG 1.4.10, 1.4.4); nada escondido só no celular que seja essencial (tópico 05).
- 0 JS para adaptar layout: media e container queries.
- `hover` só dentro de `(hover: hover)`; em híbridos, `any-hover` (tópico 05).

## Evidência de mercado
[MEDIDO 2026-10-28: medir-qualidade-layout.py na VM] Pontos de quebra mais usados nas folhas de estilo legíveis (px,
`min`/`max` contados juntos) e caracteres por linha medianos no texto corrido a 1440 px:

| Marca | Pontos de quebra mais usados | Bate com | Caracteres por linha (1440) |
|---|---|---|---|
| GitHub | 768, 1012, 1280, 1400, 544 | **Primer, exatamente** | 49 |
| IBM | 672, 1056, 1584, 1312 | **Carbon 2x Grid, exatamente** | 66 |
| Notion | 600, 840, 1080, 1280, 1440 | Android/Material (600, 840) | — |
| GOV.UK | 641, 769 (640/768 em `em`), contêiner 1020 | GOV.UK Frontend | — |
| Apple | 734/735, 833/834, 1068/1069, 1440/1441 | escala própria | — |
| Vercel | 600/601, 960/961, 401, 1200 | escala própria | — |
| Shopify | 1200, 900, 640, 1600 | escala própria | 71 |
| Figma | 480, 1024, 960, 1280, 560, 768, 1920 | escala longa (7+) | 66 |
| Stripe | folhas não legíveis (outra origem) | — | 75 |
| Nubank | 1200, 768, 1400, 390, 576, 992 | Bootstrap (576/768/992/1200/1400) | **123** (acima do teto) |

- Leitura: os design systems publicados aparecem **exatamente** no CSS das próprias marcas (GitHub = Primer, IBM =
  Carbon), o que confirma que a escala de pontos de quebra é decisão de sistema, não de página. Linhas de 45–75
  caracteres em quase todas; Nubank passa de 120 no desktop. Nenhuma das 13 comparáveis rola na horizontal a 375 px.
- [LIDO 2026-10-28: Carbon, Primer, GOV.UK, Android] As quatro escalas citadas acima.

## Como medir
1. DevTools ou Playwright a 320, 375, 768, 1024, 1440 px e zoom 200%: `scrollWidth > clientWidth` = 0.
2. Caracteres por linha: `medir-qualidade-layout.py` (`cpl_mediana`) ou contar uma linha típica; 45–75.
3. Inventário de `@media`/`@container` no CSS final: quantos pontos, de que escala, buracos entre `min` e `max`.
4. Largura útil do conteúdo com barra lateral em cada ponto: ≥ 600 px ou vira gaveta.

## Treino
1. Extraia os pontos de quebra de 3 sites (script ou DevTools) e diga de que escala vêm.
2. Reescreva uma grade de cartões com 4 media queries como `auto-fit` + 1 container query.
3. Ache e corrija a causa de uma rolagem horizontal a 320 px sem `overflow-x: hidden`.

## Tensões e erros comuns
- Grade gráfica × grade responsiva ([15](15-grid-e-sistemas.md)): a composição de 12 colunas do desktop não precisa
  sobreviver a 375 px; a ordem de leitura precisa.
- Tabela larga ([23](23-dados-densos.md)) é exceção do reflow, mas o título, a busca e a paginação dela não são.
- Esconder no celular o que é essencial; `100vh` no herói móvel; um ponto de quebra por aparelho.

## Onde aplicar
- **Landing:** contêiner com teto, leitura em 65ch, 2–3 pontos de quebra.
- **Loja:** grade de produtos intrínseca; filtros em gaveta abaixo da classe média.
- **SaaS/painel:** barra lateral só quando sobra ≥ 600 px; tabelas com rolagem própria.
- **App web:** classes de tamanho como o Android/Apple; mesma função em todas.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [04](../../topicos/04-layout-container-grid-espacamento.md) · [05](../../topicos/05-responsividade-breakpoints-container-queries.md) · [22](../../topicos/22-organizacao-css.md)
- **Docs:** [10](../../../02_estudos/04_repositorios/10_repos_design_responsivo_css.md) · [35](../../../02_estudos/01_sintese-e-comparativos/35_licoes_aplicacao_rodadas_5_6.md) · [13](../../../02_estudos/04_repositorios/13_lacunas_repos_a11y_scroll_browsers.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [open-props](https://github.com/argyleink/open-props) · [utopia-core-scss](https://github.com/trys/utopia-core-scss) · [smolcss](https://github.com/5t3ph/smolcss) · [cq-demos](https://github.com/ResponsiveImagesCG/cq-demos) · [cssremedy](https://github.com/jensimmons/cssremedy)
- **Ferramentas:** [medir-qualidade-layout.py](../../../04_recursos/ferramentas/medir-qualidade-layout.py) · [capturar-telas.mjs](../../../04_recursos/ferramentas/capturar-telas.mjs)
- **Kits de partida:** [vanilla](../../../04_recursos/starter_kit/vanilla) · [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [css-e-layout.md](../../../04_recursos/links/css-e-layout.md) · [design-systems.md](../../../04_recursos/links/design-systems.md)
- **MCPs:** [@playwright/mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Grid e sistemas de organização](15-grid-e-sistemas.md) · [Alinhamento](06-alinhamento.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Densidade de informação](21-densidade.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](41-preferencias-do-usuario.md) · [Estrutura e sequência de seções](20-estrutura-e-sequencia-de-secoes.md) · [Arquitetura de informação e navegação](25-arquitetura-de-informacao-e-navegacao.md)
- **Quem aponta para cá:** [Alinhamento](06-alinhamento.md) · [Grid e sistemas de organização](15-grid-e-sistemas.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Estrutura e sequência de seções](20-estrutura-e-sequencia-de-secoes.md) · [Densidade de informação](21-densidade.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Arquitetura de informação e navegação](25-arquitetura-de-informacao-e-navegacao.md) · [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](41-preferencias-do-usuario.md)
<!-- ligacoes:fim -->
