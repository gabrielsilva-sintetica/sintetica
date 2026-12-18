# 14 - Lacunas: segurança, SEO, tooling (estudo de repositórios)

Data: 2026-10-01. Genérico (serve para qualquer site). Complementa os guias `03_conhecimento/topicos/` e os docs 01..13.
Convenção de confiança: **[LIDO NO REPO]** = li o código/README clonado em `05_terceiros/repos_ref/`; **[DOC OFICIAL]** = li a documentação oficial via fetch nesta sessão; **[NÃO CONFIRMADO]** = vem do meu conhecimento/memória, não verifiquei agora (conferir antes de usar). Snippets são curtos e **reescritos** (não copiados); a fonte indica de onde a ideia/API vem.

Clones novos desta rodada (em `05_terceiros/repos_ref/`, `--depth 1`): next-themes, helmet, file-type, ratelimit-js (upstash), schema-dts, next-sitemap, fontaine, lighthouse-ci-action, axe-core-npm, lighthouse-ci, fontsource, sharp, magicui, saas-starter, taxonomy, SaaS-Boilerplate, next-saas-stripe-starter, shadcn-landing-page, open-react-template, tailwind-landing-page-template, astrowind, astroship. Reaproveitados: size-limit, capsize, lighthouse, unlighthouse, etc.

Índice: 1 Formulários/anti-spam · 2 CSP e headers · 3 Upload seguro · 4 SEO técnico · 5 Temas · 6 Fontes · 7 Imagens · 8 CI de performance · 9 Playwright visual/a11y.

---

## 1. Formulários e anti-spam

### 1.1 Cloudflare Turnstile (CAPTCHA "invisível", gratuito)
- **Problema:** bots enchendo o formulário de contato/briefing; reCAPTCHA é pesado e invasivo (LGPD).
- **Solução:** widget no cliente gera token; o **servidor** valida o token em `siteverify`. Sem validação no servidor, o widget não protege nada.
- **Fatos [DOC OFICIAL]:** endpoint `POST https://challenges.cloudflare.com/turnstile/v0/siteverify`; parâmetros `secret` e `response` (obrigatórios), `remoteip` e `idempotency_key` (opcionais); token vale 300 s, é de uso único (repetido devolve `timeout-or-duplicate`), até 2048 caracteres; resposta traz `success`, `hostname`, `error-codes`, `action`, `cdata`.
- **Cliente (HTML puro) [NÃO CONFIRMADO o atributo exato, API estável há anos]:**
```html
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<form method="post" action="/api/contato">
  <!-- ...campos... -->
  <div class="cf-turnstile" data-sitekey="SUA_SITEKEY" data-theme="auto"></div>
  <button>Enviar</button>
</form>
<!-- o widget injeta um input hidden chamado cf-turnstile-response -->
```
- **Servidor (fetch, qualquer runtime moderno):**
```ts
async function turnstileOk(token: string, ip?: string) {
  const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET!, response: token });
  if (ip) body.set('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const j = await r.json();
  return j.success === true; // opcional: conferir j.hostname === seu domínio
}
```
- **Fonte:** developers.cloudflare.com/turnstile/get-started/server-side-validation (doc oficial, sem licença de código; conteúdo da doc). 
- **Custo/peso:** script externo ~poucos KB, carregado de terceiro; só carregue na seção do formulário (injetar o `<script>` quando o form entra na viewport via IntersectionObserver) para não tocar no LCP/TBT. Peso exato [NÃO CONFIRMADO].
- **Armadilhas:** (1) CSP precisa liberar `https://challenges.cloudflare.com` em `script-src`, `frame-src`, `connect-src`. (2) Token expira em 5 min: se o usuário demora, chame `turnstile.reset()`. (3) Chaves de teste da Cloudflare (sitekey `1x00000000000000000000AA` passa sempre; `2x...` falha sempre) [NÃO CONFIRMADO os valores exatos, ver doc "Testing"]. (4) Secret nunca no front.

### 1.2 hCaptcha (alternativa)
- Mesmo padrão: script `https://js.hcaptcha.com/1/api.js`, `<div class="h-captcha" data-sitekey=...>`, servidor faz POST em `https://api.hcaptcha.com/siteverify` com `secret` + `response` [NÃO CONFIRMADO, de memória]. Mais fricção para o usuário que Turnstile; use se precisar de provedor sem Cloudflare. Não clonei repo.

