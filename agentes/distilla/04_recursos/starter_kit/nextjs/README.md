# Starter Next.js 15 para landing pages

> Sobe para: [04_recursos/starter_kit/](../README.md).

Template genérico: Next 15 (App Router) + React 19 + TypeScript strict. **Sem Tailwind e sem libs de animação** (só CSS + IntersectionObserver). Lenis é opcional e vem desligado. Conteúdo sempre no HTML do servidor; efeitos são melhoria.

Verificação feita: ver `TESTADO.md`. First Load JS da home: 105 kB.

## Rodar

```bash
cp .env.example .env.local     # ajuste NEXT_PUBLIC_SITE_URL
npm install
npm run dev                    # desenvolvimento
npm run build && npm start     # produção local
npm run typecheck
```

## Como copiar para outro projeto

1. Copie a pasta inteira (sem `node_modules` e `.next`; mantenha `package-lock.json`).
2. `npm install` dentro dela.
3. Renomeie o pacote em `package.json`.
4. Siga "O que trocar" abaixo e apague seções de exemplo que não usar (remova também o import em `app/page.tsx`).
5. Para usar só alguns componentes em projeto Next existente, copie `components/ui/*`, `lib/*` e os blocos de CSS correspondentes em `styles/components.css`; garanta o `@layer` declarado no topo de `globals.css` e o script de boot do `layout.tsx` (classe `js` + tema).

## O que trocar

| O que | Onde |
|---|---|
| Marca, título, descrição, e-mail, redes (`sameAs`), nav, rotas do sitemap | `lib/site.ts` |
| URL pública | `NEXT_PUBLIC_SITE_URL` (`.env`) — usada em metadataBase, canonical, OG, sitemap, robots, JSON-LD |
| Textos de cada seção | topo de cada arquivo em `components/sections/*` (bloco `DADOS`) |
| Cores e tema (claro/escuro) | `app/globals.css`, bloco `@layer tokens` (3 conjuntos: claro, `prefers-color-scheme`, `data-theme=dark`; mantenha-os iguais) |
| Escala de fonte e espaço | mesmos tokens `--step-*` e `--space-*` (gerados pela fórmula Utopia, guia 10 §2) |
| Fonte | pilha do sistema por padrão (`body` em `globals.css`). Para fonte própria use `next/font` no layout |
| Imagem OG | `app/opengraph-image.tsx` (gerada); ou apague e use `public/og.jpg` em `metadata.openGraph.images` |
| Ícone | `app/icon.svg` (adicione também `apple-icon.png` 180x180 e manifest se precisar) |
| Envio do formulário | `.env`: `RESEND_API_KEY`+`CONTACT_TO`+`CONTACT_FROM`, ou `CONTACT_WEBHOOK_URL` |
| Cabeçalhos de segurança | `next.config.ts` |
| Bloquear indexação em staging | `ALLOW_INDEXING=0` |

## Toggles (todos desligados por padrão)

- **Scroll suave (Lenis)**: `NEXT_PUBLIC_SMOOTH_SCROLL=1` e rebuild (variável `NEXT_PUBLIC_` é embutida no build), ou `<SmoothScroll enabled />` no `app/layout.tsx`. Com reduced-motion o Lenis não é criado; âncoras usam `scrollTo` com offset de 80 px (`headerOffset`). O CSS do Lenis está embutido em `styles/components.css` (não importa `lenis.css`). Custo: um chunk lazy (18,7 kB raw / 5,5 kB gz medido) só quando ligado.
- **View Transitions**: `NEXT_VIEW_TRANSITIONS=1` liga `experimental.viewTransition` no `next.config.ts` e então envolva `{children}` do layout com `<ViewTransitions>` (`components/ViewTransitions.tsx`). Atenção: ligar a flag faz o Next usar o React experimental embutido, **+12 kB** no First Load JS (105 -> 118 kB medido). Numa landing de uma rota o ganho é nulo; só compensa com páginas internas. O CSS de reduced-motion já está pronto.

## Estrutura

```
app/
  layout.tsx            viewport (zoom livre), metadataBase, script anti-flash, skip-link, JSON-LD, header/footer
  page.tsx              composição das seções
  globals.css           @layer, tokens fluidos, reset, layout, reduced-motion
  sitemap.ts robots.ts opengraph-image.tsx twitter-image.tsx icon.svg
  api/contact/route.ts  validação servidor, limites, rate limit, 503 sem provider
components/
  ui/                   Header, ThemeToggle, Reveal, SmoothScroll, DotField, StickyScene, ContactForm
  sections/             Hero, Proof, Services, Process, Faq, Contact, Footer (dados tipados no topo)
  JsonLd.tsx            Organization + WebSite (@graph)
  ViewTransitions.tsx   opcional
lib/                    site.ts, contact.ts (validação compartilhada), useReveal.ts, dotField.ts, usePrefersReducedMotion.ts
styles/                 components.css (ui) e sections.css, ambos em @layer components
```

## Decisões que valem lembrar

