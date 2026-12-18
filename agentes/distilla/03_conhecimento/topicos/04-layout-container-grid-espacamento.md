# Layout: container, grid intrínseco, espaçamento, viewport units e overflow

**Resumo em 3 linhas**
1. Deixe o navegador calcular: `min()` no container, `repeat(auto-fit, minmax(min(100%, X), 1fr))` no grid e `gap` em escala, sem um breakpoint por dispositivo.
2. Ritmo vertical vem de uma escala de espaço (tokens) aplicada em `padding-block` de seção e `.stack`; alturas de tela cheia usam `svh/dvh`, não `vh`.
3. Overflow horizontal se resolve achando o culpado (e usando `min(100%, X)`), não com `overflow-x:hidden` global, que força `overflow-y:auto` e quebra `position:sticky` (e timelines scroll-driven); o recurso aceitável é `overflow-x: clip`.

## Quando usar / quando NÃO usar
- Use em toda landing/site. Grid auto-fit para cards/listas homogêneas; subgrid para alinhar internos de cards.
- Não use `auto-fit` quando precisa de número exato de colunas por faixa (aí `grid-template-columns` com container query).
- Não use `100vh` em hero mobile (salto com a barra de endereço).

## Como funciona (princípio)
- `width: min(100% - 2*gutter, max)`: nunca encosta na borda, nunca passa do máximo, sem media query.
- `minmax(min(100%, 16rem), 1fr)`: o `min(100%, …)` impede overflow quando a tela é menor que a coluna mínima; `auto-fit` colapsa trilhas vazias.
- Switcher (Every Layout): `flex-basis: calc((var(--threshold) - 100%) * 999)` é um "if" em CSS: pai < threshold empilha, senão fica lado a lado (10 §4).
- `svh` = viewport pequena (barra visível), `lvh` = grande, `dvh` = dinâmica; widely desde 2025-06 (10 §9).

## Receita genérica
```css
@layer layout {
  /* container */
  .container { inline-size: min(100% - 2 * var(--gutter, 1rem), var(--container-max, 72rem)); margin-inline: auto; }
  /* seção: ritmo vertical por token */
  .section { padding-block: var(--space-2xl, 4rem); }
  /* grid de cards */
  .grid-auto { --min: 16rem; --gap: var(--space-m, 1.5rem);
    display: grid; gap: var(--gap);
    grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--min)), 1fr)); }
  /* ritmo entre irmãos */
  .stack > * + * { margin-block-start: var(--space, 1rem); }
  /* linha que vira coluna conforme o pai */
  .switcher { --threshold: 40rem; display: flex; flex-wrap: wrap; gap: var(--space-m, 1.5rem); }
  .switcher > * { flex: 1 1 calc((var(--threshold) - 100%) * 999); }
  /* sobreposição sem position:absolute (hero com vídeo/arte + título) */
  .stack-layer { display: grid; grid-template-areas: "stack"; }
  .stack-layer > * { grid-area: stack; }
  /* breakout: conteúdo estreito, itens .breakout largos */
  .breakout-grid { display: grid;
    grid-template-columns: [grid-start] 1fr [content-start] minmax(min(100%, 65ch), 1fr) [content-end] 1fr [grid-end]; }
  .breakout-grid > * { grid-column: content; } .breakout-grid > .breakout { grid-column: grid; }
  /* subgrid: filhos alinham às linhas do pai (cards com título/corpo/rodapé alinhados) */
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: 1.5rem; }
  .card  { display: grid; grid-row: span 3; grid-template-rows: subgrid; }
  /* altura de tela cheia mobile-safe */
  .hero { min-block-size: 100vh; min-block-size: 100svh; }  /* fallback + svh */
  /* padding lateral fluido */
  .box { padding: 1.5rem clamp(1rem, 5%, 3rem); }
  /* mídia sem CLS */
  img, svg, video, canvas { display: block; max-inline-size: 100%; block-size: auto; }
  .media { aspect-ratio: 16 / 10; object-fit: cover; }
}
```
### Overflow horizontal sem hack
1. Reproduza: DevTools console `[...document.querySelectorAll('*')].filter(e => e.scrollWidth > document.documentElement.clientWidth)`.
2. Corrija o culpado: `min(100%, X)`, `max-inline-size: 100%`, `min-width: 0` em filhos de flex/grid, `overflow-wrap: anywhere` em textos longos.
3. Decoração que sangra de propósito (órbitas, glows, marquee): contenha **no próprio wrapper** (`position:relative; overflow:hidden` ou `contain: paint`), como o site estudado A faz no hero e no marquee.
4. Último recurso: `html, body { overflow-x: clip }` (confirmado, doc 13 §3: Baseline widely; não cria contêiner de rolagem, ao contrário de `hidden`, logo mantém `sticky`; ressalva: **não rola o foco** para conteúdo cortado). Aceitável só depois de corrigir o culpado. Conferência correta: `documentElement.scrollWidth == documentElement.clientWidth` (não `innerWidth`: a barra de rolagem clássica de ~15 px faz `innerWidth` ficar maior que `clientWidth`).

