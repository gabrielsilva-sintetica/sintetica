# Organização de CSS (global, por rota, camadas, nomenclatura)

**Resumo em 3 linhas**
- Um CSS global pequeno com tokens + reset + utilitários/layout, e CSS por rota/seção só para o que é exclusivo daquela página; ordem de cascata controlada por `@layer`, não por `!important`.
- Cada regra tem UMA casa: se um bloco foi copiado 2+ vezes (hifenização, mockup de celular), vira utilitário/componente compartilhado.
- Escolha: Tailwind quando o time quer utilitários e tokens gerados; CSS autoral quando o site é pequeno, o visual é "de efeito" ou o custo de build/KB importa. Misturar é possível, com regras.

## Quando usar / quando NÃO usar
- Camadas + tokens: sempre (custo 0 KB).
- CSS por rota: quando páginas têm estilos grandes e exclusivos (o site estudado B tem 3 CSS exclusivos de 122 a 1184 linhas, doc 09). NÃO para uma landing de uma página só: um arquivo com seções comentadas basta.
- Tailwind: bom em time/stack com componentes (site estudado A: 3 CSS, 53 KB gz, doc 06 §1). NÃO cole Tailwind e um reset próprio ao mesmo tempo (preflight já é reset, doc 10 §5).
- BEM/CUBE: BEM em projeto grande sem escopo; CUBE em sites pequenos/médios que "abraçam a cascata". Não misture três convenções.

## Como funciona (princípio)
1. **Cascata previsível**: `@layer reset, tokens, layout, components, utilities;` declarada uma vez no topo; camada posterior vence a anterior independente de especificidade (Baseline widely desde 2024-09, doc 10 §9). O Tailwind v4 usa exatamente `theme, base, components, utilities` (doc 10 §5).
2. **Tokens como API**: cores, espaçamento, easing, raio em `:root` (ex.: `--brand`, `--space-m`, `--ease-out`). Componente nunca escreve hex/ms soltos.
3. **Escopo por rota**: o CSS da rota é importado só no componente/página da rota (Next: `import './rota.css'` no `page.tsx`, doc 01); em HTML puro, um `<link>` extra só naquela página.
4. **Sem duplicação**: regra repetida vira classe utilitária (`.no-hyphens`) ou componente (`.phone-mockup` com variáveis).
5. **Nomenclatura única** e prefixo por escopo (`sn-` no `seu-site-novo`, doc 09) para não colidir com o global.

## Receita genérica
```css
/* styles/main.css — ordem de import = ordem da cascata */
@layer reset, tokens, layout, components, utilities;

@import url('./tokens.css') layer(tokens);       /* variáveis: ver base.css do guia 28 / doc 10 §12 */
@import url('./reset.css')  layer(reset);
@import url('./layout.css') layer(layout);       /* .container .stack .grid-auto .switcher */
@import url('./components.css') layer(components);
```
O `@layer a, b, c;` declarado **uma vez** (ex.: em `globals.css`) vale para os demais CSS importados/carregados depois, inclusive em arquivos separados do bundler (medido no kit Next: 13 kB raw / 3,9 kB gz num único arquivo de saída).
```css
/* utilities.css — o que antes era copiado 5x vira 1 regra */
@layer utilities {
  .no-hyphens { hyphens: none; -webkit-hyphens: none; overflow-wrap: normal; word-break: normal; }
  .balance    { text-wrap: balance; }
  .sr-only    { position:absolute; width:1px; height:1px; overflow:hidden; clip-path: inset(50%); white-space:nowrap; }
  .cv-auto    { content-visibility: auto; contain-intrinsic-size: auto 600px; }   /* só abaixo da dobra */
}
/* mockup único, parametrizado (substitui 3 variantes de celular) */
@layer components {
  .phone { --w: 280px; --r: 2.2rem; inline-size: min(var(--w), 100%); aspect-ratio: 9/19; border-radius: var(--r);
           border: 8px solid var(--phone-frame, #111); overflow: hidden; background: var(--phone-screen, #000); }
  .phone--sm { --w: 180px; }
}
```
**Por stack**
- HTML puro: `<link rel="stylesheet" href="/css/main.css">`; `@import` encadeado custa requisições: em produção concatene num arquivo (esbuild/lightningcss) ou escreva tudo em `main.css` com `@layer` internos.
- Vite/Astro: `import './styles/main.css'` no layout raiz; CSS de rota no próprio componente (Astro `<style>` é escopado por padrão).
- Next App Router: `globals.css` só no `app/layout.tsx`; `rota.css` no `page.tsx` da rota; CSS Modules (`*.module.css`) quando quiser escopo automático.
- Tailwind v4: `@import "tailwindcss";` + `@theme { --color-brand: ...; --breakpoint-3xl: 120rem; }` (doc 10 §5); tokens em `@theme` geram utilitários e só o usado sai no build. CSS "de efeito" (hero, anéis) em arquivo autoral dentro de `@layer components`.
- Misturar Tailwind + autoral: autoral em `@layer components` (ganha do reset, perde dos utilitários, como se quer); nunca `!important` para vencer utilitário.

