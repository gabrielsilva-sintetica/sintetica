# 10 - Repositórios de design responsivo / CSS-first

Estudo genérico (vale para qualquer site/landing). Tudo abaixo foi lido no código-fonte clonado em `05_terceiros/repos_ref/` (clones rasos), exceto onde marcado **[não clonado]**. Suporte de navegador: dados do status Baseline obtidos em 2026-10-01 pela API `api.webstatus.dev` (web-platform-dx). O que não consegui confirmar está marcado **[não confirmado]**.

Índice: 1 Open Props, 2 Utopia, 3 modern-css-reset (Andy Bell), 4 Every Layout / CUBE, 5 Tailwind v4, 6 Pico, 7 CSS Remedy, 8 smolcss (Stephanie Eckles), 9 web-features (web-platform-dx), 10 repos extras, 11 tabela problema→solução, 12 CSS base pronto.

Princípio comum a todos: **deixe o navegador calcular** (`clamp`, `min`, `minmax`, `auto-fit`, `flex-basis` algorítmico, container queries) em vez de escrever um breakpoint por dispositivo.

---

## 1. argyleink/open-props (`05_terceiros/repos_ref/open-props`)

**O que resolve:** um "banco de tokens" CSS (custom properties) pronto: cores, tamanhos, sombras, easings, z-index, aspect ratios, gradientes, fontes, animações, mais custom-media de preferências do usuário.

**Princípio:** tokens são variáveis em `:where(html)` (especificidade zero, qualquer CSS seu vence) e você só paga pelo que importar (arquivos separados, `props.*.css`).

**Trechos-chave:**
- `src/props.easing.css`: escalas numeradas, ex. `--ease-out-3: cubic-bezier(0, 0, .3, 1);`, `--ease-in-out-3: cubic-bezier(.5, 0, .5, 1);`, mais `--ease-elastic-*` e `--ease-step-*`.
- `src/props.shadows.css`: sombra em camadas controlada por 2 variáveis: `--shadow-color: 220 3% 15%; --shadow-strength: 1%;` e `--shadow-2: 0 3px 5px -2px hsl(var(--shadow-color) / var(--shadow-strength-4)), 0 7px 14px -5px hsl(...)`. Trocar o tema escuro = trocar só `--shadow-color`/`--shadow-strength`.
- `src/props.sizes.css`: `--size-1: .25rem … --size-15: 30rem`, versão px, **fluid**: `--size-fluid-3: clamp(1.5rem, 3vw, 2rem);`, e `--size-content-2: 45ch; --size-header-2: 25ch`.
- `src/props.fonts.css` (linha ~54): `--font-size-fluid-1: clamp(1rem, 4vw, 1.5rem);` (fluido simplificado: sem intercepto em rem, ver Utopia para a versão correta).
- `src/props.layouts.css`: `--grid-ram: repeat(auto-fit, minmax(min(0, 100%), 1fr));` (nota: `min(0, 100%)` resolve para 0, então as colunas só quebram por conteúdo; para ter colunas com largura mínima use `min(100%, 16rem)` como no smolcss), `--grid-holy-grail`, e um `--grid_adapt_mixin` com `clamp()` aninhado que troca nº de colunas por breakpoint sem `@media` (truque de `calc((breakpoint - 100vw) * 1e5)`).
- `src/props.media.css`: `@custom-media --motionOK (prefers-reduced-motion: no-preference);`, `--OSdark`, `--touch`, `--mouse`, `--highContrast`, etc.
- `src/props.borders.css`: `--radius-conditional-1: clamp(0px, calc(100vw - 100%) * 1e5, var(--radius-1));` (raio some quando o elemento ocupa a tela toda).
- `src/extra/normalize.src.css` (7,9 KB): mini-reset opinativo com `:where()`, `text-wrap: balance`, `-webkit-text-size-adjust: none`, `outline-offset` animado no foco.
- `src/extra/theme.light.switch.css` / `theme.dark.switch.css`: tema por `[data-theme="light"]` + `color-scheme`, tokens semânticos `--surface-1`, `--text-1`, `--link`.

**Como aplicar:**
- HTML puro: `<link>` do `open-props.min.css` (CDN) ou copie só os arquivos que usar (`props.sizes.css`, `props.easing.css`).
- Vite/Astro/Next: `npm i open-props` e `@import "open-props/easings";` / `open-props/sizes`. `custom-media` precisa de PostCSS (`postcss-custom-media`, o repo traz `postcss.config.cjs`); sem PostCSS, escreva a media query literal.
- Alternativa sem instalar: copie 5 a 10 tokens que você de fato usa para o seu `:root`.

**Custo medido (gzip, arquivos concatenados do clone):** easing 1,6 KB; sombras 0,6 KB; sizes 0,5 KB; normalize 2,1 KB; todos os `props.*.css` exceto variantes hsl/oklch ≈ 47 KB raw / 10 KB gz. Importando tudo, é caro; importe por arquivo.

**Suporte:** tokens são só custom properties (universal). `light-dark()`/`@custom-media` não são usados nos tokens base; `@custom-media` **não tem suporte nativo** (spec rascunho), exige PostCSS **[não confirmei no webstatus]**.

