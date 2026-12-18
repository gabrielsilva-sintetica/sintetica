# 02 — Análise do site Web Star Studio (https://webstar.studio/pt)

Evidências em `05_terceiros/webstar_raw/`: `index.html` (101 KB, pré-renderizado), `assets/index-BZ7os5Jo.css`
(221 KB), `assets/index-Dles-Pla.js` (577 KB, app + 457 referências a chunks lazy) e os vendors.

## 1. Stack (confirmado pelo HTML/bundles)
- **Vite + React (SPA) com pré-render por rota**. O HTML traz `<div id="root" data-ssr-route="/">` já
  preenchido e um comentário diz que `scripts/prerender-app.ts` injeta canonical, schema.org e conteúdo
  por rota no build. Resultado: conteúdo e SEO sem esperar JS; React "hidrata" depois.
- **Tailwind CSS + tokens shadcn/ui** (HSL em variáveis, classes utilitárias como `py-20 md:py-32`),
  **Radix UI** (diálogos, toasts), **lucide-react** (ícones).
- **Framer Motion** (chunk `vendor-motion`, 252 KB): `useScroll`, `whileInView`, `MotionConfig`.
- **Lenis** (scroll suave) embutido no bundle principal.
- **cobe** (globo WebGL de ~5 KB) para `JourneyGlobeSection`.
- **react-router** + **TanStack Query** + **Supabase** (backend, back-office/admin no mesmo bundle).
- **Code splitting agressivo**: bundles separados `vendor-react / query / router / ui / motion / runtime`
  com `modulepreload`, e centenas de páginas lazy (`Company-*.js`, `Contact-*.js`, `ChatWidget-*.js`,
  `CookieConsent-*.js`...). A home só carrega o que precisa.

## 2. Design tokens (`index-BZ7os5Jo.css`, bloco `:root`)
Formato shadcn: canais HSL **sem** `hsl()`, para permitir `hsl(var(--primary) / .16)` com alfa.
```
--background: 0 0% 0%        --foreground: 0 0% 100%
--card: 0 0% 4%              --muted-foreground: 0 0% 70%
--primary / --accent: 24 95% 53%   (laranja #F97015, marca)
--border: 0 0% 15%           --ring: 24 95% 53%    --radius: .5rem
--section-light-bg: 24 95% 53%     (seção "clara" é laranja cheia)
```
- Tema padrão escuro; `localStorage['wss-theme']` + script inline no `<body>` aplica a classe
  `dark/light` **antes** da pintura (evita flash). Existe botão de tema (sol/lua) e `PT/EN`.
- Fontes: **Inter** (400–900) via Google Fonts carregada sem bloquear
  (`<link rel=preload as=style>` + `media="print" onload="this.media='all'"`), Space Grotesk e DM Sans
  variáveis em partes específicas. Fallback `system-ui`.
- Easings recorrentes: `cubic-bezier(.4,0,.2,1)` (19x, padrão Tailwind), `cubic-bezier(.16,1,.3,1)` (14x,
  o mesmo `--easing-fluid` do Sintetica), `.22,1,.36,1`, `.25,.1,.25,1`.
- Tipografia fluida com `clamp()` nos componentes de hero e nav (`clamp(1.5rem,2.6vw,2.35rem)`,
  `clamp(.8rem,.93vw,1.02rem)`, `clamp(1rem,2.4vw,2.25rem)`), mais utilitários Tailwind
  responsivos (`text-2xl sm:text-3xl md:text-4xl lg:text-5xl`).

## 3. Animação — o que existe e como é feito
| Efeito | Técnica |
|---|---|
| Entrada de página | Framer Motion variants: `initial {opacity:0,y:20,filter:blur(8px)}` → `enter {…blur(0)}` 0,6 s, ease `[.25,.1,.25,1]`; saída 0,4 s. Depois da animação o código remove `filter`/`transform` (`style.filter="none"`) para não deixar camada de composição ativa. |
| Hero: campo de pontos | `<canvas>` 2D. Grade de pontos (`dotRadius 2`, `dotSpacing 20`) com posição "âncora" (`ax,ay`) e posição suavizada (`sx,sy`). Perto do cursor, cada ponto é empurrado radialmente com `bulge = (1-d/R)² × força × velocidadeDoMouse`, e volta com easing (`+= (alvo-atual)*0.1`). Brilho radial em SVG segue o cursor. |
| Hero: anéis e órbitas | 3 anéis SVG (`hero-ring--lg/md/sm`, 100/72/44 %) entram com `translateY(-100%)`→0 escalonados (`transition-delay .14/.23/.32 s`, `1.15 s`, ease fluido). Dois orbitais (`hero-orbit--l/r`) começam girados `±80deg` e giram para 0 em `2 s` com delay `1.3 s`; os nós (ícones) são posicionados em `%`/`translate:-50% -50%`. |
| Wordmark desenhado | `stroke-dashoffset` animado por `@keyframes hero-wordmark-draw`. |
| Glow de fundo | `radial-gradient(closest-side at 50% 32%, primary/.16 → 0)`, fade `1.2 s`. |
| Seção "Automação + Inteligência = Design" | Seção `height:250vh` com filho `sticky top-0 h-screen` (scroll-pinning nativo, sem lib) + SVG de círculos cujo progresso vem de `useScroll({target, offset:["start start","end start"]})` + `useTransform`. |
| Scroll suave | Lenis: `duration 1.2` (0.85 em `/lab/`), easing `min(1, 1.001 - 2^(-10t))` (expo-out), `touchMultiplier 2`, `wrapper: window`. **Desligado se `prefers-reduced-motion`**. Atributos `data-lenis-prevent` e diálogos Radix liberam o scroll nativo. Loop próprio com `requestAnimationFrame`. |
| Globo | cobe (WebGL) arrastável, em seção lazy (`JourneyGlobeSection`). |
| Marquee, blur-reveal, fade-in-up, hero-drift 1/2/3 | `@keyframes` CSS (`blur-reveal`: `opacity 0→1, blur(20px→0), translateY(20px→0)`). |
| Nav | `.site-nav` fixa, fundo `:before` com `backdrop-filter: blur(12px)` que só aparece (`opacity`) quando `.is-scrolled`. |

