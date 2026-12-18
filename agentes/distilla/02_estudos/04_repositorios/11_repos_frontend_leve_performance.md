# 11 — Repositórios de front-end leve, performante e funcional (estudo com código-fonte)

> Guia GENÉRICO (qualquer site/landing). Baseado em clones rasos em `05_terceiros/repos_ref/` e em medições feitas em 2026-10-01.
> **Como medi:** `esbuild --bundle --minify` (tree-shaking real, um import típico) + `gzip -9` e brotli, a partir dos pacotes npm mais recentes. Valores marcados **(est.)** são estimativas. KB = bytes/1000, aprox.
> Versões medidas: preact 11.0.0, solid-js 1.9.15, motion 13.5.0, embla 8.6.0, web-vitals 6.2.2, quicklink 3.0.2, auto-animate 0.10.0, alpinejs 3.17.4, htmx 2.0.11, tsparticles slim 4.4.0, partytown 0.10.3, react+react-dom 19 (referência).

## 0. Placar de pesos medidos (JS enviado ao navegador)

| Item | min | gzip | brotli | Observação |
|---|---|---|---|---|
| react + react-dom/client (referência) | 222,7 KB | **68,9 KB** | — | piso de qualquer app React |
| preact (h + render) | 10,6 KB | **4,6 KB** | 4,2 KB | +0,9 KB com `preact/hooks` (5,5 KB total) |
| solid-js (signal + render) | 10,7 KB | **4,3 KB** | 3,9 KB | reatividade fina, sem VDOM |
| alpinejs (cdn.min.js) | 55,9 KB | **19,9 KB** | — | mais pesado do que se divulga |
| htmx.org 2.0.11 (dist/htmx.min.js) | 52,2 KB | **16,8 KB** | — | (README diz "~14 KB" em versões antigas) |
| web-vitals (onLCP+onINP+onCLS) | 8,0 KB | **3,1 KB** | 2,8 KB | versão `/attribution`: 5,2 KB gz |
| quicklink (`listen()`) | 5,4 KB | **2,5 KB** | 2,2 KB | |
| instant.page v5.2 | 4,9 KB | **1,7 KB** | — | script único, sem dependência |
| @formkit/auto-animate | 7,9 KB | **3,1 KB** | 2,8 KB | |
| embla-carousel (core) | 18,3 KB | **7,6 KB** | 6,9 KB | só o núcleo, sem plugins |
| motion `animate` (híbrido) | 55,1 KB | **20,4 KB** | — | spring, gestos, etc. |
| motion/mini `animate` (WAAPI puro) | 8,4 KB | **3,3 KB** | — | 6x menor que o híbrido |
| tsparticles slim (engine + loadSlim) | 151 KB | **45,0 KB** | 39,2 KB | vs. canvas próprio ~1–2 KB |
| lite-youtube-embed | 3,6 KB | **1,5 KB** | — | substitui iframe de ~500 KB+ |
| astro-island (runtime de ilhas) | 4,4 KB | **1,7 KB** | — | inline no HTML; + 214 B por diretiva `client:visible` |
| qwikloader | 7,5 KB | **2,8 KB** | — | único JS inicial do Qwik (sem minificação agressiva do build real; real é menor) |
| partytown (lib/partytown.js snippet) | 2,3 KB | **1,3 KB** | — | + `partytown-sw.js` 14,0 KB gz ou `partytown-atomics.js` 13,6 KB gz, carregados em worker/lazy |

Lição geral: **o custo mais caro raramente é a lib "leve" vs. "mais leve"; é o framework de ~70 KB + hidratação + terceiros.** Trocar 4 KB por 5 KB não muda nada; trocar 69 KB por 5 KB, ou eliminar 300 KB de terceiros, muda LCP e INP.

---

## 1. GoogleChrome/web-vitals — medir LCP / INP / CLS

**O que resolve:** medir as Core Web Vitals reais (RUM) do mesmo jeito que o Chrome/CrUX, para saber se a otimização funcionou em campo, não só em laboratório.

**Mecanismo central (lido em `05_terceiros/repos_ref/web-vitals/src`):**
- **LCP** (`onLCP.ts`): `PerformanceObserver` do tipo `largest-contentful-paint`; pega o ÚLTIMO entry; `value = Math.max(entry.startTime - getActivationStart(), 0)` (relativo à ativação, para páginas pré-renderizadas via Speculation Rules); só reporta se `renderTime < visibilityWatcher.firstHiddenTime` (aba oculta antes invalida). Limiares `[2500, 4000]` ms.
- **CLS** (`lib/LayoutShiftManager.ts`): ignora shifts com `hadRecentInput`; agrupa em "janelas de sessão": mesma sessão se o gap < 1000 ms e a janela total < 5000 ms; CLS = maior sessão. Limiares `[0.1, 0.25]`.
- **INP** (`onINP.ts` + `lib/InteractionManager.ts`): observa `event` entries (`durationThreshold` 40 ms), agrupa por `interactionId`, guarda as **10 maiores** interações e devolve o p98 estimado: `candidateIndex = min(len-1, floor(interactionCount/50))`. Ou seja, com <50 interações o INP é a pior; a cada 50, descarta a pior. Limiares `[200, 500]` ms. Reporta em idle/hidden (`whenIdleOrHidden`) para esperar todos os entries.