**Nomenclatura (escolha uma)**
- BEM: `.card`, `.card__title`, `.card--featured`. Bom para times grandes; verboso.
- CUBE (doc 10 §4): Composition (`.stack`, `.cluster`) / Utility (`.balance`) / Block (`.card`) / Exception (`[data-variant="featured"]`). Preferível para landing.
- Estado por atributo/classe `is-*`: `.is-open`, `[aria-expanded="true"]`, `.is-scrolled`.

## Parâmetros recomendados
- Camadas: 4 a 5 (`reset, tokens, layout, components, utilities`). Mais que isso é cerimônia.
- Tokens mínimos: 7 de texto + 9 de espaço fluidos (~1 KB gz, doc 10 §2), 3-4 cores semânticas, 1 easing, 1 raio, 1 `--container-max`.
- Meta de CSS: landing estática <= 15 KB gz; com animação <= 25 KB; app <= 40 KB (doc 11 §C). Acima de ~30 KB considere CSS crítico inline (< 14 KB) (doc 11 §13).
- Breakpoints: poucos e por conteúdo; documente-os como tokens (site estudado B: 1024/768/480, doc 01; site estudado A: 900/700/480, doc 07 §2.4). `@custom-media` exige PostCSS (doc 10 §1): sem build, escreva a media query literal.

## Acessibilidade e reduced-motion
- Um único bloco global `@media (prefers-reduced-motion: reduce)` (`animation-duration:.01ms !important` etc., doc 07 §2.5) + exceções por componente. O site estudado B deixou ticker, diagrama e landing sem cobertura (doc 09): centralizar evita esquecer.
- `:focus-visible` definido uma vez na camada reset/base; componentes não removem outline sem substituto.
- Evite `direction: rtl` para inverter colunas (usado em sistemas.css, doc 09): use `order` ou `grid-template-areas`.

## Performance
- CSS é bloqueante de render: menos KB e menos requests. Site estudado A: 221 KB decodificado / 36 KB gz de CSS global (doc 06 §1).
- Utilitários repetidos custam bytes; CSS por rota evita carregar estilos de páginas não visitadas. Site estudado A, ao contrário, serve o mesmo `index-*.css` em todas as rotas (doc 06 §5).
- `content-visibility:auto` via `.cv-auto` precisa de `contain-intrinsic-size` realista (doc 03).
- `@import` de CSS em runtime encadeia downloads; use bundler.

## Armadilhas
- Duplicação: "título sem hifenização" copiado 5x e 3 mockups de celular no site estudado B (doc 09). Procure antes de copiar: `grep -rn "hyphens"`.
- Dois design systems no mesmo repo (paleta própria com prefixo vs. paleta global, doc 09): quem herda `layout.tsx` herda também preloader, cursor e `touch-action` do global. Landing separada = route group/layout próprio.
- `overflow-x:hidden` em html/body/main para "consertar" overflow: mascara o bug e quebra `position: sticky` (doc 09). Ache o elemento largo.
- `style` inline e valores mágicos (`rgba(R,G,B,.5)` hardcoded): use variável.
- Especificidade em guerra com framework (Pico/Tailwind): resolver com `@layer`, não com `!important`.
- Classes legadas mortas (site estudado A: `.hero-orb*`, `.site-nav__logo*` sem uso, doc 07 §2.2): apague; use coverage do DevTools.
- Misturar `hsl`/`oklch`/hex nos tokens (Open Props separa em arquivos, doc 10 §1).

