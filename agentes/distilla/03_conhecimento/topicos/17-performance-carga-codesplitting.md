# Performance de carga e code-splitting

**Resumo em 3 linhas**
- Ordem de impacto: (1) JS enviado, (2) imagem hero/LCP, (3) terceiros, (4) CSS/fontes, (5) render fora da tela (`content-visibility`).
- Divida vendors, carregue seções pesadas por IntersectionObserver com `rootMargin`, use `modulepreload` só para o crítico e deixe chat/cookies/widgets para depois do 1º commit/idle.
- `content-visibility:auto` exige `contain-intrinsic-size` realista; senão o `scrollHeight` oscila e a barra de rolagem "pula".

**Quando usar / quando NÃO usar**
- Usar: qualquer landing/site com animação, canvas, chat ou seções longas.
- NÃO: split excessivo em página pequena (muitas requisições pequenas custam mais); `content-visibility` em seções acima da dobra ou que contenham âncoras/medições.

## Como funciona (princípio)
JS custa parse+execução na main thread (em CPU móvel 3–10× mais por KB que imagem; 11 §C). Logo: enviar menos JS; o que sobrar, em chunks cacheáveis e carregado quando necessário. O navegador pula layout/paint de seções fora da tela com `content-visibility:auto`, usando `contain-intrinsic-size` como altura provisória até medir.

## Receita genérica
**1) Split de vendors (Vite):**
```js
// vite.config.js
export default { build: { rollupOptions: { output: { manualChunks: {
  'vendor-react': ['react','react-dom'], 'vendor-motion': ['motion'], 'vendor-router': ['react-router-dom'] } } } } }
```
Next já divide por rota; use `next/dynamic` nas seções pesadas. Astro: ilhas `client:visible`.
**2) Lazy por IntersectionObserver com margem (HTML puro/qualquer bundler):**
```html
<section data-island="/js/globe.js" style="min-height:560px"><!-- reserva altura real: sem CLS -->
  <ul class="fallback">…lista textual estática…</ul>
</section>
<script type="module">
const io = new IntersectionObserver((es) => es.forEach(e => {
  if (!e.isIntersecting) return; io.unobserve(e.target);
  import(e.target.dataset.island).then(m => m.default(e.target));
}), { rootMargin: '600px 0px' });                       // site estudado A: 2200px p/ seção rica
document.querySelectorAll('[data-island]').forEach(el => io.observe(el));
// "idle": requestIdleCallback(() => import('/js/chat.js'), { timeout: 3000 })
// "1ª interação": ['pointerdown','keydown','scroll'].forEach(t => addEventListener(t, load, { once:true, passive:true }))
</script>
```
**React/Next:** `const Globe = dynamic(() => import('./Globe'), { ssr:false, loading: () => <div style={{minHeight:560}}/> })` + só montar quando `useInView` (ou `React.lazy` + `Suspense` com fallback = versão estática da seção, padrão "Seis atos" do site estudado A).
**3) Diferir UI não crítica (padrão `Deferred`):**
```tsx
function Deferred({ children }) { const [ok,setOk]=useState(false); useEffect(()=>startTransition(()=>setOk(true)),[]); return ok ? children : null }
<Deferred><Suspense fallback={null}><ChatWidget/></Suspense></Deferred>   // melhor ainda: idle ou clique
```
**4) Preload/modulepreload só do crítico:**
```html
<link rel="modulepreload" href="/assets/vendor-react-HASH.js">   <!-- vendors usados na rota inicial -->
<link rel="preload" as="image" href="/hero.avif" fetchpriority="high"> <!-- só se o LCP é background CSS -->
<link rel="dns-prefetch" href="https://api.exemplo.supabase.co"> <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
```
**5) content-visibility com altura correta:**
```css
.cv-auto { content-visibility:auto; contain-intrinsic-size:auto var(--cv-h, 600px); }
/* defina --cv-h por seção com a altura REAL medida em desktop/mobile */
#faq     { --cv-h: 920px; }  @media (max-width:700px){ #faq { --cv-h: 1400px; } }
```
`auto` no `contain-intrinsic-size` memoriza a altura depois da 1ª renderização. Não aplique no hero/seção acima da dobra.
**6) Orçamentos (11 §C):** landing com animação ≤ **90 KB JS gz** (animação ≤30 KB, lazy pós-idle), CSS ≤ 25 KB, total ≤ ~1,0 MB; LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1. CI: `size-limit` (`{"path":"dist/assets/*.js","limit":"70 kB","gzip":true}`) e `lighthouse --budget-path`.

## Parâmetros recomendados
- `rootMargin` do lazy: **200–600px** para widgets leves; **2200px** só para seção rica e pesada (site estudado A, 12 §3).
- Lenis ~3–4 KB gz; cobe ~4,9 KB gz; canvas próprio 1–2 KB; React ≈ 69 KB gz (piso); Preact 4,6 KB; Motion `animate` 20,4 KB / `motion/mini` 3,3 KB (11 §0).
- `contain-intrinsic-size` = altura real medida (±10%), **não** o 600px genérico.
- Chat/consent: depois do 1º commit ou em idle; bibliotecas de markdown (~196 KB gz no site estudado A) só ao abrir o chat.
- Prefetch de navegação: Speculation Rules `eagerness:"moderate"` em MPA (11 §2).