## Parâmetros recomendados
- Container: `--container-max` 72rem (texto/landing) a 82rem (site estudado A `min(calc(100% - 4rem), 82rem)`; 2rem de gutter, 1rem ≤ mobile); site estudado B usa 1600 px (`.studio-container`, 01). Pico: 510/700/950/1200 por breakpoint (10 §6).
- Gutter: `--space-s` fluido (≈16→20 px) ou `1rem`/`2rem`.
- Coluna mínima `--min`: 15–18rem (cards), 300 px no site estudado B (`minmax(min(100%, 300px), 1fr)`, `globals.css:406`).
- Gap em escala: 0,75/1/1,5/2/3 rem; padding de seção `py-20 md:py-32` (site estudado A, Tailwind) ≈ 5rem→8rem.
- Medida de texto: 65ch. Aspect ratios comuns: 16/10, 4/3, 4/5 (cards de portfólio).
- Hero: `min-height: 100svh` (site estudado A usa `min-h-screen`; site estudado B `.fold` 100vh).

## Acessibilidade e reduced-motion
- Layout deve sobreviver a zoom 200–400% sem scroll horizontal (WCAG 1.4.10); scroll-snap horizontal exige teste com zoom (10 §8).
- Não reordene visualmente (`order`, `direction: rtl`) de modo que a ordem de foco contradiga a leitura: o site estudado B usa `direction: rtl` para inverter colunas (hack, 09); prefira `grid-template-areas`/`order` com cuidado.
- Layout em si não tem movimento; `scroll-behavior:smooth` só sob `prefers-reduced-motion: no-preference`.

## Performance
- Custo: ~0 KB, 0 JS. `content-visibility:auto` + `contain-intrinsic-size` em seções longas (≥ 600 px) pula layout/paint offscreen (04 §6), mas com placeholder de altura errada o `scrollHeight` varia (06 §1 mediu 3,5k→16,8k px).
- Reserve espaço de mídia (`aspect-ratio` + `width/height`) para CLS < 0,05.
- DOM < 1500 nós (site estudado A ~980, 06 §2).

## Armadilhas
- `overflow-x:hidden` em html/body/main/.fold esconde overflow, força `overflow-y:auto` e quebra `position:sticky` e timelines (09, 13 §3; um site estudado faz nos 4): troque por `overflow: clip`.
- `--grid-ram` do Open Props usa `min(0, 100%)` = 0 (colunas só quebram por conteúdo); use `min(100%, 16rem)` (10 §1).
- `* 999` do switcher: valide em `@container` com `cqi`; `gap` + `flex-grow` pode esticar 1 item sozinho (10 §4).
- `auto-fit` x `auto-fill`: `auto-fit` estica os itens quando sobram colunas; use `auto-fill` para manter largura.
- Grid-gap antigo (`grid-gap`) e `-webkit-overflow-scrolling` são obsoletos (10 §8).
- `100dvh` sem suporte invalida a regra: escreva `100vh` antes.