### 1.3 Honeypot + tempo mínimo (camada barata, zero dependência)
- **Problema:** bots simples preenchem todos os campos e enviam em < 2 s.
- **Solução:** campo isca escondido por CSS (não por `type=hidden`, que bots ignoram) + timestamp assinado/simples.
```html
<div class="hp" aria-hidden="true">
  <label>Site <input type="text" name="website" tabindex="-1" autocomplete="off"></label>
</div>
<input type="hidden" name="t" value="" id="t">
<style>.hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}</style>
<script>document.getElementById('t').value = Date.now()</script>
```
```ts
// servidor: descarta silenciosamente (responder 200 para não ensinar o bot)
const spam = !!form.website || (Date.now() - Number(form.t)) < 2500;
if (spam) return new Response('ok');
```
- **Fonte:** padrão conhecido (sem repo específico) [NÃO CONFIRMADO em repo]. **Custo:** 0 KB.
- **Armadilhas:** gerenciadores de senha/autofill podem preencher o isca (use nome não óbvio e `autocomplete="off"`); leitores de tela: `aria-hidden` + `tabindex=-1`; o timestamp do cliente é forjável (serve só contra bots ingênuos; para valor real, assine no servidor ao renderizar). Honeypot sozinho não basta contra bots sofisticados: combine com Turnstile + rate limit.

### 1.4 Rate limit
**Opção A: Upstash Ratelimit (serverless, Redis HTTP)** [LIDO NO REPO: `05_terceiros/repos_ref/ratelimit-js/README.md`, MIT]
```ts
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
const rl = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, '10 m'), // 5 envios / 10 min por IP
  prefix: 'contato',
});
const { success } = await rl.limit(ip);   // ip de x-forwarded-for (primeiro valor)
if (!success) return new Response('Muitas tentativas', { status: 429 });
```
- Algoritmos disponíveis no repo: fixedWindow, slidingWindow, tokenBucket, cachedFixedWindow (arquivo `src/`). Custo: dependência de serviço externo (plano gratuito existe; limites [NÃO CONFIRMADO]); +1 round-trip HTTP por requisição.
- **Armadilha:** em Vercel/Cloudflare o IP vem de cabeçalho; não confie em `x-forwarded-for` se o app não estiver atrás de proxy conhecido (spoofável).

**Opção B: em memória com LRU (um só processo, VPS/Node fixo)** [padrão próprio, [NÃO CONFIRMADO em repo]]
```ts
const hits = new Map<string, number[]>();           // troque por lru-cache p/ limitar memória
function limited(ip: string, max = 5, windowMs = 600_000) {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter(t => now - t < windowMs);
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 5000) hits.delete(hits.keys().next().value!); // teto simples
  return arr.length > max;
}
```
- **Armadilhas:** não funciona em serverless (cada instância tem seu Map) nem com vários processos; reinicia zera. Para um servidor Node único (caso típico de um site institucional em VPS) é suficiente e custa 0 KB de cliente.

### 1.5 Validação com Zod (mesmo schema no cliente e no servidor)
```ts
import { z } from 'zod';
export const contato = z.object({
  nome: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  mensagem: z.string().trim().min(10).max(4000),
  consent: z.literal('on'),            // checkbox LGPD
});
const r = contato.safeParse(Object.fromEntries(formData));
if (!r.success) return Response.json({ erros: r.error.flatten().fieldErrors }, { status: 422 });
```
- **Fonte:** padrão visto em `05_terceiros/repos_ref/shadcn-landing-page/components/layout/sections/contact.tsx` (zod + react-hook-form, MIT) e `05_terceiros/repos_ref/next-saas-stripe-starter/package.json` (zod ^4) [LIDO NO REPO].
- **Peso:** zod roda no servidor sem custo para o cliente; se importar no cliente, entra no bundle (ordem de dezenas de KB gzip; zod 4 menor que o 3; valor exato [NÃO CONFIRMADO]). Para um formulário pequeno, **valide só no servidor** e use validação nativa HTML (`required`, `type=email`, `minlength`) no cliente.
- **Armadilha:** o template shadcn-landing-page valida e depois só faz `mailto:` (nenhum envio real, sem anti-spam): é UI, não backend. Sempre valide de novo no servidor; limite tamanho de body.

### 1.6 react-hook-form: peso e quando vale
- **Dependências observadas** [LIDO NO REPO `shadcn-landing-page/package.json`]: `react-hook-form` ^7.52 + `@hookform/resolvers` + `zod` + Radix label/select. RHF em si é pequeno (~9-10 KB gzip [NÃO CONFIRMADO]), mas o combo com resolvers/zod/UI kit passa de dezenas de KB.
- **Vale quando:** formulários grandes/multi-etapa, muita validação por campo, campos dinâmicos, app React já carregada (dashboard).
- **Não vale quando:** landing com 3-6 campos. Use `<form>` nativo + `FormData` + Server Action/endpoint + Zod no servidor + Constraint Validation API. Em site estático (Astro/HTML) é JS extra para nada.
- **Armadilha:** componente `"use client"` com RHF transforma a seção inteira em JS hidratado; isole só o form em ilha/lazy.

---