## Acessibilidade e reduced-motion
Fallback estático em HTML (lista crawlável) até a versão rica entrar: acessível e SEO-friendly. Libs de animação (Lenis, canvas) não devem iniciar em reduce (15).

## Performance
Este tópico é a performance. Ganhos típicos (11 tabela A): JS inicial −30–90% com lazy por visibilidade; −60 KB gz trocando React por Preact/Solid em páginas de marketing.

## Armadilhas
- "Lazy" que baixa sozinho ~3 s após o load (chunks de seção do site estudado A, 06 §1): é lazy de componente, não por scroll; conte esse JS no orçamento.
- Placeholder com altura errada: `scrollHeight` do site estudado A variou 3470→11337→16832→16323 px (06 §1); o CLS lido foi 0, mas a barra "pula" e âncoras erram.
- `vendor-markdown` 196 KB gz baixado só por causa do chat (06 §6): isole.
- `content-visibility` + `position:sticky` interno, âncoras e `IntersectionObserver` de altura: valide.
- Preloader fixo de 2 s (site estudado B) piora LCP; remova (03).
- Hero com `opacity:0` no HTML dependente de JS (07 §1.4) atrasa o LCP.
- `modulepreload` de tudo anula o split.

## Como validar/medir
- DevTools Network (Disable cache, throttling "Fast 4G"/CPU 4×), Coverage (JS não usado), Performance (long tasks > 50 ms).
- Lighthouse (3–5 execuções, mediana): insights `unused-javascript`, `third-parties-insight`, `render-blocking-insight`, `dom-size-insight` (DOM < 1500 nós; site estudado A ≈ 980).
- Medir `document.documentElement.scrollHeight` em loop durante o load para detectar saltos.
- RUM com `web-vitals` (3,1 KB gz): `onLCP/onINP/onCLS` + `sendBeacon` (11 §1).

## Checklist
- [ ] Hero sem JS pesado e sem `opacity:0` dependente de JS.
- [ ] Vendors separados; rota inicial com `modulepreload` só do necessário.
- [ ] Seções pesadas por IO + `import()`, com altura reservada e fallback estático.
- [ ] Chat/consent/analytics diferidos (idle/interação/clique).
- [ ] `content-visibility` só abaixo da dobra com `contain-intrinsic-size` real.
- [ ] Orçamento em CI (`size-limit`/Lighthouse budget).
- [ ] Medir `scrollHeight`, CLS e LCP antes/depois.

- [ ] Antes de otimizar código, conferir a região: `x-vercel-id: <borda>::<função>` na mesma região dos dados (doc 35 §1; num produto real a função estava em `iad1` com dados em São Paulo).
- [ ] Fronteira de cliente medida: componentes de marcação sem `"use client"`, `buttonVariants` fora do componente do primitivo, ícones estáticos sem `"use client"` (doc 35 §4).

## Estudos de caso
- **Web Star** (02 §4, 06 §1, 07 §5, 12 §3): 111 `import()`; 6 `modulepreload` (runtime/react/query/router/ui/motion); home: 50 requests, ~1,03 MB, JS 36 arquivos ~597 KB gz; bundle principal 175 KB gz; `.cv-auto{content-visibility:auto;contain-intrinsic-size:auto 600px}` em 6 seções; `DeferredBrickSystems` com IO `rootMargin:"2200px 0px"` e outline estático como fallback; Chat/Cookie via `Deferred` no 1º commit. Pontos fracos: 600 KB gz de JS, placeholders desiguais, chunks sem scroll.
- **Sintetica** (01, 09): pouco JS (First Load ~103–112 kB), Server Components, sem libs; 1 IO global. Falta: `content-visibility`, imagens leves (WebP 60–100 KB para cards de 110–160 px), preloader fixo de 2 s.

## Fontes
02 §4; 03; 06 §1, §6; 07 §3.1, §5; 08; 09; 11 §0–§2, §4, §14, A–C; 12 §3.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Ênfase e ponto focal](../design/conceitos/08-enfase-e-ponto-focal.md) — Design gráfico
- [Velocidade de carga e orçamento de peso (LCP)](../design/conceitos/34-velocidade-de-carga.md) — Qualidade e performance de front-end
- [Resposta à interação (INP) e desempenho percebido](../design/conceitos/35-resposta-a-interacao.md) — Qualidade e performance de front-end
- [Estabilidade visual (CLS)](../design/conceitos/36-estabilidade-visual.md) — Qualidade e performance de front-end
- [Fronteira cliente/servidor e modo de renderização](../design/conceitos/37-fronteira-cliente-servidor.md) — Qualidade e performance de front-end
<!-- indice:fim -->
