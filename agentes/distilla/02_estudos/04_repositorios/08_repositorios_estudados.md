# 08 — Repositórios estudados (código lido de verdade)

Clones rasos (`--depth 1`) em `05_terceiros/repos_ref/`: `lenis` (v1.3.26), `cobe` (v2.0.1), `react-bits`, `next-view-transitions` (v0.3.5), `io23-scroll-driven-animations-codelab` e `motion` (sparse: só `use-scroll.ts`, `use-in-view.ts`, `render/dom/viewport`). Complementa o `05_repositorios_referencia.md`, que era só lista de links. Tamanhos em KB são estimativas (cobe: medido; demais: ordem de grandeza conhecida, confirme com `bundlephobia`/build antes de decidir).

## Resumo do que o Web Star faz (de `02_webstar_analise.md`)
Vite + React SPA pré-renderizada; Lenis (duração 1.2, desligado em reduced-motion); Framer Motion (`useScroll`+`useTransform` na seção sticky de 250vh, `whileInView`); cobe no globo (lazy); canvas 2D próprio de pontos no hero, com pausa por IntersectionObserver/visibilitychange; CSS puro para marquee, blur-reveal, anéis/órbitas, `content-visibility:auto`.

---

## 1. Lenis — `darkroomengineering/lenis`
**O que resolve:** scroll suave (interpolação/lerp) sobre o scroll NATIVO. Não usa `transform` no conteúdo, então `position: sticky`, âncoras, busca da página e leitores de tela continuam funcionando.

**API principal** (`packages/core/src/lenis.ts`): `new Lenis({ lerp = 0.1, duration, easing, smoothWheel = true, syncTouch = false, overscroll = true, autoRaf = false, respectReducedMotion = true, wrapper, content })`; métodos `raf(time)`, `scrollTo(alvo, {offset, duration, lerp, immediate})`, `stop()/start()`, `on('scroll', cb)`, `destroy()`. Pacote React: `<ReactLenis root options={...}>` e hook `useLenis(cb)`.

**Trecho-chave** (`lenis.ts` ~l.38-41 e 1175-1180) — o reduced-motion é lido em tempo de scroll, sem listener:
```ts
private readonly reducedMotionMediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
get prefersReducedMotion() {
  return this.options.respectReducedMotion && this.reducedMotionMediaQuery.matches
}
```
Note: o construtor chama `window.matchMedia` direto, então **não pode ser instanciado no servidor** (só dentro de `useEffect`). Em `packages/react/src/provider.tsx`:
```tsx
useEffect(() => {
  const lenis = new Lenis({ ...options, autoRaf })
  setLenis(lenis)
  return () => { lenis.destroy(); setLenis(undefined) }
}, [autoRaf, JSON.stringify(options)])
```
CSS obrigatório (`lenis.css`): `html.lenis body{height:auto}`, `.lenis-stopped{overflow:clip}`, `[data-lenis-prevent]{overscroll-behavior:contain}`, `.lenis-smooth iframe{pointer-events:none}`.

**Peso:** core ~3-4 KB gzip (fonte `src/*.ts` ≈ 53 KB não minificados); `lenis/react` adiciona ~1 KB.

**Next.js 15 App Router:** `"use client"` num `SmoothScroll.tsx` com `<ReactLenis root>` no `app/layout.tsx` (o layout continua Server Component; só o wrapper é client). Instancia só após hidratação, então SSR/HTML inicial ficam intactos (scroll nativo até o efeito rodar). Cleanup: `destroy()` já feito pelo provider; se usar hook manual, retorne `() => lenis.destroy()`. Importar `lenis/dist/lenis.css`. Se usar `autoRaf: true` não crie outro rAF; se sincronizar com GSAP/Motion, `autoRaf:false` + chamar `lenis.raf(t)` do ticker deles.

**Acessibilidade:** `respectReducedMotion` já vem `true` (como o Web Star desliga manualmente). Use `data-lenis-prevent` em modais/listas roláveis; `stop()` ao abrir menu/diálogo. Cuidado com navegação por teclado/âncoras: use `lenis.scrollTo` com `immediate` se reduced-motion.

**vs. Web Star:** mesma lib, mesmo conceito. Web Star usa config própria (expo-out, `touchMultiplier 2`) e loop rAF manual; Lenis atual já traz `autoRaf` e `syncTouch`. Padrão atual: não ligar `syncTouch` (mantém inércia nativa no celular).