## 2. CSP e headers de segurança

### 2.1 Conjunto-base de headers (qualquer servidor)
Valores recomendados (conhecimento geral + defaults do helmet [LIDO NO REPO `05_terceiros/repos_ref/helmet/middlewares/content-security-policy/index.ts`, MIT]):
```
Content-Security-Policy: default-src 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests; img-src 'self' data:; font-src 'self'; script-src 'self'; style-src 'self'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Strict-Transport-Security: max-age=63072000; includeSubDomains   (só com HTTPS definitivo; preload só se tiver certeza) [NÃO CONFIRMADO detalhes preload]
Cross-Origin-Opener-Policy: same-origin   (cuidado com popups OAuth/pagamentos)
```
- Os defaults do helmet para CSP que li: `default-src 'self'`, `base-uri 'self'`, `font-src 'self' https: data:`, `form-action 'self'`, `frame-ancestors 'self'`, `img-src 'self' data:`, `object-src 'none'`, `script-src 'self'`, `script-src-attr 'none'`, `style-src 'self' https: 'unsafe-inline'`, `upgrade-insecure-requests`. Dá para usar `contentSecurityPolicy.getDefaultDirectives()` como ponto de partida e sobrescrever.
- **Armadilha (X-Frame-Options):** hoje `frame-ancestors` na CSP substitui; mantenha XFO só por compatibilidade legada.

### 2.2 Express/Node com helmet
```ts
import helmet from 'helmet';
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      'script-src': ["'self'", 'https://challenges.cloudflare.com'],
      'frame-src': ['https://challenges.cloudflare.com'],
      'img-src': ["'self'", 'data:', 'https:'],
    },
  },
}));
```
- **Fonte:** `05_terceiros/repos_ref/helmet` (API `useDefaults`, `directives`, `reportOnly`) [LIDO NO REPO]. **Custo:** só servidor, ~0 no cliente. **Armadilha:** diretivas com `;` ou `,` no valor lançam erro (validação do próprio helmet); valores como `self`/`none` precisam de aspas simples.

### 2.3 Next.js sem nonce (estático, mais simples) [DOC OFICIAL nextjs.org/docs/app/guides/content-security-policy]
```js
// next.config.js  (reescrito da doc)
const isDev = process.env.NODE_ENV === 'development';
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:", "font-src 'self'", "object-src 'none'",
  "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'", 'upgrade-insecure-requests',
].join('; ');
module.exports = { async headers() { return [{ source: '/(.*)', headers: [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
] }]; } };
```
- `'unsafe-inline'` em `script-src` enfraquece a proteção contra XSS (mas ainda bloqueia origens externas, `object-src` etc.). É o compromisso para manter a página estática/cacheável.

### 2.4 Next.js com nonce (strict-dynamic) [DOC OFICIAL, versão 16.3 do doc: arquivo agora `proxy.ts`; em Next 15 é `middleware.ts`]
```ts
// proxy.ts (Next 16) | middleware.ts (Next 15, export function middleware)
export function proxy(req: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const csp = `default-src 'self'; script-src 'self' 'nonce-${nonce}' 'strict-dynamic'; style-src 'self' 'nonce-${nonce}'; img-src 'self' blob: data:; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests`;
  const h = new Headers(req.headers);
  h.set('x-nonce', nonce); h.set('Content-Security-Policy', csp);
  const res = NextResponse.next({ request: { headers: h } });
  res.headers.set('Content-Security-Policy', csp);
  return res;
}
```
- **Armadilha grande [DOC OFICIAL]:** nonce exige **renderização dinâmica** em todas as páginas: perde SSG/ISR e cache de CDN, PPR é incompatível, mais custo de servidor. Para landing page estática, o custo costuma não valer: prefira 2.3, ou a alternativa **SRI experimental** (`experimental.sri.algorithm = 'sha256'`), que mantém estático mas é experimental e só App Router [DOC OFICIAL]. Em dev precisa `'unsafe-eval'`.
- Matcher recomendado: ignorar `_next/static`, `_next/image`, prefetch.

### 2.5 Verificação
- securityheaders.com (scanner online; sem clone): cole a URL e leia nota A/A+. [NÃO CONFIRMADO critérios atuais]. Teste CSP em `Content-Security-Policy-Report-Only` antes de impor (helmet suporta `reportOnly: true`).
- Observado em `05_terceiros/repos_ref/next-saas-stripe-starter/next.config.ts`: só usa CSP restrita para **imagens SVG** do next/image (`dangerouslyAllowSVG` + `contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;"`), não define headers globais. Ou seja: nenhum dos starters que li (saas-starter, taxonomy, SaaS-Boilerplate, next-saas-stripe-starter) entrega CSP pronta; é lacuna comum, preencha você.

---

## 3. Upload seguro