**Trecho de uso (RUM mínimo, ~3 KB gz):**
```js
import {onLCP, onINP, onCLS} from 'web-vitals/attribution';
function send(m) {
  const body = JSON.stringify({name: m.name, value: m.value, rating: m.rating,
    id: m.id, nav: m.navigationType, attr: m.attribution}); // attribution diz QUAL elemento/handler
  (navigator.sendBeacon && navigator.sendBeacon('/vitals', body)) ||
    fetch('/vitals', {body, method: 'POST', keepalive: true});
}
onLCP(send); onINP(send); onCLS(send);
```
**Custo:** 3,1 KB gz (5,2 KB com attribution). Carregar com `defer`/dynamic import em idle; não bloqueia nada.
**Quando vale:** sempre em produção, ou ao menos em amostra (5–10%) dos visitantes. Sem medir em campo você otimiza no escuro.
**Armadilhas:** `reportAllChanges` gera ruído; INP/CLS só finalizam ao ocultar a página (usar `sendBeacon` em `visibilitychange`); não confundir lab (Lighthouse) com campo (p75 do CrUX); filtrar bots.
**Integração:** HTML puro (`<script type="module">`), Next (`useReportWebVitals` já usa a lib por baixo), Vite/Astro (import dinâmico no layout).
**Acessibilidade:** neutra; use o `attribution` para achar elementos com INP ruim (típico em menus, acordeões).

---

## 2. quicklink e instant.page — prefetch por viewport/hover

**O que resolvem:** navegação seguinte "instantânea" buscando o HTML da próxima página antes do clique.

### instant.page (`05_terceiros/repos_ref/instant.page/instantpage.js`, 1,7 KB gz)
Mecanismo: ouve `mouseover`/`touchstart` com `capture: true, passive: true`; após `_delayOnHover = 65` ms de hover insere `<link rel=prefetch>` (ou Speculation Rules `prefetch`/`prerender` se `HTMLScriptElement.supports('speculationrules')`). Modos via `data-instant-intensity` no `<body>`: número (ms), `mousedown`, `mousedown-only`, `viewport` (só telas pequenas, <450000 px², e fora de `saveData`/2g), `viewport-all`.
```html
<body data-instant-intensity="viewport">   <!-- ou "65" (hover), "mousedown" -->
<script src="/instantpage.js" type="module" defer></script>
```
Respeita conexão: `navigator.connection.saveData` e `effectiveType` 2g desativam o modo viewport. Ignora links externos/query string salvo `data-instant-allow-*`.

### quicklink (`05_terceiros/repos_ref/quicklink/src/index.mjs`, 2,5 KB gz)
Mecanismo: `IntersectionObserver` sobre os `<a>` visíveis → `requestIdleCallback` → `prefetch()`; checa `saveData`/2g (`checkConnection`); `throttle` de concorrência, `limit` total, `delay` de permanência no viewport, `origins` (default só o próprio host), `ignores` (regex/função). Modo `prerender` usa Speculation Rules.
```js
import {listen} from 'quicklink';
listen({limit: 6, throttle: 2, delay: 250, ignores: [/\/(logout|api)\//]});
```
**Quando vale:** sites multi-página (institucional, blog, e-commerce MPA). Em landing de página única com âncoras, **não** vale.
**Armadilhas:** prefetch de páginas com efeitos colaterais (GET que altera estado); gasto de dados em móvel (use `viewport` só se poucos links); cache: página precisa de `Cache-Control` adequado, senão o prefetch é descartado; `Vary: Accept` quebra em Chromium antigo (instant.page trata).
**Alternativa nativa, zero JS (preferir hoje):** Speculation Rules API.
```html
<script type="speculationrules">
{"prerender":[{"source":"document","where":{"href_matches":"/*"},"eagerness":"moderate"}],
 "prefetch":[{"source":"document","where":{"href_matches":"/*"},"eagerness":"conservative"}]}
</script>
```
`moderate` = hover ~200 ms; limites do Chrome: 2 prefetch/2 prerender (FIFO) em moderate/conservative; 50/10 em immediate/eager. Só Chromium; é progressive enhancement. Cuidado: prerender executa JS e analytics da página destino (use `document.prerendering`/`prerenderingchange` e o `activationStart` que o web-vitals já trata).
**Integração:** Next (`<Link>` já faz prefetch por viewport em produção; use Speculation Rules só em conteúdo estático/`next/script`), Astro (`prefetch: {defaultStrategy: 'viewport'|'hover'|'tap'}` embutido), HTML puro (as duas opções acima).
**Acessibilidade:** sem impacto; não prefetch de links `rel=nofollow`/download.

---

## 3. BuilderIO/partytown — terceiros fora da main thread

**O que resolve:** GTM, Analytics, pixels, chat consomem main thread (TBT/INP). Partytown roda esses scripts num **Web Worker**.
**Mecanismo (lido em `05_terceiros/repos_ref/partytown/src/lib`):** o script de terceiro recebe `type="text/partytown"`. No worker, `window/document` são *proxies*; cada acesso síncrono (ex.: `document.cookie`) vira uma mensagem à main thread e o worker **bloqueia** com `Atomics.wait(sharedData, 0, 0)` em um `SharedArrayBuffer` (`atomics/sync-send-message-to-main-atomics.ts`) até a main responder. Sem `SharedArrayBuffer` (exige COOP/COEP) cai em **service worker** com XHR síncrono interceptado (`service-worker/sync-create-messenger-sw.ts`). Chamadas sem retorno (`taskQueue`) são agrupadas e enviadas assíncronas (timer de 20 ms em `worker-proxy.ts`).
```html
<script>partytown = {forward: ['dataLayer.push', 'gtag']};</script>
<script src="/~partytown/partytown.js"></script>   <!-- snippet 1,3 KB gz inline recomendado -->
<script type="text/partytown" src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>
```
**Custo:** snippet ~1,3 KB gz; `partytown-sw.js` ~14 KB gz ou `partytown-atomics.js` ~13,6 KB gz (lazy, no worker). Os arquivos lib precisam ser servidos do **mesmo origin** (cópia na build).
**Quando vale:** quando terceiros (GTM, Meta Pixel, Hotjar) são o maior bloco de TBT e não dá para removê-los.
**Armadilhas:** ainda **beta**; não funciona com tudo (scripts que leem layout/medem DOM, anti-fraude, reCAPTCHA, alguns widgets visuais); precisa proxy para CORS (`resolveUrl`); depuração difícil; cabeçalhos COOP/COEP podem quebrar iframes/embeds de terceiros. Teste conversões depois (o pixel dispara mesmo?).
**Alternativas mais seguras:** carregar terceiros em `requestIdleCallback`/após primeira interação ("facade"); `<script async>`; trocar GTM por envio server-side/`sendBeacon` de eventos próprios; Cloudflare Zaraz.
**Integração:** Next (`@next/third-parties` ou `<Script strategy="worker">` experimental), Astro (`@astrojs/partytown`), Vite/HTML (copiar lib com CLI `partytown copylib`).
**Acessibilidade/privacidade:** consentimento (LGPD) deve controlar quando o script é inserido, independente do worker.

