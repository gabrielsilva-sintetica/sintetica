# 07 — Web Star Studio: código em profundidade (home `/pt`)

Material analisado, tudo local em `05_terceiros/webstar_raw/`: `index.html` (101 KB, pré-renderizado, `data-ssr-route="/"`),
`assets/index-BZ7os5Jo.css` (221 KB), `assets/index-Dles-Pla.js` (577 KB, bundle principal), os 6 `vendor-*.js`,
`sitemap.xml`, `robots.txt`, `manifest.webmanifest`.

Convenções: **[FATO]** = lido no arquivo (com trecho/classe como evidência). **[INFERÊNCIA]** = dedução minha.
**[LACUNA]** = a informação existe, mas em arquivo que NÃO está em `05_terceiros/webstar_raw/`.
Mapeamento de nomes minificados: eu identifiquei pelo uso (ex.: `Rd` = `useScroll`, `Pd` = `useTransform`).

---

## 0. Limite importante: o que NÃO está no material local

O `index-Dles-Pla.js` carrega **111 chunks lazy** via `import()`; só o principal está local. Para a home, estão **fora**:

| Chunk lazy (nome em `__vite__mapDeps`) | O que contém | Impacto neste estudo |
|---|---|---|
| `VennDiagramSection-uTQaKrXR.js` | seção sticky "Automação + Inteligência = Design" | faixas de `useScroll/useTransform`: **[LACUNA]** |
| `JourneyGlobeSection-eLVfJgnW.js` + `cobe-globe-CwmYYPdO.js` | globo | opções do cobe (dark, mapBrightness, phi/theta, velocidade): **[LACUNA]** |
| `DeferredBrickSystems-DW91nV7p.js` | "Seis atos. Uma engenharia." | lógica da animação por ato: **[LACUNA]** |
| `InsightsSection-C8Mqp13w.js`, `FaqSection-CClOzEwm.js`, `faqs-*.js` | interatividade de Insights/FAQ | só o HTML estático é conhecido |
| `ChatWidget-DCbF9t1K.js`, `CookieConsent-ChRZk-05.js` | UI do chat (Orla) e do banner | só o código de consentimento do bundle principal é conhecido |
| `JourneyGlobeSection-D5hF-GKb.css`, `landing-page-g1HDVVi7.css` | CSS de `journey*`, `disciplines-outline*`, `insights*`, `faq*` | regras desses componentes: **[LACUNA]** |

Prova de que o CSS desses componentes não está no CSS principal: `grep` por `journey`, `disciplines-outline`,
`insights__`, `faq__`, `cobe` em `index-BZ7os5Jo.css` retorna **0** ocorrências; e o `mapDeps` lista os dois `.css` acima
como dependências dos chunks `JourneyGlobeSection` (índices 9 e 10) e `DeferredBrickSystems` (índice 10).
**[INFERÊNCIA]** `landing-page-*.css` é compartilhado por Journey, Bricks, Insights e FAQ (as classes só aparecem lá).

Para fechar as lacunas basta baixar esses 7 arquivos de `https://webstar.studio/assets/<nome>` (não baixei: o escopo
pedido era só o material local). Dados de comportamento medido ao vivo desses trechos estão em
`06_webstar_runtime_medido.md` (citados abaixo como "06").

---

## 1. Mapa da home (`index.html`)

### 1.1 `<head>` (ordem real)

1. `meta charset`, 2× `google-site-verification`, `viewport` (`viewport-fit=cover`), 2× `theme-color` (`#000000` com
   `prefers-color-scheme: dark`, `#ffffff` com `light`), metas `apple-mobile-web-app-*` / `mobile-web-app-capable`.
2. Favicons 48/32/16/96 + `.ico` + `apple-touch-icon`, `manifest.webmanifest`.
3. `title` "Web Star Studio | Software, Sites e IA para Empresas", `description`, `author`, `robots: index, follow`.
4. Open Graph (`og:type/site_name/url/image 1672x941/locale pt_BR`) e Twitter (`summary_large_image`).
5. Script inline **Google Consent Mode v2** (`gtag('consent','default', {... 'denied', wait_for_update: 500})`) e o loader
   `window.__wssLoadGoogleTags` (só injeta GTM `GTM-TGSBV9BV` e gtag `G-RTEV5H2GBF`/`AW-16745760628` depois de consentimento;
   visitante recorrente com `localStorage['cookie-consent:v1']` válido carrega as tags sem esperar hidratação).
6. `preconnect` fonts.googleapis/gstatic, `dns-prefetch` do Supabase (`hsibfvpcctrgkdpaojho.supabase.co`),
   CSS do Google Fonts (Inter 300–900) com o truque `media="print" onload="this.media='all'"`.
7. `script type=module` `index-Dles-Pla.js` + **6 `modulepreload`** (runtime, react, query, router, ui, motion) +
   `stylesheet` `index-BZ7os5Jo.css` (CSS bloqueante e único no head).
8. `canonical` `https://webstar.studio/`, `hreflang` `pt-BR` e `x-default` (ambos = home), **1** bloco JSON-LD `@graph`
   (`Organization` + `WebSite` + `Person`; sem FAQPage/BreadcrumbList na home estática).
9. `<script defer src="/~flock.js" data-proxy-url="/~api/analytics">` (script de plataforma/hospedagem).

Fim do `<body>`: script inline que, se `data-ssr-route` ≠ `location.pathname` (fallback de hospedagem servindo a home
em URL privada/dinâmica), faz `root.replaceChildren()` e injeta `robots/googlebot: noindex, nofollow, noarchive`
removendo canonical/hreflang/og:url. **[FATO]** (comentário no próprio script).

### 1.2 `<body>` — dentro de `#root` (nesta ordem)

| # | Elemento | Classes principais | Conteúdo / atributos |
|---|---|---|---|
| 0 | `<script>` de tema | — | `!function(){var k="wss-theme",d="dark",s=true;var t=localStorage.getItem(k)\|\|d; if(s&&t==='system')…; html.classList.add(t); html.style.colorScheme=t}()` — roda antes da hidratação (anti-flash) |
| 1 | `<div role="region" aria-label="Notifications (F8)">` com `<ol class="fixed top-0 z-[100] … sm:bottom-0 sm:right-0 …">` | Toaster (Radix Toast) | vazio |
| 2 | `<section aria-label="Notifications alt+T" aria-live="polite" aria-relevant="additions text" aria-atomic="false">` | Sonner | vazio |
| 3 | `<a href="#main-content" class="skip-to-content">Skip to content</a>` | `.skip-to-content` | skip-link em inglês mesmo na página PT (texto fixo no JS: `children:"Skip to content"`) |
| 4 | `<div style="opacity:0;filter:blur(8px);transform:translateY(20px)">` | wrapper `PageTransition` (`se`) | **estado inicial da transição** gravado no HTML estático |
| 5 | `<div class="min-h-screen bg-background">` | | raiz da página |
| 6 | `<nav aria-label="Main navigation" class="site-nav font-mono">` | `site-nav__links`, `site-nav__menu-toggle`, `site-nav__tools` | links: `/` Início (`is-active`), `/company` Quem Somos, `/solucoes` Serviços, `/portfolio` Portfólio, `/orcamento` Orçamento, `/insights` Blog; botão Menu `aria-expanded="false"`; PT/EN (`site-nav__lang is-current`, `aria-label="Português"/"English"`); botão de tema (`site-nav__theme`, `aria-label="Ativar tema claro"`); `a.site-nav__contact` → `/contact` |
| 7 | `<main id="main-content">` | | alvo do skip-link |

Dentro de `<main>`, **na ordem do DOM** (e do JSX `_x`: `Ew`, Venn, Journey, Bricks, Portfolio, `Rw`, `sx`, Services, DiagnosticoCta, Insights, Faq, Footer `od`):