- **Problema:** extensão e `Content-Type` do cliente são forjáveis; arquivo hostil (HTML/SVG com script, executável, zip bomb) servido do seu domínio vira XSS/malware.
- **Solução em camadas:** (1) limitar tamanho no servidor (e no proxy); (2) allowlist de tipos por **magic bytes**; (3) renomear para UUID, ignorar nome original; (4) armazenar **fora** do webroot/bucket **privado**; (5) servir por URL assinada com expiração e `Content-Disposition: attachment` + `X-Content-Type-Options: nosniff`; (6) opcional antivírus (ClamAV) se aceitar documentos de terceiros.
- **Magic bytes com file-type** [LIDO NO REPO `05_terceiros/repos_ref/file-type/readme.md`, MIT, v22.1.1, ESM-only]: funções `fileTypeFromBuffer`, `fileTypeFromBlob`.
```ts
import { fileTypeFromBuffer } from 'file-type';
const ALLOW = new Map([['image/png','png'],['image/jpeg','jpg'],['application/pdf','pdf']]);
export async function validar(file: File) {
  if (file.size > 5 * 1024 * 1024) throw new Error('Arquivo grande demais');
  const buf = new Uint8Array(await file.arrayBuffer());       // para arquivos grandes, leia só o início
  const ft = await fileTypeFromBuffer(buf);                    // undefined se não reconhece
  if (!ft || !ALLOW.has(ft.mime)) throw new Error('Tipo não permitido');
  return { mime: ft.mime, ext: ALLOW.get(ft.mime)! };          // salve como `${crypto.randomUUID()}.${ext}`
}
```
- **Armadilhas:** (a) file-type é só para formatos binários com assinatura; **texto, SVG, CSV, HTML não são detectados** (undefined). SVG: não aceite upload de SVG de usuário, ou sanitize (DOMPurify) e sirva com CSP `script-src 'none'` como visto no next-saas-stripe-starter. (b) Detectar o tipo não prova que o conteúdo é inofensivo (polyglot). (c) Reler a imagem com `sharp` e regravar (remove metadados/EXIF e payload extra) é uma boa defesa em profundidade. (d) Pacote ESM-only desde v17+ [NÃO CONFIRMADO o corte exato].
- **URLs assinadas (S3/R2/GCS) [NÃO CONFIRMADO, API de memória]:** com AWS SDK v3 `getSignedUrl(client, new GetObjectCommand({Bucket,Key}), {expiresIn: 300})` para download e `PutObjectCommand` para upload direto do navegador (o arquivo não passa pelo seu servidor; ainda assim valide depois lendo o objeto). Bucket com "block public access". Defina `ContentType` e limite de tamanho (política `content-length-range` em POST presigned).
- **Custo:** file-type ~ pequeno e só servidor. Nada no bundle do cliente.
- Nota: a landing `/seu-site-novo` do projeto tem upload + briefing; aplicar 1-3 acima + rate limit (1.4) e Turnstile (1.1).

---

## 4. SEO técnico

### 4.1 Next 15 App Router: robots, sitemap, metadata (sem dependência)
Padrão **lido** em `05_terceiros/repos_ref/next-saas-stripe-starter/app/robots.ts` e `app/sitemap.ts`, `lib/metadata.ts` (MIT) e `05_terceiros/repos_ref/SaaS-Boilerplate/src/app/{robots,sitemap}.ts`:
```ts
// app/robots.ts
import type { MetadataRoute } from 'next';
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/dashboard/'] },
           sitemap: 'https://exemplo.com.br/sitemap.xml' };
}
// app/sitemap.ts
export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://exemplo.com.br';
  return [{ url: base, lastModified: new Date(), changeFrequency: 'monthly', priority: 1 },
          { url: `${base}/servicos`, lastModified: new Date() }];
}
```
- **Armadilha:** `lastModified: new Date()` em toda build diz ao Google que tudo mudou sempre; use a data real do conteúdo (frontmatter/arquivo). `changeFrequency`/`priority` são ignorados pelo Google [NÃO CONFIRMADO, amplamente reportado].
- **Metadata API central** (padrão do next-saas-stripe-starter `lib/metadata.ts`): função `buildMetadata({title, description, path, image, noIndex})` que devolve `alternates.canonical`, `openGraph`, `twitter`, e `robots: {index:false}` quando `noIndex`. Lição anotada no próprio código: uma página que define `openGraph` **substitui** o do layout (inclusive imagens), então repita a imagem padrão. `metadataBase` no layout para URLs relativas. `title: { default, template: '%s | Marca' }`.
- `opengraph-image.tsx` (ImageResponse) gera o card social sem arquivo estático [LIDO que o arquivo existe; implementação não aberta].

