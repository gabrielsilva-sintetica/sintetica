---
id: tipografia
titulo: "Tipografia"
familia: grafico
grupo: elemento
pergunta: "que voz o texto tem e como ele se lê?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.2 Typography (display x text; seven historical categories) — 2026-10-24"
  - "butterick: typography in ten minutes; summary of key rules; point size; line spacing; line length; font basics; mixing fonts; all caps; letterspacing; kerning; OpenType features; system fonts; free fonts; responsive web design — 2026-10-24"
  - "doc 29 (fontes medidas em 20 sites com detectar-pilha.js) — 2026-10-24"
  - "web.dev, Web Vitals (publicado 2020-05-04, atualizado 2024-10-31), web.dev/articles/vitals — 2026-10-27"
  - "WCAG 2.2, 1.4.3 Contrast (Minimum), w3.org/WAI/WCAG22/Understanding/contrast-minimum — 2026-10-27"
medidas:
  - "corpo de texto 16–25 px no celular e entrelinha 1,2–1,45 | DevTools (computed) | seção Regras de decisão"
  - "45–90 caracteres por linha no bloco de texto | contagem numa linha média ou getComputedStyle | Butterick"
  - "CLS da troca de fonte ≤ 0,1 | lighthouse ou web-vitals | tópico 18"
topicos: [03, 18, 22, 16]
docs: [18, 29, 30, 33]
repos: [capsize, fontaine, fontsource, utopia-core-scss, typst, tailwindcss]
vm: [educlopez/smoothui, nuxt/ui]
ferramentas: [detectar-pilha.js]
toolkits: [direcao-de-design]
conceitos: [hierarquia, contraste, escala-e-proporcao, grid-e-sistemas, historia-e-direcao-estetica, ritmo-e-repeticao, sistema-de-design, estabilidade-visual, identidade-e-assinatura-visual, texto-escaneavel]
tensoes: [escala-e-proporcao]
---

# 05 — Tipografia

## Em uma frase
Tipografia é a voz do texto: ela tem duas funções (chamar atenção e ser lida sem atrito) e quatro decisões que
determinam quase toda a qualidade do corpo de texto — tamanho, entrelinha, largura da linha e fonte.

## Quando importa e quando não usar
- Importa sempre que houver texto: no corpo de leitura (as quatro decisões), nos títulos (voz), nos números de tabela
  e no salto de layout quando a fonte carrega.
- O tom da marca expresso pela fonte se decide junto com a [direção estética](17-historia-e-direcao-estetica.md).

## O que a evidência diz
- **Duas funções** [LIDO 2026-10-24: BCcampus §3.2]: tipo de **exibição** (título, chama atenção para si) e tipo de **texto**
  (bloco, quieto, existe para ser lido). Cada função pede escolhas opostas.
- **Sete categorias históricas** [LIDO 2026-10-24: BCcampus §3.2]: gótica (blackletter, mancha escura), humanista (veneziana,
  pouco contraste de traço), antiga/garalde (mais precisa), transicional (Baskerville, eixo racional), moderna/didone
  (Bodoni, Didot: contraste extremo, elegante, melhor em título), egípcia/slab (Clarendon, máquina de escrever) e sem
  serifa (de título no séc. XIX a texto no modernismo). A categoria declara o tom antes da primeira palavra ser lida.
- **As quatro decisões do corpo de texto** [LIDO 2026-10-24: Butterick, "typography in ten minutes", "summary of key rules"]:
  na web, **15–25 px**; entrelinha **120–145%** do tamanho; **45–90 caracteres** por linha (2 a 3 alfabetos); e fonte
  escolhida de propósito, não a que veio no sistema. Acerte o corpo de texto primeiro: há mais dele que de qualquer
  outra coisa.
- **Detalhes que somam** [LIDO 2026-10-24: Butterick]: caixa-alta só para menos de uma linha e com **5–12% de espaçamento extra**;
  kerning sempre ligado; negrito **ou** itálico, nunca os dois; sublinhado só em link; recuo de primeira linha **ou**
  espaço entre parágrafos, nunca os dois; centralizar com parcimônia.
- **Misturar fontes** [LIDO 2026-10-24: Butterick, "mixing fonts"]: é opção, não obrigação. Duas cabem na maioria dos
  documentos, três quase nunca. Cada fonte com papel fixo (corpo × título, centro × margem); fontes do mesmo desenhista
  combinam com segurança.

