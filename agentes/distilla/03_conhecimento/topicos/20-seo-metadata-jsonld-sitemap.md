# SEO técnico: metadata, JSON-LD, sitemap, robots, manifest, pré-render

**Resumo em 3 linhas**
- Base: `title`/`description` únicos, `canonical`, Open Graph/Twitter com URL absoluta vinda de uma variável de ambiente, `hreflang` e JSON-LD `@graph`.
- Entregar conteúdo no HTML (pré-render/SSG/SSR) e semântica correta; `sitemap.xml` e `robots.txt` coerentes; manifest e ícones completos.
- Não deixar URLs/domínio hardcoded em vários arquivos e não publicar páginas privadas sem `noindex`.

**Quando usar / quando NÃO usar**
- Sempre em páginas públicas. NÃO indexar: `/admin`, `/login`, relatórios por token, páginas de teste/lab (use `robots`/`noindex`).

## Como funciona (princípio)
Buscadores e pré-visualizadores leem o HTML inicial. SPA sem pré-render depende de JS para ter conteúdo/metadados; por isso o site estudado A pré-renderiza por rota (`data-ssr-route`) injetando canonical e JSON-LD no build. JSON-LD descreve entidades (`Organization`, `WebSite`, `Service`, `FAQPage`) que o buscador entende sem inferir.

## Receita genérica
**1) `<head>` (HTML puro; Astro/Vite equivalentes):**
```html
<title>Marca | Proposta de valor em até ~60 caracteres</title>
<meta name="description" content="Resumo de 140–160 caracteres com a promessa e a ação.">
<link rel="canonical" href="https://SEU-DOMINIO/pagina/">
<meta name="robots" content="index, follow">
<link rel="alternate" hreflang="pt-BR" href="https://SEU-DOMINIO/pagina/">
<link rel="alternate" hreflang="x-default" href="https://SEU-DOMINIO/pagina/">
<meta property="og:type" content="website"><meta property="og:site_name" content="Marca">
<meta property="og:title" content="Título"><meta property="og:description" content="Descrição">
<meta property="og:url" content="https://SEU-DOMINIO/pagina/"><meta property="og:locale" content="pt_BR">
<meta property="og:image" content="https://SEU-DOMINIO/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
```
**URL absoluta por variável:** `NEXT_PUBLIC_SITE_URL` (Next), `import.meta.env.SITE`/`site:` do `astro.config` (Astro), `VITE_SITE_URL` (Vite), constante num template (HTML). **Next (App Router):**
```ts
// app/layout.tsx
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://SEU-DOMINIO';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),                       // og:image e canonical relativos viram absolutos
  title: { default: 'Marca | Proposta', template: '%s | Marca' },
  description: '…', alternates: { canonical: '/', languages: { 'pt-BR': '/', 'x-default': '/' } },
  openGraph: { type:'website', siteName:'Marca', locale:'pt_BR', url:'/', images:[{ url:'/og.jpg', width:1200, height:630 }] },
  twitter: { card:'summary_large_image' }, robots: { index:true, follow:true },
};
// app/sitemap.ts e app/robots.ts geram os arquivos; viewport sem maximumScale (ver 16)
```
Medido no kit Next: com `metadataBase` = URL **raiz** (`https://dominio`), o `canonical` sai **sem barra final** e `og:image`/sitemap/robots mudam junto com `NEXT_PUBLIC_SITE_URL` (testado com um domínio de exemplo); `app/opengraph-image.tsx` (e `twitter-image.tsx`) gera a imagem OG **no build** (rota estática de 136 B, PNG 200), dispensando um `/og.jpg` manual.
**2) JSON-LD `@graph`** (IDs ligam as entidades):
```html
<script type="application/ld+json">
{"@context":"https://schema.org","@graph":[
 {"@type":"Organization","@id":"https://SEU-DOMINIO/#organization","name":"Marca","url":"https://SEU-DOMINIO",
  "logo":{"@type":"ImageObject","url":"https://SEU-DOMINIO/apple-touch-icon.png"},
  "sameAs":["https://www.linkedin.com/company/marca","https://www.instagram.com/marca"],
  "contactPoint":{"@type":"ContactPoint","contactType":"sales","email":"contato@SEU-DOMINIO","availableLanguage":["pt-BR"]}},
 {"@type":"WebSite","@id":"https://SEU-DOMINIO/#website","url":"https://SEU-DOMINIO","name":"Marca","inLanguage":"pt-BR","publisher":{"@id":"https://SEU-DOMINIO/#organization"}},
 {"@type":"Service","name":"Serviço A","provider":{"@id":"https://SEU-DOMINIO/#organization"},"areaServed":"BR"},
 {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Pergunta?","acceptedAnswer":{"@type":"Answer","text":"Resposta completa, igual ao texto visível."}}]}
]}
</script>
```
Gere o JSON com `JSON.stringify` (nunca concatene strings) e, em React, `<script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g,'\\u003c')}} />`. FAQ/Service só se o conteúdo existe visível na página.
**3) `robots.txt` e `sitemap.xml`:**
```
User-agent: *
Allow: /
Disallow: /admin
Disallow: /login
Sitemap: https://SEU-DOMINIO/sitemap.xml
```
```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://SEU-DOMINIO/</loc><lastmod>2026-09-29</lastmod></url>
</urlset>
```
Todo `Disallow` deve ser repetido em cada grupo de `User-agent` (o crawler usa só o 1º grupo que casa; 07 §4.2). Sitemap só com URLs canônicas, 200 e indexáveis; `lastmod` real.
**4) Manifest e ícones:**
```json
{"name":"Marca","short_name":"Marca","start_url":"/","scope":"/","display":"standalone","lang":"pt-BR",
 "background_color":"#000000","theme_color":"#000000",
 "icons":[{"src":"/icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},
          {"src":"/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},
          {"src":"/icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}
```
**5) Semântica e pré-render:** 1 `h1`, `h2` por seção, `main`/`nav`/`footer`; FAQ com todas as respostas no DOM; links reais (`<a href>`); `rel="noopener noreferrer"` em `_blank`. SPA: pré-render por rota (Vite SSG/`vite-plugin-ssr`/Astro/Next SSG) e classe `js` para não esconder conteúdo sem JS. Se a rota servida ≠ rota pré-renderizada, injetar `noindex` (padrão do site estudado A).

