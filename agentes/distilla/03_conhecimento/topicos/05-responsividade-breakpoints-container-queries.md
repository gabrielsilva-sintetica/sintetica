# Responsividade: mobile-first, breakpoints, container queries, imagens e testes

**Resumo em 3 linhas**
1. Comece pelo mobile e use poucos breakpoints; o que puder ser intrínseco (clamp, auto-fit, flex-wrap, switcher) não precisa de media query.
2. Componente que muda pelo tamanho do PAI usa container query (widely desde 2025-08), não pela tela.
3. Em telas pequenas esconda ou simplifique a decoração e teste de verdade em 320/375/768/1024/1440.

## Quando usar / quando NÃO usar
- Media query: mudanças de página inteira (nav hambúrguer, hero, número de colunas do shell).
- Container query: card/widget reutilizável em contextos de largura diferente (sidebar, grid, modal).
- Não escreva um breakpoint por aparelho; não esconda conteúdo essencial no mobile.

## Como funciona (princípio)
- Mobile-first = CSS base é mobile; `@media (min-width: …)` acrescenta. O site estudado B faz o inverso (`max-width`: 1024/768/480, "mobile-last", 01); o site estudado A combina `min-width` do Tailwind com `max-width` customizados (07 §2.4). Ambos funcionam; seja consistente.
- Container query: `container-type: inline-size` no pai; `@container (min-width: …)` nos filhos. Tailwind v4: `@container` e variantes `@sm:` geradas de `--container-*` (10 §5).
- Estado do hero por viewport: no site estudado A a decoração (órbitas) some em `max-width:1199px` por `display:none`, e a versão estática (`is-static`) só aparece com reduced-motion (07 §3.4).

## Receita genérica
```css
/* base = mobile */
.nav-links { display: none; }          .nav-toggle { display: inline-flex; min-height: 2.75rem; }
.hero__decor { display: none; }         /* decoração só onde cabe */
.grid { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); }

@media (min-width: 48em)  { .nav-links { display: flex; } .nav-toggle { display: none; } }   /* ~768 */
@media (min-width: 75em)  { .hero__decor { display: block; } }                               /* ~1200: órbitas (site estudado A) */

/* container query */
.card-wrap { container: card / inline-size; }
.card { display: grid; gap: 1rem; }
@container card (min-width: 30rem) { .card { grid-template-columns: 12rem 1fr; align-items: center; } }

/* hover/ponteiro, não largura, decide efeitos de mouse */
@media (hover: hover) and (pointer: fine) { .btn:hover { transform: translateY(-2px); } }

/* mobile pequeno: botões empilhados (site estudado A ≤480) */
@media (max-width: 30em) { .actions { flex-direction: column; } .actions > * { width: 100%; min-height: 3rem; } }
```
```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"> <!-- sem maximum-scale/user-scalable -->
<!-- imagem responsiva -->
<img src="hero-800.avif" srcset="hero-480.avif 480w, hero-800.avif 800w, hero-1440.avif 1440w"
     sizes="(min-width: 75em) 50vw, 100vw" width="1440" height="900" alt="..." fetchpriority="high"> <!-- LCP: sem loading=lazy -->
<img src="card.avif" width="640" height="400" loading="lazy" decoding="async" alt="...">
```
Next: `next/image` com `sizes` correto (+ `priority` na imagem do hero); Astro: `astro:assets`; gerar AVIF/WebP com sharp (11 §13).

## Parâmetros recomendados
- Breakpoints observados no site estudado A: Tailwind `640, 768, 1024, 1280, 1400, 1536` (min) + custom `max-width: 1199, 900, 767, 700, 480, 380` (07 §2.4). Site estudado B: 1024 (grids 2→1), 768 (esconde nav, reduz paddings), 480 (01).
- Sugestão enxuta (derivada): 30em / 48em / 64em / 75em; adicionar só se o conteúdo quebrar.
- Container nomeado: `--container-*` de 16rem a 80rem no Tailwind; breakpoint de card típico `30rem`.
- Alvos de toque ≥ 2.75rem (44 px); inputs `font-size:16px` ≤767 px (iOS não dá zoom).
- Larguras de teste: **320, 375, 768, 1024, 1440** (+ zoom 200%).
- Imagens: nenhuma > 150 KB acima da dobra em mobile; dimensione por (tamanho exibido × DPR 2) (11 §C); site estudado B serve WebP de 60–100 KB para cards de 110–160 px (pesado, 09).