**Armadilhas:** importar o pacote inteiro; misturar `hsl` e `oklch` (arquivos separados, escolha um); `--size-fluid-*` usa só `vw` (não respeita bem zoom do usuário); `@custom-media` sem build vira CSS inválido silencioso.

---

## 2. Utopia (`05_terceiros/repos_ref/utopia-core-scss`, de trys/utopia-core-scss)

**O que resolve:** tipografia e espaçamento fluidos: um valor que interpola linearmente entre um viewport mínimo e máximo, sem breakpoints. Gerador web: utopia.fyi. (`trys/utopia` e `utopia-core-js` não existem mais sob esses nomes; usei o port SCSS oficial.)

**Princípio:** em vez de "16px no mobile, 20px no desktop", defina dois pontos (tamanho@320, tamanho@1240) e deixe `clamp` interpolar; a escala (razão 1.2 → 1.25) também é fluida.

**A fórmula (de `src/utopia.scss`, função `calculateClamp`):**
```
slope        = (maxSize - minSize) / (maxWidth - minWidth)
intersection = -minWidth * slope + minSize
clamp(minSize, intersection + slope*100 vw, maxSize)     /* em rem: px / 16 */
```
Código real: `@return "clamp(#{min}, #{intersection} + #{slope * 100 * 1vw}, #{max})"`; também aceita `relativeTo: container` (troca `vw` por `cqi`) e `usePx`. Tipo: `size(step) = fontSize(viewport) * scale(viewport)^step`. Espaço: múltiplos do tamanho base (`3xs … 3xl`, e "one-up pairs" como `--space-s-l`).

**Exemplo calculado (320→1240, 16→20px):** `--step-0: clamp(1rem, 0.913rem + 0.4348vw, 1.25rem);` Conferido: 16px@320, 18px@780, 20px@1240, 20px@2000.

**Como aplicar:** gere em utopia.fyi e cole as variáveis no `:root` (qualquer stack, zero JS, zero dependência). Em projeto com build, use o `utopia-core-scss` ou rode a fórmula acima em um script de 10 linhas (o que fiz, ver seção 12).

**Custo:** ~1 KB gz para 7 passos de texto + 9 de espaço (as 16 variáveis).

**Suporte:** `clamp()` Baseline desde 2020 (todos os evergreen) **[versões exatas não conferidas no webstatus; clamp não tem feature id próprio na API]**.

**Armadilhas:** o intercepto em `rem` é o que mantém o zoom do usuário funcionando (WCAG 1.4.4: texto deve poder dobrar); `vw` puro quebra zoom. Escolher min/max muito distantes deixa texto grande demais em tela ultra-wide: limite o max. Se o container não for a tela, use `cqi` em vez de `vw`.

---

## 3. Andy Bell, modern-css-reset (`05_terceiros/repos_ref/modern-css-reset`) + versão atual no Piccalilli

**O que resolve:** reset mínimo e legível (0,6 KB raw / 0,4 KB gz minificado).

**Atenção:** o repositório `Andy-set-studio/modern-css-reset` está **parado desde 2023-09** (versão antiga). A versão atual e mais bem pensada está no artigo "A (more) Modern CSS Reset" em piccalil.li (**[WebFetch, não clonado]**).

**Trechos (versão atual do artigo):**
```css
*, *::before, *::after { box-sizing: border-box; }
html { -moz-text-size-adjust: none; -webkit-text-size-adjust: none; text-size-adjust: none; }
body { min-height: 100vh; line-height: 1.5; }
h1, h2, h3, h4, button, input, label { line-height: 1.1; }
h1, h2, h3, h4 { text-wrap: balance; }
img, picture { max-width: 100%; display: block; }
input, button, textarea, select { font-family: inherit; font-size: inherit; }
textarea:not([rows]) { min-height: 10em; }
:target { scroll-margin-block: 5ex; }
```
Versão do repo (antiga) tinha ainda `html:focus-within { scroll-behavior: smooth }` e o bloco `prefers-reduced-motion` com `animation-duration: .01ms !important`.

**Princípio:** não "zerar tudo" como o Meyer reset; só remover o que atrapalha e deixar o resto semântico (`ul[role="list"]` só perde bullets quando você declara a lista como lista).

**Aplicar:** copie as regras para o início do seu CSS (de preferência numa `@layer reset`). Qualquer stack. Zero custo.

**Suporte:** `text-wrap: balance` Baseline "newly" (low 2024-05-13); `text-wrap: pretty` ainda **limited** em 2026-10-01 (use como melhoria progressiva). Resto universal.

**Armadilhas:** `min-height: 100vh` no mobile causa salto com barra de endereço; use `100dvh` (Baseline widely, 2022-12 low / 2025-06 high). `scroll-behavior: smooth` global sem `reduced-motion` é problema de acessibilidade.

---

## 4. Every Layout e CUBE CSS **[não clonados; WebFetch de every-layout.dev e cube.fyi]**

Every Layout não tem repositório CSS oficial aberto (o conteúdo é o livro/site); existem ports de terceiros (`react-every-layout`, `e-layout`; não auditados).