---

## 4. withastro/astro — ilhas e `client:visible` / `client:idle`

**O que resolve:** enviar HTML estático por padrão e hidratar apenas componentes interativos, na hora certa.
**Mecanismo (lido em `05_terceiros/repos_ref/astro/packages/astro/src/runtime`):**
- Cada ilha vira um custom element `<astro-island component-url=... client="visible" props=...>` (`server/astro-island.ts`, define com `customElements.define('astro-island', ...)`). Ele carrega o módulo do componente (`await import(url)`) e chama `hydrate()` só quando a *diretiva* liberar; hidratação é **top-down** (aguarda ilha pai: evento `astro:hydrate`).
- `client/visible.ts` (a diretiva inteira, ~214 B gz):
```ts
const io = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    io.disconnect(); cb(); break;        // cb = await load(); await hydrate()
  }
}, { rootMargin: rawOptions?.rootMargin });
for (const child of el.children) io.observe(child);  // filhos, pois astro-island é display:contents
```
- `client/idle.ts`: `requestIdleCallback(cb, {timeout})` com fallback `setTimeout(cb, timeout||200)`. Outras: `client:load`, `client:media="(max-width:50em)"`, `client:only="react"`.
**Custo:** runtime de ilhas **~1,7 KB gz** inline + diretiva; **o custo real é o framework do componente** (React ≈ 69 KB gz; Preact ≈ 5 KB; Solid ≈ 4 KB; Svelte/vanilla ≈ 0–3 KB). Páginas sem ilhas = 0 KB de JS.
```astro
---
import Carousel from '../components/Carousel.tsx';
---
<Carousel client:visible={{rootMargin: '200px'}} />   <!-- hidrata 200px antes de aparecer -->
```
**Quando vale:** sites de conteúdo/landing com poucos widgets. Astro + `@astrojs/preact` (alias para compat com React) é a pilha de menor JS "com componentes".
**Armadilhas:** estado compartilhado entre ilhas exige store externo (nanostores); `client:visible` em elemento acima da dobra hidrata imediatamente (pouco ganho); ilhas ao carregar causam CLS se o container não reservar altura; props precisam ser serializáveis.
**Integração:** nativa em Astro; em Next, equivalente manual = `next/dynamic` + `IntersectionObserver` (ou `React.lazy` + `use client` pequeno); em HTML puro, `<script type="module">` com `IntersectionObserver` e `import()` (5 linhas, ver §14).
**Acessibilidade:** conteúdo SSR está no HTML antes da hidratação (bom para leitores de tela/SEO); garanta que controles não hidratados degradem (links reais, `<details>`, formulários nativos).

---

## 5. QwikDev/qwik — resumability (conceito)

**O que resolve:** elimina a hidratação: o estado e os ponteiros para handlers são serializados no HTML; nada executa até o usuário interagir.
**Mecanismo (lido em `qwik/packages/qwik/src/qwikloader.ts`):** o único JS inicial é o *qwikloader* (~2,8 KB gz medido sem otimização extra). Ele registra listeners **globais** por delegação (`addEventListener(doc, eventName, handler, {capture, passive})`), e ao ocorrer um evento procura no alvo o atributo `on:click="chunk.js#symbol"`, faz `import(href)` do pedacinho e o executa (linha ~219 `import(/* @vite-ignore */ href)`). `qvisible` usa `IntersectionObserver` para eventos "quando visível" (linhas ~514–531), `qidle`/`qinit` para execução no idle.
**Custo:** ~1–3 KB gz inicial; o JS cresce sob demanda por interação (granularidade por função).
**Quando vale:** apps/lojas grandes e muito interativas onde hidratação seria cara. Para landing simples, Astro ou HTML puro dá o mesmo resultado sem trocar de paradigma.
**Armadilhas:** ecossistema menor; regras de serialização (`$()` e closures serializáveis); 1ª interação paga latência de rede do chunk (mitigado com prefetch por service worker e modulepreload); curva de aprendizado.
**Integração:** Qwik City é o meta-framework; integração em Next/Vite não se aplica (é outro framework). Conceito reaproveitável: delegação global de eventos + `import()` sob demanda.
**Acessibilidade:** HTML renderizado no servidor, foco e semântica preservados; evite handlers que dependem de JS para elementos essenciais.

---

## 6. Carrosséis: embla-carousel vs. CSS scroll-snap