| # | Seção | Wrapper / classes | Conteúdo (texto real) | Atributos relevantes |
|---|---|---|---|---|
| A | **Hero** | `<section class="relative min-h-screen flex flex-col justify-center items-center bg-background pt-20 pb-16 overflow-hidden">` | `.hero-backdrop` (`__dots` com `<canvas class="dot-field__canvas">` + `<svg class="dot-field__glow">`; `__glow`; `__rings` com `.hero-ring--lg/md/sm`, cada um um `<svg viewBox="0 0 100 100"><circle r="49.6">`); `.hero-orbs` com 4 `.hero-orbit` (`--l`,`--l`,`--r`,`--r`) contendo `a.hero-node--app/dev/design/ai`; `.hero-lab__content` (`style="opacity:0;transform:scale(0.96)"`): `p.hero-lab__eyebrow` "Consultoria • Desenvolvimento • Implementação", `svg.hero-lab__logo` (`role="img" aria-label="Web Star Studio"`, **20** `path.hero-wordmark__stroke` com `animation-delay` 0s→1.44s), `h1.hero-lab__title` "Software, IA e Automação.", `p.hero-lab__intro`, `.hero-lab__actions` com `button.hero-lab__primary` "Falar Com Especialista" e `a.hero-lab__secondary` "Ver Cases e Projetos"; `button aria-label="Deslize para baixo"` (`style="opacity:0"`) | `data-track`: `hero-orb-app` (`/software-house`), `hero-orb-dev` (`/software-house`), `hero-orb-design` (`/web-design`), `hero-orb-ai` (`/consultoria-em-ia`), `hero-cta` (botão → diálogo de lead), `hero-portfolio` (`/portfolio`). `aria-hidden="true"` em backdrop, dots, glow, anéis. Nós têm `aria-label` próprio. Só aqui existe `h1` (1 no documento) |
| B | **Seção sticky (Venn)** | `<div class="cv-auto"><section class="relative bg-background" style="height:250vh">` → `<div class="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center" style="opacity:1">` | `div.relative.w-full.max-w-[900px].scale-[1.15].sm:scale-100` com `style="aspect-ratio:900/600"`; `<svg viewBox="0 0 900 600" role="img" aria-label="Automação + Inteligência = Design" style="transform:scale(0.85)">` com 2 `<circle>` (cx 320 / 580, cy 300, r 220, `class="stroke-primary/40"`, `opacity="0"`, `pathLength="1"`, `stroke-dasharray="0px 1px"`); glow `120×120px` `filter:blur(40px)` `opacity:0`; 3 `<span>` "Automação" (`left:19.67%`), "Design" (`left:50%`, maior), "Inteligência" (`right:19.67%`), todos `opacity:0;filter:blur(12px)`; `<p>` "Deslize para baixo ↓" `opacity:0` | `cv-auto` (1º uso); `height:250vh` inline; `role="img"` no SVG |
| C | **Journey / Globo** | `<div class="lab-lp journey-home" id="journey"><section class="journey journey--globe" aria-label="Inovação internacional associada à Web Star Studio em globo interativo"><div class="container journey__inner">` | `.journey-globe` → `.journey-globe__visual` (2 órbitas decorativas `.journey-globe__orbit--outer/--inner` `aria-hidden`; `div.relative.aspect-square.journey-globe__canvas role="img" aria-label="Globo interativo mostrando…"` com `<canvas aria-hidden style="width:100%;height:100%;cursor:grab;opacity:0;transition:opacity 1.2s ease;border-radius:50%;touch-action:pan-y">` e **8** `.cobe-globe__label` (Brasil, Portugal, Espanha, Irlanda, Reino Unido, EUA, Canadá, EAU)); `.journey-globe__statement`: `h2` "Inovação / Sem Fronteiras.", `p` "Trajetória profissional iniciada em 2011, operação empresarial constituída na Irlanda em 2020 e sede atual em Recife.", `a` "Conheça nossa trajetória" → `/company`; `.journey__footer`: `.journey__metrics aria-label="Credenciais da Web Star Studio"` (100s projetos entregues / 8 países / 04 Disciplinas Integradas, cada um `style="opacity:0;transform:translateY(18px)"`) e `a.journey__cta` "Ver trajetória completa" | `data-track="journey-globe-trajetoria"`, `"clients-cta-journey"` (ambos → `/company`). Rótulos dos marcadores usam **CSS anchor positioning**: `position-anchor:--cobe-br; bottom:anchor(top); left:anchor(center); opacity:var(--cobe-visible-br,0)` |
| D | **Bricks "Seis atos"** | `<div class="brick-systems-deferred"><section class="disciplines-outline" aria-labelledby="brick-systems-title"><div class="container">` | `p.disciplines-outline__eyebrow` "O que construímos"; `h2#brick-systems-title` "Seis atos. Uma engenharia."; `ol.disciplines-outline__list` com 6 `li`: `M` Antes de construir (→ `/diagnostico`), `01` Consultoria em IA e automação (`/consultoria-em-ia`), `02` Desenvolvimento de software (`/software-house`), `03` Web design e UI/UX (`/web-design`), `04` Desenvolvimento de apps (`/solucoes`), `05` Isso é ser Webstar. (`/company`). Cada `li`: `p.disciplines-outline__label` (`<span aria-hidden>` com o número), `h3`, `p.disciplines-outline__description`, `a.disciplines-outline__link` | **[FATO]** o HTML estático é uma **lista de texto crawlável** (versão "outline"); o wrapper se chama `brick-systems-deferred`. Medição ao vivo (06): depois de montar vira `brick-systems__canvas` de ~6678 px |
| E | **Portfólio em destaque** `#work` | `<div class="cv-auto"><section id="work" class="py-32 section-light">` | `p` "Projetos em Destaque", `h2` "Expandindo os limites da possibilidade."; grid `md:grid-cols-3` com **3 skeletons** `animate-pulse` (`aspect-[4/5] bg-muted`) — os cards reais vêm de `PortfolioSection` + Supabase; botão "Explorar Portfolio" → `/portfolio` | `cv-auto`; seção `section-light` (fundo laranja, ver §2) |
| F | **Marquee de clientes** | `<section class="py-20 md:py-32 border-t border-border overflow-hidden">` | 3 faixas `div.flex.animate-[marquee_…]`: R1 `10s` (<640) / `35s` (≥640) normal; R2 `12s`/`40s` **reverse**; R3 `11s`/`38s`; máscaras laterais `w-24 bg-gradient-to-r from-background to-transparent`. Cada lista é **duplicada** (`[...e,...e]`) para o loop `translate(-50%)`. 9 + 10 + 9 nomes; 4 deles apontam para `/portfolio/<slug>` (Dr. Dimas Antunes, Dra. Mirela Albuquerque, Dr. Adilis da Fonte, Fox Delivery), os demais `<a target=_blank rel="noopener noreferrer">` (**55** links externos `_blank` na página, todos com `noopener noreferrer`) | sem `aria-hidden` nas cópias duplicadas (**[INFERÊNCIA]** leitor de tela lê cada nome 2×) |
| G | **Sobre** `#about` | `<section id="about" class="py-20 md:py-32 border-t border-border overflow-hidden">` | `p.sr-only` com o parágrafo institucional (CNPJ/histórico: Recife, aberta em 16/10/2024, Client Hall Systems Limited Dublin 2020); eyebrow "Sobre a Web Star Studio"; grid `lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]`; 2 `h2` ("Arquitetos de Ecossistemas Digitais." e "Trajetória desde 2011…") com **máscara de linha** (`span display:block;overflow:hidden;padding-bottom:.1em;margin-bottom:-.1em` > `span …translateY(120%) rotate(2deg)`); 5 parágrafos; link "Conheça nossa Expertise" → `/orcamento`; **carrossel** `div role="region" aria-roledescription="carousel" aria-label="Projetos desenvolvidos pela Web Star Studio"` (`aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3]`) com `<img … width=1920 height=1103 loading="eager" decoding="async">` (Plannifier), legenda, botões `aria-label="Projeto anterior"/"Próximo projeto"` e 8 botões-tracinho `aria-label="Ver projeto X"` com `aria-current` | `data-track="about-cta"`. Revelações inline: `opacity:0;filter:blur(4px);transform:translateY(40px)` (×11 no HTML) |
| H | **Serviços** `#expertise` | `<div class="cv-auto"><section id="expertise" class="py-20 md:py-32 bg-[hsl(var(--section-dark))]">` | "O Que Construímos", `h3` "Nossas Soluções", `p`; coluna esquerda `lg:sticky lg:top-32 lg:self-start`; lista com 5 linhas (`h-px bg-border origin-left` com `transform:scaleX(0)` = linha que se desenha): CONSULTORIA EM IA & AUTOMAÇÃO, DESENVOLVIMENTO DE SOFTWARE, WEB DESIGN & UI/UX, DESENVOLVIMENTO DE APPS (→ `/orcamento`), SEO, AEO & GEO (→ `/diagnostico`); botão "✦ Dúvidas? Pergunte a Orla" | `data-track="services-item"` ×5, `"services-chat-cta"` (abre o chat Orla) |
| I | **CTA Diagnóstico** | `<div class="cv-auto container mx-auto px-5 sm:px-6 max-w-6xl py-16 sm:py-24">` → `div.relative.overflow-hidden.rounded-2xl.border.border-primary/30.bg-primary/5.p-8.sm:p-12.text-center` | "Diagnóstico gratuito", `h2` "Como sua empresa aparece no Google e nas IAs?", parágrafo do "Raio-X Digital" (scores 0–100), 3 chips (Site e buscas / Respostas de IA / Concorrentes), botão "Fazer diagnóstico gratuito" → `/diagnostico`, "Gratuito. Resultado em minutos, sem compromisso." | `data-track="diagnostico-cta-home"`; `cv-auto` aplicado **no mesmo elemento** do container (no JSX é `<div className="cv-auto container …"><DiagnosticoCta source="home"/>`) |
| J | **Insights** `#insights` | `<div class="cv-auto"><section id="insights" class="insights" aria-labelledby="insights-title">` | `div.insights__grid[aria-hidden]` (grade decorativa); `header.insights__header` (eyebrow "Perspectivas Webstar", `h2#insights-title` "Últimos insights.", `.insights__intro` + `a` "Explorar insights ↗"); `.insights__content` = `div.insights__list aria-label="Insights recentes"` com 5 `a.insights__item` (`data-active="true"` só o 1º; `__item-code` 01–05, `__item-meta`, `<strong>` título, `__item-arrow ↗`) + `figure.insights__preview` com 5 `img.insights__preview-image` (`data-active`, `alt=""`, `aria-hidden`, `width=800 height=512 loading="lazy" decoding="async"`), `__preview-shade`, `__preview-mark` "WS / INSIGHT", `__preview-index` "01 / 05" e `figcaption` | `data-track="insights-cta"`. Troca de preview = `data-active` (**[INFERÊNCIA]** no hover/foco do item; lógica no chunk lazy) |
| K | **FAQ** `#faq` | `<div class="cv-auto"><section id="faq" class="faq" aria-labelledby="faq-title">` | `div.faq__grid[aria-hidden]`; `header.faq__header` ("FAQ · Webstar", `h2#faq-title` "Perguntas frequentes.", intro, `a` "Falar com especialista ↗"); `div.faq__list` com **12** `article.faq__item[data-open]` (só o 1º `true`): `h3 > button#faq-question-NN[aria-expanded][aria-controls=faq-answer-NN]` (`span.faq__number`, `span.faq__question`, `span.faq__toggle > i,i`) e `div#faq-answer-NN.faq__answer[role=region][aria-labelledby][aria-hidden]` > `div > p` | `data-track="faq-cta-specialist"` (→ `/contact`). **Todas as 12 respostas estão no DOM** (crawláveis), com `aria-hidden` nas fechadas |
| L | **Footer** | `<footer class="border-t border-border">` | logo `img /assets/logo-white-*.png` (`width=267 height=80 loading="lazy"`, `style="filter:none"`, `transition-[filter]`), botão "Falar Com Especialista" (`footer-cta`), 3 `h2` ("Sistemas que pensam. / Design que comunica. / Resultados que persistem."), colunas de links (`/`, `/portfolio`, `/company`, `/solucoes`, `/contact`, `/diagnostico`, `/orcamento`, `/insights`, `/compliance`, `/sitemap`), endereço (Praça do Derby, 149, Recife), telefone, 2 e-mails `mailto:` (`footer-email`, `footer-email-comercial`), `nav aria-label="Serviços"` (7 links SEO: `/consultoria-em-ia`, `/automacao-ia`, `/implementacao-ia`, `/software-house`, `/web-design`, `/web-design-recife`, `/consultoria-ia-recife`), texto "BRT" (relógio), 7 ícones sociais (`aria-label="Instagram — opens in new tab"` etc., em **inglês**), copyright "© 2026 … CNPJ 57.717.768/0001-06", `/privacy` | rótulos acessíveis sociais em EN dentro de página PT (**[FATO]**) |

### 1.3 Inventário de `.cv-auto` (content-visibility)

`.cv-auto{content-visibility:auto;contain-intrinsic-size:auto 600px}` (CSS principal). Usos no HTML: **6** — B (sticky/Venn),
E (Portfólio), H (Serviços), I (CTA Diagnóstico, junto com container), J (Insights), K (FAQ).
**Não** usam: Hero, Journey, Bricks, Marquee, Sobre, Footer. No JS: `c.jsx("div",{className:"cv-auto",children:c.jsx(gx,{})})`.
**[INFERÊNCIA]** a seção B tem altura real `250vh` (≈2250 px a 900 de viewport) e o placeholder é 600 px: o `auto` do
`contain-intrinsic-size` memoriza o tamanho depois da 1ª renderização, mas antes disso a altura do documento muda (06 mediu
`scrollHeight` oscilando 3470→11337→16832→16323).

### 1.4 Estilos inline relevantes (contagem no HTML)

