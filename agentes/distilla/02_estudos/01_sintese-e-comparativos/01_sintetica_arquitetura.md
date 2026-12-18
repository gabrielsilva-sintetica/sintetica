# 01 — Arquitetura de front-end do site Sintetica (resumo aprendido)

Fontes lidas: `_execucao/ARQUITETURA_FRONTEND_ANALISE.md`, `CONVERSION_PLAN.md`, `app/globals.css`
(847 linhas, inteiro), `app/layout.tsx`, `app/page.tsx`, `app/zombee/page.tsx` + `zombee.css`,
`hooks/useScrollAnimation.ts`. Referências abaixo no formato arquivo:linha.

## Stack
- Next.js 15 App Router + React 19 + TypeScript strict.
- **Zero libs de UI/animação**: sem Tailwind, CSS Modules, Framer Motion, GSAP. CSS global escrito à mão.
- **Server Components por padrão**; `'use client'` só em `Preloader`, `CustomCursor`, `Header`,
  `ScrollAnimationInit`, `PreventZoom` (decisão do `CONVERSION_PLAN.md` §2).
- Sem webfont: `--font-kinetic` é pilha de fontes de sistema (`app/globals.css:17`).

## Estrutura
```
app/            layout.tsx (chrome global) · page.tsx (monta seções) · globals.css · <rota>/page.tsx + <rota>.css
components/ui/        Preloader, CustomCursor, Header, Footer, ScrollAnimationInit, PreventZoom, BackHomeLink
components/sections/  uma seção por arquivo (Hero, Purpose, ...), subpastas por página (zombee/, sistemas/)
hooks/useScrollAnimation.ts
```
`app/layout.tsx:95-107` monta `PreventZoom → Preloader → CustomCursor → skip-link → Header → {children} → Footer`.
`app/page.tsx:13-24` = `<ScrollAnimationInit/>` + `<main id="main-content">` com 7 seções.

## Design tokens (`app/globals.css:7-30`)
- Cores: `--bg-main #000`, `--bg-surface #0A0A0C`, `--bg-card #111114`, `--text-muted #8E8E93`,
  `--accent-glow #A855F7`, `--accent-subtle #3A2354`, `--border-color rgba(255,255,255,.08)`.
- Espaçamento Fibonacci: `8 · 13 · 21 · 34 · 55 · 89 · 144` px.
- Easing único: `--easing-fluid: cubic-bezier(0.16,1,0.3,1)`.
- Tipografia fluida com `clamp()`: `.huge-title` = `clamp(2.2rem, 8vw, 7.5rem)` (`globals.css:266`).

## Por que parece leve
1. Pouco JS (First Load ~103–112 kB, segundo o documento original).
2. UM `IntersectionObserver` global (`hooks/useScrollAnimation.ts`) para `.reveal` e `.line-wrapper`;
   seção nova só adiciona classe no JSX.
3. Animações contínuas só em CSS (`@keyframes`: preloader, marquee, cursor).
4. `clamp()` em vez de breakpoints de fonte.
5. `prefers-reduced-motion` tratado (`globals.css:839-847` e no hook).
6. Container e ritmo previsíveis: `.studio-container` (1600px, `globals.css:94`), `.fold` (100vh, `:239`).

## Responsividade
Mobile-last com `max-width`: `1024px` (grids 2→1 coluna, `:775`), `768px` (esconde nav, reduz paddings,
`:782`), `480px` (`:814`). Grids intrínsecos: `repeat(auto-fit, minmax(min(100%, 300px), 1fr))`
(`:406`). Proteção contra overflow horizontal em `html/body/main/.fold` (`overflow-x:hidden`).

## Receita: adicionar uma página nova
1. `app/<rota>/page.tsx` (herda Header/Footer/Preloader/Cursor do layout), exporta `metadata`.
2. CSS exclusivo em `app/<rota>/<rota>.css`, importado só no `page.tsx` (nunca editar `globals.css`).
3. Seções em `components/sections/<rota>/*` como Server Components, reaproveitando classes
   (`.fold`, `.studio-container`, `.huge-title`, `.split-layout`, `.node-grid`, `.reveal`...).
4. Incluir `<ScrollAnimationInit/>` e usar `.reveal` / `.line-wrapper > .reveal-line`.
5. Componente reutilizável novo → `components/ui/` com estilo em `globals.css`.

## Observações próprias (não estavam no documento original)
- O viewport trava zoom (`maximumScale:1, userScalable:false`, `layout.tsx:79-87`) e há `PreventZoom`.
  Isso prejudica acessibilidade (WCAG 1.4.4); o Web Star não faz isso (ver comparativo).
- `touch-action: pan-y` global em `html/body` (`globals.css:51,61`).
- O `.reveal` fica `opacity:0` até o JS rodar; sem JS o conteúdo ficaria invisível (o Web Star usa
  pré-render para evitar isso; ver comparativo).
- `SINTETICA_SOLUTIONS-DS.md` é parcialmente aspiracional (fala de toggle claro/escuro inexistente);
  a verdade dos tokens é `globals.css`.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Fronteira cliente/servidor e modo de renderização](../../03_conhecimento/design/conceitos/37-fronteira-cliente-servidor.md) — Qualidade e performance de front-end
<!-- indice:fim -->