**O que resolve:** layouts "intrínsecos" por composição de primitivos: Stack, Box, Center, Cluster, Sidebar, Switcher, Cover, Grid, Frame, sem `@media`.

**Princípio:** layout algorítmico: o navegador decide pelo espaço disponível. Truque central do Switcher (código do site):
```css
.switcher { display: flex; flex-wrap: wrap; gap: 1rem; --threshold: 30rem; }
.switcher > * { flex-grow: 1; flex-basis: calc((var(--threshold) - 100%) * 999); }
```
Quando o pai é menor que `--threshold`, `(threshold - 100%) * 999` fica positivo e enorme (cada item ocupa uma linha); quando maior, fica negativo (inválido para `flex-basis`, vira 0 e os itens ficam lado a lado). É um "if" em CSS puro. (Testei: lado a lado em 1000px, empilhado em 320px.)

**CUBE CSS (Andy Bell):** Composition (layout), Utility (classes de uma propriedade geradas de tokens), Block (componentes), Exception (variações por `data-*`). Abraça a cascata em vez de brigar (nada de BEM verboso). Resumo do site; **o site não detalha geração de tokens** (isso vem do exemplo de Andy no Piccalilli/Set Studio; não li).

**Aplicar:** copie `.stack`, `.switcher`, `.cluster`, `.sidebar` (poucas linhas cada) para a camada `layout`. Qualquer stack, 0 KB de JS.

**Suporte:** flex + `calc` universais. **Armadilha:** o `* 999` é hack documentado: não funciona dentro de `@container` com unidades `cqi` sem testar; e `gap` + `flex-grow` pode gerar linha com 1 item esticado.

---

## 5. tailwindlabs/tailwindcss v4.3.3 (`05_terceiros/repos_ref/tailwindcss`)

**O que resolve:** utilitários + design tokens. O que interessa aqui é a **arquitetura CSS-first** do v4 (sem `tailwind.config.js`).

**Trechos-chave:**
- `packages/tailwindcss/index.css`: três camadas na ordem `@layer theme, base, components, utilities;` com `@import './theme.css' layer(theme); @import './preflight.css' layer(base); @import './utilities.css' layer(utilities);`. É o melhor exemplo prático de `@layer` para controlar cascata.
- `theme.css`: `@theme default { --font-sans: …; --color-red-500: oklch(63.7% 0.237 25.331); --spacing: 0.25rem; --breakpoint-sm: 40rem; --container-3xs: 16rem … --container-7xl: 80rem; --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1); }`. Tudo é custom property; qualquer `--color-*` que você declarar em `@theme` **gera** `bg-*`, `text-*` etc.; `--breakpoint-*` gera variantes `sm:`; `--container-*` gera `@sm:` (variantes de container query).
- `src/index.ts` (~linha 546): processa `@theme` coletando as custom properties e removendo o bloco; só emite no CSS final as variáveis realmente usadas (tree-shake de tokens).
- `src/utilities.ts` (~6064): `@container` → `container-type: inline-size`; `@container/nome` → também `container-name`. Variantes `@min-*`/`@max-*`/`@sm:` em `src/variants.ts` (~1113-1218) geram `@container (min-width: …)` a partir dos `--container-*`.
- `src/utilities.ts`: `h-dvh`, `h-svh`, `h-lvh` (`100dvh` etc.).
- `preflight.css`: reset de 8,7 KB raw / 2,9 KB gz (zera margem/padding/borda `0 solid`, `line-height: 1.5`, tab-size 4, `-webkit-text-size-adjust: 100%`). `theme.css` completo: 19,6 KB raw / 4,9 KB gz, mas só o usado sai no build.

**Como aplicar:** em Vite/Next/Astro: `@import "tailwindcss";` + `@theme { --color-brand: oklch(...); --breakpoint-3xl: 120rem; }` (plugin `@tailwindcss/vite` ou `@tailwindcss/postcss`). Sem Tailwind: copie a ideia: `@layer theme, base, components, utilities;` e tokens em `:root`.

**Suporte:** v4 exige navegadores modernos (depende de `@property`, `color-mix`, cascade layers). Cascade layers Baseline widely (2022-03/2024-09); `color-mix()` widely (2023-05/2025-11). Safari/Chrome/Firefox versões mínimas exatas: **[não confirmado; ver docs do Tailwind]**.

**Armadilhas:** `@theme` não é CSS padrão (só funciona dentro do pipeline Tailwind); `preflight` zera tudo (títulos e listas ficam sem estilo); não misture seu reset com o preflight.

---

## 6. picocss/pico v2.1.1 (`05_terceiros/repos_ref/pico`)

**O que resolve:** CSS "classless/semântico": HTML puro já fica bonito, com tema claro/escuro automático.