**embla-carousel** (`05_terceiros/repos_ref/embla-carousel`, **7,6 KB gz** o core): sem estilos, agnóstico de framework, API pequena (`scrollNext()`, `canScrollNext()`, eventos `select/settle`, plugins autoplay/dots). Faz o cálculo de snap/arrastar em JS (drag, inércia, loop).
```js
import EmblaCarousel from 'embla-carousel';
const embla = EmblaCarousel(document.querySelector('.embla'), {loop: false, align: 'start'});
embla.on('select', () => console.log(embla.selectedScrollSnap()));
```
**CSS puro (0 KB JS), quando basta:**
```css
.track{display:flex;gap:1rem;overflow-x:auto;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;scrollbar-width:none}
.track>*{flex:0 0 min(85%,22rem);scroll-snap-align:start}
@supports (animation-timeline: scroll()) {} /* + ::scroll-button()/::scroll-marker no Chrome 135+ para setas/dots sem JS */
```
**Quando vale Embla:** loop infinito, drag com inércia em desktop, autoplay controlado, sincronizar com miniaturas. **Quando NÃO:** galeria simples → scroll-snap (acessível por padrão: scroll por teclado/leitor de tela, zero JS).
**Armadilhas:** imagens sem dimensões (CLS ao medir slides); autoplay sem pausa (viola WCAG 2.2.2: pausar/parar/ocultar); `loop` clona nós (afeta a11y: marcar clones `aria-hidden`); `touch-action`/scroll vertical em mobile.
**Integração:** `embla-carousel-react` para React/Next (+~1 KB); Vite/HTML direto; Astro com `client:visible`.
**Acessibilidade:** `role="region" aria-roledescription="carousel"`, botões reais prev/next com `aria-label`, `prefers-reduced-motion` desliga autoplay.

---

## 7. bigskysoftware/htmx — HTML pelo fio

**O que resolve:** interatividade (busca, filtro, paginação, formulários) trocando fragmentos de HTML do servidor, sem SPA nem estado no cliente.
**Mecanismo (`05_terceiros/repos_ref/htmx/src/htmx.js`):** `processVerbs` lê atributos `hx-get/post/put/delete` e `hx-trigger` (inclui `revealed`, `intersect`, `load`, `every 2s`), registra via `addTriggerHandler`; `issueAjaxRequest` faz XHR/fetch; resposta HTML passa por `swap()` com `swapInnerHTML`/outerHTML/beforeend etc. e fase de "settle" (classes `htmx-added` → transições CSS).
```html
<button hx-get="/partials/depoimentos?p=2" hx-target="#lista" hx-swap="beforeend" hx-trigger="click">Ver mais</button>
<div hx-get="/partials/preco" hx-trigger="revealed" hx-swap="outerHTML">Carregando…</div>
```
**Custo:** **16,8 KB gz** (htmx.min.js 2.0.11 medido; `htmx.min.js.gz` do dist idem). Nenhum build.
**Quando vale:** back-end renderiza HTML (Django, Rails, Laravel, Go, PHP, até Next Route Handlers); páginas com poucas "ilhas" de interação. Em landing estática pura, é desperdício.
**Armadilhas:** exige endpoints parciais; XSS se injetar HTML não sanitizado; CSP com `eval` (desativar `hx-on`/`allowEval`); acessibilidade de swaps (ver abaixo); histórico/URL (`hx-push-url`); cache de fragmentos (`Vary: HX-Request`).
**Integração:** HTML puro/qualquer back-end (ideal); Next/Vite raramente (já têm RSC/estado). Astro: com endpoints SSR serve bem.
**Acessibilidade:** conteúdo trocado precisa de `aria-live="polite"` (ou mover foco para o novo trecho); `hx-boost` mantém navegação nativa degradando sem JS; botões/links reais, não `div`.

---

## 8. alpinejs/alpine — "jQuery moderno" declarativo

**O que resolve:** estado local e comportamento (dropdown, abas, modal, contador) escrito no próprio HTML.
**Mecanismo (`05_terceiros/repos_ref/alpine/packages/alpinejs/src`):** `reactivity.js` usa `Proxy` (via `@vue/reactivity`) + `effect`; `directives/` (`x-data`, `x-show`, `x-on`, `x-bind`, `x-for`...) avaliam expressões strings com `evaluator.js` (`new Function`) e um `MutationObserver` (`mutation.js`) inicializa nós novos.
```html
<div x-data="{open:false}">
  <button @click="open=!open" :aria-expanded="open">Menu</button>
  <nav x-show="open" x-transition>…</nav>
</div>
<script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
```
**Custo:** **19,9 KB gz** (cdn.min.js medido) — maior que Preact/Solid. 
**Quando vale:** páginas server-rendered que precisam de 3–5 microinterações e nenhum build. **Quando NÃO:** se já tem bundler, 20 linhas de JS vanilla ou `<details>`/`popover`/`dialog` nativos custam 0 KB.
**Armadilhas:** `new Function` exige CSP `unsafe-eval` (existe build `@alpinejs/csp`); flash antes de inicializar (`x-cloak` + CSS `[x-cloak]{display:none}`) gera CLS se esconder conteúdo; lógica espalhada em strings difícil de testar; `defer` obrigatório.
**Integração:** HTML/Laravel/Django/Astro (script no layout); Next/Vite pouco recomendado.
**Acessibilidade:** a lib não faz a11y por você: atualizar `aria-expanded`, `aria-controls`, tratar `Esc`/foco (`x-trap` plugin).

---

## 9. Preact e Solid — alternativas ao React

### preactjs/preact (`05_terceiros/repos_ref/preact/src`) — **4,6 KB gz** (5,5 KB com hooks)
VDOM mínimo: `diff/index.js` + `diff/children.js` (reconciliação), `diff/props.js` (`setProperty`: eventos via `addEventListener`, props DOM). `preact/compat` aliasa React (adiciona ~+2–3 KB gz) e roda a maioria das libs React.
```js
// vite.config: alias react → preact/compat   |   Next: não suportado oficialmente (use alias com cuidado)
import {render} from 'preact'; import {useState} from 'preact/hooks';
```
**Quando vale:** componentes React-like com orçamento apertado; ilhas em Astro (`@astrojs/preact`); widgets embutidos. **Armadilhas:** libs que tocam internals do React (alguns Radix/Framer) falham; concurrent features/Suspense parcial; teste o alias. **a11y:** igual ao React (você que escreve).