Notas de performance do canvas (do código): `devicePixelRatio` aplicado ao tamanho do bitmap; `resize`
com debounce de 100 ms; `IntersectionObserver` + `visibilitychange` **pausam** o `requestAnimationFrame`
quando o hero sai da tela ou a aba fica oculta; `mousemove` com `{passive:true}`; velocidade do mouse
medida por `setInterval` de 20 ms (suaviza o efeito); desativado em dispositivos sem mouse (`y&&!g`).

## 4. Performance — táticas observadas
1. **Pré-render** das rotas + `<script type=module>` + `modulepreload` dos vendors.
2. **Split de vendors** (react/router/query/ui/motion) → cache de longo prazo.
3. **Lazy de tudo que não é crítico** (chat, cookies, globo, páginas, admin).
4. **`content-visibility:auto`** via `.cv-auto{content-visibility:auto; contain-intrinsic-size:auto 600px}`
   em seções abaixo da dobra: o navegador pula layout/paint do que está fora da tela.
5. **Google Fonts não bloqueante** + `preconnect` + `dns-prefetch` para o Supabase.
6. **Consent Mode v2 padrão "negado"** e GTM/gtag **só carregam após consentimento** (script inline
   `__wssLoadGoogleTags`). Reduz JS de terceiros e é boa prática LGPD/GDPR.
7. Tema aplicado por script inline antes da pintura (sem FOUC).
8. Remoção de `filter`/`transform` após animações (evita camadas de composição presas).
9. Pausar animações fora da viewport / aba oculta.

## 5. Responsividade
- Breakpoints (contagem no CSS): `640`, `768`, `1024`, `1280`, `1400`, `1536` (min-width do Tailwind) +
  customizados `max-width: 1199, 900, 767, 700, 480, 380`.
- Nav: em telas estreitas esconde os links e o logo, mostra botão "Menu" com ícone de duas barras que
  vira "X" (`aria-expanded`), mantém o botão "Contato" como pílula; alvos de toque mínimo `2.75rem`.
- Larguras fluidas: `width:min(calc(100% - 4rem), 82rem)`; no mobile `calc(100% - 2rem)`.
- Em `max-width:767px` inputs recebem `font-size:16px !important` (evita zoom automático do iOS **sem**
  bloquear o zoom do usuário).
- Hero: elementos decorativos (`.hero-orbit,.hero-orbs{display:none}`) são **escondidos** em telas
  pequenas; nos casos `is-static` (reduced-motion ou mobile) a animação é substituída por estado final.
- Impressão: bloco `@media print` próprio.
- Viewport: `width=device-width, initial-scale=1, viewport-fit=cover` — **sem** travar zoom.

## 6. Acessibilidade e SEO
- `skip-to-content`, `aria-label` em nav/seções, `aria-expanded` no menu, `aria-hidden` em decoração,
  `aria-live` em toasts (Radix).
- `prefers-reduced-motion`: 5 blocos dedicados (hero, wordmark, botões, regra global
  `animation-duration:.01ms !important`) + Lenis desligado.
- Seções com `aria-labelledby`; headings reais (`h1` único: "Software, IA e Automação.").
- SEO: `<title>`/description, Open Graph, Twitter, `canonical`, `hreflang pt-BR/x-default`,
  JSON-LD `@graph` (Organization + WebSite + Person + OfferCatalog), `sitemap.xml` (114 KB),
  `robots.txt`, `manifest.webmanifest`, ícones em vários tamanhos.
- Dois `theme-color` por `prefers-color-scheme`.

## 7. Estrutura da home (ordem real das seções no HTML)
Hero (`min-h-screen`) → seção sticky 250vh → globo (`.journey--globe`) → "Seis atos. Uma engenharia."
(`.disciplines-outline`) → `#work` (`.section-light`, fundo laranja) → bloco de texto grande →
`#about` → `#expertise` → `#insights` → `#faq`. Alternância escuro/laranja/escuro cria ritmo visual.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Animação e transição](../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md) — Design gráfico
- [Benchmarking e repertório](../../03_conhecimento/design/conceitos/62-benchmarking-e-repertorio.md) — Processo (transversal)
<!-- indice:fim -->
