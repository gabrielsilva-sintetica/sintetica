---
id: escala-e-proporcao
titulo: "Escala e proporção"
familia: grafico
grupo: composicao
pergunta: "quanto maior, e por quê?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.3 Scale; 3.4 golden section — 2026-10-24"
  - "butterick: point size (smallest visible increment); headings; grids (ratios don't guarantee layout) — 2026-10-24"
  - "NN/g, K. Gordon, 5 Principles of Visual Design in UX (2020-03-01), nngroup.com/articles/principles-visual-design — 2026-10-27"
medidas:
  - "tamanhos de texto distintos na dobra ≤ 6–8 | contagem no DevTools ou no print | seção Como medir"
  - "escala fluida respeita piso em 320 px e zoom 200% | DevTools (responsivo + zoom) | tópico 03"
  - "tamanhos distintos numa composição ≤ 3 | DevTools (font-size computados na dobra) | NN/g 5 Principles"
topicos: [03, 04, 05, 18]
docs: [15, 29, 33]
repos: [utopia-core-scss, open-props, capsize]
vm: [educlopez/smoothui]
ferramentas: []
toolkits: [direcao-de-design]
conceitos: [hierarquia, contraste, tipografia, grid-e-sistemas, enfase-e-ponto-focal, equilibrio]
tensoes: [tipografia]
---

# 10 — Escala e proporção

## Em uma frase
Variar o tamanho dá vida à composição e diz o que importa; a **distância** entre os tamanhos diz o tom — saltos
grandes são dramáticos, saltos pequenos são sóbrios.

## Quando importa e quando não usar
- Importa ao definir a escala tipográfica e de espaço, ao dimensionar o herói e quando há tamanhos demais na tela.
- Escala sem papel (xs…9xl) não decide nada: a decisão é por papel ([05](05-tipografia.md)).

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus §3.3] Sem variedade de tamanho, a composição fica chapada. Distorcer a escala de propósito engaja (o
  leitor quer saber por quê). Diferenças grandes servem a conteúdo energético; pequenas, a conteúdo institucional.
  A seção áurea (1 : 1,618) é uma das proporções usadas para montar grades e enquadrar o ponto focal (§3.4).
- [LIDO 2026-10-24: Butterick, "point size", "headings", "grids"] Para ênfase, comece pelo **menor aumento visível**; títulos
  enormes na web são herança do estilo padrão do navegador. Razões matemáticas ajudam a montar grade, mas não
  garantem layout — o olho decide.

## Regras de decisão
- Conteúdo institucional ou de dados → razão de escala pequena (≈ 1,2); campanha ou herói → um salto grande, um só.
- Mais de 6–8 tamanhos de texto na dobra → escala sem sistema; reduza a papéis.
- Toda escala fluida tem piso e teto (`clamp()`); `vw` puro, nunca.
- Mídia sempre com proporção reservada (`aspect-ratio` ou `width`/`height`).
- Escala como ponto de partida, olho como ajuste final (Butterick × Utopia; ver Tensões).
- Tamanhos distintos numa composição ≤ 3 (pequeno, médio, grande); para hierarquia de texto, 2–3 tamanhos de fonte
  (NN/g, Gordon 2020-03-01). Mais que isso → escala sem sistema; reduza a papéis.

## Como vira interface
- Escala tipográfica e de espaço **fluida** com piso e teto: `clamp(min, preferido, max)` gerado pela fórmula Utopia
  ([tópico 03](../../topicos/03-tipografia-fluida.md), `05_terceiros/repos_ref/utopia-core-scss`).
- Proporção de mídia: `aspect-ratio` para reservar espaço (evita CLS) e para direção de arte por breakpoint
  (`<picture>` com recortes diferentes) — [tópico 18](../../topicos/18-imagens-fontes-cls.md).
- Escala por contexto: `container queries` deixam o mesmo componente mudar de escala pelo espaço que tem
  ([tópico 05](../../topicos/05-responsividade-breakpoints-container-queries.md)).