### solidjs/solid (`05_terceiros/repos_ref/solid/packages/solid/src`) — **4,3 KB gz**
Sem VDOM: JSX compila para criação direta de DOM; `reactive/signal.ts` implementa signals/effects com rastreamento de dependências, então atualizações tocam só o nó afetado (INP excelente, memória baixa).
```jsx
import {createSignal} from 'solid-js'; import {render} from 'solid-js/web';
function C(){ const [n,setN]=createSignal(0); return <button onClick={()=>setN(n()+1)}>{n()}</button>; }
render(()=><C/>, document.getElementById('app'));
```
**Quando vale:** UI muito dinâmica (listas grandes, painéis) onde re-render do React pesa; ilhas Astro (`@astrojs/solid-js`). **Armadilhas:** não desestruturar props (perde reatividade); ecossistema menor (SolidStart, Kobalte, solid-primitives); mental model diferente de React. **a11y:** usar Kobalte/Corvu para componentes acessíveis.
**Resumo:** para um site de marketing, Preact ou Solid sozinhos já eliminam ~64 KB gz frente ao React; o ganho em LCP/TBT é real em celular médio (JS é parsed/executado em CPU lenta, ~3–4x mais custoso que em desktop).

---

## 10. Animação leve: motion / WAAPI, auto-animate, partículas

### motion (`05_terceiros/repos_ref/motion`, ex-Framer Motion + Motion One)
`animate` do pacote `motion` (híbrido, 20,4 KB gz) vs. `motion/mini` (**3,3 KB gz**, só WAAPI → roda no compositor, fora da main thread para `opacity/transform`):
```js
import {animate} from 'motion/mini';
animate('.card', {opacity: [0,1], transform: ['translateY(20px)','none']}, {duration: .5, ease: 'easeOut'});
```
Use `mini` para fade/slide/scale; o híbrido só se precisar spring, `scroll()`, gestos, timeline com valores não aceleráveis.
**Antes de qualquer lib:** `element.animate(keyframes, {duration, easing, fill})` nativo (0 KB) e CSS `animation-timeline: view()` (scroll-driven, ver `05_terceiros/repos_ref/io23-scroll-driven-animations-codelab`).

### formkit/auto-animate (`05_terceiros/repos_ref/auto-animate/src/index.ts`, **3,1 KB gz**)
Observa filhos com `MutationObserver` + `ResizeObserver`, mede coordenadas antes/depois (FLIP) e cria `el.animate([start,end], {duration, easing})` para add/remove/mover (linhas ~515–705). Uma linha: `autoAnimate(listEl)`. Respeita `prefers-reduced-motion` (linha ~888: `matchMedia('(prefers-reduced-motion: reduce)')` desliga). 
**Quando vale:** listas/filtros/acordeões dinâmicos sem escrever keyframes. **Armadilhas:** anima layout (height/position) → pode causar CLS visível em conteúdo que muda sozinho; evitar em listas com centenas de nós.

### tsparticles vs. canvas próprio
tsparticles slim = **45 KB gz** (151 KB min) só para partículas simples; um canvas próprio resolve em ~1–2 KB. Esqueleto:
```js
const c=document.querySelector('canvas'),x=c.getContext('2d'),N=60,P=[...Array(N)].map(()=>({x:Math.random(),y:Math.random(),vx:(Math.random()-.5)*2e-4,vy:(Math.random()-.5)*2e-4}));
let raf, vis=true; new IntersectionObserver(([e])=>{vis=e.isIntersecting; if(vis) loop()}).observe(c);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function loop(){ if(!vis||reduce) return; x.clearRect(0,0,c.width,c.height);
  for(const p of P){p.x=(p.x+p.vx*16+1)%1;p.y=(p.y+p.vy*16+1)%1;x.fillRect(p.x*c.width,p.y*c.height,2,2)}
  raf=requestAnimationFrame(loop)}
loop();
```
**Regras:** pausar fora do viewport (IntersectionObserver) e em `visibilitychange`; limitar DPR (`Math.min(devicePixelRatio,2)`); respeitar `prefers-reduced-motion`; canvas com `aria-hidden="true"` (decorativo); reservar tamanho (evitar CLS). Para globos/efeitos prontos, ver `05_terceiros/repos_ref/cobe` (~5 KB).

---

## 11. GoogleChrome/lighthouse — auditorias e orçamentos

**O que resolve:** laboratório reproduzível: pontua e diagnostica.
**Mecanismo (lido em `05_terceiros/repos_ref/lighthouse/core`):**
- Pesos do score de performance (`config/default-config.js`, linhas ~419–423): **FCP 10, LCP 25, TBT 30, CLS 25, SI 10**. TBT e LCP somam 55% → JS e imagem hero mandam.
- Curvas log-normais (`audits/metrics/*.js`): ex. LCP mobile `p10: 2500, median: 4000` ms (score 0,9 em 2,5 s; 0,5 em 4 s); TBT mobile `p10: 200, median: 600`; `total-byte-weight`: `p10: 2667 KiB, median: 4000 KiB`.
- Auditorias úteis: `byte-efficiency/` (`unused-javascript`, `unused-css-rules`, `unminified-*`, `total-byte-weight`), `insights/` (20 arquivos: `lcp-discovery-insight`, `lcp-breakdown-insight`, `cls-culprits-insight`, `inp-breakdown-insight`, `font-display-insight`, `image-delivery-insight`, `render-blocking-insight`, `third-parties-insight`, `legacy-javascript-insight`, `duplicated-javascript-insight`, `dom-size-insight`, `network-dependency-tree-insight`), além de `unsized-images`, `non-composited-animations`, `bf-cache`, `mainthread-work-breakdown`.
- **Budgets:** `lighthouse --budget-path=budget.json` (arquivo `resourceSizes` em KB e `timings`):
```json
[{"path":"/*","resourceSizes":[{"resourceType":"script","budget":170},{"resourceType":"stylesheet","budget":30},{"resourceType":"image","budget":500},{"resourceType":"font","budget":100},{"resourceType":"total","budget":900}],
  "timings":[{"metric":"largest-contentful-paint","budget":2500},{"metric":"total-blocking-time","budget":200},{"metric":"cumulative-layout-shift","budget":0.1}]}]
```
**Armadilhas:** score de laboratório varia ±5; rodar 3–5x e usar mediana; Lighthouse simula Moto G com throttling 4x CPU; ele não mede INP real (só TBT como proxy); medir em build de produção, em aba anônima.
**Integração:** `npx lighthouse https://site --preset=perf`, Lighthouse CI (`@lhci/cli`) em GitHub Actions com asserts.