**Trechos:**
- `scss/layout/_container.scss`: `.container` com `width: 100%; margin-inline: auto; padding-inline: var(--pico-spacing)` e `max-width` por breakpoint (510/700/950/1200 px em `min-width` 576/768/1024/1280). Modelo clássico baseado em media queries, contraste com o `min()` do smolcss.
- `scss/themes/default/_light.scss` / `_dark.scss`: `color-scheme: light|dark`; `_schemes.scss` (linha 22) alterna com `@media (prefers-color-scheme: dark)` + `[data-theme]` para forçar.
- Variantes: `pico.classless.*`, `pico.fluid.*` (container 100%), `pico.conditional.*` (só aplica `.pico` num escopo), 20 temas de cor.

**Custo medido:** `pico.min.css` 81,4 KB raw / **11,5 KB gz**; `pico.classless.min.css` 69,4 KB / 10,2 KB gz.

**Aplicar:** protótipos, páginas de documentação, painéis internos. Para landing de marca, pesado e opinativo (você vai sobrescrever muito). Qualquer stack via CDN.

**Suporte:** seleção de navegadores moderna; usa `color-scheme`, `:where()`, `clamp`. **[versões exatas não confirmadas]**.

**Armadilhas:** sobrescrever Pico em landing gera guerra de especificidade (use `@layer`); fontes de ícones embutidas via data-URI aumentam o peso.

---

## 7. jensimmons/cssremedy (`05_terceiros/repos_ref/cssremedy`)

**O que resolve:** reset baseado em "problemas reais do UA stylesheet" com justificativa documentada para cada regra (`css/remedy.css`, 4,2 KB raw / 1,6 KB gz, versão 0.1.0-beta.2, **abandonado/beta**).

**Trechos úteis (ainda válidos):**
```css
img, svg, video, canvas, audio, iframe, embed, object { display: block; vertical-align: middle; max-width: 100%; }
img, svg, video, canvas { height: auto; }      /* mantém a proporção quando max-width age */
picture { display: contents; } source { display: none; }
pre { white-space: pre-wrap; }
[hidden] { display: none; }
```
O `css/reminders.css` lista regras que o autor recomenda considerar (não aplicadas por padrão).

**Princípio:** documentar *por que* cada regra existe (cita issues de spec). Bom para ler e decidir o que copiar; não para instalar.

**Armadilhas:** metade das regras é para IE10 (seção "legacy browsers"; descarte); `picture { display: contents }` tem histórico de bugs de acessibilidade em `display: contents` **[não confirmado hoje]**.

---

## 8. 5t3ph/smolcss (Stephanie Eckles) (`05_terceiros/repos_ref/smolcss/src/snippets/*.njk`)

Obs.: "modern-css-solutions" não existe como repo sob esse nome; o site é moderncss.dev (artigos). O repo de snippets é `smolcss`.

**O que resolve:** receitas de poucas linhas de layout sem JS nem breakpoints. Cada `.njk` traz CSS + explicação.

**Receitas lidas (código verbatim abreviado):**
- `smol-container.njk`: `.smol-container { width: min(100% - 3rem, var(--container-max, 60ch)); margin-inline: auto; }` (min() + logical property).
- `smol-css-grid.njk`: `grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--min)), 1fr));` com `--min: 15ch; --gap: 1rem`. O `min(100%, …)` evita overflow em telas estreitas.
- `smol-responsive-sidebar.njk`: `grid-template-columns: fit-content(20ch) minmax(min(50vw, 30ch), 1fr);`
- `smol-stack-layout.njk`: `display: grid; grid-template-areas: "stack"; aspect-ratio: var(--stack-aspect-ratio);` e filhos `grid-area: stack` (sobreposição sem `position:absolute`; hero com vídeo + título).
- `smol-scroll-snap.njk`: `display: grid; grid-auto-flow: column; overflow-x: auto; scroll-snap-type: x mandatory;` filhos `width: min(45ch, 60vw); scroll-snap-align: center; scroll-snap-stop: always;`. O texto avisa: não misture slideshow fullscreen `y mandatory` com conteúdo normal (scroll hijacking) e teste com zoom 200/400%.
- `smol-breakout-grid.njk`: colunas `[grid-start] 1fr [content-start] minmax(min(100%, var(--max-content-width)), 1fr) [content-end] 1fr [grid-end]`; filhos vão para `content`, `.breakout` vai para `grid`.
- `smol-responsive-padding.njk`: `padding: 1.5rem clamp(1rem, 5%, 3rem);`
- `smol-aspect-ratio-gallery.njk`: `aspect-ratio: var(--aspect-ratio)` com fallback `height` e `@supports (aspect-ratio: 1)`.
- Também: `smol-focus-styles`, `smol-transitions`, `smol-document-styles`, `smol-card-component`.

**Aplicar:** copie e cole em qualquer stack; são a base do meu CSS da seção 12.

**Suporte (webstatus 2026-10-01):** `aspect-ratio` widely (2021-09 / 2024-03); `scroll-snap` widely (2020-01 / 2022-07); logical properties widely (2021-09 / 2024-03); `subgrid` widely (2023-09 / 2026-03); `:has()` widely (2023-12 / 2026-06).

**Armadilhas:** `scroll-snap mandatory` com itens maiores que a viewport trava rolagem; `fit-content()` só em `grid-template-*`; snippets antigos usam `grid-gap` (alias; prefira `gap`) e `-webkit-overflow-scrolling` (obsoleto).