### 4.2 hreflang / idiomas [NÃO CONFIRMADO em repo; API de memória, conferir na doc]
```ts
// em generateMetadata
alternates: { canonical: '/pt', languages: { 'pt-BR': '/pt', 'en': '/en', 'x-default': '/pt' } }
// ou em sitemap.ts: { url, alternates: { languages: { en: 'https://x.com/en', 'pt-BR': 'https://x.com/pt' } } }
```
- Regras: hreflang tem que ser **recíproco** (cada página lista todas, inclusive ela mesma) e usar códigos válidos (`pt-BR`). `SaaS-Boilerplate` usa `next-intl` com rota `[locale]` [LIDO a estrutura]. Site monolíngue: só `<html lang="pt-BR">`, não precisa hreflang.

### 4.3 next-sitemap (para quem não usa `app/sitemap.ts` ou precisa de index/split)
```js
// next-sitemap.config.js  [LIDO NO REPO 05_terceiros/repos_ref/next-sitemap/README.md, MIT]
module.exports = { siteUrl: process.env.SITE_URL || 'https://exemplo.com.br', generateRobotsTxt: true,
  robotsTxtOptions: { policies: [{ userAgent: '*', allow: '/' }] } };
// package.json: "postbuild": "next-sitemap"
```
- Roda após o build e gera arquivos estáticos em `public/`. Em Next 13.3+ o `app/sitemap.ts` nativo costuma bastar; next-sitemap vale com milhares de URLs/split/ISR. **Armadilha:** conflito se existir `app/sitemap.ts` e `public/sitemap.xml`.
- **Astro:** `@astrojs/sitemap` (dependência vista em astrowind e astroship, MIT): `site` obrigatório no `astro.config`; astroship gerou `sitemap-index.xml` no build real [MEDIDO].

### 4.4 JSON-LD tipado com schema-dts
```tsx
import type { WithContext, LocalBusiness } from 'schema-dts';   // só tipos: devDependency, 0 KB no bundle
const ld: WithContext<LocalBusiness> = {
  '@context': 'https://schema.org', '@type': 'LocalBusiness',
  name: 'Nome', url: 'https://exemplo.com.br', telephone: '+55-11-0000-0000',
  address: { '@type': 'PostalAddress', addressLocality: 'São Paulo', addressCountry: 'BR' },
};
export function JsonLd() {
  return <script type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />;
}
```
- **Fonte:** `05_terceiros/repos_ref/schema-dts/README.md` (Apache-2.0; tipos `WithContext<T>`, uniões discriminadas) [LIDO]. Padrão alternativo em `05_terceiros/repos_ref/astrowind/src/pages/index.astro` e `components/common/StructuredData.astro`: array de objetos `WebSite` + `Organization` ligados por `@id` (`<site>/#organization`), FAQs gera `FAQPage` automaticamente [LIDO] (MIT).
- **Armadilhas:** escape de `<` evita fechar o `<script>` por conteúdo injetado; o JSON-LD precisa refletir conteúdo **visível** na página; valide no Rich Results Test / Schema Markup Validator [NÃO CONFIRMADO nomes atuais das ferramentas]. FAQ rich result tem restrições de elegibilidade no Google hoje [NÃO CONFIRMADO].

---

## 5. Temas (dark/light) e flash

### next-themes: como evita o flash [LIDO NO REPO `05_terceiros/repos_ref/next-themes/next-themes/src/script.ts`, MIT, v0.4.6]
- Injeta um **script inline síncrono no `<head>`/início do body** (função `script(attribute, storageKey, defaultTheme, forcedTheme, themes, value, enableSystem, enableColorScheme)`) que, antes da primeira pintura, lê `localStorage[storageKey]` (ou default), resolve `system` por `matchMedia('(prefers-color-scheme: dark)')`, e aplica `class` ou `data-theme` em `<html>` + `style.colorScheme`. O React depois só hidrata o estado. Por isso o `<html>` leva `suppressHydrationWarning`.
```tsx
// app/layout.tsx (padrão visto em shadcn-landing-page e next-saas-stripe-starter)
<html lang="pt-BR" suppressHydrationWarning>
  <body><ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>{children}</ThemeProvider></body>
</html>
```
- `disableTransitionOnChange` evita animação de cor ao trocar. **Peso:** pequeno (ordem de 1-2 KB gzip [NÃO CONFIRMADO]) mas força um client component na raiz; só o botão de alternar precisa ser client de fato.
- **Armadilhas:** (1) com CSP por nonce, o script inline precisa de `nonce` (prop `nonce` do provider [NÃO CONFIRMADO]). (2) Renderizar o ícone do toggle depende de `mounted`, senão há mismatch.