---

## 2. cobe — `shuding/cobe`
**O que resolve:** globo 3D de pontos em WebGL, sem three.js, sem dependências.

**API** (`src/index.js`, `src/index.d.ts`): `createGlobe(canvas, opts)` retorna `{ update(state), destroy() }`. Opções: `width, height, devicePixelRatio, phi, theta, dark, diffuse, mapSamples (pontos), mapBrightness, baseColor, markerColor, glowColor, markers[{location:[lat,lng],size}], arcs (novo no v2), scale, offset`. A animação é feita por quem chama: no `requestAnimationFrame` incrementa `phi` e chama `update({phi})`.

**Trecho-chave** (`index.js` ~l.49-53, 612-625): fallback webgl2→webgl→no-op e limpeza completa de recursos GL:
```js
let gl = canvas.getContext('webgl2', contextOpts); if (!gl) gl = canvas.getContext('webgl', contextOpts)
if (!gl) return { destroy: () => {}, update: () => {} }
...
destroy: () => { gl.deleteTexture(texture); gl.deleteBuffer(...); gl.deleteProgram(globeProgram); anchorManager.r() }
```
Os marcadores v2 podem ser elementos DOM ancorados (CSS/hover funciona), o que é bom para acessibilidade (links reais).

**Peso:** `src/index.js` 19 KB fonte; **~4,9 KB gzip medido** (`gzip -c`) — o README diz ~5 KB. Textura do mapa embutida (png de 1 KB).

**Next.js 15:** componente `"use client"`, `useRef<HTMLCanvasElement>`, criar no `useEffect`, retornar `globe.destroy()`. Importar com `next/dynamic({ ssr:false })` ou apenas via IntersectionObserver para carregar só ao entrar na viewport (Web Star faz lazy). Canvas fica com `width/height` fixos no markup para evitar CLS. Pausar o loop de rAF fora da tela/aba oculta; perda de contexto GL: tratar `webglcontextlost`.

**Acessibilidade:** o canvas é decorativo → `aria-hidden="true"` e fornecer a informação (locais, números) em texto real ao lado. Com `prefers-reduced-motion`: não rotacionar (renderizar um frame estático com `update` uma vez) e desativar arraste automático.

**vs. Web Star:** idêntico (JourneyGlobeSection). Diferença possível: Web Star carrega lazy em seção própria.

---

## 3. Motion — `motiondivision/motion` (useScroll / useInView / whileInView)
**O que resolve:** animação declarativa em React (`motion/react`), com scroll-linked e reveal por viewport.

**`useInView`** (`framer-motion/src/utils/use-in-view.ts`, 45 linhas) é só um hook sobre `inView()` (IntersectionObserver em `render/dom/viewport/index.ts`):
```ts
const [isInView, setInView] = useState(initial)
useEffect(() => {
  if (!ref.current || (once && isInView)) return
  const onEnter = () => { setInView(true); return once ? undefined : () => setInView(false) }
  return inView(ref.current, onEnter, { root, margin, amount })   // retorna cleanup
}, [root, ref, margin, once, amount])
```
Opções: `once`, `amount ("some"|"all"|0-1)`, `margin`, `root`, `initial` (valor SSR; padrão `false`). `whileInView` em `<motion.div>` usa o mesmo mecanismo (`viewport={{ once:true, amount:0.3 }}`).

**`useScroll`** (`value/use-scroll.ts`) devolve MotionValues `scrollX/scrollY/scrollXProgress/scrollYProgress` com `{ target, container, offset }`. Detalhe importante lido no código: quando o navegador suporta `ScrollTimeline`/`ViewTimeline` e o `offset` é traduzível, ele marca `accelerate` e **delega à animação CSS nativa (off main thread)**; senão cai no `scroll()` JS com observers:
```ts
return target ? supportsViewTimeline() && !!offsetToViewTimelineRange(offset)
              : supportsScrollTimeline() && !offset
```
Padrão do Web Star: `useScroll({target, offset:["start start","end start"]})` + `useTransform(scrollYProgress, [0,1], [...])` dentro de seção `250vh` com filho `sticky`.