Corrigido em 2026-10-01: acrescentado que a ordem de `@layer` declarada uma vez no CSS global vale para os demais CSS importados (medido no kit Next, 13 kB raw/3,9 kB gz) e que o exemplo de cor hardcoded não deve carregar identidade de marca (04_recursos/starter_kit/nextjs/TESTADO.md).

## Como validar/medir
- DevTools > Coverage (CSS não usado por rota); Lighthouse `unused-css-rules` e `render-blocking-insight` (doc 11 §11).
- Layers: aba Elements > Styles mostra `@layer`; teste invertendo a ordem do import.
- Detectar duplicação: `grep -rn` pela propriedade, ou ferramentas de CSS stats. Medir `gzip -c main.css | wc -c`.
- `size-limit` com `"path": "dist/assets/*.css", "limit": "20 kB"` (doc 11 §12).

## Checklist
- [ ] `@layer` declarado numa linha no topo; ordem documentada.
- [ ] Tokens em `:root`; nenhum hex/ms/px mágico em componente.
- [ ] CSS global só com tokens, reset, layout, utilitários e componentes realmente compartilhados.
- [ ] CSS exclusivo importado só na rota/seção dona.
- [ ] Zero blocos duplicados (hifenização, mockups, `scrollTo` helpers); utilitário/componente único.
- [ ] Uma convenção de nomes; prefixo por escopo quando houver landing separada.
- [ ] Um bloco global de reduced-motion; `:focus-visible` global.
- [ ] Sem `overflow-x:hidden` de tapa-buraco; sem `!important` fora do reduced-motion.
- [ ] CSS total dentro do orçamento (guia 26).

## Estudos de caso
- **Sintetica** (doc 01, 09): `globals.css` (847 linhas) com tokens `--bg-main`, espaçamento Fibonacci, easing único; CSS por rota importado no `page.tsx`; mas duplicação (hifenização 5x, 3 mockups), dois design systems (`sn-*`) e `overflow-x:hidden` em 4 níveis.
- **Web Star** (doc 07 §2): Tailwind v3 + bloco autoral no início (`site-nav`, `hero-*`, `dot-field`, lenis); tokens HSL sem `hsl()` (`hsl(var(--primary)/.16)`); CSS de seções lazy em arquivo separado (`landing-page-*.css`, 16 KB gz, doc 06 §1); 14 `@keyframes`, vários legados.
- **Tailwind v4 / Open Props** (doc 10 §1, §5): referência de camadas (`theme, base, components, utilities`) e de tokens importáveis por arquivo.

## Fontes
Docs: 01, 02 §2, 03, 06 §1/§5, 07 §2, 09, 10 §1/§4/§5/§12, 11 §12/§13/§C.
Repos: `05_terceiros/repos_ref/tailwindcss/packages/tailwindcss/index.css`, `05_terceiros/repos_ref/open-props/src`, `05_terceiros/repos_ref/modern-css-reset`, `05_terceiros/repos_ref/smolcss`.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Tipografia](../design/conceitos/05-tipografia.md) — Design gráfico
- [Alinhamento](../design/conceitos/06-alinhamento.md) — Design gráfico
- [Grid e sistemas de organização](../design/conceitos/15-grid-e-sistemas.md) — Design gráfico
- [Grade responsiva e adaptação](../design/conceitos/22-grade-responsiva.md) — Layout e composição de página
- [Sistema de design: do brandbook aos tokens](../design/conceitos/46-sistema-de-design.md) — Branding
<!-- indice:fim -->