### Alternativa sem lib (a melhor para site estático/Astro) [LIDO `05_terceiros/repos_ref/astrowind/src/components/common/ApplyColorMode.astro`, MIT]
```html
<script is:inline>   // inline no <head>, NÃO deferido nem empacotado
  const apply = t => document.documentElement.classList.toggle('dark', t === 'dark');
  const pick = () => localStorage.theme === 'dark' ||
    (!('theme' in localStorage) && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  apply(pick());
  document.addEventListener('astro:after-swap', () => apply(pick())); // só se usar ClientRouter/View Transitions
</script>
```
- 0 dependência, ~0,3 KB. Mesma ideia do next-themes. Em páginas sem JS que escolha o tema, CSS puro: `@media (prefers-color-scheme: dark){:root{...}}` + `color-scheme: light dark`.

---

## 6. Fontes

### 6.1 next/font (Next) [DOC/uso lido em `open-react-template/app/layout.tsx`, `next-saas-stripe-starter/app/layout.tsx`]
```tsx
import { Inter } from 'next/font/google';
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
```
- Self-host automático no build (sem request ao Google em runtime), preload e **fallback ajustado por métricas** (size-adjust, ascent-override) [NÃO CONFIRMADO o detalhe, comportamento documentado]. `next/font/local` com `src:[{path,weight,style}]` para fontes próprias (usado em open-react-template com a "nacelle", 4 woff2).
- **Armadilha:** `subsets` errado baixa tudo; fonte variável reduz nº de arquivos. Com `variable` + Tailwind v4, mapear em `@theme { --font-inter: var(--font-inter), sans-serif }` (padrão do Cruip lido).

### 6.2 Astro: Fonts API nativa [LIDO `05_terceiros/repos_ref/astrowind/astro.config.ts`, MIT]
```ts
fonts: [{ provider: fontProviders.fontsource(), name: 'Inter', cssVariable: '--font-inter',
          weights: ['100 900'], styles: ['normal'], subsets: ['latin'], fallbacks: ['sans-serif'] }]
```
- Comentário do próprio repo: "self-hosts + subsets + preloads Inter and generates metric-adjusted fallbacks". É o caminho mais curto no Astro 6/7.

### 6.3 Fontsource (sem framework) [LIDO: astroship usa `@fontsource-variable/inter` e `bricolage-grotesque`]
```css
@import '@fontsource-variable/inter';   /* ou import no layout */
```
- Mede-se no build do astroship: o pacote emite woff2 por subset (latin, latin-ext, cyrillic, greek, vietnamese: 10 woff2 no `dist/_astro/`); o navegador só baixa os subsets cujo `unicode-range` casa com o texto da página. Importe só `latin` (`@fontsource-variable/inter/wght.css` vs subsets específicos [NÃO CONFIRMADO nomes de arquivos]) para não publicar lixo no deploy. Preload manual do woff2 principal.

### 6.4 Fallback métrico: capsize e fontaine
- **Problema:** troca de fonte (swap) gera CLS porque a fonte de fallback tem métricas diferentes.
- **fontaine** [LIDO `05_terceiros/repos_ref/fontaine/packages/fontaine/README.md`, MIT]: plugin de build (vite/webpack) que gera `@font-face` de fallback com `size-adjust/ascent-override/descent-override/line-gap-override`; README mostra no playground CLS 0.24 → 0.054 e Performance 92 → 100 (número do autor, não reproduzido). Config: `FontaineTransform.vite({ fallbacks: ['Segoe UI','Helvetica Neue','Arial'] })`. Zero runtime.
- **capsize** (já clonado em `05_terceiros/repos_ref/capsize`): calcula as métricas; use quando não há plugin (CSS manual).
```css
@font-face { font-family: 'Inter Fallback'; src: local('Arial');
  size-adjust: 107%; ascent-override: 90%; descent-override: 22%; line-gap-override: 0%; } /* valores ILUSTRATIVOS: calcule com capsize/fontaine */
body { font-family: 'Inter', 'Inter Fallback', sans-serif; }
```
- **Armadilha:** os valores devem ser calculados da fonte real; copiar números de outro tutorial não funciona. Com `next/font` ou Astro Fonts API isso já vem pronto; fontaine/capsize são para os demais casos.

---

## 7. Imagens

| Ferramenta | Papel | Peso/custo | Fonte |
|---|---|---|---|
| `next/image` | srcset, lazy, AVIF/WebP sob demanda, evita CLS | JS pequeno; otimização no servidor/CDN (cota na Vercel) | uso lido em templates [NÃO CONFIRMADO métricas] |
| `astro:assets` `<Picture>` | otimiza no **build** via sharp | 0 JS | [LIDO e MEDIDO em astroship] |
| `unpic` | URLs de CDN de imagem (Cloudinary, Imgix, etc.) com srcset correto, sem processar | pequeno, só gera markup | dependência vista em astrowind (`unpic ^4.2`) [LIDO] |
| `sharp` | libvips em Node: resize/AVIF/WebP em scripts de build/upload | binário nativo, só build/servidor | clone `05_terceiros/repos_ref/sharp` (Apache-2.0) |
| `squoosh/CLI` | CLI do Squoosh | **projeto descontinuado/arquivado** [NÃO CONFIRMADO], prefira sharp ou `@squoosh/lib`/`avifenc` | [NÃO CONFIRMADO] |