**Peso:** `motion` v13 (`framer-motion` 13.5.0 no clone). Bundle completo de `motion` ≈ 30-35 KB gzip; com `LazyMotion` + `domAnimation` + componente `m` fica ≈ 5-15 KB; `useScroll`/`useInView` usados sozinhos (sem `<motion.*>`) ficam bem menores. O chunk `vendor-motion` do Web Star tem 252 KB minificado (~80 KB gzip, provavelmente import completo).

**Next.js 15:** tudo exige Client Component (`"use client"`; os arquivos-fonte já começam com isso). Importe de `motion/react` (ou `motion/react-client` para usar `<motion.div>` dentro de Server Components). `initial`/`whileInView` renderizam o estado inicial no HTML do servidor (ex.: `opacity:0`) → se o JS falhar, conteúdo fica invisível; mitigue com `initial={false}` em conteúdo crítico, ou animar só transform. Cleanup é interno aos hooks (observer desconectado no retorno do effect). Evite `useScroll` com `target` antes de a ref existir (o código trata com `microtask`).

**Acessibilidade:** `<MotionConfig reducedMotion="user">` (Web Star usa `MotionConfig`) faz o Motion desativar animações de transform/layout quando o SO pede redução, mantendo opacidade. `useReducedMotion()` para lógica manual.

---

## 4. React Bits — `DavidHDev/react-bits`
**O que resolve:** coleção copy-paste (via shadcn/jsrepo) de 130+ componentes: `Backgrounds/`, `TextAnimations/`, `Animations/`. Variantes TS/JS e CSS/Tailwind em `src/ts-default`, etc. Deps do app: `gsap ^3.13`, `motion ^12`, `three ^0.180`, `ogl ^1`.

**DotGrid** (`src/ts-default/Backgrounds/DotGrid/DotGrid.tsx`) — comparável direto ao hero do Web Star: canvas 2D, grade de pontos, cor interpolada pela distância ao cursor, empurrão por inércia (GSAP `InertiaPlugin`, plugin hoje gratuito mas com licença GSAP). Trechos:
```tsx
'use client'
const circlePath = useMemo(() => { if (typeof window==='undefined'||!window.Path2D) return null; ... }, [dotSize])
// draw(): para cada dot -> t = 1 - dist/proximity; cor = lerp(base, active, t); ctx.fill(circlePath)
useEffect(() => { ...; rafId = requestAnimationFrame(draw); return () => cancelAnimationFrame(rafId) }, [...])
ro = new ResizeObserver(buildGrid)  // com cleanup ro.disconnect()
```
Falhas vs. Web Star: `draw()` roda o tempo todo (sem pausa por IntersectionObserver/visibilitychange), `ctx.save/translate/restore` por ponto (caro), sem checagem de `prefers-reduced-motion` nem de dispositivo sem mouse, e `window.devicePixelRatio` sem teto. O hero do Web Star (pausa, passive, debounce, suavização `0.1`) é mais bem acabado para produção.

**Text animations** lidas: `BlurText` (IntersectionObserver manual + Motion; `setInView` e `unobserve`, cleanup `observer.disconnect()`), `CountUp` (`useInView` + `useSpring` do Motion), `ScrollReveal` (GSAP ScrollTrigger com `scrub:true`, `fromTo` de opacity/blur por palavra). Padrão: separa texto em `<span>` por palavra/letra (ruim para leitor de tela se não houver `aria-label` no pai — adicione).

**Peso:** cada componente é independente (copiado ao seu projeto), então o custo é o das deps: DotGrid ≈ GSAP core (~25 KB gz) + InertiaPlugin (~5 KB); backgrounds WebGL (Aurora, Galaxy…) puxam `ogl` (~15 KB gz) ou `three` (~170 KB gz).

**Next.js 15:** todos têm `'use client'`. Para fundos pesados use `next/dynamic(..., { ssr:false })` dentro de um Client Component, e não renderize acima da dobra antes de ter fallback (CSS gradient). Reduced-motion: só alguns componentes (DitherVeil, ElasticMesh, LogoLoop…) checam; **os demais você precisa envolver**: `const reduce = useReducedMotion()` e não montar o componente. Sugestão: pegar a ideia e reescrever sem GSAP (ver custo na tabela).

---

