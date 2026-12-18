# 09 — Sintetica aprofundado (componentes, rotas, dívidas técnicas)

> Origem: relatório de um subagente de leitura (Explore) sobre `C:\dev\sintetica_site`, somente leitura.
> Eu não reverifiquei cada linha citada; trate números de linha como pistas a confirmar antes de agir.

## Stack e config
- Dependências: só `next`, `react`, `react-dom`, `nodemailer` (`package.json:11-16`). CSS: `globals.css` (847),
  `zombee.css` (232), `sistemas.css` (122), `seu-site-novo.css` (1184, prefixo `sn-`, variáveis `--sn-*`, paleta ciano).
- `next.config.ts` só tem `reactStrictMode`: sem `images.formats` (AVIF), headers ou redirects.
- `lint` aponta para `next lint` sem config; sem testes, sem `engines`, `next ^15.1.0` flutuante.

## Componentes de UI (`components/ui/`)
| Componente | Client? | Resumo / problemas |
|---|---|---|
| Preloader | sim | Overlay `#studio-preloader`, barra de 2 s, `body.preloader-active`. Visível por padrão (sem JS fica preso). Atraso fixo de 2 s + 0,8 s em toda rota. `clearTimeout` dentro do callback do timeout é código morto. `role=progressbar` sem `aria-valuenow`. |
| CustomCursor | sim | `setState` a cada `mousemove` (re-render por evento) e posiciona por `left/top`; melhor ref + `transform` + rAF. Não esconde o cursor nativo (aparecem dois). Desliga em `pointer:coarse`/reduced-motion. |
| Header | sim (`usePathname`) | Scroll manual com offset 80 px e foco programático (bom). **Sem menu mobile**: `.nav-links{display:none}` ≤768px. Sem `aria-current`. Some em `/seu-site-novo`. |
| Footer | sim só p/ `usePathname` | Mistura idiomas ("ALL RIGHTS RESERVED"), sem contato/privacidade. Route groups `(site)`/`(landing)` evitariam `usePathname`. |
| ScrollAnimationInit + hook | sim | Um IntersectionObserver (`rootMargin -10%`, `threshold .1`). Roda uma vez (`[]`): elementos adicionados depois não são observados; elementos muito altos podem nunca disparar. |
| PreventZoom | sim | Bloqueia pinch, double-tap, gestos, Ctrl+roda e Ctrl +/-/0. Falha WCAG 1.4.4/1.4.10; contradiz o "AAA" declarado em `globals.css:3`. |
| BackHomeLink | server | Redundante com o Header em desktop; `aria-label` difere do texto visível (WCAG 2.5.3). |

## Seções da home (todas Server Components)
Padrão: array `readonly` no topo + subcomponente de card + `<section id class="fold ..." aria-labelledby>` com
`.studio-container`, `.hero-meta` (eyebrow `[0N / ...]`), `.huge-title`, `.reveal`. Ordem em `app/page.tsx:16-22`:
Hero → Purpose → Solutions → Systems → Agent → Media → Contact.
- Hero: `h1.kinetic-title` com `.line-wrapper > .reveal-line`; quebra "AUTOM AÇÃO" com espaço (lê mal em leitor de tela).
- Purpose: ticker CSS 15 s com `aria-hidden` e só 2 itens; **não pausa em reduced-motion**.
- Solutions: `.list-item` com `role=listitem` num `<a>` (sobrescreve semântica); melhor `ul/li`.
- Systems/Agent: `style` inline, `key={index}`, `h4` sem `h3` antes.
- Media: `next/image fill` + `sizes`; WebP de 60–100 KB para cards de 110–160 px (pesado).
- Contact: telefones hardcoded; mesmo número duplicado em `ZombeeInviteSection` e `SistemasInviteSection`.
- `.fold{min-height:100vh}` (`vh` dá salto com barra de endereço mobile; preferir `svh/dvh`).
- `overflow-x:hidden` em html, body, main e `.fold`: mascara overflow e pode quebrar `position:sticky`.

## /zombee e /sistemas
- Page = Server Component com `metadata` própria e `import './<rota>.css'`.
- `ZombeeFlowDiagram`: SVG inline puro, `viewBox 0 0 590 720`, `role=img` com `aria-label` completo, nós com
  hover/foco (`scale(1.08)` + drop-shadow). Problemas: `tabIndex=0` em `<g>` dentro de `role=img`; texto de
  `0.78rem` num SVG reduzido a 340 px de largura fica ~7 px; sem `<title>/<desc>`; transições ignoram reduced-motion;
  `rgba(168,85,247,.5)` hardcoded em vez de variável.