| Inline | Qtd | Função |
|---|---|---|
| `opacity:0;filter:blur(4px);transform:translateY(40px)` | 11 | estado inicial dos reveals (`Ze`, direction `up`) |
| `transform:scaleX(0)` | 6 | linhas `h-px origin-left` que se desenham |
| `opacity:0;transform:translateY(16px)` / `(18px)` | 5 / 3 | itens de lista / métricas |
| `display:block;opacity:0;transform:translateY(120%) rotate(2deg)` | 2 | revelação de título por máscara de linha |
| `height:250vh` | 1 | seção sticky (B) |
| `aspect-ratio:900/600` | 1 | caixa do Venn (reserva espaço, evita CLS) |
| `opacity:0;filter:blur(8px);transform:translateY(20px)` | 1 | `PageTransition` inicial (envolve a página inteira) |
| `opacity:0;transform:scale(0.96)` | 1 | `.hero-lab__content` |
| `animation-delay:Xs` nos 20 `path.hero-wordmark__stroke` | 20 | cascata do wordmark (0 … 1.44 s) |
| `left/top: %` nos 4 `.hero-node` | 4 | posição polar (ver §3.4) |
| `position-anchor:--cobe-XX …` | 8 | rótulos do globo |
| `width:100%;height:100%;cursor:grab;opacity:0;transition:opacity 1.2s ease;border-radius:50%;touch-action:pan-y` | 1 | canvas do globo |

**[INFERÊNCIA importante]** como o wrapper da página (`PageTransition`) sai do servidor com `opacity:0`, o HTML estático
só fica visível depois que o JS hidratar e animar (evidência: o `style` inline no wrapper). Conteúdo textual continua no
DOM para crawlers, mas o pintar visível depende de JS.

### 1.5 `data-track` e ARIA (inventário)

`data-track` (21 elementos): `hero-orb-app/dev/design/ai`, `hero-cta`, `hero-portfolio`, `journey-globe-trajetoria`,
`clients-cta-journey`, `about-cta`, `services-item`×5, `services-chat-cta`, `diagnostico-cta-home`, `insights-cta`,
`faq-cta-specialist`, `footer-cta`, `footer-email`, `footer-email-comercial`. Consumo: um listener global
`document.addEventListener("click", …, {passive:true})` (função `iy`) faz `e.target.closest("[data-track]")` e envia
`cta_click {cta, text(≤100), path, device}` ao `dataLayer` (só com consentimento de analytics) e ao endpoint próprio (`analytics-ingest`).
Outros `data-*`: `data-open` (12 FAQ), `data-active` (10: 5 itens + 5 imagens de insights).

ARIA (contagens): `aria-hidden="true"` ×97; `aria-expanded="false"` ×12 (11 botões de FAQ fechados + botão Menu; o 1º item da FAQ tem `true`); `aria-current` ×7 (+1 `true`
nos dots do carrossel); `aria-labelledby` ×15 (sections `brick-systems-title`, `insights-title`, `faq-title` + 12 respostas);
`aria-live="polite"` (Sonner); `role="img"` ×3 (wordmark, Venn, globo); `role="region"` ×14 (12 respostas FAQ + carrossel + toast);
`aria-roledescription="carousel"`; `aria-label` em nav principal, nav de serviços, nós do hero, botão de scroll, tema, idiomas, sociais, dots.

---

## 2. CSS (`index-BZ7os5Jo.css`)

Arquivo = Tailwind v3 (utilitários + `--tw-*`) + bloco autoral no início (`site-nav`, `hero-*`, `dot-field`, lenis) + extras.
Parseei o arquivo em 2846 regras de 1º nível/aninhadas: **14 `@keyframes`**, 1 `@page`, `@media` listados em §2.4.

### 2.1 Tokens e base (FATO)

