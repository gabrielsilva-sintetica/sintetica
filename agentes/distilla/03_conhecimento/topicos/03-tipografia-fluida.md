# Tipografia fluida: clamp() com fórmula Utopia, rem vs vw, pisos e tetos

**Resumo em 3 linhas**
1. `clamp(min, intercepto_rem + slope*vw, max)` interpola o tamanho entre dois viewports sem breakpoints e sem quebrar o zoom do usuário.
2. O intercepto em `rem` é o que preserva o zoom (WCAG 1.4.4); `vw` puro não. Sempre defina piso e teto.
3. Complementos: `text-wrap: balance` em títulos, `line-height` por papel, e escolher fonte de sistema vs webfont conforme custo/identidade.

## Quando usar / quando NÃO usar
- Use em títulos, corpo e espaçamento de qualquer landing/site.
- Não use `vw` puro (`font-size: 4vw`): ignora zoom e explode em ultra-wide.
- Não fluidifique microtexto de UI (labels, botões pequenos): fixe em rem; fluidez vale para h1–h3 e corpo.

## Como funciona (princípio)
Dois pontos: tamanho mínimo no viewport mínimo e tamanho máximo no viewport máximo. Fórmula (Utopia, `utopia.scss`, 10 §2):
```
slope        = (maxSize - minSize) / (maxWidth - minWidth)
intersection = -minWidth * slope + minSize          (em px; divida por 16 p/ rem)
font-size    = clamp(minSize, intersection + slope*100 vw, maxSize)
```
Exemplo conferido (320→1240 px, 16→20 px): `clamp(1rem, 0.913rem + 0.4348vw, 1.25rem)` = 16 px @320, 18 px @780, 20 px @1240 e @2000 (10 §2). Como o intercepto é `rem`, ao dar zoom o `rem` cresce e o piso/teto acompanham.

## Receita genérica
### Gerador (Node/JS, qualquer stack; cole no console ou script de build)
```js
// fluid(min px, max px, viewport mínimo, viewport máximo) -> string clamp()
const fluid = (minPx, maxPx, minW = 320, maxW = 1240) => {
  const slope = (maxPx - minPx) / (maxW - minW);
  const inter = minPx - minW * slope;               // px
  const rem = n => +(n / 16).toFixed(4);
  return `clamp(${rem(minPx)}rem, ${rem(inter)}rem + ${+(slope * 100).toFixed(4)}vw, ${rem(maxPx)}rem)`;
};
console.log(fluid(16, 20));   // clamp(1rem, 0.913rem + 0.4348vw, 1.25rem)
```
### Tokens prontos (escala 1.2→1.25; 320→1240 px; já validados em 10 §12)
```css
:root {
  --step--1: clamp(0.8333rem, 0.7754rem + 0.2899vw, 1rem);
  --step-0:  clamp(1rem, 0.913rem + 0.4348vw, 1.25rem);
  --step-1:  clamp(1.2rem, 1.0739rem + 0.6304vw, 1.5625rem);
  --step-2:  clamp(1.44rem, 1.2615rem + 0.8924vw, 1.9531rem);
  --step-3:  clamp(1.728rem, 1.4799rem + 1.2407vw, 2.4414rem);
  --step-4:  clamp(2.0736rem, 1.7334rem + 1.7011vw, 3.0518rem);
  --step-5:  clamp(2.4883rem, 2.027rem + 2.3067vw, 3.8147rem);
}
html { -webkit-text-size-adjust: none; text-size-adjust: none; }
body { font: var(--step-0)/1.5 system-ui, sans-serif; }
h1, h2, h3, h4 { line-height: 1.1; text-wrap: balance; }   /* balance: newly desde 2024-05-13 (Safari 17.5, Firefox 121); ignora se não suportado */
h1 { font-size: var(--step-5); } h2 { font-size: var(--step-3); } h3 { font-size: var(--step-1); }
p  { max-inline-size: 65ch; text-wrap: pretty; }           /* pretty: limited, só melhoria */
input, textarea, select { font-size: max(16px, 1em); }      /* evita zoom automático do iOS sem travar o zoom do usuário */
```
### Título de hero com piso/teto próprio (padrão site estudado A)
```css
.hero-title { font-size: clamp(1.5rem, 2.6vw, 2.35rem); font-weight: 400; letter-spacing: -.045em; line-height: 1.08; }
@media (max-width: 700px) { .hero-title { font-size: clamp(1.28rem, 6vw, 1.55rem); } }
```
### Fontes
- **Sistema** (0 KB): `font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;` mono: `ui-monospace, SFMono-Regular, Menlo, monospace`.
- **Webfont**: auto-hospede woff2 (`@fontsource-variable/*` ou `next/font`), só subset `latin`, `font-display: swap`, `<link rel="preload" as="font" type="font/woff2" crossorigin>` só da fonte crítica; Next/Astro geram `size-adjust` automático (11 §13).
- Google Fonts não bloqueante (site estudado A): `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>` + `<link rel="stylesheet" href="…" media="print" onload="this.media='all'">`.