- **Sem JS tudo aparece**: o script inline do layout põe `class="js"` no `<html>`; só então o CSS esconde `.reveal`. Contrapartida: se o script inline roda mas o bundle falha, `.reveal` abaixo da dobra fica oculto. Não use `Reveal` no h1/hero.
- **Reveal**: um IntersectionObserver para a página toda (`lib/useReveal.ts`), classe aplicada direto no DOM (sem re-render).
- **Header**: menu por `hidden` + `aria-expanded`; Esc fecha e devolve foco; foco fora do header fecha (não prende o foco, o painel é um dropdown). Sem JS os links aparecem em linha.
- **Tema**: `light`/`dark` com `data-theme` e `color-scheme`; sem JS segue o sistema. Ícone trocado por CSS (sem mismatch de hidratação).
- **StickyScene**: CSS puro com `view-timeline` no pai alto (250vh) e `@supports (animation-timeline: view())`. Faixas calibradas para pai 250vh/filho 100svh (pin ocupa ~28% a ~71% do range `cover`); se mudar as alturas, recalibre. Fallback JS escreve `--p`. Em reduced-motion não há pin.
- **DotField**: o módulo de desenho só é baixado quando o canvas chega perto da viewport; pausa fora da tela, com aba oculta e em reduced-motion; só escuta ponteiro com mouse.
- **Formulário**: a API valida de novo no servidor (mesmas regras em `lib/contact.ts`), limita corpo a 10 kB, confere Origin, aplica rate limit (5 por 10 min por IP, em memória) e só responde 200 depois de entregar. Sem provider = 503; falha do provider = 502; honeypot = 400 (não finge sucesso). O formulário exige JS (há `<noscript>` com e-mail). SMTP direto (nodemailer) não está incluído: use Resend/webhook ou adicione nodemailer na rota.
- **Rate limit em memória** não é compartilhado entre instâncias (serverless): para produção use Redis/KV ou o WAF da hospedagem. Atrás de proxy confie apenas em proxy conhecido para `x-forwarded-for`.
- **CSP**: não incluída. O script de boot e o JSON-LD são inline; CSP estrita exige nonce (renderização dinâmica, perde o estático). Se precisar, use middleware com nonce ou `script-src 'sha256-...'` do script de boot.
- **Imagens**: `images.formats` já tem avif/webp; o template não usa `next/image` ainda. Use `<Image priority>` só no LCP e informe `width/height`.
- **`content-visibility`**: a utilitária `.cv-auto` existe, mas não é aplicada; use com `contain-intrinsic-size` realista.

## Mapa guia -> arquivo

| Guia (03_conhecimento/topicos/) | Arquivo(s) |
|---|---|
| 01 stack e renderização | `app/page.tsx` (SSG), `components/ui/*` (client só onde há interação) |
| 06 nav / menu mobile | `components/ui/Header.tsx`, bloco Header em `styles/components.css`, skip-link em `layout.tsx` |
| 07 scroll reveal | `components/ui/Reveal.tsx`, `lib/useReveal.ts`, `.reveal` em `styles/components.css` |
| 08 scroll suave | `components/ui/SmoothScroll.tsx`, bloco Lenis em `styles/components.css` |
| 09 sticky / scroll-driven | `components/ui/StickyScene.tsx`, `components/sections/Process.tsx`, bloco `.pin` em `styles/components.css` |
| 10 canvas reativo | `components/ui/DotField.tsx`, `lib/dotField.ts` |
| 13 transições de página | `components/ViewTransitions.tsx`, `next.config.ts` |
| 15 reduced-motion | `globals.css` (camada global), CSS por componente, `lib/usePrefersReducedMotion.ts`, checagens em `useReveal`/`dotField`/`SmoothScroll`/`StickyScene` |
| 16 acessibilidade | viewport sem trava, skip-link, `Header`, `ContactForm`, `:focus-visible` |
| 20 SEO | `app/layout.tsx` (metadata), `components/JsonLd.tsx`, `app/sitemap.ts`, `app/robots.ts`, `opengraph-image.tsx`, `lib/site.ts` |
| 21 tema | script em `layout.tsx`, `ThemeToggle.tsx`, tokens em `globals.css` |
| 22 organização CSS | `@layer reset, tokens, layout, components, utilities` em `globals.css`; `styles/*` |
| 23 formulários | `ContactForm.tsx`, `lib/contact.ts`, `app/api/contact/route.ts` |
| 28 receita landing | `app/page.tsx` e `components/sections/*` seguem a ordem do passo 1 |
| 10_repos... §12 CSS base | `app/globals.css` (tokens fluidos, reset, `.container`, `.grid-auto`, `.stack`, `.switcher`, container query no `.card-wrap`) |

**Arquivos de configuração:** `package.json` e `package-lock.json` (dependências travadas), `next.config.ts`
(configuração do Next), `tsconfig.json` (TypeScript). Pastas: [app/](app/README.md), [components/](components/README.md),
[lib/](lib/README.md), [styles/](styles/README.md).