## 5. next-view-transitions — `shuding/next-view-transitions` (v0.3.5)
**O que resolve:** View Transitions API (`document.startViewTransition`) nas navegações do App Router (crossfade/morph entre páginas, `view-transition-name` em elementos compartilhados).

**API:** `<ViewTransitions>` (provider no layout), `<Link>` (substituto de `next/link`), `useTransitionRouter()` (`push/replace` com `onTransitionReady`).

**Trecho-chave** (`src/use-transition-router.ts`): envolve a navegação do router numa promise que só resolve quando o Next terminou de renderizar a nova rota:
```ts
if ('startViewTransition' in document) {
  const transition = document.startViewTransition(() => new Promise<void>((resolve) => {
    startTransition(() => { cb(); finishViewTransition(() => resolve) })
  }))
  if (onTransitionReady) transition.ready.then(onTransitionReady)
} else { return cb() }   // fallback: navegação normal
```
O provider (`transition-context.tsx`) chama `finishViewTransition()` num `useEffect` quando o pathname muda; `browser-native-events.ts` trata botão voltar (`popstate`). Há um TODO assumido sobre Suspense aninhados.

**Peso:** ~8 KB de fonte, < 1 KB gzip. Zero deps. Alternativa nativa: Next 15 tem `experimental.viewTransition: true` em `next.config` (integra com `<ViewTransition>` do React canary) — avalie antes de adicionar a lib; a doc oficial marca como experimental.

**Next.js 15:** `<ViewTransitions>` é client e fica em `app/layout.tsx` (children continuam server). Requer React 19 (usa `use`). Estilo é só CSS: `::view-transition-old(root)`, `::view-transition-new(root)`, `view-transition-name: hero` no elemento compartilhado (nome único por página).

**Acessibilidade:** envolver as regras em `@media (prefers-reduced-motion: no-preference)` ou zerar `animation: none` em `::view-transition-group(*)` sob `reduce`. Fallback já é a navegação normal (Firefox ainda sem suporte para same-document? confirme em caniuse; a lib degrada).

**vs. Web Star:** o Web Star faz transição de página com Framer Motion (`initial/enter/exit` blur+y, 0,6 s/0,4 s) em SPA react-router. Em App Router isso é difícil (o layout persiste, `exit` não roda), por isso View Transitions é o caminho natural.

---

## 6. CSS Scroll-driven Animations — `GoogleChromeLabs/io23-scroll-driven-animations-codelab`
**O que resolve:** vincular `@keyframes` ao progresso do scroll ou à visibilidade do elemento **sem JS**, no compositor.

**Observação sobre o clone:** o repositório é o *starter* de um codelab (`src/index.html`, `src/styles.css`); a solução está no texto do codelab em https://codelabs.developers.google.com/scroll-driven-animations (a única parte relevante do CSS no clone é `@supports (scroll-timeline: yes)` ocultando o aviso de incompatibilidade). Lista abaixo a sintaxe do codelab/MDN, não código do repo:
```css
@keyframes reveal { from { opacity:0; transform: translateY(40px) } to { opacity:1; transform:none } }
.card { animation: reveal linear both; animation-timeline: view(); animation-range: entry 0% cover 40%; }
.progress { animation: grow linear both; animation-timeline: scroll(root); transform-origin: 0 50%; }
@media (prefers-reduced-motion: reduce) { .card, .progress { animation: none } }
```
Também existe o plugin Tailwind não oficial `adamplesnik/tailwindcss-scroll-driven-animations` (não clonado).

**Peso:** 0 KB JS. **Suporte:** Chromium e Safari 26+; Firefox ainda atrás de flag (verifique); usar `@supports (animation-timeline: view())` e deixar o conteúdo visível por padrão, animando só dentro do `@supports`. Polyfill existe (`scroll-timeline` da Flackr) mas pesa e é lento — evite.

**Next.js 15:** é só CSS → funciona em Server Components, sem hidratação, sem cleanup. Ideal para barra de progresso, reveal, parallax simples. Limite: sem lógica (não faz contagem, não pausa, scrub só linear/ease via CSS).

**vs. Web Star:** o Web Star usa JS (Motion `useScroll`). Pelo código do Motion lido acima, `useScroll` já usa `ScrollTimeline` nativo quando pode. Para efeitos simples, CSS puro entregaria o mesmo sem os ~80 KB de vendor-motion.