## Regras de decisão
- Corpo: 16–25 px (≥ 16 px no celular), `line-height` 1,2–1,45 sem unidade, 45–90 caracteres por linha (Butterick).
- No máximo duas famílias; cada uma com papel fixo; terceira só com motivo escrito (Butterick, "mixing fonts").
- Caixa-alta só em rótulo curto (< 1 linha) com `letter-spacing` .05–.12em; no SmoothUI, só o papel "eyebrow"
  [LIDO 2026-10-24: doc 33].
- Fonte própria → servida do próprio domínio, com face de fallback de métricas ajustadas (`size-adjust`,
  `ascent-override`) para CLS ≤ 0,1 (tópico 18; LV, Chanel e The Met fazem assim, doc 29).
- Números em tabela → `font-variant-numeric: tabular-nums`.
- Troca de fonte sem salto: CLS ≤ 0,1 no p75 (web.dev, Web Vitals).
- Texto "grande" para a WCAG = ≥ 24 px, ou ≥ 18,5 px em negrito; abaixo disso, o contraste mínimo é 4,5:1 (WCAG 1.4.3).

## Como vira interface
- Tamanho fluido com piso e teto (`clamp()`), não `vw` puro: [tópico 03](../../topicos/03-tipografia-fluida.md),
  `05_terceiros/repos_ref/utopia-core-scss`. Largura da linha com `max-width` em `ch`/`rem` no bloco de texto.
- `line-height` **sem unidade** (Butterick recomenda o mesmo motivo que o CSS: herda proporcional).
- Salto de layout na troca de fonte: face de fallback com métricas ajustadas — `05_terceiros/repos_ref/fontaine`,
  `05_terceiros/repos_ref/capsize` e [tópico 18](../../topicos/18-imagens-fontes-cls.md). Fonte servida do próprio domínio:
  `05_terceiros/repos_ref/fontsource`.
- `text-wrap: balance` em títulos curtos, `text-wrap: pretty` em parágrafo (Baseline "newly" para balance)
  [MEDIDO 2026-10-24: webstatus.dev, doc 29].
- Recursos OpenType por CSS: `font-variant-numeric: tabular-nums` (tabelas), `font-feature-settings`, versaletes reais.

## Tokens e componentes
- Escala por **papel**, não por número: o SmoothUI unificou landing, docs e editor em 8 papéis (display-xl, display-lg,
  heading, subheading, title, body, label, eyebrow), cada um com tamanho, peso e espaçamento; "eyebrow" é a **única**
  caixa-alta permitida [LIDO 2026-10-24: `.ui-craft/tokens.md`, doc 33].
- Componentes: `Heading`/`Text` (Chakra), `prose` (Tailwind Typography), `Kbd`, `Code`.
- Peças do repositório e para quê: tipografia fluida ([tópico 03](../../topicos/03-tipografia-fluida.md)); fontes e
  CLS ([tópico 18](../../topicos/18-imagens-fontes-cls.md)); organização de CSS por papéis
  ([tópico 22](../../topicos/22-organizacao-css.md)); zoom a 200% ([tópico 16](../../topicos/16-acessibilidade-base.md));
  `05_terceiros/repos_ref/typst` para estudar hifenização e grade num motor de composição moderno.

## Piso técnico
- Zoom a 200% e reflow em 320 px sem perda (WCAG 1.4.4 e 1.4.10): tamanhos em `rem`/`clamp()`.
- Fonte do próprio domínio (CSP `font-src 'self'`), `font-display: swap` com fallback ajustado; subconjunto só dos
  glifos usados.
- Contraste do corpo ≥ 4,5:1 ([07](07-contraste.md)).

## Evidência de mercado
Rodada 7 [MEDIDO 2026-10-24: doc 29]:

| Site | Fontes carregadas | Lição |
|---|---|---|
| Louis Vuitton | própria + face "Louis Vuitton Web Fallback" | fallback com métricas ajustadas evita salto |
| Chanel | próprias + fallback "arial-adjusted" | mesma técnica, outra marca |
| The Met | Inter + "Inter Fallback" (gerado pelo `next/font`) | o framework faz o ajuste sozinho |
| Hermès | Manrope + EB Garamond + Overpass Mono | três vozes com papéis distintos (sem, serifa, mono) |
| Serpentine | Noe Text + Tstar Pro + Platanus | serifa editorial + grotesca |
| Pentagram, MASP | uma fonte só (Plain; Ftaktualmasp) | uma família bem usada basta |
| A24 | Neue Montreal + Neue Montreal Mono | mesma família, dois papéis |
| It's Nice That | Bradford + Labil (variável) | serifa de texto + grotesca variável |

## Como medir
- `detectar-pilha.js` lista as famílias carregadas (`pagina.fontes`) e conta `text-wrap: balance/pretty`.
- Caracteres por linha no texto real: selecione uma linha média e conte (ou `getComputedStyle` + largura).
- Contraste e tamanho mínimo do corpo (≥ 16 px no celular; Butterick sugere 15–25 px).
- CLS antes e depois do fallback ajustado (lighthouse, `web-vitals`).

## Treino
1. Ajuste só as quatro decisões de um texto longo (tamanho, entrelinha, largura, fonte) e compare antes/depois.
2. Classifique as fontes da tabela acima nas sete categorias da apostila.
3. Crie a face de fallback ajustada de uma fonte com `fontaine` e meça o CLS antes e depois.

## Tensões e erros comuns
- **Escala modular**: o repositório usa escala fluida (Utopia) e o Butterick discorda de escalas matemáticas para
  títulos — ele prefere o menor aumento visível. Os dois cabem: escala para **consistência**, olho para o **ajuste
  final** [LIDO 2026-10-24: Butterick "headings"; tópico 03].
- **Unidade `ch`**: o Butterick avisa que `ch` mede a largura do zero, não a média dos caracteres; use como
  aproximação e confira na fonte real.
- A skill `frontend-design` manda fugir de Inter/Roboto/Arial por serem genéricas; o Met usa Inter muito bem. Fonte
  "genérica" não é erro em si — falta de papel é [INFERÊNCIA 2026-10-24].

## Onde aplicar
- **Painel ou área logada:** corpo entre 16 e 18 px, entrelinha ~1,5, linha de texto limitada; valores com
  `tabular-nums`.
- **Landing e loja:** uma família de exibição com papel claro + uma de texto; fallback ajustado para não saltar o herói.
- **Qualquer produto:** no máximo duas famílias, servidas do próprio domínio.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [03](../../topicos/03-tipografia-fluida.md) · [18](../../topicos/18-imagens-fontes-cls.md) · [22](../../topicos/22-organizacao-css.md) · [16](../../topicos/16-acessibilidade-base.md)
- **Docs:** [18](../../../02_estudos/05_videos-ux/18_videos_ux_estudados.md) · [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [30](../../../02_estudos/05_videos-ux/30_rodada7_videos.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [capsize](https://github.com/seek-oss/capsize) · [fontaine](https://github.com/unjs/fontaine) · [fontsource](https://github.com/fontsource/fontsource) · [utopia-core-scss](https://github.com/trys/utopia-core-scss) · [typst](https://github.com/typst/typst) · [tailwindcss](https://github.com/tailwindlabs/tailwindcss)
- **Estudados na VM:** [educlopez/smoothui](https://github.com/educlopez/smoothui) · [nuxt/ui](https://github.com/nuxt/ui)
- **Ferramentas:** [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Vizinhos:** [Hierarquia](14-hierarquia.md) · [Contraste](07-contraste.md) · [Escala e proporção](10-escala-e-proporcao.md) · [Grid e sistemas de organização](15-grid-e-sistemas.md) · [História e direção estética](17-historia-e-direcao-estetica.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md) · [Estabilidade visual](36-estabilidade-visual.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Texto escaneável e legível](54-texto-escaneavel.md)
- **Em tensão com:** [Escala e proporção](10-escala-e-proporcao.md)
- **Quem aponta para cá:** [Contraste](07-contraste.md) · [Escala e proporção](10-escala-e-proporcao.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Hierarquia](14-hierarquia.md) · [Grid e sistemas de organização](15-grid-e-sistemas.md) · [História e direção estética](17-historia-e-direcao-estetica.md) · [Estabilidade visual](36-estabilidade-visual.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md) · [Texto escaneável e legível](54-texto-escaneavel.md)
<!-- ligacoes:fim -->