---

## 9. web-platform-dx/web-features + webstatus.dev (dado, não código de estilo)

**O que resolve:** responde "posso usar X em produção?" com o status Baseline oficial (`widely` = em todos os 4 motores há 30+ meses; `newly` = em todos os motores recentemente; `limited` = nem todos). Não cloné (repositório grande); li `features/*.yml` por raw e consultei `https://api.webstatus.dev/v1/features/<id>` (JSON com `baseline.status`, `low_date`, `high_date`).

**Uso prático:** antes de adotar uma feature, consulte `webstatus.dev/features/<id>` ou rode o curl acima. O pacote npm `web-features` traz tudo offline para scripts/lint.

**Resultado consultado em 2026-10-01 (status / data em que virou "newly" / "widely"):**

| Feature | Status | newly | widely |
|---|---|---|---|
| container queries (size) | widely | 2023-02-14 | 2025-08-14 |
| `:has()` | widely | 2023-12-19 | 2026-06-19 |
| subgrid | widely | 2023-09-15 | 2026-03-15 |
| `svh/lvh/dvh` | widely | 2022-12-05 | 2025-06-05 |
| scroll snap | widely | 2020-01-15 | 2022-07-15 |
| cascade layers `@layer` | widely | 2022-03-14 | 2024-09-14 |
| CSS nesting | widely | 2023-12-11 | 2026-06-11 |
| `aspect-ratio` | widely | 2021-09-20 | 2024-03-20 |
| logical properties | widely | 2021-09-20 | 2024-03-20 |
| `color-scheme` | widely | 2022-02-03 | 2024-08-03 |
| `color-mix()` | widely | 2023-05-09 | 2025-11-09 |
| `prefers-reduced-motion` | widely | 2020-01-15 | 2022-07-15 |
| `light-dark()` | newly | 2024-05-13 | - |
| `text-wrap: balance` | newly | 2024-05-13 | - |
| `@starting-style` | newly | 2024-08-06 | - |
| view transitions (mesmo documento) | newly | 2025-10-14 | - |
| container style queries | newly | 2026-05-19 | - |
| `field-sizing` | newly | 2026-06-16 | - |
| `text-wrap: pretty` | **limited** | - | - |
| anchor positioning | **limited** | - | - |
| scroll-driven animations | **limited** | - | - |
| `interpolate-size` | **limited** | - | - |
| cross-document view transitions | **limited** | - | - |
| `::scroll-marker` (scroll-markers) | **limited** | - | - |
| grid-lanes (masonry) | **limited** | - | - |

Não retornaram status: `relative-colors`, `oklch`, `scroll-state-queries` (ids provavelmente diferentes; **[não confirmado]**).

**Armadilha:** "limited" significa que ao menos um motor ainda não tem; sempre com fallback ou `@supports`.

---

## 10. Repositórios extras (3 pesquisados + 1 de terceiro)

### 10.1 argyleink/gui-challenges (`05_terceiros/repos_ref/gui-challenges`, 24 MB, muitas imagens)
Demos de Adam Argyle para componentes: `media-scroller` (scroll-snap horizontal), `carousel`, `color-schemes`, `theme-switch`, `adaptive-typography`, `tabs`, `dialog`, `sidenav`, `toast`.
- `media-scroller/style.css`: `overflow-x: auto; overscroll-behavior-inline: contain; scroll-snap-type: inline mandatory; scroll-padding-inline: var(--gap);` e `scroll-behavior: smooth` **dentro de** `@media (prefers-reduced-motion: no-preference)`. Já usa CSS nesting nativo (`&`).
- `adaptive-typography/style.css`: `html { color-scheme: dark light; }`, `h1 { text-wrap: balance; max-inline-size: 25ch }`, `p { text-wrap: pretty; max-inline-size: 45ch }`, `@layer demo.support`; `variable.css` varia `font-variation-settings "wght"/"GRAD"` por `prefers-contrast`/`prefers-color-scheme` (fonte variável Roboto Flex).
- `theme-switch/`, `color-schemes/`: troca de tema com `color-scheme` + custom properties + um pouco de JS (preferência guardada em `localStorage`).
**Aplicar:** copie o padrão, não o componente (cada demo usa PostCSS/Open Props). **Custo:** zero se copiar CSS. **Armadilha:** repositório pesado (24 MB), não faça `npm install` de todo; vários demos assumem JS para a parte interativa.

### 10.2 mdn/dom-examples, pasta `view-transitions` (`05_terceiros/repos_ref/dom-examples`, clone esparso)
Exemplos oficiais MDN: `spa/`, `spa-gallery-transition-types`, `mpa/`, `mpa-chapter-nav-*`, `match-element/`.
- `mpa/styles.css`: o **único** necessário para ativar transição entre páginas é `@view-transition { navigation: auto; }` (cross-fade por padrão); personaliza com `::view-transition-group(root) { animation-duration: .5s }`, `::view-transition-old(root) { animation: .4s ease-in both move-out }` e `::view-transition-new(root) { ... move-in }`.
**Aplicar:** Astro/HTML multipágina (sem JS); em SPA usa `document.startViewTransition(() => update())`. **Suporte:** mesmo documento "newly" (2025-10-14); **cross-document ainda "limited" em 2026-10-01** - trate como melhoria progressiva (sem a feature, a navegação é normal). **Armadilha:** nunca esconda conteúdo atrás da transição; respeite `prefers-reduced-motion` (`@media (prefers-reduced-motion: reduce) { ::view-transition-group(*) { animation: none } }`).