### unlighthouse (`05_terceiros/repos_ref/unlighthouse`)
Rastreia o site inteiro e roda Lighthouse em cada URL (ou amostra por padrão de rota), com dashboard e relatório agregado; CLI `npx unlighthouse --site https://exemplo.com`. Bom para achar a página-problema em sites com muitas rotas; para uma landing de 1 página, basta Lighthouse/PageSpeed.

---

## 12. Orçamentos em CI: size-limit (e bundlesize)

**size-limit** (`05_terceiros/repos_ref/size-limit`, packages `file`, `esbuild`, `webpack`, `time`): mede o custo real de JS (bundle + dependências, gzip/brotli) e **falha o CI** se estourar; plugin `time` estima download + execução (rede lenta + CPU).
```json
// package.json
"size-limit": [
  {"path": "dist/assets/*.js", "limit": "70 kB", "gzip": true},
  {"path": "dist/assets/*.css", "limit": "20 kB", "gzip": true}
],
"scripts": {"size": "size-limit"}
```
`npm i -D size-limit @size-limit/file` e `npx size-limit` (ou `--why` com `@size-limit/esbuild-why` para ver o que pesa). Com `size-limit-action` comenta no PR o delta de KB. `bundlesize` é a versão antiga (apenas arquivos, sem tree-shaking); prefira size-limit.
**Armadilhas:** orçamento muito folgado nunca falha; medir **gzip/brotli** (o que trafega), mas lembrar que o custo de CPU é do JS descomprimido; separar orçamento de JS por rota.

---

## 13. Outros repositórios encontrados (WebSearch + leitura)

| Repo | Resolve | Mecanismo / custo | Quando vale | Armadilha |
|---|---|---|---|---|
| **paulirish/lite-youtube-embed** (`05_terceiros/repos_ref/lite-youtube-embed`) | Embed de YouTube que não carrega ~500 KB+ de iframe até o clique | custom element mostra `<img>` do thumbnail + botão; no hover/clique faz `preconnect` (`addPrefetch`) e só então injeta o iframe (`youtube-nocookie`). **1,5 KB gz** | qualquer página com vídeo abaixo da dobra | thumb sem `width/height` → CLS; vídeo precisa de legenda/`title` para a11y; autoplay no mobile só com clique |
| **seek-oss/capsize** (`05_terceiros/repos_ref/capsize/packages/core`) | CLS por troca de fonte: calcula `ascent-override`, `descent-override`, `line-gap-override`, `size-adjust` do `@font-face` fallback (`createFontStack.ts`) e trim de caps (`createStyleObject.ts` usa `::before/::after` com `capHeightTrim`) | build-time, 0 KB runtime | fonte web customizada com `font-display: swap` | precisa das métricas corretas da fonte (use `@capsizecss/metrics`) |
| **fontsource** (npm `@fontsource/*`, `@fontsource-variable/*`) | auto-hospedar fontes (sem Google Fonts → sem DNS/conexão extra); subsets e fonte variável | pacotes CSS+woff2 por subset; usar só `latin` | quase sempre | não importar todos os pesos/subsets; `<link rel=preload as=font crossorigin>` só da fonte crítica |
| **Next `next/font`/Astro Fonts API** | mesmo que fontsource + `size-adjust` automático | build-time | projetos Next/Astro | — |
| **lovell/sharp** (`npm sharp`) / `astro:assets` / `next/image` | gerar AVIF/WebP, `srcset`, redimensionar no build; CDN de imagem (Cloudflare Images, imgproxy, Thumbor) para on-demand | AVIF ≈ 50% menor que JPEG | toda imagem acima de ~20 KB | AVIF caro de gerar (cachear); sempre `width/height` ou `aspect-ratio` |
| **addyosmani/critical / Beasties (Next/Astro)** | CSS crítico inline (< 14 KB) + resto assíncrono | extrai regras above-the-fold | CSS total > ~30 KB | duplicação de CSS e FOUC se mal configurado; em Tailwind (CSS já pequeno) pouco ganho |
| **Speculation Rules** (nativo, sem repo) | prefetch/prerender (ver §2) | 0 KB | MPA | só Chromium |
| **103 Early Hints** (nativo; Cloudflare/Vercel/nginx) | servidor envia `Link: <...>; rel=preload` antes do HTML ficar pronto | 0 KB | origem lenta (TTFB alto) | só vale com TTFB > ~200 ms; hints errados desperdiçam banda |
| **`loading="lazy"`/`fetchpriority`/`content-visibility`** (nativos) | lazy de imagens/iframes; prioridade do hero; pular render offscreen | 0 KB | sempre | NUNCA `lazy` na imagem LCP; `content-visibility:auto` exige `contain-intrinsic-size` (senão CLS) |

---

## 14. Receita "ilha visível" em HTML puro (equivalente a `client:visible`, ~0,3 KB)
```html
<section data-island="/js/carousel.js" style="min-height:420px"> <!-- reserva altura: sem CLS -->
<script type="module">
const io = new IntersectionObserver((es) => es.forEach(e => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target);
  import(e.target.dataset.island).then(m => m.default(e.target));
}), {rootMargin: '200px'});
document.querySelectorAll('[data-island]').forEach(el => io.observe(el));
</script>
```
Para "idle": `requestIdleCallback(() => import('/js/analytics.js'), {timeout: 3000})`. Para "primeira interação": `['pointerdown','keydown','scroll'].forEach(t=>addEventListener(t, load, {once:true,passive:true}))`.

