---
id: tipografia
titulo: "Tipografia"
familia: elemento
fontes:
  - "bc: 3.2 Typography (display x text; seven historical categories)"
  - "butterick: typography in ten minutes; summary of key rules; point size; line spacing; line length; font basics; mixing fonts; all caps; letterspacing; kerning; OpenType features; system fonts; free fonts; responsive web design"
topicos: [03, 18, 22, 16]
docs: [18, 29, 30, 33]
repos: [capsize, fontaine, fontsource, utopia-core-scss, typst, tailwindcss]
vm: [educlopez/smoothui, nuxt/ui]
ferramentas: [detectar-pilha.js]
toolkits: [direcao-de-design]
conceitos: [hierarquia, contraste, escala-e-proporcao, grid-e-sistemas, historia-e-direcao-estetica]
---

# 05 — Tipografia

## Em uma frase
Tipografia é a voz do texto: ela tem duas funções (chamar atenção e ser lida sem atrito) e quatro decisões que
determinam quase toda a qualidade do corpo de texto — tamanho, entrelinha, largura da linha e fonte.

## O que as apostilas dizem (palavras próprias)
- **Duas funções** [LIDO: BCcampus §3.2]: tipo de **exibição** (título, chama atenção para si) e tipo de **texto**
  (bloco, quieto, existe para ser lido). Cada função pede escolhas opostas.
- **Sete categorias históricas** [LIDO: BCcampus §3.2]: gótica (blackletter, mancha escura), humanista (veneziana,
  pouco contraste de traço), antiga/garalde (mais precisa), transicional (Baskerville, eixo racional), moderna/didone
  (Bodoni, Didot: contraste extremo, elegante, melhor em título), egípcia/slab (Clarendon, máquina de escrever) e sem
  serifa (de título no séc. XIX a texto no modernismo). A categoria declara o tom antes da primeira palavra ser lida.
- **As quatro decisões do corpo de texto** [LIDO: Butterick, "typography in ten minutes", "summary of key rules"]:
  na web, **15–25 px**; entrelinha **120–145%** do tamanho; **45–90 caracteres** por linha (2 a 3 alfabetos); e fonte
  escolhida de propósito, não a que veio no sistema. Acerte o corpo de texto primeiro: há mais dele que de qualquer
  outra coisa.
- **Detalhes que somam** [LIDO: Butterick]: caixa-alta só para menos de uma linha e com **5–12% de espaçamento extra**;
  kerning sempre ligado; negrito **ou** itálico, nunca os dois; sublinhado só em link; recuo de primeira linha **ou**
  espaço entre parágrafos, nunca os dois; centralizar com parcimônia.
- **Misturar fontes** [LIDO: Butterick, "mixing fonts"]: é opção, não obrigação. Duas cabem na maioria dos
  documentos, três quase nunca. Cada fonte com papel fixo (corpo × título, centro × margem); fontes do mesmo desenhista
  combinam com segurança.

## Como vira web
- Tamanho fluido com piso e teto (`clamp()`), não `vw` puro: [tópico 03](../../topicos/03-tipografia-fluida.md),
  `repos_ref/utopia-core-scss`. Largura da linha com `max-width` em `ch`/`rem` no bloco de texto.
- `line-height` **sem unidade** (Butterick recomenda o mesmo motivo que o CSS: herda proporcional).
- Salto de layout na troca de fonte: face de fallback com métricas ajustadas (`size-adjust`, `ascent-override`) —
  `repos_ref/fontaine`, `repos_ref/capsize` e [tópico 18](../../topicos/18-imagens-fontes-cls.md). Fonte servida
  do próprio domínio: `repos_ref/fontsource`.
- `text-wrap: balance` em títulos curtos, `text-wrap: pretty` em parágrafo (Baseline "newly" para balance)
  [MEDIDO: webstatus.dev, doc 29].
- Recursos OpenType por CSS: `font-variant-numeric: tabular-nums` (tabelas), `font-feature-settings`, versaletes reais.

## Tokens e componentes
- Escala por **papel**, não por número: o SmoothUI unificou landing, docs e editor em 8 papéis (display-xl, display-lg,
  heading, subheading, title, body, label, eyebrow), cada um com tamanho, peso e espaçamento; "eyebrow" é a **única**
  caixa-alta permitida [LIDO: `.ui-craft/tokens.md`, doc 33].
- Componentes: `Heading`/`Text` (Chakra), `prose` (Tailwind Typography), `Kbd`, `Code`.

## No repositório
- [Tópico 03 — tipografia fluida](../../topicos/03-tipografia-fluida.md), [tópico 18 — fontes e CLS](../../topicos/18-imagens-fontes-cls.md),
  [tópico 22 — organização de CSS](../../topicos/22-organizacao-css.md), [tópico 16](../../topicos/16-acessibilidade-base.md) (zoom a 200%).
- Tipografia como programa: `repos_ref/typst` (motor de composição moderno, bom para estudar hifenização e grade).

## Observado em sites (rodada 7) [MEDIDO: doc 29]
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

## Treino
1. Ajuste só as quatro decisões de um texto longo (tamanho, entrelinha, largura, fonte) e compare antes/depois.
2. Classifique as fontes da tabela acima nas sete categorias da apostila.
3. Crie a face de fallback ajustada de uma fonte com `fontaine` e meça o CLS antes e depois.

## Tensões e erros comuns
- **Escala modular**: o repositório usa escala fluida (Utopia) e o Butterick discorda de escalas matemáticas para
  títulos — ele prefere o menor aumento visível. Os dois cabem: escala para **consistência**, olho para o **ajuste
  final** [LIDO: Butterick "headings"; tópico 03].
- **Unidade `ch`**: o Butterick avisa que `ch` mede a largura do zero, não a média dos caracteres; use como
  aproximação e confira na fonte real.
- A skill `frontend-design` manda fugir de Inter/Roboto/Arial por serem genéricas; o Met usa Inter muito bem. Fonte
  "genérica" não é erro em si — falta de papel é [INFERÊNCIA].

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
Corpo da área logada entre 16 e 18 px, entrelinha ~1,5, linha de texto limitada; números de valores com
`tabular-nums`; no máximo duas famílias, servidas do próprio domínio (CSP estrita) e com fallback ajustado.