### 10.3 ResponsiveImagesCG/cq-demos (`05_terceiros/repos_ref/cq-demos`)
Demos **históricos** (2016) de "container queries" com script/polyfill `element-query` e sintaxe inventada `.el:media(min-width)`. **Obsoleto**: hoje container queries são nativas (widely desde 2025-08). Serve só como história; **não use**. Referência atual: `chrome.dev/container-queries` (resultado da busca, não aberto) e a implementação do Tailwind (`@container`, seção 5).

### 10.4 Recomendados da busca, não clonados
- `barthy-koeln/scroll-snap-slider` (slider quase só CSS com JS pequeno para dots/botões; **não auditado**).
- `view-transitions.chrome.dev` (site de demos oficial do Chrome, SPA e MPA; **não auditado**).
- Carrosséis `::scroll-button()` / `::scroll-marker` + anchor positioning sem JS (freefrontend): **limited** no Baseline; só para experimentos.

---

## 11. Tabela: problema responsivo → solução CSS-first → repo → suporte

| Problema | Solução CSS-first | Repo/fonte | Suporte (webstatus 2026-10-01) |
|---|---|---|---|
| Texto/espaço que escala com a tela sem saltos | `clamp(min, intercepto rem + slope vw, max)` gerado pela fórmula | Utopia (`utopia.scss`), Open Props (`--size-fluid-*` simplificado) | `clamp` universal (sem id no webstatus) |
| Container centralizado sem media query | `width: min(100% - 2*gutter, max); margin-inline: auto` | smolcss `smol-container` | `min()` universal; logical props widely |
| Grade de cards responsiva | `repeat(auto-fit, minmax(min(100%, 16rem), 1fr))` | smolcss `smol-css-grid` | grid universal |
| Linha vira coluna conforme o pai | `flex-basis: calc((var(--threshold) - 100%) * 999)` | Every Layout (Switcher) | flex universal |
| Componente que muda pelo tamanho do PAI | `container-type: inline-size` + `@container (min-width: …)` | Tailwind v4 (`@container`, `--container-*`) | widely (2025-08) |
| Alinhar filhos aninhados à grade do pai | `grid-template-columns: subgrid` | MDN/web.dev **[não li código]** | widely (2026-03) |
| Estilizar o pai por conteúdo/estado do filho | `:has()` | web-features | widely (2026-06) |
| Sobrepor elementos (hero) sem `absolute` | grid com uma área, filhos `grid-area: stack` | smolcss `smol-stack-layout` | universal |
| Evitar salto de layout (CLS) em mídia | `aspect-ratio` + `width/height` no `<img>` | smolcss, cssremedy | widely (2024-03) |
| Altura de tela cheia no mobile | `min-block-size: 100dvh` (fallback `100vh`) | Tailwind `h-dvh`, reset | widely (2025-06) |
| Carrossel/galeria sem JS | `overflow-x:auto; scroll-snap-type: x mandatory; scroll-snap-align` | smolcss, gui-challenges | widely (2022-07) |
| Conteúdo largo/estreito alternado ("breakout") | grid com colunas nomeadas `content`/`grid` | smolcss `smol-breakout-grid` | grid universal |
| Tema claro/escuro | `color-scheme: light dark` + `light-dark()` ou `@media (prefers-color-scheme)` | Pico, Open Props, gui-challenges | `color-scheme` widely; `light-dark()` **newly** (2024-05) |
| Controlar ordem da cascata | `@layer reset, tokens, layout, components;` | Tailwind v4 `index.css` | widely (2024-09) |
| Respeitar quem não quer animação | `@media (prefers-reduced-motion: reduce)` | modern-css-reset, Open Props | widely (2022-07) |
| Quebra de título equilibrada | `text-wrap: balance` | modern-css-reset (Piccalilli) | newly (2024-05); `pretty` limited |
| Transição entre páginas | `@view-transition { navigation: auto }` | mdn/dom-examples | same-doc newly; cross-doc **limited** |
| Animação ligada à rolagem sem JS | `animation-timeline: view()/scroll()` | `io23-scroll-driven-animations-codelab` (já clonado) | **limited** |
| Tokens de easing/sombra consistentes | variáveis `--ease-out-3`, `--shadow-3` | Open Props | custom props universais |
| Dimensionar texto longo (medida de leitura) | `max-inline-size: 65ch` / `--size-content-*` | Open Props | universal |

---

## 12. CSS base mínimo (copie e cole)

Escrevi do zero a partir das fontes acima (reset do Piccalilli + Tailwind preflight (ideia de camadas) + smolcss + Utopia + Every Layout). Tokens gerados com o script de fórmula da seção 2 (320→1240 px, base 16→20 px, escala 1.2→1.25).