---

## A) Tabela: gargalo → técnica → repo → ganho esperado → como medir

| Gargalo | Técnica | Repo/ferramenta | Ganho esperado (típico) | Como medir |
|---|---|---|---|---|
| LCP alto (imagem hero) | AVIF/WebP + `srcset` + `fetchpriority="high"` + sem lazy no hero + preload | sharp / `astro:assets` / `next/image` | −0,5 a −2 s LCP; −50% bytes | Lighthouse `lcp-discovery-insight`, `lcp-breakdown-insight`; web-vitals `attribution` |
| LCP: recurso descoberto tarde | `<link rel=preload>`, 103 Early Hints | nativo/CDN | −100 a −500 ms | Lighthouse insights; DevTools Network waterfall |
| JS inicial pesado (TBT/INP) | trocar React por Preact/Solid; ilhas; remover libs | preact, solid, astro | −60 KB gz; TBT −100 a −400 ms | size-limit; Lighthouse TBT; `unused-javascript` |
| Hidratação de widgets abaixo da dobra | `client:visible` / IntersectionObserver + `import()` | astro, §14 | JS inicial −30–90% | DevTools Coverage; Lighthouse "reduce JS execution time" |
| Terceiros (GTM, pixels, chat) | idle/interação, facade, Partytown | partytown, lite-youtube | TBT −200 a −1000 ms | Lighthouse `third-parties-insight`; Network "3rd-party" |
| CLS por fonte | `size-adjust`/overrides, `font-display`, preload da fonte crítica, self-host | capsize, fontsource, `next/font` | CLS −0,05 a −0,2 | web-vitals CLS `attribution`; Lighthouse `cls-culprits-insight`, `font-display-insight` |
| CLS por mídia/embeds | `width/height`/`aspect-ratio`, `min-height` em ilhas e anúncios | HTML/CSS | CLS → <0,05 | Lighthouse `unsized-images`; Layout Shift Regions |
| INP ruim (cliques lentos) | handlers curtos, `scheduler.yield()`/`requestIdleCallback`, evitar re-render amplo, passive listeners | web-vitals (diagnóstico), Solid/Preact | INP −100 a −300 ms | web-vitals `onINP` attribution; DevTools Performance (Interactions) |
| CSS bloqueante | CSS crítico inline + resto async; purgar | Beasties/critical, Tailwind | FCP −100 a −400 ms | Lighthouse `render-blocking-insight`, `unused-css-rules` |
| Navegação lenta entre páginas | prefetch/prerender | Speculation Rules, instant.page, quicklink | navegação ~instantânea (LCP 2ª página ≈ 0–300 ms) | web-vitals (`navigationType: 'prerender'`); Network |
| Animações travando (jank/INP) | WAAPI/compositor (`transform/opacity`), pausar fora do viewport | motion/mini, auto-animate, canvas próprio | −40 a −150 KB vs. libs grandes | Lighthouse `non-composited-animations`; DevTools FPS |
| Regressão de peso ao longo do tempo | orçamento no CI | size-limit, Lighthouse CI | evita regressões silenciosas | falha do CI; `size-limit --why` |
| Dados de campo vs. laboratório | RUM com `sendBeacon` | web-vitals, CrUX API, unlighthouse (`crux-api`) | decisão baseada em p75 real | dashboard próprio / PageSpeed Insights (CrUX) |

---

## B) Checklist de performance de landing page (em ordem de impacto)

**1. Imagens (maior peso em bytes e dono do LCP)**
- [ ] Hero: AVIF/WebP, `srcset`/`sizes`, `width`/`height`, `fetchpriority="high"`, **sem** `loading="lazy"`; preload se for background CSS.
- [ ] Demais imagens: `loading="lazy"` + `decoding="async"`; nunca GIF animado (use `<video muted loop playsinline preload="none" poster>` ou WebM/MP4).
- [ ] Vídeo/iframe: facade (lite-youtube) ou `loading="lazy"`; vídeo de fundo com `preload="metadata"`/poster e só carregar no desktop (`<source media>`).
- [ ] SVG inline só se pequeno; otimizar com svgo.

**2. Fontes**
- [ ] Auto-hospedar woff2, subset `latin`, fonte variável, ≤ 2 famílias/≤ 3 arquivos.
- [ ] `preload` apenas da fonte crítica (`crossorigin`); `font-display: swap` (ou `optional` para evitar qualquer salto).
- [ ] Fallback com métricas ajustadas (capsize/`next/font`: `size-adjust`, `ascent-override`).

**3. JavaScript**
- [ ] Zero JS para o que HTML/CSS faz (`<details>`, `popover`, `dialog`, scroll-snap, `animation-timeline`, `scroll-behavior`).
- [ ] Sem React se for só marketing (Astro/HTML/Preact/Solid); `import()` + `client:visible` para widgets.
- [ ] `type="module"` + `defer`; remover polyfills (target modern); tree-shake; auditar `unused-javascript`.
- [ ] Animações pesadas (Lenis, partículas, WebGL) só após idle/visível, pausadas fora do viewport, desligadas com `prefers-reduced-motion`.

**4. CSS crítico**
- [ ] CSS total ≤ 30 KB gz; inline do crítico (<14 KB) se houver CSS grande; sem `@import` encadeado; sem frameworks inteiros não purgados.
- [ ] `content-visibility: auto` + `contain-intrinsic-size` em seções longas abaixo da dobra.

**5. Terceiros**
- [ ] Inventariar cada script; remover o não essencial; carregar em idle/interação ou via Partytown/server-side; `preconnect` só para os que ficam.
- [ ] Banner de consentimento leve e sem CLS (posição fixa, `position: fixed`).