- `:root` = tema **escuro** (padrão): `--background:0 0% 0%`, `--foreground:0 0% 100%`, `--primary:24 95% 53%` (laranja ≈ #F97015), `--muted-foreground:0 0% 70%`,
  `--border:0 0% 15%`, `--radius:.5rem`, `--section-light-bg:24 95% 53%` (seção "light" é laranja), `--section-dark:0 0% 7%`.
  `.light` troca para `--background:0 0% 98%`, `--foreground:0 0% 7%`, `--border:0 0% 85%`, `--section-dark:0 0% 95%` (mesmo `--primary`).
- `html{font-family:Inter,system-ui,-apple-system,sans-serif; line-height:1.5}` + `html{scroll-behavior:auto}`; `.font-mono` = pilha de sistema (`ui-monospace,SFMono-Regular,Menlo,…`); **0** `@font-face` (Inter só via Google Fonts).
- `body:after{content:"";position:fixed;inset:0;z-index:9999;pointer-events:none;opacity:.03;contain:strict;background-image:url("data:image/svg+xml,…feTurbulence baseFrequency='0.9' numOctaves='4'…")}` — **ruído/grão** sobre tudo.
- `.container{width:100%;margin-inline:auto;padding-inline:2rem}` + `max-width:1400px` ≥1400px.
- `html.theme-transition, html.theme-transition *, *:before, *:after{transition:background-color .4s ease,color .3s ease,border-color .3s ease,box-shadow .3s ease,fill .3s ease,stroke .3s ease,filter .3s ease!important;transition-delay:0s!important}` (classe posta por 450 ms ao trocar tema).
- `.sr-only` padrão; `.skip-to-content{position:fixed;top:-100%;left:50%;transform:translate(-50%);z-index:99999;padding:.75rem 1.5rem;background:hsl(var(--primary));border-radius:0 0 .5rem .5rem;transition:top .2s ease}` e `:focus{top:0;outline:2px solid hsl(var(--ring));outline-offset:2px}`.
- `.cv-auto{content-visibility:auto;contain-intrinsic-size:auto 600px}`.
- `.section-light{background:hsl(var(--section-light-bg));color:hsl(var(--section-light-fg))}` + overrides: dentro dela `h1,h2,.text-primary` e hovers de primary viram `#fff`; `.bg-[hsl(var(--section-light-fg))]` vira `#0a0a0a!important`.
- Lenis (CSS oficial embutido): `html.lenis,html.lenis body{height:auto}`, `.lenis.lenis-stopped{overflow:clip}`, `[data-lenis-prevent*]{overscroll-behavior:contain}`, `.lenis.lenis-smooth iframe{pointer-events:none}`.
- Animações utilitárias: `.animate-marquee{30s linear infinite}`, `.animate-fade-in-up{.8s ease-out forwards}`, `.animate-blur-reveal{1.2s cubic-bezier(.25,.1,.25,1) forwards; will-change:filter,opacity,transform}`, `.animate-blur-reveal-subtle{.8s ease-out forwards}`, `.animate-pulse{2s cubic-bezier(.4,0,.6,1) infinite}`, `.animate-spin{1s linear infinite}`; marquee arbitrário `animate-[marquee_10s_linear_infinite]` etc. (10/11/12/18/22 s base; 35/38/40/45/55 s a partir de `sm`).

### 2.2 Componentes autorais presentes neste CSS

#### `.site-nav*` (42 regras)
- Barra: `position:fixed;z-index:70;inset:0 0 auto;display:flex;width:min(calc(100% - 4rem),82rem);min-height:5.25rem;margin-inline:auto;justify-content:space-between;color:hsl(var(--foreground)/.56);font-size:.61rem;letter-spacing:.18em;text-transform:uppercase`.
- Fundo vidro: `.site-nav:before{content:"";position:fixed;z-index:-1;height:5.25rem;background:hsl(var(--background)/.92);backdrop-filter:blur(12px);border-bottom:1px solid hsl(var(--border));opacity:0;transition:opacity .26s ease;pointer-events:none}` e `.site-nav.is-scrolled:before{opacity:1}` (classe aplicada pelo JS quando `scrollY>50` ou menu aberto).
- `.site-nav__links,.site-nav__tools{display:flex;align-items:center;gap:clamp(1rem,2.4vw,2.25rem)}`; hover/ativo: `color:hsl(var(--foreground))`; contato: `color:hsl(var(--primary))`; separador `i{width:1px;height:.85rem}`; `a{transition:color .2s ease}`.
- **`@media (max-width:900px)`** (≈23 regras): `.site-nav{width:calc(100% - 2rem);min-height:4.25rem}`; esconde `__links` e `__logo`; mostra `__menu-toggle` (`min-width:4.75rem;min-height:2.75rem`) com ícone de 2 barras `b` (`top:.15rem`/`.55rem`; `[aria-expanded=true]` → `top:.35rem` + `rotate(±45deg)`, `transition: top .22s ease, transform .22s ease`); `__tools>.site-nav__lang,>i,>.site-nav__theme{display:none}`; `a.site-nav__contact` vira pílula (`border:1px solid hsl(var(--primary)/.46);border-radius:999px;min-height:2.75rem`); `.site-nav__mobile-menu{position:absolute;top:calc(100% - .25rem);display:grid;border-radius:1rem;background:hsl(var(--background)/.98);box-shadow:0 2rem 5rem #00000080;transform-origin:top}`; itens `grid-template-columns:2rem 1fr;min-height:3.55rem;font-size:1.05rem`; `__mobile-footer`, `__mobile-social`.
- **`@media (max-width:380px)`**: `padding-inline:.72rem` e `.site-nav__mobile-menu{padding-inline:.8rem}`.
- `.site-nav__logo*` está no CSS mas **não existe no HTML nem no JS principal** (0 ocorrências) — **[INFERÊNCIA]** código legado.

#### `.hero-backdrop*`, `.hero-orbs`, `.hero-ring*`, `.hero-orbit*`, `.hero-node*`
- `.hero-backdrop{--node-lit:color-mix(in oklab,hsl(var(--primary)),white 14%);--node-mid:hsl(var(--primary));--node-deep:color-mix(in oklab,hsl(var(--primary)),black 24%);position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}`.
- `__dots{mask-image:radial-gradient(ellipse 66% 58% at 50% 30%,black 12%,transparent 74%);opacity:0;transition:opacity 1s cubic-bezier(.16,1,.3,1)}` → `.is-ready` ⇒ `opacity:1`.
- `__glow{background-image:radial-gradient(closest-side at 50% 32%,hsl(var(--primary)/.16) 18%,hsl(var(--primary)/0));opacity:0;transition:opacity 1.2s ease .36s}`.
- `__rings` e `.hero-orbs`: `position:absolute;left:50%;bottom:11%;width:min(1100px,142vmin,72vw);aspect-ratio:1;translate:-50% 0` (orbs: `z-index:20;pointer-events:none`).
- `.hero-ring{opacity:0;transform:translateY(-100%);transition:transform 1.15s cubic-bezier(.16,1,.3,1),opacity .9s cubic-bezier(.16,1,.3,1)}`; `--lg{width:100%;transition-delay:.14s}`, `--md{width:72%;.23s}` (stroke `.085`), `--sm{width:44%;.32s}` (stroke `.07`); `circle{fill:none;stroke:hsl(var(--foreground)/.1);vector-effect:non-scaling-stroke}`; `.is-ready .hero-ring{opacity:1;transform:translateY(0)}`.
- `.hero-orbit{transition:transform 2s cubic-bezier(.16,1,.3,1) 1.3s}` com `--l{transform:rotate(80deg)}`, `--r{transform:rotate(-80deg)}` → `.is-ready` ⇒ `rotate(0)` (entram girando e assentam).
- `.hero-node{position:absolute;translate:-50% -50%;z-index:2;pointer-events:auto}`; `__icon{56×56px;border-radius:999px;background-image:linear-gradient(140deg,var(--node-lit) 0%,var(--node-mid) 50%,var(--node-deep) 100%);box-shadow:0 .5px 2px #0003,0 6px 18px hsl(var(--primary)/.28),inset 0 0 0 1px #ffffff1a;opacity:0;transition:opacity .9s cubic-bezier(.16,1,.3,1) .9s,transform .3s …,box-shadow .3s …}`; hover/focus-visible: `transform:scale(1.08)` + sombra maior e anel `0 0 0 6px hsl(var(--primary)/.12)`; `:focus-visible{outline:2px solid hsl(var(--primary));outline-offset:4px}`.
- `__label{position:absolute;bottom:108%;padding:6px 12px;border-radius:999px;background:hsl(var(--foreground));color:hsl(var(--background));font-size:10px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;opacity:0;transition:opacity .9s … 1.8s,translate .9s … 1.8s}` + setinha `:after` (`--l` `right:78%;translate:-14px -14px`; `--r` `left:78%;translate:14px -14px`).
- **`@media (max-width:1199px)`**: `.hero-orbit,.hero-orbs{display:none}` (nós só em ≥1200px). (06 não achou a regra; está aqui.)
- **`@media (max-width:900px)`**: `.hero-backdrop__rings,.hero-orbs{width:min(860px,168vmin);bottom:11%}`; **`(max-width:700px)`**: `bottom:14%`, `.hero-ring{transform:scale(.94)}` → `.is-ready` `scale(1)`.
- Estáticos: `.hero-backdrop.is-static …{transition:none;opacity:1;transform:none}`, `.hero-orbs.is-static .hero-orbit/__icon/__label{transition:none;transform:none;opacity:1;translate:0 0}`.

#### `.dot-field__canvas, .dot-field__glow` — `position:absolute;inset:0;width:100%;height:100%;pointer-events:none`.

#### `.hero-lab*` (53 regras) e `.hero-wordmark__stroke`
- `__content{width:min(66vw,49rem);margin-inline:auto;text-align:center}`
- `__eyebrow{display:flex;gap:.7rem;color:hsl(var(--primary));font-size:clamp(.5rem,.58vw,.64rem);letter-spacing:.2em;text-transform:uppercase}`; `@media (min-width:1024px){font-size:clamp(.8rem,.93vw,1.02rem)}`; `i{2×2px;border-radius:50%}` (pontinho separador).
- `__logo{width:min(44vw,36rem);color:hsl(var(--foreground));overflow:visible}`
- `.hero-wordmark__stroke{stroke-dasharray:1;stroke-dashoffset:1;animation:hero-wordmark-draw .76s cubic-bezier(.62,.02,.3,1) forwards}` (+ `pathLength="1"` no SVG)
- `__title{font-size:clamp(1.5rem,2.6vw,2.35rem);font-weight:400;letter-spacing:-.045em;line-height:1.08}`
- `__intro{max-width:42rem;font-size:clamp(.82rem,1vw,.95rem);font-weight:300;line-height:1.6;text-wrap:balance}`
- `__actions{display:flex;gap:.65rem;margin-top:clamp(1.4rem,2.6vh,2rem)}`
- `__primary,__secondary{min-height:2.85rem;border-radius:999px;padding-inline:1.35rem;font-size:.75rem;font-weight:500;isolation:isolate;overflow:hidden;transform:translateZ(0);transition:transform .32s cubic-bezier(.16,1,.3,1),color .26s …,border-color .26s ease,box-shadow .32s …}`; hover: `translateY(-2px)`, seta `translate(.2rem)`; active `translateY(0)` em `90ms`.
- `__primary`: fundo `--primary`; `:before` com `linear-gradient(100deg,transparent 20%,rgba(255,255,255,.42) 50%,transparent 80%)`, `translate:-120% 0` → hover `120% 0` em `.62s cubic-bezier(.22,1,.36,1)` (**brilho que varre o botão**); hover `box-shadow:0 .55rem 1.6rem hsl(var(--primary)/.42),0 0 0 1px hsl(var(--primary)/.5)`.
- `__secondary`: `border:1px solid hsl(var(--foreground)/.24);background:hsl(var(--background)/.38);backdrop-filter:blur(8px)`; `:before` fundo `--foreground` com `scaleY(0)`, `transform-origin:50% 100%` → hover `scaleY(1)` em `.34s` (**preenchimento de baixo para cima**), texto vira `--background`.
- `:focus-visible{outline:2px solid hsl(var(--foreground));outline-offset:3px}`.
- Responsivo: **≤900px** `__content{width:min(78vw,42rem)}`, `__logo{width:min(52vw,27rem)}`; **≤700px** `__content{width:calc(100% - 1rem)}`, `__logo{78vw}`, título `clamp(1.28rem,6vw,1.55rem)`, intro `max-width:21rem;font-size:.8rem`, botões `min-height:2.65rem;font-size:.7rem`, `secondary{backdrop-filter:none}`; **≤480px** `__actions{flex-direction:column;width:min(100%,20rem)}` e botões `width:100%;min-height:3rem`.

#### Legado/inativo no CSS principal
`.hero-orb`, `.hero-orb-1/2/3` (radial-gradient + `animation: hero-drift-N 12s/15s/10s ease-in-out infinite alternate`, `filter:blur(80px)`), `.hero-grid-overlay` (grade 80px), `.print-only`, `.animate-fade-in-up`, `.animate-blur-reveal*`: **0 ocorrências** no `index.html` e no JS principal. **[INFERÊNCIA]** restos de versão anterior do hero ou usados só em chunks lazy.

#### Componentes **sem** CSS neste arquivo: `journey*`, `journey-globe*`, `cobe-globe__label`, `disciplines-outline*`, `insights*`, `faq*`, `cookie*`, chat — **[LACUNA]** (ver §0). Cookie e chat usam utilitários Tailwind nos chunks lazy (não há classe `cookie*` em nenhum arquivo local).

### 2.3 Todos os `@keyframes` (14, com corpo)

```css
@keyframes hero-wordmark-draw { to{stroke-dashoffset:0} }
@keyframes pulse   { 50%{opacity:.5} }
@keyframes spin    { to{transform:rotate(360deg)} }
@keyframes enter   { 0%{opacity:var(--tw-enter-opacity,1);transform:translate3d(var(--tw-enter-translate-x,0),var(--tw-enter-translate-y,0),0) scale3d(var(--tw-enter-scale,1),var(--tw-enter-scale,1),var(--tw-enter-scale,1)) rotate(var(--tw-enter-rotate,0))} }
@keyframes exit    { to{opacity:var(--tw-exit-opacity,1);transform:translate3d(var(--tw-exit-translate-x,0),var(--tw-exit-translate-y,0),0) scale3d(var(--tw-exit-scale,1),var(--tw-exit-scale,1),var(--tw-exit-scale,1)) rotate(var(--tw-exit-rotate,0))} }
@keyframes hero-drift-1 { 0%{transform:translate(0) scale(1)} to{transform:translate(-30px,40px) scale(1.08)} }
@keyframes hero-drift-2 { 0%{transform:translate(0) scale(1)} to{transform:translate(40px,-30px) scale(1.05)} }
@keyframes hero-drift-3 { 0%{transform:translate(0) scale(1);opacity:.5} to{transform:translate(-20px,20px) scale(1.12);opacity:.8} }
@keyframes fade-in-up { 0%{opacity:0;transform:translateY(40px)} to{opacity:1;transform:translateY(0)} }
@keyframes marquee { 0%{transform:translate(0)} to{transform:translate(-50%)} }
@keyframes blur-reveal { 0%{opacity:0;filter:blur(20px);transform:translateY(20px)} to{opacity:1;filter:blur(0px);transform:translateY(0)} }
@keyframes blur-reveal-subtle { 0%{opacity:0;filter:blur(10px)} to{opacity:1;filter:blur(0px)} }
@keyframes accordion-up   { 0%{height:var(--radix-accordion-content-height)} to{height:0} }
@keyframes accordion-down { 0%{height:0} to{height:var(--radix-accordion-content-height)} }
```
Uso real na home: `hero-wordmark-draw` (20 paths), `marquee` (3 faixas), `pulse` (skeletons do portfólio). `enter/exit` e `accordion-*` são os do `tailwindcss-animate`/Radix (cookie/dialogs/tooltip); a FAQ da home **não** usa Radix (é `button`+`aria-expanded` próprio).

### 2.4 Todos os breakpoints e o que mudam

| Condição | Qtd regras | O que muda (autorais em **negrito**; resto é Tailwind) |
|---|---|---|
| `min-width:640px` (sm) | 176 | utilitários `sm:`; **marquee passa de 10–12 s para 35–40 s**; `sm:scale-100` no Venn (abaixo disso `scale-[1.15]`) |
| `min-width:768px` (md) | 142 | `md:` (ex.: `md:grid-cols-3` do portfólio, `md:py-32`); acima disso o `.container` etc. |
| `min-width:1024px` (lg) | 83 | `lg:` (grid do Sobre, coluna sticky de Serviços, `lg:grid-cols-12` footer); **`.hero-lab__eyebrow` sobe para `clamp(.8rem,.93vw,1.02rem)`** |
| `min-width:1280px` (xl) | 20 | `xl:` tipografia do Sobre |
| `min-width:1400px` | 2 | `.container{max-width:1400px}` |
| `min-width:1536px` (2xl) | 1 | `2xl:w-80` |
| `max-width:1199px` | 1 | **`.hero-orbit,.hero-orbs{display:none}`** (nós orbitais só ≥1200px) |
| `max-width:900px` | 24 | **nav vira hambúrguer** (22 regras `site-nav*`), `hero-backdrop__rings/orbs` encolhem (`min(860px,168vmin)`), **`.hero-lab__content/__logo`** mais largos |
| `max-width:767px` | 12 | `input,textarea,select{font-size:16px!important}` (evita zoom do iOS); diálogos `max-height:90vh`; regras do `/admin` (tabelas, tabs) |
| `max-width:700px` | 10 | **hero mobile** (`rings/orbs bottom:14%`, `.hero-ring scale(.94)→1`, título/intro/botões menores, `secondary` sem blur) |
| `max-width:480px` | 2 | **`.hero-lab__actions` em coluna**, botões 100% |
| `max-width:380px` | 2 | **nav/menu com padding menor** |
| `prefers-reduced-motion: reduce` | 9 | ver §2.5 |
| `print` | 21 | ver §2.6 |
| `@supports (backdrop-filter…)` | 1 | utilitário Tailwind |

### 2.5 `prefers-reduced-motion: reduce` (9 regras)

1. **Global**: `*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}` — mata marquee (1 iteração), skeleton, draw do wordmark etc.
2. `.hero-backdrop__dots,.hero-backdrop__glow,.hero-ring,.hero-orbit,.hero-node__icon,.hero-node__label{transition-duration:1ms;transition-delay:0ms}`.
3. `.hero-orbit,.hero-node__icon,.hero-node__label{transition-duration:1ms;transition-delay:0ms}` (duplicada).
4. `.hero-node:hover .hero-node__icon, :focus-visible …{transform:none}`.
5. `.hero-wordmark__stroke{animation-duration:1ms}`.
6. `.hero-lab__primary,__secondary,>svg,:before{transition-duration:1ms}`.
7. `.hero-lab__primary:hover,__secondary:hover,…>svg{transform:none}`.
8–9. `.motion-reduce\:animate-none`, `.motion-reduce\:transition-none` (utilitários).
Além do CSS, o JS escolhe `is-static` e desliga Lenis/DotField/parallax (§3).

### 2.6 `@media print` (21 regras) — resumo
`@page{size:A4;margin:12mm 11mm 14mm}`; força cores (`print-color-adjust:exact`), `animation/transition/box-shadow/text-shadow: none`; **tema claro forçado** (`:root,html,html.dark,body,#root{--background:0 0% 100%;--foreground:0 0% 7%;… color-scheme:light}`); `body{font-size:10.5pt;line-height:1.45}`; `h1:not(.hero-lab__title){20pt}`, `h2{13pt}`, `h3{11.5pt}`, `break-after:avoid`; **esconde** `nav[aria-label="Main navigation"], footer, .skip-to-content, .mix-blend-difference, .print\:hidden, [data-print=hide], a[href*="wa.me"], button:not([data-state])`; `li,tr,figure,[data-print=keep]{break-inside:avoid}`; esconde fades de gradiente; `img{max-height:110mm;object-fit:contain}` e `img[alt=""]` sem `src` → `display:none`; **expande** acordeões (`[data-state=closed][hidden],[data-state=closed][role=region]{display:block!important;height:auto!important}`) e esconde o chevron; `overflow-y-auto/max-h-*` → visíveis; `.print-only{display:block}`.
**[INFERÊNCIA]** como a FAQ da home usa `data-open` (não `data-state`), esse bloco de expandir acordeões não se aplica a ela (pode se aplicar a Radix em outras rotas).

---

## 3. JavaScript (`index-Dles-Pla.js`, minificado)

Identificação dos nomes: `m`=React, `c`=jsx-runtime, `Ge`=`motion` (framer-motion/motion), `Sn`=`AnimatePresence`,
`Rd`=`useScroll`, `Pd`=`useTransform`, `_a`=`useReducedMotion`, `jd`=`useInView`, `Le`=`useLocation`, `He`=`Link`, `Td`=`Routes`, `A`=`Route`.
(Bibliotecas: `@remix-run/router v1.23.0` = React Router v6; Lenis `1.3.23` embutido; `vendor-ui` = utilitários de classe; `vendor-query` = TanStack Query.)

### 3.1 Árvore de providers / montagem (`va`, `RE`, `CE`)
```
hydrateRoot(#root)  se  #root[data-ssr-route] == location.pathname  (função jE, comparando sem barra final)
senão  root.replaceChildren(); createRoot(#root).render()
<QueryClientProvider client=new QueryClient({defaultOptions:{queries:{gcTime:void 0}}})>
 <ThemeProvider attribute="class" defaultTheme="dark" storageKey="wss-theme">      // Wd, próprio (não é next-themes)
  <LanguageProvider>                                                              // My (sem initialLocale no cliente)
   <MotionConfig reducedMotion="user">                                             // [INFERÊNCIA: Id] 
    <TooltipProvider> <Toaster/> <Sonner/> {children}
     <BrowserRouter future={{v7_startTransition:true}}>
      <CE/>:  skip-link (não em /lab/*)
              <LenisProvider ($f)>
                 <ScrollToTop (Mf)/>  <PageViewTracker (Dy)/ (não em /lab/*)>  <Routes (kE)/>
                 <Deferred(ga)> <Suspense null> <ChatWidgetGate (Af)><ChatWidget (Ix)/></…> </Deferred>   // não em /lab/*
                 <Deferred(ga)> <Suspense null> <CookieConsent (Ox)/> </Suspense></Deferred>              // não em /lab/*
```
- `ga` = `useState(false)` + `useEffect(()=>startTransition(()=>setOk(true)),[])` ⇒ **só renderiza os filhos depois do 1º commit no cliente** (não usa `requestIdleCallback`; as 2 ocorrências de `requestIdleCallback` no bundle estão dentro da lib `web-vitals`).
- Recuperação de chunk quebrado (deploy novo): em `vite:preloadError`, `error` e `unhandledrejection` com mensagem "Failed to fetch dynamically imported module / Importing a module script failed / Unable to preload CSS", faz (no máx. 1× a cada 15 s via `sessionStorage['wss:chunk-reload']`) `unregister` de service workers, `caches.delete` e recarrega com `?v=<timestamp>`.
- Remove `#prerender-article, [data-prerender-static]` antes de montar.

### 3.2 Provider do Lenis (`$f`)
```js
const Nf=1.2, Lf=.85, gi = p => p.startsWith("/lab/") ? Lf : Nf;      // duração por rota
function $f({children}) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;   // sem Lenis
    const o = new Lenis({ duration: gi(pathname),
        easing: a => Math.min(1, 1.001 - Math.pow(2, -10*a)),             // expo-out
        touchMultiplier: 2, infinite: false, wrapper: window, content: document.documentElement,
        prevent: n => n instanceof HTMLElement && !!n.closest('[data-lenis-prevent], [role="dialog"], [data-radix-dialog-content], [data-vaul-drawer]') });
    (function i(t){ o.raf(t); requestAnimationFrame(i) })(…)   // loop próprio, sem autoRaf
    window.__lenis = o;  return () => o.destroy();
  }, []);
  useEffect(() => { lenis.options.duration = gi(pathname) }, [pathname]);  // troca a duração ao navegar
}
```
- **[FATO]** ativado só após hidratação (dentro de `useEffect`); **não reavalia** `prefers-reduced-motion` depois do 1º render (**[INFERÊNCIA]**: mudança em runtime não desliga).
- Expõe `window.__lenis`; o botão "Deslize para baixo" do hero usa `__lenis.scrollTo("#journey",{duration:1.2,offset:-80})` e cai para `scrollIntoView({behavior:"smooth"})` se Lenis não existir.
- `ScrollToTop` (`Mf`): `useEffect(()=>window.scrollTo(0,0),[pathname])` — nativo, a cada mudança de rota.
- Valores extras medidos ao vivo (06): `smoothWheel:true, lerp:.1, wheelMultiplier:1, syncTouch:false (toque = scroll nativo), autoRaf:false`.
- Compatível com `useScroll` do Motion porque o Lenis move o scroll **nativo** da janela (**[INFERÊNCIA]**).

### 3.3 DotField (`pw`, `canvas.dot-field__canvas`)
Props usadas no hero: `dotRadius:2, dotSpacing:20, dotColor = hsl(var(--foreground)/.22)` (default do componente: `cursorRadius:460, bulgeStrength:58, glowRadius:170, glowColor:rgba(249,112,21,.10)`).
- **Grade**: `passo = dotRadius+dotSpacing = 22 px`; colunas/linhas = `floor(w/22)`, `floor(h/22)`, centralizadas pelo resto; cada ponto guarda âncora (`ax,ay`) e posição suavizada (`sx,sy`); **raio desenhado = dotRadius/2 = 1 px**. DPR limitado a `min(devicePixelRatio,2)`; redimensiona com debounce de 100 ms (`window.resize`).
- **Cor**: `bw(.22)` lê `--foreground` do `<html>` e usa `MutationObserver` em `class`/`data-theme` para recolorir ao trocar o tema.
- **Interação (só se `pointer: fine` e sem reduced-motion)**: `mousemove` passivo atualiza `E.x/E.y`; um `setInterval` de 20 ms mede `speed` (suavizado `*.5`); `S += (min(speed/5,1)-S)*.06`, `T += (S-T)*.08` (T = opacidade do brilho laranja SVG que segue o mouse). Para cada ponto dentro de `cursorRadius` (460 px): `deslocamento = (1 - d/R)² * 58 * S` empurrando o ponto para longe do cursor; mola `sx += (alvo - sx)*.15` (perto) ou `.1` (retorno). Ou seja, o "bulge" só aparece **quando o mouse se move rápido** (S→0 se parado).
- **Ciclo de vida**: `requestAnimationFrame` roda **só** quando o canvas está no viewport (`IntersectionObserver threshold:0`) **e** `!document.hidden` (`visibilitychange`); caso contrário `cancelAnimationFrame`. Em **reduced-motion** o loop nunca inicia (`P(){H||g||!y||…}`): desenha **uma** grade estática (`K()`), sem `mousemove`.
- `memo()` + refs: re-render do React não recria a grade.

### 3.4 Hero (`Ew` + `_w` + `hw`) — `is-ready` e `is-static`
```js
function _w(){ const reduced=_a(); const color=bw(.22); const [ready,setReady]=useState(false);
  useEffect(()=>{ if(reduced){ setReady(true); return }            // reduzido: pronto imediato
                  const t=setTimeout(()=>setReady(true),120); return ()=>clearTimeout(t) },[reduced]);
  className = `hero-backdrop${ready?" is-ready":""}${reduced?" is-static":""}`    // idem para .hero-orbs
```
- **`is-ready`**: entra **120 ms após montar** (ou imediatamente em reduced-motion). Dispara as transições CSS: dots (1 s), glow (1.2 s +.36 s), anéis (translateY(-100%)→0, delays .14/.23/.32 s), órbitas (rotate ±80°→0, 2 s +1.3 s), ícones (opacidade .9 s +.9 s), rótulos (.9 s +1.8 s).
- **`is-static`**: aplicado quando `useReducedMotion()` (`prefers-reduced-motion: reduce`, via Motion) é `true` **no render**; o CSS então zera transições e mostra tudo no estado final (`transition:none;opacity:1;transform:none`). **Nunca** vira estático por viewport/rolagem; em telas <1200px os nós/órbitas somem por `display:none` (§2.2), não por `is-static`.
- Nós: `[{id:"app",angle:192,side:"l",href:"/software-house"},{id:"dev",angle:215,side:"l",href:"/software-house"},{id:"design",angle:325,side:"r",href:"/web-design"},{id:"ai",angle:348,side:"r",href:"/consultoria-em-ia"}]`; posição `left=50+50cos(θ)%`, `top=50−50sin(θ)%` (o anel `lg` de 100%) — bate com os `style="left:1.09%;top:60.4%"` do HTML.
- Conteúdo: `motion.div.hero-lab__content` com `initial {opacity:0, scale:.96}` → `animate {opacity:1, scale:1}`, `duration 1.1 s`, `delay .12`, `ease [.16,1,.3,1]` (sem animação em reduced). **Parallax**: `useScroll({target:heroSection, offset:["start start","end start"]})` → `useTransform(scrollYProgress,[0,1],[0,-60])` aplicado em `y` (0 se reduced).
- Wordmark: 20 paths com `delay` hardcoded de 0 a 1.44 s; cada um `.76 s` ⇒ término ≈ 2.2 s.
- Botão de scroll: `motion.button` `opacity 0→1`, `duration .8`, `delay 1.6`; seta com `animate={{y:[0,6,0]}}` `duration 1.5 s repeat ∞ ease easeInOut`.
- CTA "Falar Com Especialista" (`sd`): `<button data-track="hero-cta">` abre um `Dialog` (nome + telefone), valida (`nome ≥2`, telefone), chama a Edge Function Supabase **`capture-lead`** (`{name, phone, service, message, source, attribution, …}`), confirma persistência, dispara conversão (`Gf`) e só então `window.open(wa.me…,"_blank","noopener,noreferrer")`.

### 3.5 Página de transição (`se`, variants `_f`)
```js
_f = { initial:{opacity:0, y:20,  filter:"blur(8px)"},
       enter:  {opacity:1, y:0,   filter:"blur(0px)", transition:{duration:.6, ease:[.25,.1,.25,1]}},
       exit:   {opacity:0, y:-20, filter:"blur(8px)", transition:{duration:.4, ease:[.25,.1,.25,1]}} };
function se({children}){ const ref=useRef();
  const done = v => { if(v==="enter"&&ref.current){ s.filter="none"; s.transform="none"; s.willChange="auto" } };
  return <motion.div ref={ref} variants={_f} initial="initial" animate="enter" exit="exit" onAnimationComplete={done}>{children}</motion.div> }
```
- Roteador: `<AnimatePresence mode="wait"><Suspense fallback=<TE/>(3 pontos pulsando)><Routes location={t} key={pathname|"admin"}>` ⇒ a página que sai faz **exit (0.4 s)** antes da nova **enter (0.6 s)**; rotas `/admin/*` compartilham a chave `"admin"` (não re-animam entre abas).
- `onAnimationComplete("enter")` **limpa `filter/transform/will-change`**: **[INFERÊNCIA]** serve para não deixar `transform/filter` residual, que cria *containing block* e quebra `position:sticky/fixed` (a seção `sticky top-0` e a `site-nav fixed` vivem dentro desse wrapper).
- Rotas redirecionadas (`le`=`Navigate replace`) e `LocaleRedirect`, `/lab/lp`, `Processando`, páginas de PDF e `PublicRouteResolver` **não** usam `se`.

### 3.6 Seção sticky "Automação + Inteligência = Design" (Venn)
- **[FATO]** (HTML): pai `height:250vh` + filho `sticky top-0 h-screen`. Estados iniciais gravados: círculos `opacity="0" stroke-dasharray="0px 1px" pathLength="1" stroke-dashoffset="0px"`, SVG `transform:scale(0.85)`, glow `opacity:0` 120px, textos `opacity:0; filter:blur(12px)`, dica `opacity:0`. Isso é típico de props `pathLength`, `opacity`, `scale`, `filter` ligadas a `MotionValue`s (`useScroll` + `useTransform`).
- **[LACUNA]** as **faixas de valores** (`useTransform(p,[a,b],[x,y])`) estão em `VennDiagramSection-uTQaKrXR.js` (deps: `use-mobile`, `vendor-motion`) — não local.
- Contraponto medido (06 §3, 5 posições de scroll): os atributos **não mudaram** — o 250vh só fixa a cena por ~1350 px. Isso é **incompatível** com um `useTransform` ativo; ou a versão ao vivo difere, ou a ligação ao scroll está quebrada. **Não resolvido com o material local.**
- `useScroll` no bundle principal (único, verificado): o parallax do hero `[0,1]→[0,-60]` (§3.4).

### 3.7 Journey / globo (cobe)
- **[FATO]** (HTML): canvas `cursor:grab; touch-action:pan-y; border-radius:50%; opacity 0→(transição 1.2 s ease)`, 8 marcadores com ids `br,pt,es,ie,gb,us,ca,ae`, rótulos ligados por **CSS anchor positioning** (`position-anchor:--cobe-<id>`, `opacity:var(--cobe-visible-<id>,0)`, `transform:translateY(var(--cobe-label-shift,0px))`). **[INFERÊNCIA]** o cobe v2 (06/08 citam v2.0.1) cria as âncoras e escreve `--cobe-visible-*` por frame (rótulo só visível quando o ponto está no hemisfério da frente).
- Métricas do bloco: 100s / 8 / 04 (HTML, §1.2-C). Botões/links → `/company`.
- **[LACUNA]** opções do `createGlobe` (`dark`, `diffuse`, `mapBrightness`, `phi/theta`, `markers`, velocidade de rotação/arrasto, DPR) estão em `cobe-globe-CwmYYPdO.js` + `JourneyGlobeSection-eLVfJgnW.js`. O `grep` por `mapBrightness`/`phi` no bundle principal retorna 0. Pelo `mapDeps`, o chunk do globo só importa `vendor-motion` além do React ⇒ **[INFERÊNCIA]** a animação de entrada das métricas usa Motion.
- Carregamento: `React.lazy(() => import("./JourneyGlobeSection-…"))` dentro de `<Suspense fallback={<div className="min-h-[200px]"/>}>`.

### 3.8 BrickSystems / "Seis atos. Uma engenharia."
- **[FATO]** (JS principal): `mx = lazy(() => import("./DeferredBrickSystems-DW91nV7p.js").then(t => t.a).then(t => ({default:t.DeferredBrickSystemsSection})))`. O `mapDeps` do chunk = `[DeferredBrickSystems, vendor-react, vendor-runtime, landing-page.css]` ⇒ **sem vendor-motion** no chunk deferido.
- **[FATO]** (HTML) o conteúdo estático é a `ol.disciplines-outline__list` com 6 itens `M, 01…05` (§1.2-D), dentro de `div.brick-systems-deferred`.
- Medição ao vivo (06): depois de montar, a seção tem `canvas.brick-systems__canvas` (1425×900 no desktop), ~6678 px de altura, "ilustração de blocos tipo Lego em contorno" e rolagem guiada.
- **[INFERÊNCIA]** "Deferred" = a versão rica (canvas + rolagem por atos) substitui o outline estático depois de hidratar (e talvez só em viewport grande/sem reduced-motion); o outline fica como fallback acessível/SEO. **[LACUNA]** como cada ato é animado (progresso de scroll → ato ativo → desenho de blocos no canvas) não pode ser lido sem `DeferredBrickSystems-DW91nV7p.js`.

### 3.9 Cookie consent (lógica no bundle principal; UI no chunk `CookieConsent`)
- Chaves: `cookie-consent:v1` (atual), `cookie-consent` (legada, migrada e removida ao salvar), evento `wss:privacy-consent-changed`. Estado `{essential:true, analytics:boolean, marketing:boolean, version:1}`; valor inválido/ausente ⇒ **tudo negado** (`Us={essential:true,analytics:false,marketing:false}`), falha de storage ⇒ fecha negado.
- Salvar (`GE`): grava `localStorage`, apaga a chave legada, dispara o evento. Um `useSyncExternalStore`-style (`Bf`) escuta o evento e `storage` entre abas.
- `JE`: `gtag('consent','update',{analytics_storage, ad_storage…})` + `__wssLoadGoogleTags({analytics, marketing})` (é aqui que GTM/gtag são injetados pela 1ª vez para novos visitantes).
- Gates: `Sr(evento)` (gtag) exige `analytics` (ou `marketing` p/ conversões); `Ct` (dataLayer) exige analytics; GA nunca roda em hosts fora da lista (`webstar.studio`, `www.webstar.studio`, `webstarstudio.com.br`, …, `webstar-studio.lovable.app`) e filtra bots/`navigator.webdriver` (`Br()`), paths `/admin|/auth|/login|/reset-password|/diagnostico/relatorio` e chaves PII (`name|email|phone|message|cpf|cnpj|token…`).
- Eventos: `page_view`, `cta_click`, `scroll_depth` (25/50/75/100 %), `time_on_page` (15/30/60/120/300 s com a aba visível), `outbound_click`, `web_vitals` (lib web-vitals embutida), `whatsapp_click`, `generate_lead`, `conversion`.
- UI: strings `cookie.*` (`title, subtitle, text, essential/analytics/marketing(+desc), required, customize, hideDetails, reject, save, acceptAll, privacyLink`); 06: card no canto inferior esquerdo (desktop), "Recusar opcionais"/"Aceitar todos". Chunk carregado via `ga` (após 1º commit), `fallback:null`.

### 3.10 ChatWidget lazy (Orla)
- `Ix = lazy(() => import("./ChatWidget-DCbF9t1K.js"))` (deps: `orla-avatar`, `message-circle`, `vendor-markdown` (~650 KB sem gzip, 06), `user`, `send`, `phone`, `mail`).
- **Quando carrega**: no **1º commit do cliente** (via `ga` com `startTransition`), **não** em idle nem em interação. Exceções: `/lab/*` (nunca), `/admin/*` (o gate `Af` devolve `null`), `/diagnostico*` (renderiza mas com `className="hidden md:block"`, ou seja, **carrega e fica oculto no mobile**). 06 viu o download em ~2.9–3.6 s, logo após a hidratação.
- Botão "✦ Dúvidas? Pergunte a Orla" (`services-chat-cta`) é um gatilho externo ao widget (**[INFERÊNCIA]**: abre/foca o chat via evento — código no chunk).

### 3.11 Roteamento (React Router v6, `<Routes>` em `kE`)
Chunks pelos nomes em `mapDeps` (sufixo de hash omitido onde óbvio). **Home `/` é componente do próprio bundle principal** (`_x`, não lazy); as **seções** da home é que são lazy (`Venn`, `Journey`, `Bricks`, `Portfolio`, `Services`, `DiagnosticoCta`, `Insights`, `Faq`) dentro de `Suspense fallback={<div className="min-h-[200px]"/>}`.

| Rota | Componente / chunk | Envolve em `PageTransition` (`se`)? |
|---|---|---|
| `/` | `_x` (principal) | sim |
| `/pt`, `/en` | `LocaleRedirect` (`locale="pt"/"en"`) | não |
| `/portfolio` · `/portfolio/:slug` | `Portfolio` · `ProjectPage` | sim |
| `/orcamento` | `Expertise` | sim |
| `/company` · `/contact` | `Company` · `Contact` | sim |
| `/solucoes` · `/saude` | `Solucoes` · `Saude` | sim |
| `/insights` · `/insights/:slug` | `Insights` · `ArticlePage` | sim |
| `/insights/geo/:service` · `/insights/categoria/:slug` · `/insights/autor/:slug` | `GeoServiceHub` · `CategoryPage` · `AuthorPage` | sim |
| `/privacy` · `/compliance` · `/sitemap` · `/unsubscribe` | `Privacy` · `Compliance` · `Sitemap` · `Unsubscribe` | sim |
| `/login` · `/reset-password` · `/access-denied` | `Login` · `ResetPassword` · `AccessDenied` | sim |
| `/diagnostico` | `Diagnostico` | sim |
| `/diagnostico/processando` · `/diagnostico/relatorio/:token/pdf` | `Processando` · `DiagnosticoRelatorioPdf` | não |
| `/diagnostico/relatorio/:token` | `Relatorio` | sim |
| `/consultoria-em-ia` · `/consultoria-ia-recife` | `ConsultoriaIAHub` · `ConsultoriaIARecife` | não |
| `/software-house` · `/software-house-recife` | `SoftwareHouseHub` · `SoftwareHouseRecife` | não |
| `/web-design` · `/web-design-recife` | `WebDesignHub` · `WebDesignRecife` | não |
| `/implementacao-ia` · `/automacao-ia` | `ImplementacaoIAHub` · `AutomacaoIAHub` | não |
| `/empresa-de-ia` · `/empresa-de-ia-recife` | `EmpresaDeIA` · `EmpresaDeIARecife` | não |
| `/inteligencia-artificial-para-empresas` · `…-recife` | `IAParaEmpresas` · `IAParaEmpresasRecife` | não |
| `/agentes-de-ia-para-empresas` · `/desenvolvimento-de-sistemas-com-ia` | `AgentesDeIA` · `DesenvolvimentoSistemasIA` | não |
| `/diagnostico-de-ia-para-empresas` · `…-recife` | `DiagnosticoIA` · `DiagnosticoIARecife` | não |
| `/recife` | `RecifeHub` | não |
| `/lab/lp` · `/lab/lp-1` | `LandingPage` · `HomeSnapshot` (sem skip-link/tracker/chat/cookie; Lenis 0.85 s) | não / sim |
| `/admin` (+ ~60 rotas filhas: `hoje`, `inbox`, `orla/*`, `copilot`, `outbound/*`, `whatsapp/*`, `leads`, `blog/*`, `portfolio`, `seo`, `analytics`, `health`, `automations`, `emails`, `knowledge`, `audit`, `settings`, `evolution`…) | `AdminLayout` + layouts (`Hoje`, `Inbox`, `Conteudo`, `Sistema`, `Outbound`, `Orla`, `Blog`) | não |
| `*` | `PublicRouteResolver` | não |

Redirecionamentos (`<Navigate replace>`): `/health→/saude`; `/termsandconditions→/compliance`; `/privacypolicy→/privacy`; `/about→/company`; `/works`, `/projects/*→/portfolio`; `/services`, `/service/*`, `/macro`, `/expertise→/orcamento`; `/blog`, `/post/*→/insights`; slugs antigos `/insights/ai-ethics-governance-guide→…/ai-ethics-governance`, `/insights/top-10-hyperautomation-questions→…/hyperautomation-questions`, `/insights/hyperautomation-economic-impacts→…/hyperautomation-economics`.
**[INFERÊNCIA]** o sitemap tem páginas de cidade (ex.: `/consultoria-ia-porto-alegre`, `/web-design-manaus`) que **não** estão na lista de rotas ⇒ caem no `*` → `PublicRouteResolver` (que importaria `GeoLandingPage`, `city-enrichment`, `RelatedGeoLinks` listados no `mapDeps`). Total de chunks lazy: 111, dos quais cerca de metade é do admin.

### 3.12 i18n PT/EN
- **Sem biblioteca**: dois dicionários planos no bundle principal, `Ny` (pt) e `Ly` (en), **700 chaves cada** (~51 KB cada, ~100 KB sem gzip no principal) → `On={pt:Ny,en:Ly}`.
- `t(key) = On[locale][key] || On.pt[key] || key` (cai para PT e, por último, para a própria chave). Strings com marcação simples (ex.: `"hero.title":"Software, {IA} e Automação."`).
- Estado: `LanguageProvider` (`My`): `useState(initialLocale||"pt")`; no cliente, se não houver `initialLocale`, `startTransition(()=>setLocale($y()))` onde `$y()` = `localStorage.locale` (`pt|en`) senão `navigator.language.startsWith("pt") ? "pt" : "en"`. `setLocale` grava `localStorage.locale` e chama `Zi(l)`: `document.documentElement.lang = l==="pt" ? "pt-BR" : "en"` (exceto páginas de artigo com `article:published_time`).
- **Não há prefixo de URL por idioma** no roteador: `/pt` e `/en` são só `LocaleRedirect`; a home PT estática tem `canonical=/` e `hreflang pt-BR + x-default`. **[INFERÊNCIA]** visitante EN recebe HTML em PT e troca depois da hidratação (flash de idioma).
- Alguns textos do hero **não** passam pelo dicionário: eyebrow e título são ternários `t==="pt"?…:…` em `Ew` (`["Consultoria","Desenvolvimento","Implementação"]`, `"Software, IA e Automação."`); `hero.title` do dicionário usa outra frase com `{IA}` (não usada na home atual).
- `SEOHead` (`px`): atualiza `document.title`, metas `description/robots/og:*/twitter:*`, `canonical` (`https://webstar.studio` + path sem barra final) e `hreflang` (`[{lang,href},{x-default,href}]` via `ux`, que rejeita URL não-https ou com credencial/hash); `noindex` remove canonical/hreflang e põe `noindex, nofollow, noarchive`.

### 3.13 Tema
- `ThemeProvider` próprio (`Wd`): `defaultTheme="dark"`, `storageKey="wss-theme"`, `enableSystem=true`; valores `light|dark|system`; `Bd(t)` faz `html.classList.remove("light","dark"); add(t); style.colorScheme=t`. Ouve `matchMedia('(prefers-color-scheme…)')` e o evento `storage` (sincroniza abas).
- **Anti-flash**: script inline no início do `#root` aplica a classe/`colorScheme` antes da hidratação (padrão `dark`).
- Botão (`ea`): `classList.add("theme-transition")`, `setTheme(dark?"light":"dark")`, remove a classe após **450 ms** (CSS da transição em §2.1); ícone Sol/Lua (lucide), `aria-label`/`title` via `t("theme.light"|"theme.dark")`. No menu mobile é o mesmo componente.
- `<meta name="theme-color">` é estático por `prefers-color-scheme` (não acompanha o toggle manual — **[INFERÊNCIA]**). A cor do DotField segue o tema via `MutationObserver`. Impressão força claro (§2.6).

### 3.14 Outros pontos do bundle relevantes
- **Nav (`nw`)**: `scrollY>50` ⇒ `is-scrolled` (passivo); menu mobile fecha com `Escape` e ao mudar de rota; `aria-controls="mobile-navigation"` só quando aberto; itens numerados `String(i).padStart(2,"0")`; animação do painel `initial {opacity:0,y:-10,scale:.98}` → `{1,0,1}` `0.22 s ease [.16,1,.3,1]`; link ativo = `pathname` (sem barra final) `===href`.
- **Revelações (`Ze`)**: `useInView(ref,{once:true, margin:"-60px"})` + `motion.div` `initial {opacity:0, y|x:±40, filter:"blur(4px)"}` → `{1,0,"blur(0px)"}`, `duration 1.1 s`, `ease [.22,1,.36,1]`, `delay` por instância; (Sobre usa `margin:"-100px"`).
- **Carrossel do Sobre (`nx`)**: `setInterval` de **3000 ms** (`rx=3e3`) avança `(i+1)%8`; **pausa** em `onMouseEnter` e retoma em `onMouseLeave`; **não** há checagem de reduced-motion nem pausa por foco/teclado (**[INFERÊNCIA]**); crossfade com `AnimatePresence mode="sync"`; 8 imagens (`/__l5e/assets-v1/…`, Plannifier, Dr. Guilherme Maia, IZI, Daton, Cristiano Prestes Braga, Luiz Vieira, Pontual, Dropmedia).
- **Marquee (`Rw`)**: mapa nome→URL externa (`Sw`) e nome→slug interno (`Aw`).
- **Backend**: Supabase JS embutido (Edge Functions `capture-lead`, `analytics-ingest`), TanStack Query com `gcTime` default.

---

## 4. `sitemap.xml`, `robots.txt`, `manifest.webmanifest`

### 4.1 sitemap.xml (114 KB)
- Namespaces `sitemap/0.9` + `xhtml`; **282 `<url>`** em um único arquivo (sem sitemap-index). `lastmod` em **193** (intervalo 2025-07-10 → 2026-09-29), `changefreq` em todos (weekly 32 / monthly 249 / yearly 1), `priority` de 0.3 a 1.0.
- Padrões: `/` (1.0, weekly); institucionais (`/portfolio`, `/orcamento`, `/insights` 0.8; `/diagnostico` 0.9; `/company`,`/contact` 0.7; `/solucoes` 0.9; `/saude` **1.0**; `/compliance` 0.6; `/sitemap` 0.4; `/privacy` 0.3 yearly); **hubs** (`/consultoria-em-ia`, `/software-house`, `/web-design`, `/implementacao-ia`, `/automacao-ia`, `/empresa-de-ia*`, `/inteligencia-artificial-para-empresas*`, `/agentes-de-ia-para-empresas`, `/desenvolvimento-de-sistemas-com-ia`, `/diagnostico-de-ia-para-empresas*`, `/recife`) com **0.95/0.9**; **páginas de cidade** `/<servico>-<cidade>` com **0.85** (consultoria-ia: porto-alegre, fortaleza, salvador, joao-pessoa, maceio, teresina; software-house: rio-de-janeiro, salvador, joao-pessoa, campinas, florianopolis; web-design: porto-alegre, manaus; implementacao-ia e automacao-ia: recife, são-paulo/rio, porto-alegre, salvador, teresina, brasília); `/portfolio/<slug>` (**15**, 0.7–0.75); `/insights/*` = **214** (193 artigos, 15 `categoria/*`, 5 `geo/*`, 1 `autor/*`).
- **hreflang**: 218 URLs com `pt-BR` + `x-default`; **63 com `en` + `x-default`** (só artigos do blog, ex.: `/insights/ai-ethics-audit`); 1 só `x-default`. **O `href` de cada `alternate` é a mesma URL** (nada de `/en/...`): hreflang descreve o idioma da própria página, não variantes separadas. `/pt`, `/en` e `/lab/*` **não** estão no sitemap; `/admin`, `/login`, relatórios não aparecem.
- **[INFERÊNCIA]** o volume de páginas "serviço × cidade" (≈ 20) e o `/saude` com prioridade 1.0 indicam estratégia de SEO programático/local; `priority` e `changefreq` são ignorados pelo Google, só `lastmod` útil.

### 4.2 robots.txt (2.1 KB)
- Um grupo por conjunto de agentes (comentário explica que crawlers usam só o 1º grupo que casa) — por isso o `Disallow: /admin`, `/admin/`, `/auth`, `/auth/` é **repetido em cada grupo**.
- Grupos: buscadores (Googlebot, Googlebot-Image, Bingbot, DuckDuckBot, Yandex, Baiduspider), previews sociais (Twitterbot, facebookexternalhit, LinkedInBot, Slackbot, WhatsApp), **IA/LLM (20 UAs permitidos)**: GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-Web, anthropic-ai, PerplexityBot, Perplexity-User, Google-Extended, Applebot, Applebot-Extended, **Bytespider, CCBot**, cohere-ai, Meta-ExternalAgent, Meta-ExternalFetcher, DiffbotBot, Amazonbot, YouBot, MistralAI-User; e `*`. Comentário: "Permitidos: queremos ser citados em respostas generativas." — **nenhum bot de IA é bloqueado** (inclusive os mais agressivos, Bytespider/CCBot).
- `Sitemap: https://webstar.studio/sitemap.xml`; comentários **AEO/LLM** apontam `llms.txt`, `llms-full.txt`, `answers.json` (não presentes no material local); `Host: https://webstar.studio` (diretiva do Yandex, ignorada pelo Google). Sem `Crawl-delay`.
- Nota **[FATO]**: `/auth` é bloqueado, mas o login real do router é `/login` (e `/reset-password`), que **não** estão no robots; só o filtro de analytics os exclui da medição. Se têm `noindex` não dá para saber aqui (**[LACUNA]**: chunk `Login`).

### 4.3 manifest.webmanifest
`name "Web Star Studio"`, `short_name "Web Star"`, `start_url "/"`, `scope "/"`, `display "standalone"`, `background_color` e `theme_color` **`#F76617`** (laranja da marca; o `<meta theme-color>` do HTML usa `#000/#fff` — divergência), ícones `android-chrome-192x192` e `512x512` declarados **duas vezes** (`any` e `maskable`, mesmo arquivo — **[INFERÊNCIA]** maskable sem safe-zone pode ser cortado). Sem `lang`, `screenshots`, `shortcuts`; **sem service worker** registrado (o código só *desregistra* SW em erro de chunk).

---

## 5. Técnicas de performance / SEO / acessibilidade (com evidência)

### Performance
| Técnica | Evidência |
|---|---|
| Code-splitting por rota e por seção | 111 `import()`; `lazy(()=>import("./JourneyGlobeSection-…"))`, `VennDiagramSection`, `DeferredBrickSystems`, `FaqSection`… |
| Vendors separados + `modulepreload` | `<link rel="modulepreload" href="/assets/vendor-react-…js">` ×6 (runtime, react, query, router, ui, motion) |
| Fonte não bloqueante | `<link rel="stylesheet" href="…Inter…" media="print" onload="this.media='all'">` + `preconnect` + `display=swap` |
| `dns-prefetch` do backend | `<link rel="dns-prefetch" href="https://hsibfvpcctrgkdpaojho.supabase.co">` |
| `content-visibility:auto` | `.cv-auto{content-visibility:auto;contain-intrinsic-size:auto 600px}` ×6 seções |
| Imagens com dimensões e `lazy` | `<img … width="800" height="512" loading="lazy" decoding="async">` (insights ×5), logo `width=267 height=80 loading=lazy`; hero image do carrossel `loading="eager"` |
| Canvas só quando visível | DotField: `IntersectionObserver` + `visibilitychange` + `cancelAnimationFrame`; DPR `min(dpr,2)` |
| Reservar espaço (CLS) | `style="aspect-ratio:900/600"` no Venn; `aspect-[4/5]` nos skeletons; `aspect-[4/3]` no carrossel; `min-h-[200px]` nos fallbacks |
| Terceiros só com consentimento | Consent Mode v2 `denied` + `__wssLoadGoogleTags` (tags injetadas após escolha) |
| `will-change` removido após animar | `onAnimationComplete → style.willChange="auto"` na transição de página |
| `contain:strict` no overlay de ruído | `body:after{… contain:strict; pointer-events:none}` |
| Deferir UI não crítica | `ga` (`startTransition` após 1º commit) para Chat e Cookie; Lenis em `useEffect` |
| Listeners passivos | `addEventListener("scroll",…,{passive:true})` (nav, scroll-depth), `mousemove` `{passive:true}` |
| Resiliência de deploy | handler `vite:preloadError` + limpeza de SW/caches + `?v=` |
| **Pontos fracos [INFERÊNCIA/FATO]** | HTML sai com `opacity:0` no wrapper (LCP depende de JS); Google Fonts de terceiro (sem self-host, 0 `@font-face`); chunks de seção baixados logo após hidratação mesmo sem rolar (06); `vendor-markdown` ~650 KB descomprimido carregado só para o chat; altura de documento instável com `cv-auto` (06) |

### SEO
| Técnica | Evidência |
|---|---|
| Pré-render por rota + hidratação condicional | `<div id="root" data-ssr-route="/">`; `jE()` compara rota e usa `hydrateRoot` ou limpa e `createRoot` |
| Proteção contra "soft-404"/URL privada servindo a home | script inline que limpa o root e injeta `noindex, nofollow, noarchive` quando `data-ssr-route` ≠ `pathname` |
| Canonical + hreflang + OG/Twitter por rota | `SEOHead` (`px`), `ux()` valida https; `<link rel="canonical" href="https://webstar.studio/">` |
| JSON-LD `Organization`+`WebSite`+`Person` | `<script type="application/ld+json">` (`@graph`), com `OfferCatalog` de 5 serviços, `sameAs` de 5 redes, `contactPoint` |
| Conteúdo textual no DOM | FAQ com 12 respostas completas, `ol.disciplines-outline__list`, `p.sr-only` institucional |
| Hierarquia de headings | 1 `h1` (hero); `h2` por seção; `h3` em itens (19 `h3`) |
| Landing pages de serviço × cidade, hubs, categorias, autor | rotas §3.11 + 282 URLs no sitemap |
| AEO/GEO | `robots.txt` libera 20 bots de IA; referências a `llms.txt`, `llms-full.txt`, `answers.json`; seção "SEO, AEO & GEO" na home; rota `/insights/geo/:service` |
| Links externos seguros | 55× `target="_blank" rel="noopener noreferrer"` |
| `lang` dinâmico | `<html lang="pt-BR">` + `Zi()` troca para `en` |

### Acessibilidade
| Técnica | Evidência |
|---|---|
| Skip-link | `<a href="#main-content" class="skip-to-content">` (`top:-100%` → `top:0` em `:focus`, outline 2px) + `<main id="main-content">` |
| Landmarks e nomes | `nav[aria-label="Main navigation"]`, `nav[aria-label="Serviços"]`, `section[aria-labelledby=…]` (bricks, insights, faq), `footer` |
| Menu móvel | `button[aria-expanded]` + `aria-controls` (só aberto) + fecha com `Escape`; alvo mínimo `min-height:2.75rem` (44 px) |
| Acordeão FAQ | `h3>button#faq-question-NN[aria-expanded][aria-controls]` + `div[role=region][aria-labelledby][aria-hidden]` |
| Carrossel | `role="region" aria-roledescription="carousel" aria-label`, botões anterior/próximo e dots com `aria-label` + `aria-current`; pausa no hover |
| Decorativos ocultos | 97× `aria-hidden="true"` (backdrop, dots, anéis, ícones, previews `alt=""`); SVG informativos com `role="img" aria-label` |
| Foco visível | `.hero-node:focus-visible{outline:2px solid hsl(var(--primary));outline-offset:4px}`, `.hero-lab__primary:focus-visible{outline:2px solid … offset:3px}` |
| Alternativa para movimento | `useReducedMotion()` + `is-static`; Lenis desligado; DotField estático; CSS global de `prefers-reduced-motion`; `MotionConfig reducedMotion="user"` |
| Alvos/inputs mobile | `@media (max-width:767px){input,textarea,select{font-size:16px!important}}`; botões CTA `min-height:2.85rem` (≥44 px) |
| `text-wrap:balance` | `.hero-lab__intro` |
| Live regions | `aria-live="polite"` (Sonner), região F8 do Radix Toast |
| Impressão acessível | `@media print` com tema claro, expansão de acordeões, `break-inside:avoid` |
| **Pontos fracos [FATO/INFERÊNCIA]** | skip-link e `aria-label` de redes sociais em **inglês** na página PT; marquee duplicado sem `aria-hidden` nas cópias; carrossel automático sem pausa por foco/teclado nem reduced-motion; `button` do hero abre diálogo (não é link) — ok; tracks sem texto alternativo |

---

## 6. Lacunas e como fechá-las
1. Baixar de `https://webstar.studio/assets/`: `VennDiagramSection-uTQaKrXR.js`, `JourneyGlobeSection-eLVfJgnW.js`, `cobe-globe-CwmYYPdO.js`, `DeferredBrickSystems-DW91nV7p.js`, `JourneyGlobeSection-D5hF-GKb.css`, `landing-page-g1HDVVi7.css`, `InsightsSection-C8Mqp13w.js`, `FaqSection-CClOzEwm.js`, `CookieConsent-ChRZk-05.js`, `ChatWidget-DCbF9t1K.js` e re-rodar `grep -o` por `useTransform`, `createGlobe`, `mapBrightness`, `phi`, `theta`, `markers`, `disciplines-outline`.
2. Confirmar o conflito Venn (código usa scroll × medição 06 não vê mudança) com o chunk acima.

---

## 7. Resumo (15 linhas)
1. A home é uma SPA React 18 + React Router 6 pré-renderizada (`data-ssr-route`), hidratada só se a rota bater; só o `/` e as seções são "da home".
2. Ordem: nav fixa → hero → sticky 250vh (Venn) → globo (`#journey`) → "Seis atos" → portfólio `#work` → marquee → sobre → serviços → CTA diagnóstico → insights → FAQ(12) → footer; 6 blocos usam `.cv-auto`.
3. CSS = Tailwind + blocos autorais (`site-nav`, `hero-*`, `dot-field`, lenis); `journey/disciplines/insights/faq` ficam em CSS lazy que **não está local**.
4. 14 `@keyframes` (usados na home: wordmark draw, marquee, pulse); breakpoints autorais: 1199 (orbitais somem), 900 (nav hambúrguer), 700/480/380 (hero mobile).
5. Reduced-motion: regra global (.01ms) + `is-static` no hero + Lenis/DotField desligados; print força tema claro, A4, expande acordeões.
6. Lenis 1.3.23 próprio: duração 1.2 s (0.85 em `/lab`), easing expo-out, loop rAF manual, desligado em reduced-motion, `window.__lenis` usado no botão "Deslize".
7. DotField: grade 22 px com pontos de 1 px, "bulge" 460 px/58 px proporcional à velocidade do mouse; rAF só visível e com aba ativa.
8. Hero: `is-ready` 120 ms após montar (imediato se reduced); `is-static` só com reduced-motion; entra em cascata (anéis → órbitas 2 s → rótulos 1.8 s; wordmark 20 traços até ~2.2 s).
9. Transição de página: `enter` 0.6 s / `exit` 0.4 s (opacity+y±20+blur 8px) com `AnimatePresence mode="wait"`; limpa transform/filter ao fim para não quebrar sticky/fixed.
10. Venn/globo/Bricks: **faixas de `useTransform`, opções do cobe e animação por ato NÃO são recuperáveis localmente** (chunks lazy ausentes); só os estados iniciais do HTML e os nomes dos chunks.
11. Cookie/Consent Mode v2: tudo negado por padrão, tags Google só após escolha; Chat (Orla) e Cookie carregam no 1º commit do cliente via `startTransition`, não em idle.
12. Roteamento: dezenas de rotas públicas lazy (hubs SEO, cidades via `*`→`PublicRouteResolver`, diagnóstico, blog) + `/admin` extenso; vários redirects legados.
13. i18n caseiro: 2 dicionários de 700 chaves, `localStorage.locale` ou `navigator.language`, sem URL por idioma; tema caseiro (`wss-theme`, padrão dark, anti-flash inline).
14. Sitemap: 282 URLs (214 `/insights/*`, 15 portfólio, ~20 cidade×serviço), hreflang `en` só em 63 artigos; robots libera 20 bots de IA (inclusive Bytespider/CCBot) e bloqueia `/admin` e `/auth`; manifest laranja `#F76617` sem SW.
15. Fraquezas observáveis: HTML nasce com `opacity:0` (depende de JS), fonte de terceiro, chunks de seção baixados sem rolar, labels em EN na página PT, carrossel sem pausa por foco/reduced-motion.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Fronteira cliente/servidor e modo de renderização](../../03_conhecimento/design/conceitos/37-fronteira-cliente-servidor.md) — Qualidade e performance de front-end
- [Melhoria progressiva (sem JS obrigatório)](../../03_conhecimento/design/conceitos/38-melhoria-progressiva.md) — Qualidade e performance de front-end
<!-- indice:fim -->