> **Erratas aplicadas em 2026-10-01** (ver "Erratas" no fim deste doc): checagem de overflow por `scrollWidth == clientWidth`; `[hidden]{display:none!important}` no reset; `view-timeline-inset: 0` com `scroll-padding-top`; ordem do DOM = ordem visual; favicon `data:,`.

**Sanity check realizado:** servi o arquivo com um servidor Node local e abri no navegador integrado: em 1000 px, `body` = 18,96 px (esperado 16 + 680/920*4 = 18,96), grid auto-fit com 3 colunas (~302 px cada, 4º item quebra), `@container` do card ativou 2 colunas (192px + 1fr), switcher lado a lado (467 px cada); em 320 px, `body` = 16 px, `h1` = 39,8 px (= step-5 mínimo 2,488rem), tudo em 1 coluna de 288 px, `scrollWidth` = 320 (sem overflow horizontal; o critério correto é `scrollWidth == clientWidth`, não `innerWidth`: com barra de rolagem de 15 px, `innerWidth` 1440 vs `clientWidth` 1425), camadas `@layer` reconhecidas. Tamanho: 4,6 KB raw / ~2 KB gz. O CSS não foi validado em Safari/Firefox (só no navegador do painel, base Chromium).

```css
/* base.css - reset + tokens fluidos + container + grid auto-fit + reduced-motion */
@layer reset, tokens, layout, components;

/* ---------- 1. TOKENS (fluidos 320px -> 1240px; fórmula no item 2) ---------- */
@layer tokens {
  :root {
    color-scheme: light dark;

    /* tipografia: base 16->20px, escala 1.2->1.25 */
    --step--1: clamp(0.8333rem, 0.7754rem + 0.2899vw, 1rem);
    --step-0:  clamp(1rem, 0.913rem + 0.4348vw, 1.25rem);
    --step-1:  clamp(1.2rem, 1.0739rem + 0.6304vw, 1.5625rem);
    --step-2:  clamp(1.44rem, 1.2615rem + 0.8924vw, 1.9531rem);
    --step-3:  clamp(1.728rem, 1.4799rem + 1.2407vw, 2.4414rem);
    --step-4:  clamp(2.0736rem, 1.7334rem + 1.7011vw, 3.0518rem);
    --step-5:  clamp(2.4883rem, 2.027rem + 2.3067vw, 3.8147rem);

    /* espaçamento */
    --space-3xs: clamp(0.25rem, 0.2283rem + 0.1087vw, 0.3125rem);
    --space-2xs: clamp(0.5rem, 0.4565rem + 0.2174vw, 0.625rem);
    --space-xs:  clamp(0.75rem, 0.6848rem + 0.3261vw, 0.9375rem);
    --space-s:   clamp(1rem, 0.913rem + 0.4348vw, 1.25rem);
    --space-m:   clamp(1.5rem, 1.3696rem + 0.6522vw, 1.875rem);
    --space-l:   clamp(2rem, 1.8261rem + 0.8696vw, 2.5rem);
    --space-xl:  clamp(3rem, 2.7391rem + 1.3043vw, 3.75rem);
    --space-2xl: clamp(4rem, 3.6522rem + 1.7391vw, 5rem);
    --space-3xl: clamp(6rem, 5.4783rem + 2.6087vw, 7.5rem);

    --measure: 65ch;          /* largura de leitura */
    --container-max: 72rem;   /* largura máxima do conteúdo */
    --gutter: var(--space-s);

    /* cores: troque pelas da marca; light-dark(claro, escuro) */
    --bg:     light-dark(#fff, #0b0b0f);
    --text:   light-dark(#14141a, #ececf1);
    --muted:  light-dark(#5b5b6b, #a0a0b2);
    --accent: light-dark(#4f46e5, #8b8bff);

    /* movimento (= Open Props ease-out-3) */
    --ease-out: cubic-bezier(0, 0, .3, 1);
    --dur: 250ms;
  }
}

/* ---------- 2. RESET ---------- */
@layer reset {
  *, *::before, *::after { box-sizing: border-box; }
  * { margin: 0; }
  [hidden] { display: none !important; }   /* senão display:grid/flex do autor vence o [hidden] do navegador */
  html { -webkit-text-size-adjust: none; text-size-adjust: none; }
  body {
    min-block-size: 100dvh;           /* dvh acompanha a barra do navegador mobile */
    line-height: 1.5;
    font-family: system-ui, sans-serif;
    font-size: var(--step-0);
    color: var(--text);
    background: var(--bg);
    -webkit-font-smoothing: antialiased;
  }
  img, picture, video, canvas, svg { display: block; max-inline-size: 100%; block-size: auto; }
  input, button, textarea, select { font: inherit; color: inherit; }
  p { text-wrap: pretty; }
  h1, h2, h3, h4 { line-height: 1.1; text-wrap: balance; }
  h1 { font-size: var(--step-5); }
  h2 { font-size: var(--step-3); }
  h3 { font-size: var(--step-1); }
  :target { scroll-margin-block: 5ex; }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
}

/* ---------- 3. LAYOUT ---------- */
@layer layout {
  /* container: nunca encosta na borda, nunca passa do máximo */
  .container {
    inline-size: min(100% - 2 * var(--gutter), var(--container-max));
    margin-inline: auto;
  }

  /* grid auto-fit: colunas surgem/somem sozinhas, sem media query.
     min(100%, X) evita overflow quando a tela é menor que X */
  .grid-auto {
    --min: 16rem;
    --gap: var(--space-m);
    display: grid;
    gap: var(--gap);
    grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--min)), 1fr));
  }

  /* stack: espaçamento vertical entre irmãos */
  .stack > * + * { margin-block-start: var(--space, var(--space-s)); }

  /* switcher (Every Layout): vira coluna quando o pai < --threshold */
  .switcher { --threshold: 40rem; display: flex; flex-wrap: wrap; gap: var(--space-m); }
  .switcher > * { flex: 1 1 calc((var(--threshold) - 100%) * 999); }

  /* componente que responde ao PAI, não à tela */
  .card-wrap { container: card / inline-size; }
  .card { display: grid; gap: var(--space-s); }
  @container card (min-width: 30rem) {
    .card { grid-template-columns: 12rem 1fr; align-items: center; }
  }

  /* carrossel sem JS */
  .snap-x {
    display: grid; grid-auto-flow: column; grid-auto-columns: min(80%, 22rem);
    gap: var(--space-s); overflow-x: auto; overscroll-behavior-inline: contain;
    scroll-snap-type: x mandatory;
  }
  .snap-x > * { scroll-snap-align: start; }
}

/* ---------- 4. MOVIMENTO REDUZIDO ---------- */
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

**Como usar por stack:**
- HTML puro: salve como `base.css` e `<link rel="stylesheet" href="base.css">`.
- Vite/Astro: `import './base.css'` (Astro: no layout raiz). Next (App Router): importe em `app/layout.tsx`. Sem PostCSS necessário.
- Se usar Tailwind v4, **não** duplique reset: use só a seção de tokens dentro de `@theme` e descarte o reset.

**Notas e ressalvas:**
- Fallback do `light-dark()` para navegadores sem suporte: declare `--bg: #fff;` antes e um `@media (prefers-color-scheme: dark)` com os valores escuros (hoje "newly", então só necessário se seu público tem navegadores antigos).
- `text-wrap: pretty` é **limited**: se não suportado, é ignorado (sem dano).
- `100dvh` sem suporte vira regra inválida e o `min-block-size` some; para público muito antigo, escreva `min-block-size: 100vh;` antes dele.
- Tokens `step`/`space` com `vw` respeitam zoom porque o intercepto é em `rem`; não troque por `vw` puro.
- `.switcher` com `* 999` e `.stack` com `* + *` funcionam, mas valide o conteúdo real (itens com largura mínima própria).
- Marque `@layer` do seu CSS de componente em `components` para ganhar de reset/tokens sem `!important`.