## Parâmetros recomendados
- `title` ≤ ~60 caracteres; `description` 140–160; OG image **1200×630** (site estudado A usa 1672×941); `theme-color` por esquema.
- Sitemap ≤ 50 000 URLs/50 MB por arquivo (acima disso, sitemap-index) [limite do protocolo, não vindo dos docs locais]. `priority`/`changefreq` são ignorados pelo Google; só `lastmod` útil (07 §4.1).
- Ícones: 48/32/16, apple-touch 180, 192/512 PNG, maskable separado com safe-zone.
- Home do site estudado A: 1 h1, 12 respostas de FAQ no DOM, 282 URLs no sitemap.

## Acessibilidade e reduced-motion
Mesma semântica que ajuda SEO ajuda a11y (16): headings, landmarks, `alt`. `lang` correto (e atualizar ao trocar idioma). Não esconder conteúdo atrás de animação (15).

## Performance
0 KB de JS. JSON-LD ~1–3 KB inline. Pré-render melhora FCP/LCP e crawl; metadados injetados só por JS atrasam indexação.

## Armadilhas
- **Domínio hardcoded** em 4 arquivos (OG do site estudado B, 09): centralize em uma variável.
- `robots.txt` apontando sitemap inexistente (site estudado B, 09); `Disallow` esquecido em algum grupo.
- Idioma por `localStorage` com URL única (site estudado A): visitante EN recebe HTML PT; `hreflang` com `href` igual descreve só a própria página, não variantes (07 §3.12, §4.1). Para multi-idioma real: URLs por idioma + `hreflang` recíprocos.
- `theme-color` do meta ≠ manifest (site estudado A: cores de tema claro/escuro vs cor de destaque no manifest); maskable duplicando o mesmo arquivo pode cortar o ícone.
- Título em inglês em site PT; texto de `og:image` ilegível.
- JSON-LD com conteúdo que não aparece na página (risco de ação manual).
- Páginas de cidade/serviço em massa sem conteúdo único (SEO programático): risco de thin content [inferência sobre 07 §4.1].
- `/login` não bloqueado em robots enquanto `/auth` sim (07 §4.2).

Corrigido em 2026-10-01: acrescentado o comportamento medido de `metadataBase` (canonical sem barra final com URL raiz) e a geração de OG por `opengraph-image.tsx` no build (04_recursos/starter_kit/nextjs/TESTADO.md).

## Como validar/medir
- Rich Results Test e Schema Markup Validator; Search Console (cobertura, sitemap); `curl -s URL | grep -E 'canonical|og:|ld\+json'` para ver o HTML cru sem JS.
- Facebook Sharing Debugger / LinkedIn Post Inspector para OG; Lighthouse SEO.
- `curl -I` do sitemap/robots (200); validar hreflang recíproco; checar `noindex` em rotas privadas.

## Checklist
- [ ] `title` e `description` únicos por página; `lang` correto.
- [ ] `canonical` + (se aplicável) `hreflang` recíproco.
- [ ] OG/Twitter com URL absoluta de variável única; imagem 1200×630.
- [ ] JSON-LD `@graph` (Organization, WebSite, + Service/FAQ se visíveis).
- [ ] `sitemap.xml` válido e referenciado em `robots.txt`; privadas com `noindex`/Disallow.
- [ ] Manifest + ícones (180/192/512/maskable) e `theme-color`.
- [ ] Conteúdo no HTML inicial (pré-render); 1 `h1`.

## Estudos de caso
- **Web Star** (02 §6, 07 §1.1, §3.12, §4, §5): pré-render por rota; canonical + `hreflang pt-BR/x-default`; OG/Twitter; JSON-LD `@graph` (Organization + WebSite + Person + `OfferCatalog`); `SEOHead` valida URL https; sitemap 282 URLs (214 de `/insights`, hreflang `en` em 63); robots com grupos por agente e 20 bots de IA liberados, referências a `llms.txt` (não presentes localmente); manifest `#F76617` sem SW. Fracos: idioma só no cliente, conteúdo `opacity:0` até hidratar.
- **Sintetica** (01, 09, 03): `metadata` do Next por rota; sem JSON-LD, canonical, sitemap; robots aponta sitemap inexistente; OG hardcoded; sem apple-touch-icon/manifest; título em inglês.

## Fontes
01; 02 §6; 03; 07 §1.1, §1.2, §3.11–§3.12, §4, §5; 09; 06 §0, §5; 10 §9 (Baseline).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Hierarquia](../design/conceitos/14-hierarquia.md) — Design gráfico
- [Encontrabilidade: SEO técnico e superfície para agentes](../design/conceitos/43-encontrabilidade.md) — Qualidade e performance de front-end
- [Título que diz o trabalho](../design/conceitos/49-titulo-que-diz-o-trabalho.md) — Copywriting aplicado
- [Coerência de destino (anúncio → página)](../design/conceitos/60-coerencia-de-destino.md) — Conversão e posicionamento
<!-- indice:fim -->