- **Medição real (astroship, Astro 5, 1 imagem de herói PNG 39 KB):** o build gerou variantes `webp` de 10/22/24 KB e `png` de fallback de 24/28/61 KB para `widths=[200,400,600]` [MEDIDO]. Observação: o componente pedia `format="avif"` mas as saídas listadas foram webp+png; **verifique** que o AVIF realmente é emitido (provável fallback da config da imagem) [NÃO CONFIRMADO o motivo].
- **Padrão do hero (astroship):**
```astro
<Picture src={hero} alt="..." widths={[200,400,600]} sizes="(max-width: 800px) 100vw, 620px" loading="eager" format="avif" />
```
  `loading="eager"` + (idealmente) `fetchpriority="high"` só na imagem LCP; o resto lazy.
- **Script de build com sharp [NÃO CONFIRMADO assinatura, API estável]:**
```js
import sharp from 'sharp';
await sharp('in.jpg').resize({ width: 1200, withoutEnlargement: true }).avif({ quality: 50 }).toFile('out.avif');
```
- **AVIF:** ~20-50% menor que WebP em fotos [NÃO CONFIRMADO, varia]; codificação lenta; sempre manter fallback `<picture>` WebP/JPEG. Não use AVIF/WebP para logos simples: SVG.
- **Armadilha:** `dangerouslyAllowSVG` no next/image só com CSP restritiva (visto em next-saas-stripe-starter). Sempre declarar `width/height` ou `aspect-ratio`.

---

## 8. CI de performance

### 8.1 lighthouse-ci-action [LIDO `05_terceiros/repos_ref/lighthouse-ci-action/README.md` e `action.yml`, MIT]
```yaml
name: perf
on: [pull_request]
jobs:
  lhci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: npm ci && npm run build            # gere o site estático
      - uses: treosh/lighthouse-ci-action@v12
        with:
          urls: |
            http://localhost:4173/
          configPath: ./lighthouserc.json
          uploadArtifacts: true
          runs: 3                               # mediana de 3 reduz ruído
```
- Inputs lidos: `urls`, `budgetPath`, `configPath`, `uploadArtifacts`, `temporaryPublicStorage`, `runs`, `serverBaseUrl`. **Armadilha:** a action sozinha não sobe seu servidor; use `startServerCommand` no lighthouserc (abaixo) ou audite uma URL de preview.

### 8.2 lighthouserc com asserções e budgets [LIDO `05_terceiros/repos_ref/lighthouse-ci/docs/configuration.md`]
```json
{ "ci": {
  "collect": { "staticDistDir": "./dist", "numberOfRuns": 3 },
  "assert": { "assertions": {
    "categories:performance": ["error", { "minScore": 0.9 }],
    "categories:accessibility": ["error", { "minScore": 0.95 }],
    "largest-contentful-paint": ["error", { "maxNumericValue": 2500 }],
    "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1 }],
    "total-blocking-time": ["warn", { "maxNumericValue": 200 }],
    "resource-summary:script:size": ["error", { "maxNumericValue": 150000 }]
  } },
  "upload": { "target": "temporary-public-storage" }
} }
```
- Formato `[nivel, opções]` e chaves `categories:<id>` confirmados na doc do repo; `staticDistDir` e `resource-summary:*` [NÃO CONFIRMADO nesta leitura, existem na doc do LHCI]. Alternativa: `--budgetsFile budget.json` (flag `budgetsFile` listada na doc).
- **Armadilha:** Lighthouse em runner de CI é ruidoso (±5 pontos); use `numberOfRuns>=3`, orce em métricas absolutas (bytes de JS) que são determinísticas e deixe performance score como `warn`.

### 8.3 size-limit [LIDO `05_terceiros/repos_ref/size-limit/README.md`]
```json
{ "scripts": { "size": "npm run build && size-limit" },
  "size-limit": [ { "path": "dist/**/*.js", "limit": "35 kB" } ] }
```
- Mede tamanho **minificado + brotli** (README: "minified and brotlied"); recomenda fixar o limite em atual +25%. Plugins: `@size-limit/file` (rápido, só arquivo), `@size-limit/webpack` / `esbuild` (bundle com dependências), `@size-limit/time` (tempo de execução). Para site estático use `@size-limit/file` com glob. GitHub Action de PR: andresz1/size-limit-action (citada no README).
- **bundlewatch:** equivalente que compara com a branch base e comenta no PR via status do GitHub [NÃO CONFIRMADO; não clonei]. size-limit já cobre; use um só.