---

## Resumo do que NÃO confirmei
- Versões mínimas exatas de navegador (só Baseline status/data, pelo webstatus).
- `relative-colors`, `oklch`, `scroll-state-queries` no webstatus (ids não retornaram).
- Comportamento em Safari/Firefox do CSS da seção 12 (testei em Chromium do painel).
- Conteúdo de `trys/utopia` (repo original não encontrado), Every Layout (site, não código), CUBE (site resume, sem detalhes de tokens).

---

## Erratas (aplicadas em 2026-10-01; medidas no 04_recursos/starter_kit/vanilla, Chromium 152)
- **Overflow horizontal:** compare `document.documentElement.scrollWidth == document.documentElement.clientWidth` (320=320, 375=375, 753=753 a 768 c/ barra, 1009 a 1024, 1425 a 1440). `innerWidth` inclui a barra de rolagem e produz falso positivo.
- **`[hidden]`:** o reset do §12 ganhou `[hidden]{display:none!important}`; sem isso um `display:grid/flex` de autor mostra elementos `hidden` (menu mobile).
- **Scroll-driven em sticky:** com `html{scroll-padding-top: var(--header-h)}` a faixa de uma `view-timeline` encurta em `--header-h`; use `view-timeline-inset: 0` no pai alto e `animation-range: contain 0% contain 100%` (coincide exato com o pin). `animation-timeline: view()` no filho sticky progride no Chromium 152, mas a faixa acompanha o percurso do filho pela pista, não o trecho preso (ver guia 09).
- **Menu/DOM:** a ordem do DOM do menu não pode divergir da visual (WCAG 2.4.3). Favicon: sem `<link rel="icon">` o navegador pede `/favicon.ico` (404 no console); use `href="data:,"` ou um ícone real.
- **Não testado:** Safari/Firefox, reduced-motion real, Lighthouse/FCP/LCP, leitor de tela.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Grid e sistemas de organização](../../03_conhecimento/design/conceitos/15-grid-e-sistemas.md) — Design gráfico
- [Grade responsiva e adaptação](../../03_conhecimento/design/conceitos/22-grade-responsiva.md) — Layout e composição de página
<!-- indice:fim -->