## Parâmetros recomendados
- Faixa de viewport da fórmula: 320 → 1240 (ajuste o máximo ao `--container-max`); escala 1.2 (mobile) → 1.25 (desktop).
- Corpo 16→20 px; h1 40→61 px (`--step-5`); títulos de hero "hero 8vw": `clamp(2.2rem, 8vw, 7.5rem)` (site estudado B `.huge-title`).
- `line-height`: corpo 1.5; títulos 1.1 (reset Andy Bell) ou 1.08 com `letter-spacing:-.045em` (site estudado A); descrições de hero 1.6, peso 300.
- Medida de leitura: `65ch` (10 §12); h1 com `max-inline-size: 25ch`, p `45ch` (gui-challenges, 10 §10.1).
- Se o container não for a tela, use `cqi` em vez de `vw` (Utopia `relativeTo: container`).
- Piso mínimo de leitura confortável: 16 px no corpo; evite teto > ~5rem sem testar ultra-wide.

## Acessibilidade e reduced-motion
- Teste zoom 200% e 400%: texto deve crescer e não sobrepor (WCAG 1.4.4/1.4.10). Nunca bloqueie zoom (`user-scalable=no`, `maximum-scale=1`): o site estudado B faz isso e é dívida alta (09).
- `text-wrap: balance` não altera o texto lido por leitor de tela; evite separar palavras com espaços falsos ("AUTOM AÇÃO"), que lê mal (09).
- Tipografia é estática: sem impacto de reduced-motion, exceto animações de texto (ver tópico de reveal).

## Performance
- 16 variáveis fluidas (7 texto + 9 espaço) ≈ 1 KB gz (10 §2). Zero JS.
- Webfont: cada peso é um arquivo; limite a ≤ 2 famílias / ≤ 3 arquivos, fontes variáveis, ≤ 60–80 KB (11 §B.2). Fonte de sistema = 0 KB e sem CLS (vantagem do site estudado B).
- Site estudado A carrega Inter 300–900 do Google Fonts (CSS de 17 KB decodificado; 0 `@font-face` próprios), sem self-host (06 §1, 07 §2.1).

## Armadilhas
- `font-size: Xvw` sem rem: quebra zoom e cresce sem teto.
- Min/max muito distantes: texto gigante em tela larga; limite o máximo.
- `swap` troca fonte e causa CLS: use `size-adjust`/overrides (capsize, `next/font`) ou `font-display: optional`.
- Em mobile o h1 pode travar no piso: site estudado A mede 24 px @768 (2,6vw=19,97 < piso 1.5rem) — comportamento correto, mas confirme se a quebra de linha fica boa.
- `text-wrap: pretty` ainda é "limited" (10 §9): trate como melhoria (não consultado no doc 13). Corrigido em 2026-10-01: datas de `balance` confirmadas (13, erratas "02, 03, 21").

## Como validar/medir
- DevTools > Computed `font-size` em 320/375/768/1024/1440 e compare com o cálculo: site estudado A h1 = 37,44 px @1440; 24 px @768; 22,5 px @375 (06 §4, batem exatamente com o clamp).
- Zoom do navegador a 200%/400% e "text spacing" bookmarklet.
- Lighthouse `font-display-insight`; web-vitals CLS `attribution` para troca de fonte.

## Checklist
- [ ] Escala fluida em tokens (`--step-*`), gerada com a fórmula.
- [ ] Todo `clamp` tem piso e teto e intercepto em rem.
- [ ] Nenhum `vw` puro em `font-size`.
- [ ] `text-wrap: balance` em h1–h4; `max-inline-size` em parágrafos.
- [ ] `line-height` definido por papel (corpo/título).
- [ ] Inputs a 16 px no mobile; zoom liberado no viewport.
- [ ] Fonte de sistema OU webfont self-host com subset, swap e fallback ajustado.
- [ ] Testado a 320 e 1440 e com zoom 200%.

## Estudos de caso
- **Sintetica**: fonte de sistema (`--font-kinetic`, sem webfont); `.huge-title = clamp(2.2rem, 8vw, 7.5rem)` (`globals.css:266`); `clamp()` no lugar de breakpoints de fonte (01). Landing `/seu-site-novo` usa Inter via `next/font` (09). Problema: zoom travado (09).
- **Web Star**: Inter via Google Fonts não bloqueante + mono do sistema; `clamp()` em hero e nav (`clamp(.8rem,.93vw,1.02rem)`), regra própria ≤700 px; inputs `16px !important` ≤767 px; `text-wrap:balance` na intro do hero (02 §2, 06 §4, 07 §2.2/§5). Viewport sem travas, com `viewport-fit=cover` (02 §5).

## Fontes
Docs: 01, 02 §2/§5, 06 §4, 07 §2.2, 09, 10 §2/§3/§12, 11 §B/§13. Repos: `05_terceiros/repos_ref/utopia-core-scss/src/utopia.scss`, `05_terceiros/repos_ref/modern-css-reset`, `05_terceiros/repos_ref/capsize`, `05_terceiros/repos_ref/gui-challenges`. Utopia: utopia.fyi (gerador).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Tipografia](../design/conceitos/05-tipografia.md) — Design gráfico
- [Escala e proporção](../design/conceitos/10-escala-e-proporcao.md) — Design gráfico
<!-- indice:fim -->