### 8.4 Medição local sem CI
- `05_terceiros/repos_ref/unlighthouse` varre todo o site; `05_terceiros/repos_ref/web-vitals` para RUM. (Já estudados em docs 11.)

---

## 9. Playwright: responsivo, visual e a11y

### 9.1 Matriz de viewports e screenshots
```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  webServer: { command: 'npm run preview', url: 'http://localhost:4173', reuseExistingServer: true },
  use: { baseURL: 'http://localhost:4173' },
  projects: [
    { name: 'mobile-360', use: { viewport: { width: 360, height: 800 } } },
    { name: 'tablet-768', use: { viewport: { width: 768, height: 1024 } } },
    { name: 'desktop-1440', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'iphone', use: { ...devices['iPhone 13'] } },
  ],
});
// tests/visual.spec.ts
import { test, expect } from '@playwright/test';
test('home sem overflow horizontal e visual estável', async ({ page }) => {
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);   // clientWidth, não innerWidth (barra de rolagem)
  expect(overflow).toBe(false);                       // pega a classe de bug "100vw"
  await expect(page).toHaveScreenshot('home.png', { fullPage: true, animations: 'disabled', maxDiffPixelRatio: 0.01 });
});
```
- `SaaS-Boilerplate` mantém `playwright.config.ts` + pasta `tests/e2e` + `@playwright/test ^1.61` [LIDO estrutura]. **Armadilhas:** baselines de screenshot diferem entre SO (gere-as no mesmo SO do CI, ou use container oficial do Playwright); desligue animações/ marquee (`animations:'disabled'`, `reducedMotion:'reduce'`); esconda vídeos/mapas por `mask`.

### 9.2 a11y com @axe-core/playwright [LIDO `05_terceiros/repos_ref/axe-core-npm/packages/playwright/README.md`; licença MPL-2.0]
```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('home sem violações a11y WCAG AA', async ({ page }) => {
  await page.goto('/');
  const r = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa']).exclude('#cookie-banner').analyze();
  expect(r.violations).toEqual([]);
});
```
- API lida: `new AxeBuilder({ page })`, `.analyze()`, `.include(sel)`, `.exclude(sel)`; `.withTags` [NÃO CONFIRMADO neste README, existe]. **Armadilha:** axe pega ~30-40% dos problemas (contraste, nomes, ARIA inválido); não detecta ordem de foco ruim nem texto alternativo ruim: complemente com teste de teclado (`page.keyboard.press('Tab')`) e revisão manual. Rode em tema claro e escuro e em mobile (contraste muda). MPL-2.0 é copyleft por arquivo: uso como devDependency é ok.

### 9.3 pa11y (alternativa CLI)
- `pa11y-ci` com `.pa11yci.json` listando URLs e `standard: "WCAG2AA"`; usa HTML_CodeSniffer (ou axe como runner) [NÃO CONFIRMADO, não clonado]. Vale se quiser varrer muitas URLs sem escrever testes; para suíte de componentes/fluxos, axe+Playwright é melhor integrado.

---

## 10. Resumo de decisão rápida (site institucional/landing)

1. Estático (Astro/HTML): headers via host (Netlify `_headers`/Vercel `vercel.json`/nginx; astrowind traz `netlify.toml`, `vercel.json`, `nginx/`, `wrangler.jsonc` como exemplos de configuração por host [LIDO nomes]), CSP sem nonce.
2. Formulário: `<form>` nativo + Zod no servidor + honeypot + Turnstile + rate limit; sem react-hook-form.
3. Upload: magic bytes + UUID + bucket privado + URL assinada + limite de tamanho.
4. SEO: `sitemap`/`robots` nativos, canonical, JSON-LD tipado (schema-dts em dev), `lang="pt-BR"`.
5. Tema: script inline anti-FOUC (ou next-themes se for Next).
6. Fonte: self-host variável latin-only, fallback métrico (next/font, Astro Fonts, fontaine).
7. Imagem: AVIF/WebP no build, `sizes` corretos, só a LCP é eager.
8. CI: size-limit (bytes de JS) + LHCI (CWV, 3 runs) + Playwright (overflow, screenshot, axe).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](../../03_conhecimento/design/conceitos/41-preferencias-do-usuario.md) — Qualidade e performance de front-end
- [Segurança e terceiros (CSP estrita, cabeçalhos, consentimento)](../../03_conhecimento/design/conceitos/42-seguranca-e-terceiros.md) — Qualidade e performance de front-end
- [Encontrabilidade: SEO técnico e superfície para agentes](../../03_conhecimento/design/conceitos/43-encontrabilidade.md) — Qualidade e performance de front-end
<!-- indice:fim -->