## Acessibilidade e reduced-motion
- Nunca trave zoom (WCAG 1.4.4/1.4.10): o site estudado B trava (`userScalable:false` + `PreventZoom`) e é dívida alta (09).
- Em reduced-motion e/ou telas pequenas, troque animação de decoração pelo estado final estático (`is-static`).
- Carrossel horizontal por scroll-snap: testar zoom 200/400% e não misturar `y mandatory` fullscreen com conteúdo (10 §8).
- Print opcional: site estudado A tem `@media print` com tema claro e acordeões expandidos (07 §2.6).

## Performance
- Media/container queries: 0 KB JS. Esconder com `display:none` NÃO impede download de imagens `<img>`; use `<picture>`/`srcset`/CSS `background` condicional.
- Canvas do hero no mobile ocupa a viewport inteira em DPR 2 (06: 750x1624): limite DPR a 2 e FPS no mobile (globo: 24 fps mobile / 30 desktop, `mapSamples` 9000 no mobile, 12 §2).
- Decoração pesada (órbitas, globo) só em viewport grande reduz DOM/CPU no celular.

## Armadilhas
- Esconder só por `display:none` e continuar animando/rodando JS invisível: pare o rAF (ver tópico de canvas).
- Misturar `min-width` e `max-width` na mesma faixa gera "buracos"/sobreposições (ex.: 900 vs 767 vs 700 no site estudado A).
- Container query sem `container-type` no pai: não dispara; `container-type:inline-size` cria contenção (o elemento não se dimensiona pelo conteúdo inline).
- Tailwind v4 exige navegadores modernos (`@property`, `color-mix`, layers) (10 §5).
- `100vh` no mobile (ver 04). `hover:` em toque causa "hover preso": envolva em `(hover:hover)`.

Corrigido em 2026-10-01: `hover:hover and pointer:fine` descreve só o dispositivo **primário**; em híbridos (notebook com tela) use também `any-hover`/`any-pointer` e reavalie com listener `change` (13 §6).

## Como validar/medir
- DevTools Device Toolbar nas 5 larguras + modo paisagem; use a emulação de ponteiro `coarse`.
- Script: `[320,375,768,1024,1440].forEach` redimensionando e checando `scrollWidth === clientWidth` e `getComputedStyle(h1).fontSize`.
- Site estudado A foi medido em 1440/768/375 com nav, h1 e canvas por viewport (06 §3-4). Faça o mesmo e registre.
- Dispositivo real de gama média; Lighthouse mobile (4x CPU).

## Checklist
- [ ] Viewport sem `maximum-scale`/`user-scalable=no`.
- [ ] CSS base é mobile; breakpoints poucos e consistentes.
- [ ] Grids intrínsecos antes de media queries.
- [ ] Componentes reutilizáveis com `@container`.
- [ ] Decoração escondida/estática em telas pequenas e reduced-motion.
- [ ] Imagens com `srcset/sizes`, `width/height`; hero sem lazy.
- [ ] Alvos de toque ≥ 44 px, inputs 16 px.
- [ ] Testado em 320/375/768/1024/1440 e zoom 200%.

## Estudos de caso
- **Sintetica**: `max-width` 1024/768/480; nav some ≤768 sem menu mobile (maior lacuna, 03); `.fold` em `vh`; `touch-action:pan-y` global (01).
- **Web Star**: nav hambúrguer em ≤900; hero com órbitas só ≥1200; `≤700` hero compacto (`clamp(1.28rem,6vw,1.55rem)`); `≤480` CTAs em coluna; `≤380` padding menor (07 §2.4). Globo vai abaixo do texto no mobile (`order`, `width:min(112vw,26rem)`, 12 §6). Medido: hero com 4 nós a 1440; sem nós a 768/375 (06 §3).

## Fontes
Docs: 01, 03, 06 §3/§4, 07 §2.4/§3.4, 09, 10 §5/§8/§11, 11 §C/§13, 12 §2/§6. Repos: `05_terceiros/repos_ref/tailwindcss` (variants/utilities), `05_terceiros/repos_ref/smolcss`, `05_terceiros/repos_ref/cq-demos` (obsoleto, só história).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Alinhamento](../design/conceitos/06-alinhamento.md) — Design gráfico
- [Escala e proporção](../design/conceitos/10-escala-e-proporcao.md) — Design gráfico
- [Grid e sistemas de organização](../design/conceitos/15-grid-e-sistemas.md) — Design gráfico
- [Grade responsiva e adaptação](../design/conceitos/22-grade-responsiva.md) — Layout e composição de página
- [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](../design/conceitos/41-preferencias-do-usuario.md) — Qualidade e performance de front-end
<!-- indice:fim -->