---

## 7. Canvas dot-grid / partículas (sem GitHub extra clonado)
Busca focada não trouxe um repo melhor que o **DotGrid do React Bits** + o canvas do próprio Web Star. Em vez de adicionar dependência (tsparticles ≈ 40+ KB gz), implemente você mesmo (~80 linhas) com o checklist do Web Star: DPR limitado (`Math.min(devicePixelRatio, 2)`), grade pré-computada com posição âncora/suavizada, IntersectionObserver + `visibilitychange` para pausar, `pointermove` passivo, sem `save/restore` por ponto, desligar sem hover (`matchMedia('(hover:hover)')`) e em reduced-motion (desenhar 1 frame estático), `ResizeObserver` com debounce.

---

## Tabela final: técnica → lib vs CSS puro → custo → quando vale

| Técnica | Lib | CSS puro / nativo | Custo JS (gzip, aprox.) | Quando vale |
|---|---|---|---|---|
| Scroll suave | Lenis | Não há (`scroll-behavior:smooth` só para âncoras) | ~3-4 KB (+1 React) | Site de marca/portfólio onde a sensação importa; evite em apps/dashboards. Respeitar reduced-motion (padrão da lib) |
| Reveal ao entrar na tela | Motion `whileInView` / `useInView` | `animation-timeline: view()` ou IntersectionObserver + classe | Motion 5-35 KB; CSS 0; IO manual <1 KB | CSS/IO para fade/slide simples; Motion se já está no bundle ou precisa de stagger/orquestração |
| Progresso do scroll / parallax / sticky pinning | Motion `useScroll`+`useTransform` (usa ScrollTimeline nativo quando possível) | `animation-timeline: scroll()/view()` + `position:sticky` | Motion 5-35 KB; CSS 0 | CSS para barra de progresso e parallax leve; Motion para animar SVG/valores derivados (como o círculo do Web Star) |
| Texto animado (blur/split/scrub) | React Bits + GSAP/Motion | `@keyframes` + `animation-delay` por `--i` | GSAP ~25 KB + ScrollTrigger ~12 KB; CSS 0 | CSS para blur-reveal (Web Star já faz); lib só para scrub/scramble complexos |
| Globo 3D | cobe | Imagem/SVG estático | ~5 KB (medido 4,9) | Seção de "alcance global/clientes"; carregar lazy, estático em reduced-motion |
| Fundo de pontos reativo | DotGrid (GSAP) ou canvas próprio | Gradiente/`radial-gradient` + máscara (sem reação ao mouse) | GSAP+Inertia ~30 KB vs canvas próprio ~1-2 KB | Canvas próprio (padrão Web Star) no hero; CSS se não precisar de interação |
| Fundos WebGL (aurora, galaxy…) | React Bits + ogl/three | Gradiente animado CSS | ogl ~15 KB; three ~170 KB | Só se for o diferencial visual; lazy + `ssr:false`; fallback CSS |
| Transição de página | next-view-transitions | `@view-transition { navigation: auto }` (MPA) / API nativa | <1 KB | Navegação com morph de elementos no App Router; o Next 15 já tem `experimental.viewTransition`; sempre com fallback |
| `content-visibility:auto` | — | CSS | 0 | Seções longas abaixo da dobra (+ `contain-intrinsic-size`); já usado no Web Star |

## Resumo de integração em Next.js 15
- Server Component por padrão; só vai para `"use client"` o que usa efeito/ref/observer: Lenis provider, cobe, DotGrid, Motion.
- Instanciar libs de browser **somente em `useEffect`** (Lenis chama `window.matchMedia` no construtor; cobe precisa do canvas) e sempre retornar cleanup (`destroy()`, `cancelAnimationFrame`, `observer.disconnect()`).
- Estado inicial do SSR deve ser visível/neutro (evitar `opacity:0` que depende de JS); `initial={false}` ou `@supports` para progressive enhancement.
- Pesados com `next/dynamic` + IntersectionObserver; reservar tamanho do canvas contra CLS.
- Reduced-motion em camadas: Lenis (`respectReducedMotion`), `MotionConfig reducedMotion="user"`, `@media (prefers-reduced-motion)` no CSS, e frame estático nos canvas.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Animação e transição](../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md) — Design gráfico
<!-- indice:fim -->