## Como validar/medir
- Redimensione de 320 a 1440 px arrastando; `document.documentElement.scrollWidth === clientWidth` em cada largura (validado em 10 §12 a 320 px: `scrollWidth` = 320).
- Em 1000 px o grid de referência dá 3 colunas de ~302 px e quebra o 4º item (10 §12).
- DevTools > Layers/Rendering > Layout Shift Regions; Lighthouse `unsized-images`.

Corrigido em 2026-10-01: o `[NÃO CONFIRMADO]` sobre `overflow-x: clip` foi resolvido (confirmado em 13 §3: Baseline widely, mantém sticky, não rola foco); `overflow-x:hidden` não é só "pode quebrar" sticky: força `overflow-y:auto`; teste de overflow usa `scrollWidth == clientWidth` (04_recursos/starter_kit/TESTADO.md).

## Checklist
- [ ] Container com `min()` e `margin-inline:auto`; sem largura fixa em px.
- [ ] Grids com `minmax(min(100%, X), 1fr)`.
- [ ] Espaçamentos só via tokens de escala.
- [ ] Hero com `svh`/`dvh` (fallback `vh`).
- [ ] Mídia com `aspect-ratio`/`width,height`.
- [ ] Sem `overflow-x:hidden` global; culpado de overflow corrigido na origem.
- [ ] Sticky testado após qualquer `overflow` em ancestrais.
- [ ] `content-visibility` sempre com `contain-intrinsic-size`.

## Estudos de caso
- **Sintetica**: `.studio-container` 1600 px; grid `repeat(auto-fit, minmax(min(100%, 300px), 1fr))`; `.fold{min-height:100vh}`; `overflow-x:hidden` em html/body/main/.fold; `direction:rtl` em Sistemas (01, 09).
- **Web Star**: `width:min(calc(100% - 4rem), 82rem)` (nav/container), `.container` 2rem de padding e 1400 px máx. ≥1400 (07 §2.1-2.2); `grid lg:grid-cols-[minmax(0,1fr)_minmax(0,.85fr)]`; `aspect-ratio:900/600` no Venn e `aspect-[4/5]` em skeletons (07 §1.2, §5); `cv-auto` ×6 seções com alturas instáveis (06).

## Fontes
Docs: 01, 04 §6, 06 §1/§2, 07 §1/§2, 09, 10 §1/§4/§6/§8/§9/§11/§12. Repos: `05_terceiros/repos_ref/smolcss/src/snippets/*.njk`, `05_terceiros/repos_ref/pico`, `05_terceiros/repos_ref/open-props`, Every Layout (every-layout.dev, não clonado).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Espaço negativo e figura/fundo](../design/conceitos/03-espaco-negativo.md) — Design gráfico
- [Alinhamento](../design/conceitos/06-alinhamento.md) — Design gráfico
- [Escala e proporção](../design/conceitos/10-escala-e-proporcao.md) — Design gráfico
- [Gestalt (proximidade, similaridade, região comum, continuidade, fechamento, figura/fundo, simetria)](../design/conceitos/11-gestalt.md) — Design gráfico
- [Ritmo e repetição](../design/conceitos/12-ritmo-e-repeticao.md) — Design gráfico
- [Equilíbrio, simetria e assimetria](../design/conceitos/13-equilibrio.md) — Design gráfico
- [Grid e sistemas de organização](../design/conceitos/15-grid-e-sistemas.md) — Design gráfico
- [Primeira dobra e herói](../design/conceitos/19-primeira-dobra-e-heroi.md) — Layout e composição de página
- [Estrutura e sequência de seções](../design/conceitos/20-estrutura-e-sequencia-de-secoes.md) — Layout e composição de página
- [Densidade de informação](../design/conceitos/21-densidade.md) — Layout e composição de página
- [Grade responsiva e adaptação](../design/conceitos/22-grade-responsiva.md) — Layout e composição de página
- [Carga cognitiva e decisão](../design/conceitos/24-carga-cognitiva-e-decisao.md) — UX design
<!-- indice:fim -->