**6. CLS (alvo < 0,1; ideal < 0,05)**
- [ ] `width/height`/`aspect-ratio` em toda mídia; `min-height` em ilhas, banners, embeds; fontes com fallback ajustado; nada injetado acima do conteúdo existente; animar só `transform/opacity`.

**7. INP (alvo < 200 ms)**
- [ ] Handlers curtos; trabalho pesado fora do clique (`requestIdleCallback`, `scheduler.yield`, Web Worker); listeners `passive`; evitar *layout thrashing* (ler/escrever DOM em lote); DOM < 1500 nós; testar em celular médio.

**8. Entrega e rede**
- [ ] Brotli/gzip; HTTP/2+; cache imutável com hash (`max-age=31536000, immutable`); HTML com `s-maxage`/stale-while-revalidate; CDN; TTFB < 200 ms (103 Early Hints se origem lenta).
- [ ] Speculation Rules/quicklink se for site multi-página.
- [ ] RUM (web-vitals) + Lighthouse CI + size-limit no pipeline.

---

## C) Orçamento de performance sugerido (transferido, gzip/brotli, 1ª carga mobile)

| Tipo de página | JS | CSS | Imagens (acima da dobra / total) | Fontes | HTML | Total | Metas de campo (p75) |
|---|---|---|---|---|---|---|---|
| **Landing estática** (conteúdo, sem app) | ≤ 30 KB (ideal 0–15) | ≤ 15 KB | hero ≤ 100 KB / total ≤ 400 KB | ≤ 60 KB (2 arquivos) | ≤ 30 KB | **≤ 600 KB** | LCP ≤ 2,0 s, INP ≤ 150 ms, CLS ≤ 0,05, TBT ≤ 100 ms |
| **Landing com animação/scroll** (Lenis, GSAP/motion, canvas) | ≤ 90 KB (animação ≤ 30 KB; lazy após idle) | ≤ 25 KB | hero ≤ 150 KB / total ≤ 700 KB (+ vídeo lazy ≤ 1,5 MB, poster ≤ 60 KB) | ≤ 80 KB | ≤ 40 KB | **≤ 1,0 MB** (sem vídeo) | LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1, TBT ≤ 200 ms |
| **Página de produto/serviço com formulário e prova social** | ≤ 60 KB | ≤ 20 KB | total ≤ 600 KB | ≤ 80 KB | ≤ 40 KB | **≤ 900 KB** | LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 |
| **Site/app (Next/React, dashboard, e-commerce)** | ≤ 170 KB (rota inicial; React ≈ 69 já incluso) | ≤ 40 KB | total ≤ 800 KB | ≤ 100 KB | ≤ 60 KB | **≤ 1,3 MB** | LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 |

Regras do orçamento:
1. **JS é o item mais caro por KB** (parse + execução em CPU móvel); 1 KB de JS custa ~3–10x mais que 1 KB de imagem em tempo de main thread.
2. Terceiros contam no orçamento de JS: GTM + 2 pixels frequentemente passam de 150 KB — se Partytown/idle não resolver, o orçamento da página é perdido sem que o código próprio mude.
3. Imagens: nenhuma > 150 KB acima da dobra em mobile; usar tamanho real de exibição × DPR 2.
4. Automatizar: `size-limit` (JS/CSS), `lighthouse --budget-path` (recursos + timings), alerta de RUM quando o p75 cruzar as metas.
5. Revisar trimestralmente; orçamento é teto, não meta — quanto menos, melhor.

---

## Referências internas e fontes
- Código lido: `05_terceiros/repos_ref/web-vitals/src/{onLCP,onCLS,onINP}.ts`, `lib/{LayoutShiftManager,InteractionManager}.ts`; `05_terceiros/repos_ref/instant.page/instantpage.js`; `05_terceiros/repos_ref/quicklink/src/index.mjs`; `05_terceiros/repos_ref/partytown/src/lib/{atomics,service-worker,web-worker}`; `05_terceiros/repos_ref/astro/packages/astro/src/runtime/{client/visible.ts,client/idle.ts,server/astro-island.ts}`; `05_terceiros/repos_ref/qwik/packages/qwik/src/qwikloader.ts`; `05_terceiros/repos_ref/htmx/src/htmx.js`; `05_terceiros/repos_ref/alpine/packages/alpinejs/src`; `05_terceiros/repos_ref/preact/src/diff`; `05_terceiros/repos_ref/solid/packages/solid/src`; `05_terceiros/repos_ref/auto-animate/src/index.ts`; `05_terceiros/repos_ref/lighthouse/core/{config/default-config.js,audits}`; `05_terceiros/repos_ref/capsize/packages/core/src`; `05_terceiros/repos_ref/lite-youtube-embed/src`.
- Speculation Rules (eagerness, limites): developer.chrome.com/blog/speculation-rules-improvements e shopify.dev (best practices de performance).
- Não clonados por tamanho/relevância: React (referência de peso apenas via npm), tsparticles (medido via npm).
- Ver também: `04_receitas_e_snippets.md` e `08_repositorios_estudados.md` (Lenis, cobe, motion, react-bits, view transitions).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Velocidade de carga e orçamento de peso (LCP)](../../03_conhecimento/design/conceitos/34-velocidade-de-carga.md) — Qualidade e performance de front-end
- [Resposta à interação (INP) e desempenho percebido](../../03_conhecimento/design/conceitos/35-resposta-a-interacao.md) — Qualidade e performance de front-end
- [Estabilidade visual (CLS)](../../03_conhecimento/design/conceitos/36-estabilidade-visual.md) — Qualidade e performance de front-end
- [Fronteira cliente/servidor e modo de renderização](../../03_conhecimento/design/conceitos/37-fronteira-cliente-servidor.md) — Qualidade e performance de front-end
<!-- indice:fim -->
