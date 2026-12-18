# 15 - Templates de landing page estudados (padrões, não código)

Data: 2026-10-01. Todos clonados rasos em `C:\dev\aprendizado_frontend\repos_ref\` e lidos (estrutura de pastas, `package.json`, página inicial, CSS/tokens, componentes de seção). Quando digo **[MEDIDO]** rodei `npm install` + build local; **[ESTIMADO]** não construí (instalar Next/React + build era caro) e estimei pelas dependências e `"use client"`; **[LIDO]** vi no código.
Atenção a licenças: copie **padrões**, não código, de qualquer repo GPL/restritivo (Astroship GPL-3.0; Cruip GPL com restrição de redistribuição).

## 1. Os 10 repositórios

### 1.1 AstroWind (onWidget/astrowind) - Astro + Tailwind 4 - MIT
- **Stack [LIDO]:** Astro (package.json `astro ^7.3`), Tailwind 4 via `@tailwindcss/vite`, `astro-icon`, `astro-seo`, `unpic`, `@astrojs/sitemap`, `partytown` (desligado por `hasExternalScripts = false`), `astro-compress`. Zero framework JS (sem React).
- **Pastas:** `src/components/widgets/` (~35 seções: Hero, Hero2, HeroText, Features/2/3, FeatureTabs, Steps, Steps2, Timeline, Stats, Pricing, FAQs, Testimonials, Brands, SocialProof, CallToAction, StickyCTA, Announcement, Bento, Comparison, Countdown, Contact, Newsletter, Video, Gallery, Team, Integrations, QuickStart, Note...), `components/ui/` (Button, Headline, WidgetWrapper, Form, Timeline), `components/common/` (Metadata, StructuredData, Analytics, ApplyColorMode, Intersect, Image, ToggleTheme, Breadcrumbs...), `layouts/` (Layout, PageLayout, LandingLayout, MarkdownLayout), `pages/` com **variações prontas**: `homes/{saas,startup,personal,mobile-app}` e `landing/{click-through,lead-generation,pre-launch,product,sales,subscription}`; `vendor/integration` (integração própria que injeta `astrowind:config` a partir de `src/config.yaml`).
- **Seções/tokens:** página = lista de widgets em `pages/index.astro` (ordem lida: Hero > SocialProof > QuickStart > Features > Content x3 > Steps > Features2 > Timeline > Note > BlogHighlightedPosts > FAQs > Stats > CallToAction). Tokens como **variáveis `--aw-color-*`** (primary/secondary/accent/text-heading/text-default/text-muted/bg-page) em `CustomStyles.astro`, mapeadas no Tailwind via `@theme { --color-primary: var(--aw-color-primary) }`. Dark mode por classe `.dark`. `WidgetWrapper` padroniza `section` + container `max-w-7xl px-4 md:px-6 py-12 md:py-16 lg:py-20` + fundo em slot.
- **Animações:** componente `Intersect.astro` (custom element `<aw-intersect>` + IntersectionObserver): variante Tailwind customizada `@custom-variant intersect`, classes `intersect-once intersect-quarter motion-safe:md:opacity-0 motion-safe:md:intersect:animate-fade`; keyframe `fadeInUp` (opacity + translateY .75rem, 0,5 s). Stagger por lote limitado (60 ms, máx. 4 passos) e só um nível de fade por seção. Só em `md+` e `motion-safe`.
- **Peso do JS:** praticamente só os custom elements pequenos (menu, tema, intersect); sem hidratação de framework. **[ESTIMADO]** poucos KB gzip no total (não buildei; o Astroship, mesma família, mediu 0 arquivos JS).
- **SEO/infra:** `StructuredData.astro` com `WebSite` + `Organization` ligados por `@id`; FAQs emite `FAQPage`; fontes via **Astro Fonts API** (Inter variável, subset latin, fallback métrico automático); config de deploy para Netlify, Vercel, nginx, Docker e Cloudflare (wrangler).
- **Fortes:** arquitetura de widgets + config central; muitas variações; a11y (Image exige `alt`); zero JS de framework; i18n e blog incluídos.
- **Fracos:** configuração por YAML + integração vendor tem curva de aprendizado; muitos widgets que você não usa (apagar); visual "template genérico" azul.
- **Padrão a copiar:** (1) widgets como unidade de seção + `WidgetWrapper` único para espaçamento/container; (2) tokens semânticos em variáveis CSS mapeados no `@theme`; (3) reveal-on-scroll como variante CSS + observer único, apenas `md+` e `motion-safe`; (4) JSON-LD com `@id` encadeado; (5) scripts de tema inline no head. Licença **MIT**.

### 1.2 Astroship (surjithctly/astroship) - Astro 5 + Tailwind 4 - GPL-3.0
- **Stack [LIDO]:** Astro 5.5, Tailwind 4 (`@tailwindcss/vite`), `astro-navbar`, `astro-icon`, `astro-seo`, `@astrojs/sitemap`, fontes `@fontsource-variable/{inter,bricolage-grotesque}`, `sharp`.
- **Pastas:** `src/components/` plano (hero, features, logos, cta, pricing, footer, contactform, navbar/, ui/), `layouts/Layout.astro`, `pages/{index,pricing,about,contact,blog,404}.astro`, `content/{blog,team}` (collections).
- **Seções:** home = `<Container>` + Hero > Features > Logos > Cta (4 blocos). Hero em grid 2 colunas (`lg:grid-cols-2`), título `text-5xl lg:text-6xl xl:text-7xl lg:tracking-tight`; imagem via `<Picture widths=[200,400,600] sizes=... format="avif" loading="eager">`.
- **Tokens:** quase nenhum: só `--font-sans` no `@theme` e utilitários Tailwind direto; border-color default restaurado por compat v3.
- **Animações:** nenhuma significativa (zero JS animado).
- **Peso [MEDIDO] (npm install + `astro build`, 10 páginas, 20 s):** **0 arquivos .js** emitidos em `dist/` (só 1 `<script>` inline na home), **CSS único 42 KB bruto / ~7,7 KB gzip**, HTML da home **26 KB bruto / ~8,5 KB gzip**, imagem hero 39 KB PNG virou webp 10-24 KB; 10 woff2 emitidos (latin, latin-ext, cyrillic, greek, vietnamese x 2 fontes), dos quais o navegador baixa só os de `unicode-range` necessários. É o melhor exemplo medido de "landing leve".
- **Fortes:** simplicidade, página inteira legível em 5 minutos, peso mínimo. **Fracos:** pouca a11y/SEO (title genérico, OG fixo), sem tokens/tema escuro, CSS de 42 KB por utilitários não purgados? (provável conteúdo de blog/typography; [NÃO CONFIRMADO]), licença GPL-3.0.
- **Padrão a copiar:** home curta (4 blocos) com hero em 2 colunas e `Picture` com `sizes`; layout que calcula canonical e OG com `Astro.site`. **Não copie código** (GPL-3.0).

### 1.3 shadcn-landing-page (nobruf/shadcn-landing-page) - Next 14 + shadcn/ui - MIT
- **Stack [LIDO]:** Next 14.2 (App Router), React 18, Tailwind 3 (`tailwind.config.ts`, variáveis HSL do shadcn), Radix (accordion, navigation-menu, sheet, select...), `next-themes`, `react-hook-form`+`zod`, `embla-carousel-react`, `@devnomic/marquee`, `lucide-react`.
- **Pastas:** `app/{layout,page,globals.css}`, `components/layout/sections/` (hero, sponsors, benefits, features, services, testimonial, team, community, pricing, contact, faq, footer), `components/layout/{navbar,theme-provider,toogle-theme}`, `components/ui/*` (shadcn).
- **Ordem em `page.tsx`:** Hero > Sponsors > Benefits > Features > Services > Testimonial > Team > Community > Pricing > Contact > FAQ > Footer.
- **Tokens:** shadcn: `--background/--foreground/--primary/--muted/...` em HSL, claro/escuro por classe; hero usa gradiente no texto (`bg-gradient-to-r ... bg-clip-text text-transparent`).
- **Animações:** transições Tailwind; marquee de logos; sem lib de scroll.
- **Peso JS [ESTIMADO]:** alto para uma landing: React + Radix (vários pacotes) + RHF + zod + embla + next-themes; seções com `"use client"` e hooks (`useTheme` no hero para trocar imagem). Faixa provável 150-250 KB JS gzip na home, a medir.
- **Fortes:** cobre todas as seções clássicas, dark mode, acessível via Radix. **Fracos:** peso; hero depende de `useTheme` (client); formulário só faz `mailto:` (sem backend, sem anti-spam); metadata com URLs de OG hardcoded para Cloudinary; `lang="pt-br"` ok.
- **Padrão a copiar:** pasta `sections/` com 1 arquivo por seção e `page.tsx` só compondo; badge "novo" + hero com palavra em gradiente; accordion FAQ com Radix só onde precisa. Licença **MIT**.

### 1.4 Cruip Open React Template (cruip/open-react-template) - Next 15 + Tailwind 4 - GPL, uso permitido com restrição
- **Stack [LIDO]:** Next 15.1, React 19, Tailwind 4 (`@tailwindcss/postcss`, plugin forms), `@headlessui/react`, **AOS** (animate-on-scroll), `next/font` (Inter + fonte local "nacelle" 4 woff2).
- **Pastas:** `app/(default)/page.tsx` + `app/(auth)/...`; `app/css/{style.css, additional-styles/{theme.css,utility-patterns.css}}`; `components/` (hero-home, workflows, features, testimonials, cta, spotlight, modal-video, page-illustration, ui/{header,footer,logo}).
- **Ordem:** PageIllustration (decoração) > Hero > Workflows > Features > Testimonials > Cta.
- **Tokens:** escala tipográfica completa no `@theme` com line-height e letter-spacing por tamanho (`--text-5xl: 3.5rem; --text-5xl--line-height: 1`...), `--font-inter`, `--font-nacelle`; `utility-patterns.css` define `.btn`, `.form-input` etc. como componentes.
- **Animações:** AOS (`once:true, disable:"phone", duration:600`) com atributos `data-aos="fade-up" data-aos-delay` e overrides CSS custom (translate de 10 px); título com **gradiente animado** (`animate-[gradient_6s_linear_infinite]`, `bg-[length:200%_auto] bg-clip-text text-transparent`); botões com borda gradiente via `mask-composite`; componente `spotlight` (hover luminoso, client).
- **Peso JS [ESTIMADO]:** Next+React base + AOS (~14 KB gz, [NÃO CONFIRMADO]) + headlessui só no header/testimonials; 4 componentes `"use client"` (modal-video, spotlight, testimonials, header). Home provavelmente 100-130 KB JS gzip.
- **Fortes:** visual polido "dark premium" com gradientes, tipografia refinada, estrutura enxuta (6 blocos). **Fracos:** AOS é lib legada e desligada no mobile (conteúdo aparece sem animação, ok); classes arbitrárias enormes no JSX; metadata de exemplo ("Create Next App").
- **Padrão a copiar:** escala tipográfica com tracking negativo em tokens; gradiente animado no `<h1>` (`background-size:200%`, keyframe só de `background-position`); desabilitar animações de scroll no mobile; botão com sombra interna `inset 0 1px rgba(255,255,255,.16)`. **Não copie código/assets** (licença: GPL + "não revenda/redistribua").
- Obs.: `tailwind-landing-page-template` (Cruip "Planet", mesma base, mesmo licenciamento) tem hero > BusinessCategories > FeaturesPlanet > LargeTestimonial > Cta, mais um acordeão e banner; mesma conclusão.

### 1.5 Vercel Next.js SaaS Starter (nextjs/saas-starter) - Next 15 canary + React 19 - MIT
- **Stack [LIDO]:** Next 15.6 canary, Tailwind 4, `radix-ui`, `lucide-react`, Drizzle + Postgres, Stripe, `jose`, SWR, Server Actions.
- **Pastas:** `app/(dashboard)/{page,pricing,dashboard/...}`, `app/(login)`, `app/api/stripe/{checkout,webhook}`, `components/ui` (button, card, input...), `lib/`, `middleware.ts`.
- **Landing:** `page.tsx` única com 3 `<section>`: hero em grid 12 colunas (texto à esquerda + componente `Terminal` animado à direita), grade de 3 features com ícones, CTA final. A página de **pricing** (`app/(dashboard)/pricing`) lê os preços do Stripe no servidor.
- **Peso JS [ESTIMADO]:** baixo na landing (quase tudo server component; só `Terminal` client + botões); mas o app inclui SWR/Radix nas rotas internas.
- **Fortes:** referência de arquitetura **fullstack** (auth, billing, webhook) e App Router limpo; landing minimalista. **Fracos:** a landing é um placeholder, não um modelo de conversão; sem SEO (sem sitemap/robots), sem tema escuro.
- **Padrão a copiar:** hero com "demonstração viva" ao lado (um terminal animado em vez de screenshot); preços buscados do provedor no servidor; route groups para separar marketing de app. Licença **MIT**.

### 1.6 Taxonomy (shadcn-ui/taxonomy) - Next (App Router + Pages) - MIT
- **Stack [LIDO]:** Next + Contentlayer + Prisma + NextAuth + Stripe + Tailwind 3 + shadcn/ui; `app/(marketing)`, `(docs)`, `(dashboard)`, `(editor)`, `(auth)`; `config/{site,marketing,docs,dashboard,subscriptions}.ts`; `robots.ts`, `opengraph-image.jpg`.
- **Landing (`(marketing)/page.tsx`, 226 linhas):** 3 seções: hero (badge + h1 + 2 CTAs; busca estrelas do GitHub com `fetch` e `revalidate: 60`), `#features` (cards em grid sobre fundo `bg-slate-50 dark:bg-transparent`), `#open-source` (texto + link). 
- **Padrão forte:** **configuração em arquivos TS** (`config/site.ts`, `marketing.ts` com itens de navegação) separando conteúdo de componentes; `font-heading` com `next/font`; `tailwind-indicator` (debug de breakpoint em dev); `site-footer`, `mode-toggle`, `toc` para docs.
- **Peso JS [ESTIMADO]:** moderado (Radix dropdown/mode-toggle/next-themes). **Fracos:** repo é **demo antiga** (2022, Pages+App misturado; depende de Contentlayer, descontinuado/instável [NÃO CONFIRMADO]); landing mínima.
- **Padrão a copiar:** `config/site.ts` como fonte única de nome, URL, links; componente `tailwind-indicator`; tipografia de heading com fonte própria. Licença **MIT**.

### 1.7 next-saas-stripe-starter (mickasmt) - Next 16 + React 19 - MIT
- **Stack [LIDO]:** Next 16.3, React 19.2, Tailwind 4 (`@theme inline`, cores **oklch**), shadcn 4 + `@base-ui/react`, `tw-animate-css`, Better Auth, Drizzle (Neon), Stripe 22, Fumadocs (docs/blog/changelog), `next-themes`, `sonner`, `zod` 4, `sharp`. Repo **muito recente** (commit de 2026-09-28).
- **Pastas:** `app/{(marketing),(app),(auth),(docs)}`, `components/marketing/*` (hero-starter, stack-marquee, modules-showcase, why-modular, closing-cta, reveal, site-header, site-footer, pricing/), `config/site.ts`, `lib/metadata.ts` (`buildMetadata`), `app/{robots,sitemap,opengraph-image}.ts(x)`, `AGENTS.md`.
- **Landing (ordem lida):** HeroStarter > StackMarquee > ModulesShowcase > WhyModular > ClosingCta; comentário no topo manda substituir tudo e apagar 8 componentes (template com instruções para troca).
- **Animações:** `reveal.tsx` (client, IntersectionObserver, fade-up uma vez, fallback se não há IO: define `data-revealed`); marquee (animação CSS); `site-header-backdrop` (client).
- **Peso JS [ESTIMADO]:** a landing usa 8 componentes marketing com `"use client"` (tabs, demos, pricing, header); Next 16 + Base UI; provável 120-200 KB gz na home.
- **Fortes:** **melhor esqueleto de SEO** entre os lidos (robots, sitemap por módulos ligados/desligados, OG dinâmico, `buildMetadata` com canonical), tokens oklch, módulos desligáveis. **Fracos:** muito acoplado à stack (auth/billing); landing explica o próprio starter.
- **Padrão a copiar:** `buildMetadata()` central; `Reveal` mínimo com fallback sem IO; sitemap condicionado a features; CSP restrita para SVG em `next/image`. Licença **MIT**.

### 1.5b SaaS-Boilerplate (ixartz/SaaS-Boilerplate) - Next + next-intl - MIT
- **Stack [LIDO]:** Next (App Router, `src/proxy.ts`), `next-intl` v4, Drizzle, Zod 4, Playwright + Vitest + Checkly + Knip + Lefthook + commitlint + Codecov (**é o único com suíte de qualidade pronta**), Crowdin para i18n.
- **Landing:** `src/templates/{Navbar,Hero,Sponsors,Features,Pricing,FAQ,CTA,Footer}.tsx` compostos em `app/[locale]/(marketing)/page.tsx` nessa ordem; `features/landing/{CenteredHero,Section,...}` são primitivas; título com palavra em gradiente `from-indigo-500 via-purple-500 to-pink-500 bg-clip-text` (via `t.rich` com tag `important`).
- **Pontos fortes:** i18n por tradução rica (textos fora do JSX), testes e2e e integração, `robots/sitemap`; **fracos:** `next-intl` + React aumentam bundle; a landing é genérica.
- **Padrão a copiar:** textos em arquivos de mensagens (`locales/`) com marcação rica para destacar palavras; template em 8 blocos desacoplados; pipeline de qualidade (lint, knip para código morto, lefthook). Licença **MIT**.

### 1.8 Magic UI (magicuidesign/magicui) - registry de componentes animados - MIT (só como referência)
- **Estrutura [LIDO]:** monorepo `apps/www` (docs/site) com `registry/magicui/` (**~79 componentes**: marquee, blur-fade, animated-gradient-text, bento-grid, border-beam, shimmer-button, number-ticker, text-animate, particles, globe, retro-grid, meteors, ripple, dock, safari/iphone mockups, hero-video-dialog...), distribuídos como **shadcn registry** (`registry.json`; você copia o arquivo para seu projeto).
- **Animação:** keyframes no `globals.css` mapeados como `--animate-*` no Tailwind 4 (`--animate-marquee`, `--animate-gradient: gradient 8s linear infinite`, `--animate-shiny-text`, `--animate-shimmer-slide`, `--animate-meteor`). **Marquee e animated-gradient-text são CSS puro** (marquee: classes com `--duration` e `--gap`, children repetidos 4x); outros (`blur-fade`, `number-ticker`, `text-animate`) usam `motion` (framer-motion) e portanto JS.
- **Peso:** por componente; os CSS-only custam ~0 KB de JS; os com `motion` somam o runtime (dezenas de KB gz [NÃO CONFIRMADO]); `globe`, `particles`, `icon-cloud` trazem libs pesadas (cobe, canvas): evite em landing de performance.
- **Padrão a copiar:** API `--duration/--gap/--speed` via CSS custom properties para parametrizar animações; `pauseOnHover`/`reverse` por classe; **lista de efeitos que são CSS-only** para escolher primeiro. Aceternity (não clonei) segue a mesma linha, mais pesada [NÃO CONFIRMADO].

### 1.9 (Referência rápida) html5up / templates CSS-only
- Não clonei: o HTML5 UP distribui templates em HTML+CSS+jQuery (CCA 3.0 com atribuição) [NÃO CONFIRMADO licença atual]; padrão útil: seção = `<section>` com `#id`, navegação âncora, **CSS puro sem build**, peso mínimo, mas jQuery/scrollex legado e acessibilidade irregular. Para "CSS-only moderno", os repos de referência já estudados nos docs 10/11 (open-props, pico, smolcss, modern-css-reset, cq-demos) são melhores base que html5up.

## 2. Tabela comparativa

| Repo | Stack | Licença | JS cliente (landing) | Peso CSS/HTML | Tokens | Animação | Dark | SEO pronto | Melhor para |
|---|---|---|---|---|---|---|---|---|---|
| AstroWind | Astro+TW4 | MIT | ~0 (custom elements) [ESTIMADO] | n/m | variáveis `--aw-*` + `@theme` | IO + keyframe fadeInUp | classe + script inline | sitemap, JSON-LD, SEO meta, fontes | institucional/landing leve completa |
| Astroship | Astro 5+TW4 | GPL-3.0 | **0 .js [MEDIDO]** | CSS 42 KB (7,7 gz) HTML 26 KB (8,5 gz) [MEDIDO] | só fonte | nenhuma | não | sitemap, canonical, OG | ponto de partida mínimo |
| shadcn-landing-page | Next14+shadcn | MIT | alto ~150-250 KB gz [ESTIMADO] | n/m | HSL shadcn | transições + marquee | next-themes | só metadata | cobertura de seções |
| Cruip Open (React) | Next15+TW4 | GPL restrito | médio ~100-130 KB gz [ESTIMADO] | n/m | escala tipográfica `@theme` | AOS + gradiente animado | só escuro | nenhum | estética premium dark |
| Vercel saas-starter | Next15 canary | MIT | baixo na landing [ESTIMADO] | n/m | shadcn/Tailwind | Terminal animado | não | nenhum | arquitetura fullstack |
| Taxonomy | Next+Contentlayer | MIT | médio [ESTIMADO] | n/m | HSL + `config/*.ts` | mínima | next-themes | robots, OG | config de conteúdo, docs |
| next-saas-stripe-starter | Next16+TW4 | MIT | médio-alto [ESTIMADO] | n/m | oklch `@theme inline` | Reveal IO + marquee CSS | next-themes | **robots, sitemap, OG, buildMetadata** | SEO e módulos |
| SaaS-Boilerplate | Next+next-intl | MIT | médio [ESTIMADO] | n/m | shadcn | gradiente texto | sim | robots, sitemap | i18n e qualidade/testes |
| Magic UI | registry TW4+motion | MIT | por componente | n/m | `--animate-*` | 79 efeitos | sim | n/a | vitrine de efeitos (referência) |
| html5up (ref.) | HTML/CSS/jQuery | CCA | jQuery | n/m | nenhum | scrollex | não | nenhum | histórico, não recomendado |

n/m = não medido (não construí).

## 3. Observações transversais (o que os repos fazem igual)

1. **Uma pasta de seções, uma página que apenas compõe.** (`widgets/`, `sections/`, `templates/`, `components/marketing/`) e textos/dados em config ou mensagens (`config.yaml`, `config/site.ts`, `locales/`).
2. **Um wrapper de seção padroniza o ritmo vertical e o container** (`WidgetWrapper`, `Section`): `max-w-7xl`, `px-4 md:px-6`, `py-12 md:py-16 lg:py-20`. Muda uma vez, vale para tudo.
3. **Tokens semânticos** (primary, muted, text-heading, bg-page) e não cores cruas; Tailwind 4 `@theme` + variáveis CSS. Os de 2026 migram para **oklch**.
4. **Reveal-on-scroll** é quase sempre IntersectionObserver ou AOS, *once*, desligado no mobile ou com `motion-safe`.
5. **Gradiente de texto no h1** (`bg-clip-text text-transparent`) aparece em 4 de 10 repos (Cruip animado, shadcn, SaaS-Boilerplate, Astro CSS) e é CSS puro.
6. **Dark mode:** classe `.dark` + script inline no head (AstroWind) ou next-themes (Next).
7. **Ninguém entrega CSP/headers; poucos entregam sitemap/robots/JSON-LD** (só next-saas-stripe-starter, SaaS-Boilerplate, AstroWind).
8. **Leveza:** os templates Astro são os únicos com ~0 JS; os Next pagam React+hidratação por seção `"use client"`. Regra: marcar como client só o menor componente interativo.
9. **Fraqueza recorrente:** formulário de contato falso (`mailto:`) ou ausente; sem anti-spam, sem backend (ver arquivo 14).

## 4. Anatomia de uma landing de alto nível

Ordem típica (consenso entre AstroWind, shadcn-landing-page, SaaS-Boilerplate, Cruip, next-saas-stripe-starter), com a função de cada bloco e o padrão de layout observado:

| # | Seção | Função na conversão | Padrão de layout observado | Cuidado de performance/a11y |
|---|---|---|---|---|
| 0 | Header/Navbar | orientar, CTA persistente | logo + 4-5 âncoras + botão primário; sticky; menu mobile (Sheet/ToggleMenu) | JS mínimo, `aria-expanded`, foco visível |
| 1 | **Hero** | prometer o resultado em 5 s; levar ao CTA | h1 com palavra-chave em gradiente, subtítulo 1-2 linhas, 2 CTAs (primário + secundário), selo "novo/free", mídia à direita (imagem, terminal, mockup); `py-20 md:py-32` | única imagem LCP `eager`+`fetchpriority`; sem carrossel; animação só de entrada |
| 2 | **Prova social curta** (logos/sponsors/stack) | reduzir risco logo após a promessa | faixa de logos em grid ou **marquee CSS** | SVG, `alt`, pausar animação em hover/`prefers-reduced-motion` |
| 3 | **Benefícios** | traduzir recurso em ganho | 3 colunas com ícone + título + frase; às vezes bento | texto real, não imagem |
| 4 | **Como funciona** (Steps/Timeline/Workflows) | tirar o medo do processo | 3-4 passos numerados, linha/ícone conectando | `ol` semântico |
| 5 | **Recursos/Serviços** (Features, Services, Content alternado) | detalhar a oferta | blocos alternados imagem/texto, tabs (FeatureTabs), bento | imagens lazy com `sizes` |
| 6 | **Casos/Depoimentos** | prova detalhada | cards com avatar, citação grande (LargeTestimonial), carrossel opcional (embla) | evitar carrossel autoplay; citação em `blockquote` |
| 7 | **Números** (Stats) | credibilidade quantificada | 3-4 contadores | contador animado só se agregar |
| 8 | **Preços/Planos** | decidir | 2-3 cards, plano destacado, toggle mensal/anual | tabela acessível, preço em texto |
| 9 | **Equipe/Comunidade** (opcional) | confiança humana | grid de fotos | imagens leves |
| 10 | **Contato/Lead** | capturar | formulário curto + dados de contato (shadcn: card com endereço/telefone/horário) | anti-spam, labels, erros acessíveis (ver arquivo 14) |
| 11 | **FAQ** | derrubar objeções finais; SEO (`FAQPage`) | acordeão (`details/summary` ou Radix Accordion) | `details` nativo = 0 JS |
| 12 | **CTA final** | repetir a ação | faixa com h2 curto + botão primário, fundo contrastante | um só CTA |
| 13 | **Footer** | navegação, legal, redes | 3-4 colunas de links, logo, copyright, política/termos (LGPD) | links reais, contraste |

Regras extraídas: (a) um CTA primário em todo o fluxo e repetido no hero, meio e final; (b) alternar fundo claro/escuro/cinza entre seções (`isDark`, `bg-slate-50`) para ritmo visual; (c) prova social aparece **duas vezes** (logos no topo, depoimentos no meio); (d) landings de conversão específicas (AstroWind `landing/*`: click-through, lead-generation, pre-launch, sales, subscription) **removem o header e cortam seções** para focar em um único objetivo; (e) uma landing de 5 blocos (Astroship: Hero > Features > Logos > CTA) já cumpre a função se a oferta é simples.

## 5. Recomendação resumida para o projeto

- Estrutura: `sections/` com um arquivo por seção + `SectionWrapper` + tokens semânticos (padrão AstroWind) + `config/site` único (padrão Taxonomy).
- Animação: IO único com variante CSS, `motion-safe` e só em `md+`; gradiente animado no h1 como no Cruip (CSS), marquee CSS como no Magic UI; evitar AOS e `motion` se o orçamento de JS é apertado.
- SEO: `buildMetadata()`, sitemap/robots nativos, JSON-LD encadeado por `@id`, FAQ semântico.
- Leveza: se o conteúdo é majoritariamente estático, Astro dá 0 KB de JS (medido no Astroship); em Next, mantenha seções como server components e isole os `"use client"`.
- Formulário e segurança: seguir `14_lacunas_repos_seguranca_seo_tooling.md` (nenhum template estudado resolve isso).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Elementos de forma: ponto, linha, plano](../../03_conhecimento/design/conceitos/01-elementos-de-forma.md) — Design gráfico
- [Espaço negativo e figura/fundo](../../03_conhecimento/design/conceitos/03-espaco-negativo.md) — Design gráfico
- [Escala e proporção](../../03_conhecimento/design/conceitos/10-escala-e-proporcao.md) — Design gráfico
- [Equilíbrio, simetria e assimetria](../../03_conhecimento/design/conceitos/13-equilibrio.md) — Design gráfico
- [Animação e transição](../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md) — Design gráfico
- [Primeira dobra e herói](../../03_conhecimento/design/conceitos/19-primeira-dobra-e-heroi.md) — Layout e composição de página
- [Estrutura e sequência de seções](../../03_conhecimento/design/conceitos/20-estrutura-e-sequencia-de-secoes.md) — Layout e composição de página
<!-- indice:fim -->
