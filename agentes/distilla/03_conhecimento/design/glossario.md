# Glossário de design gráfico — PT-BR ↔ EN ↔ CSS/HTML

> Termos das duas apostilas ([fontes.md](fontes.md)) com o equivalente de código. Ordem alfabética do termo em PT-BR.
> A coluna "conceito" leva ao arquivo da malha.

| PT-BR | EN | CSS / HTML / ferramenta | Conceito |
|---|---|---|---|
| alinhamento à esquerda (bandeira) | flush left, ragged right | `text-align: start` | [06](conceitos/06-alinhamento.md) |
| altura-x | x-height | `font-size-adjust`, `ex` | [05](conceitos/05-tipografia.md) |
| ascendente / descendente | ascender / descender | `ascent-override`, `descent-override` (`@font-face`) | [05](conceitos/05-tipografia.md) |
| caixa-alta / versalete | all caps / small caps | `text-transform: uppercase` + `letter-spacing: .05–.12em`; `font-variant-caps: small-caps` (só com versalete real) | [05](conceitos/05-tipografia.md) |
| calha (entre colunas) | gutter | `gap`, `column-gap` | [15](conceitos/15-grid-e-sistemas.md) |
| contraste de extensão | contrast of extension | orçamento de cor (uso de `primary`) | [02](conceitos/02-cor.md) |
| corpo (tamanho do tipo) | point size | `font-size` (15–25 px no corpo, Butterick) | [05](conceitos/05-tipografia.md) |
| entrelinha | leading, line spacing | `line-height` sem unidade (1,2–1,45) | [05](conceitos/05-tipografia.md) |
| espaço negativo / branco | negative space, white space | `margin`, `padding`, `gap`, tokens `--space-*` | [03](conceitos/03-espaco-negativo.md) |
| espaçamento entre letras | letterspacing, tracking | `letter-spacing` | [05](conceitos/05-tipografia.md) |
| figura/fundo | figure/ground | `<dialog>::backdrop`, camadas | [03](conceitos/03-espaco-negativo.md), [11](conceitos/11-gestalt.md) |
| fonte de exibição / de texto | display / text typeface | papéis `display-*` × `body` | [05](conceitos/05-tipografia.md) |
| grade modular | modular grid | `grid-template-columns/rows` em células iguais | [15](conceitos/15-grid-e-sistemas.md) |
| grade de linha de base | baseline grid | ritmo vertical por múltiplos de `line-height`; `text-box-trim` | [15](conceitos/15-grid-e-sistemas.md) |
| hierarquia tipográfica | typographic hierarchy | `h1–h3` + papéis de texto | [14](conceitos/14-hierarquia.md) |
| hifenização | hyphenation | `hyphens: auto` + `lang` | [06](conceitos/06-alinhamento.md) |
| justificado | justified | `text-align: justify` (só com hifenização) | [06](conceitos/06-alinhamento.md) |
| kerning (crenagem) | kerning | `font-kerning: normal` (sempre ligado) | [05](conceitos/05-tipografia.md) |
| largura da linha (medida) | line length, measure | `max-width: 45–90 caracteres` (`ch` como aproximação) | [05](conceitos/05-tipografia.md) |
| ligadura | ligature | `font-variant-ligatures` | [05](conceitos/05-tipografia.md) |
| linha de base | baseline | `align-items: baseline`, `vertical-align: baseline` | [06](conceitos/06-alinhamento.md) |
| linhas de suspensão | hang lines | linhas de `grid-template-rows` / alinhamento ao topo | [15](conceitos/15-grid-e-sistemas.md) |
| mancha / cor tipográfica | typographic colour (tone of a page) | peso, entrelinha e espaço da fonte no bloco | [05](conceitos/05-tipografia.md) |
| margem (de página) | page margin | `padding-inline` do container, `max-width` | [03](conceitos/03-espaco-negativo.md) |
| números tabulares / de texto | tabular / oldstyle figures | `font-variant-numeric: tabular-nums / oldstyle-nums` | [06](conceitos/06-alinhamento.md) |
| peso | weight | `font-weight` (variável: passos finos) | [07](conceitos/07-contraste.md) |
| ponto focal | focal point | elemento LCP, `fetchpriority="high"` | [08](conceitos/08-enfase-e-ponto-focal.md) |
| proporção áurea | golden section/ratio (1:1,618) | `aspect-ratio`, razões de escala | [10](conceitos/10-escala-e-proporcao.md) |
| quebra equilibrada | balanced wrap | `text-wrap: balance` (títulos), `pretty` (parágrafos) | [05](conceitos/05-tipografia.md) |
| recuo de primeira linha | first-line indent | `text-indent` (ou espaço entre parágrafos, nunca os dois) | [05](conceitos/05-tipografia.md) |
| rios (no justificado) | rivers | evitar com `hyphens` ou alinhar à esquerda | [06](conceitos/06-alinhamento.md) |
| serifa / sem serifa / egípcia | serif / sans serif / slab | `font-family` + fallback com métricas | [05](conceitos/05-tipografia.md) |
| sangrar (imagem até a borda) | bleed | margem negativa / `100vw` controlado / `object-fit` | [13](conceitos/13-equilibrio.md) |
| suporte (papel, tela) | substrate | tela: densidade de pixels, `color-gamut`, `dynamic-range` | [04](conceitos/04-textura-e-padrao.md) |
| tema (claro/escuro) | theme | `data-theme`, `color-scheme`, `light-dark()` | [02](conceitos/02-cor.md) |
| viúva / órfã | widow / orphan | `orphans`, `widows` (impressão); `text-wrap: pretty` | [05](conceitos/05-tipografia.md) |