- `ZombeeCaseSection` e `SistemasCaseSection` são parametrizados por props (bom reuso).
- Sistemas usa `direction: rtl` para inverter colunas (hack; melhor `order`/`grid-template-areas`).
- CSS duplicado: bloco "título sem hifenização" copiado 5×; 3 variantes de mockup de celular
  (`.media-phone`, `.zombee-phone-mockup`, `.sistemas-phone-mockup`).

## /seu-site-novo (landing de captação)
- Design system próprio (`sn-*`, Inter via `next/font`), mas herda do layout raiz Preloader de 2 s, CustomCursor,
  PreventZoom e `touch-action:pan-y`. Não respeita reduced-motion (`snGradientShift` infinita).
- `handleScrollTo` copiado 3×; links "Termos"/"Privacidade" apontam para `#inicio`; typo "Arrastaste".
- Formulário (`BriefingFormSection`, 443 linhas): `noValidate`, validação só de vazio, sem `aria-invalid`/
  `aria-describedby`, upload de 1 arquivo (.pdf .docx .doc .txt .ppt .pptx, 25 MB) validado só por extensão,
  `fetch` sem timeout/progresso, sem honeypot/captcha/consentimento LGPD.
- API `app/api/briefing/route.ts`: grava em `public/uploads/briefings` (não funciona em serverless/Vercel),
  e-mail por nodemailer. **Se SMTP não está configurado, loga o briefing (PII) e responde `success:true`** (lead perdido).
  Sem rate limit; valida MIME mas não magic bytes.
- `app/uploads/briefings/[filename]/route.ts`: sem autenticação, `Content-Disposition: inline`,
  `Cache-Control: public, max-age=31536000, immutable`: arquivos confidenciais acessíveis a quem tiver a URL.

## Erro / 404 / assets
- `not-found.tsx` (server) e `error.tsx` (client) sem `metadata`; faltam `global-error.tsx` e `loading.tsx`.
- `public/`: logos SVG, `og-image.png/.jpg`, `twitter-image.png` (alguns não referenciados), `favicon.ico`
  duplicado, sem `apple-touch-icon` nem manifest. OG usa domínio hardcoded (4 arquivos) em vez de `siteUrl`.

## Dívidas técnicas priorizadas
**Alta**
1. Zoom travado (`PreventZoom.tsx`, `layout.tsx:79-87`, `globals.css:51,61`).
2. Sem navegação mobile (`globals.css:785`).
3. Conteúdo invisível sem JS/antes da hidratação (`.reveal`, `.reveal-line`, Preloader). Sugestão: classe `js` no `<html>`.
4. Preloader fixo de 2 s em todas as rotas, inclusive landing.
5. Formulário perde leads em silêncio sem SMTP; uploads públicos e cacheados 1 ano.
6. SEO: `robots.txt` aponta para sitemap inexistente; sem JSON-LD, sem `canonical`; título em inglês.

**Média:** OG hardcoded; CSS duplicado e dois design systems; a11y do diagrama; `role`s redundantes e headings
pulados; reduced-motion incompleto (ticker, logo do preloader, diagrama, landing); cursor com re-render;
`100vh`; telefones duplicados e links `wa.me` sem `?text=`.

**Baixa:** sem testes/eslint/CI; imagens pesadas e sem AVIF; favicon duplicado; idioma misto; sem bundle analyzer.

## Pontos fortes a manter
Server Components por padrão; arrays tipados; `next/image` com `sizes` e `alt`; skip-link, `lang`, `aria-labelledby`,
`focus-visible`; tokens em `:root`; CSS por rota; `escapeHtml` no e-mail e `path.basename` no download.

## Mapa de lacunas do Sintetica ← o que o Web Star resolve
| Lacuna Sintetica | Como o Web Star faz | Receita |
|---|---|---|
| Sem menu mobile | Botão "Menu" com ícone de 2 barras, `aria-expanded`, alvo 2.75rem | 04 §8 |
| Zoom travado | Viewport sem travas; inputs 16px no mobile | 03 |
| Conteúdo invisível sem JS | HTML pré-renderizado já visível | 01/02 |
| Sem JSON-LD/sitemap/hreflang | `@graph` Organization+WebSite+Person, sitemap 114 KB | 02 §6 |
| Reduced-motion incompleto | Regra global `animation-duration:.01ms !important` + por componente | 02 §6 |
| Preloader fixo | Sem preloader; fade de página 0,6 s | 02 §3 |

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Melhoria progressiva (sem JS obrigatório)](../../03_conhecimento/design/conceitos/38-melhoria-progressiva.md) — Qualidade e performance de front-end
<!-- indice:fim -->