## Tokens e componentes
- Escala nomeada por papel (display-xl 60 → eyebrow 12–13 no SmoothUI) em vez de "xs…9xl" sem significado
  [LIDO 2026-10-24: doc 33]. Raio também é escala por elemento (6/8/10/14 px).
- Peças do repositório e para quê: tokens de tamanho prontos (`05_terceiros/repos_ref/open-props`); alinhar pela altura real da
  letra (`05_terceiros/repos_ref/capsize`); container e espaçamento ([tópico 04](../../topicos/04-layout-container-grid-espacamento.md)).

## Piso técnico
- Zoom 200% e 320 px sem perda (WCAG 1.4.4, 1.4.10).
- `aspect-ratio` em toda mídia: CLS ≤ 0,1.
- Escala em CSS: sem JS.

## Evidência de mercado
[MEDIDO 2026-10-24: doc 29]
- Sites de moda e arte usam **herói de tela cheia** (LV 1440×810, Osklen 1781×1125, Louvre 1425×972): escala máxima
  para a imagem, tipografia pequena e contida por cima — contraste de escala imagem × texto.
- **Acne**: herói de meia tela (713×1069), assimétrico — escala com tensão ([13](13-equilibrio.md)).
- [LIDO 2026-10-27: NN/g, Harley 2020-09-06] **Anthropologie**: blocos promocionais com o dobro do tamanho dos produtos
  sinalizam outro tipo de conteúdo; **Martha Stewart** (anti-exemplo): vídeo com tamanho de anúncio foi tomado por
  anúncio — a escala diz o que a coisa é.

## Como medir
- Razão entre o maior e o menor texto da dobra; conte quantos tamanhos distintos aparecem (mais de 6–8 = escala sem
  sistema).
- Zoom a 200% e largura de 320 px: a escala fluida respeita piso?

## Treino
1. Monte a mesma seção com razão de escala 1,2 e 1,5. Qual combina com conteúdo institucional? E com uma campanha?
2. Reduza um título de 48 para 36 px e aumente o espaço acima dele. A hierarquia piorou ou só ficou mais calma?

## Tensões e erros comuns
- `vw` puro sem piso: texto minúsculo no celular e gigante em tela larga.
- Escala modular seguida às cegas (crítica do Butterick) versus escala nenhuma (caos): escala como ponto de partida
  (tensão registrada também em [05](05-tipografia.md)).

## Onde aplicar
- **Painel ou área logada:** saltos pequenos (conteúdo institucional e de dados).
- **Landing e loja:** um único salto grande no herói.
- **App:** escala por papel, com piso legível no menor celular.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [03](../../topicos/03-tipografia-fluida.md) · [04](../../topicos/04-layout-container-grid-espacamento.md) · [05](../../topicos/05-responsividade-breakpoints-container-queries.md) · [18](../../topicos/18-imagens-fontes-cls.md)
- **Docs:** [15](../../../02_estudos/06_componentes-e-ferramentas/15_templates_landing_estudados.md) · [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [utopia-core-scss](https://github.com/trys/utopia-core-scss) · [open-props](https://github.com/argyleink/open-props) · [capsize](https://github.com/seek-oss/capsize)
- **Estudados na VM:** [educlopez/smoothui](https://github.com/educlopez/smoothui)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Vizinhos:** [Hierarquia](14-hierarquia.md) · [Contraste](07-contraste.md) · [Tipografia](05-tipografia.md) · [Grid e sistemas de organização](15-grid-e-sistemas.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Equilíbrio, simetria e assimetria](13-equilibrio.md)
- **Em tensão com:** [Tipografia](05-tipografia.md)
- **Quem aponta para cá:** [Tipografia](05-tipografia.md) · [Contraste](07-contraste.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Equilíbrio, simetria e assimetria](13-equilibrio.md) · [Hierarquia](14-hierarquia.md) · [Grid e sistemas de organização](15-grid-e-sistemas.md)
<!-- ligacoes:fim -->
