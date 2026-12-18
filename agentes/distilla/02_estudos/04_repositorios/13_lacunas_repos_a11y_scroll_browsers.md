# 13 — Lacunas: a11y de menu/dialog, Lenis+GSAP/Motion, overflow clip, scroll-driven em sticky, reduced-motion, hover/pointer, vídeo, carrossel

Data da consulta: **2026-10-01**. Clones rasos em `05_terceiros/repos_ref/` (novos neste doc: `focus-trap`, `a11y-dialog`, `scroll-timeline`, `gsap`, `aria-practices` [sparse: disclosure, menu-button, dialog-modal, carousel]; reutilizados: `lenis` v1.3.26, `motion` v13.5.0, `lite-youtube-embed` v0.3.4, `gui-challenges`, `embla-carousel`).
Todos os trechos abaixo são **reescritos por mim** (curtos), não cópia. Rótulos: **[LIDO]** = confirmado no código/doc do clone; **[API]** = webstatus.dev; **[WEB]** = busca/artigo; **[INFERÊNCIA]** = dedução minha, testar.

---

## 1. Menu / dialog acessível (trap, restore de foco, ESC, `inert`)

**Problema.** O snippet do `03_conhecimento/topicos/06` faz trap manual no `window`, sem `inert`, sem `aria-modal`, e o trap "circula" mesmo quando o foco está fora do painel. Falta decidir **quando** trap é obrigatório.

**Regra de decisão (APG, [LIDO] `aria-practices/content/patterns/disclosure/disclosure-pattern.html`, `dialog-modal/dialog-modal-pattern.html`):**
- Menu mobile que é só um *disclosure* (botão `aria-expanded` + lista de links): **sem trap**, sem `aria-modal`. Teclas: Enter/Espaço alternam; Esc fecha **e devolve o foco ao botão** ([LIDO] `disclosure/examples/js/disclosureMenu.js`, `case 'Escape': closePopup(); buttonNode.focus()`).
- Painel que cobre a tela (modal): trata como **dialog modal**: foco entra, Tab não sai, Esc fecha, foco volta ao invocador (APG: "unless the invoking element no longer exists"), conteúdo de fora fica inerte.

**Solução recomendada (ordem de preferência):**
1. `<dialog>` nativo + `showModal()` ([API] `dialog`: Baseline widely, Chrome 37 / Firefox 98 / Safari 15.4). O navegador faz: top layer, `inert` no resto, Esc (evento `cancel`), `::backdrop` e restaura o foco ao fechar.
2. Painel próprio + atributo `inert` no resto da página ([API] `inert`: widely desde 2025-10-11; Chrome 102 / Safari 15.5 / Firefox 112).
3. Trap manual (a11y-dialog) ou lib `focus-trap` só quando precisar suportar layout que não cabe em `<dialog>` ou shadow DOM.

### 1A. Menu mobile com `<dialog>` nativo (pré-pronto)
```html
<button id="nav-open" aria-haspopup="dialog" aria-controls="nav-dlg">Menu</button>
<dialog id="nav-dlg" aria-label="Navegação">
  <button type="button" data-close aria-label="Fechar menu">×</button>
  <nav><a href="#a">Seção A</a> <a href="#b">Seção B</a></nav>
</dialog>
```
```js
const dlg = document.getElementById('nav-dlg'), openBtn = document.getElementById('nav-open');
openBtn.addEventListener('click', () => { dlg.showModal(); window.lenis?.stop(); });   // foco vai ao 1º focável
dlg.addEventListener('close', () => { window.lenis?.start(); openBtn.focus(); });     // restore explícito (cobre Safari antigo)
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });           // clique no ::backdrop
dlg.addEventListener('click', e => { if (e.target.closest('[data-close],a[href^="#"]')) dlg.close(); });
```
```css
dialog { border: 0; padding: 1rem; max-inline-size: 100vw; }
dialog::backdrop { background: oklch(0 0 0 / .6); }
html:has(dialog[open]) { overflow: clip; }  /* sem Lenis: trava o fundo; clip não cria scroll container */
```
Fonte da lógica de restore: `05_terceiros/repos_ref/a11y-dialog/src/a11y-dialog.ts` (`show`: guarda `previouslyFocused`; `hide`: `previouslyFocused?.focus?.()`). Licença MIT.
**Armadilha:** `showModal()` não trava o scroll do body e não avisa o Lenis: use `lenis.stop()/start()` (ou `data-lenis-prevent` no dialog). Não use `autofocus` em elemento destrutivo (APG: foque a ação menos destrutiva).

### 1B. Painel próprio com `inert` + ESC + restore (pré-pronto, ~15 linhas)
```js
function makeModalPanel({ panel, trigger, siblingsToInert }) {   // siblingsToInert: ex. [main, footer, headerSemOPainel]
  let last = null;
  const open = () => {
    last = document.activeElement?.tagName === 'BODY' ? trigger : document.activeElement; // Safari não foca <button> no clique (bug WebKit 22261, tratado em a11y-dialog)
    panel.hidden = false; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
    siblingsToInert.forEach(el => el.inert = true);
    trigger.setAttribute('aria-expanded', 'true');
    (panel.querySelector('[autofocus],a,button') ?? panel).focus();
  };
  const close = () => {
    panel.hidden = true; siblingsToInert.forEach(el => el.inert = false);
    trigger.setAttribute('aria-expanded', 'false'); (last?.isConnected ? last : trigger).focus?.();
  };
  panel.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.getAttribute('role') !== 'alertdialog') { e.preventDefault(); close(); } });
  trigger.addEventListener('click', () => (panel.hidden ? open() : close()));
  return { open, close };
}
```
Fontes: `a11y-dialog/src/a11y-dialog.ts` (`bindKeypress`: Esc fecha, exceto `alertdialog`; `closest('[aria-modal="true"]', activeEl) !== this.$el` para ignorar diálogos aninhados; ignora Esc se há `[popover]:popover-open` dentro) e `focus-trap/index.js` (`escapeDeactivates` default `true`, `returnFocusOnDeactivate` default `true`). Ambos MIT.
**Armadilha:** o painel não pode ser filho de um elemento marcado `inert` (inerte herda). Coloque o painel fora dos irmãos inertizados, ou inertize só os irmãos. Com `inert`, o Tab sai para a barra do navegador (aceitável; APG aceita).

### 1C. Trap manual (quando `inert` não basta) — algoritmo do a11y-dialog reescrito
```js
const FOCUSABLE = 'a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"])';
const visible = el => !el.disabled && !el.closest('[hidden],[inert]') && (el.offsetWidth || el.offsetHeight || el.getClientRects().length);
function trapTab(root, e) {                       // chamar no keydown do root quando e.key === 'Tab'
  const items = [...root.querySelectorAll(FOCUSABLE)].filter(visible);
  if (!items.length) { e.preventDefault(); return root.focus(); }   // root precisa de tabindex="-1"
  const [first, last] = [items[0], items.at(-1)], a = document.activeElement;
  if (e.shiftKey && (a === first || a === root)) { last.focus(); e.preventDefault(); }
  else if (!e.shiftKey && a === last) { first.focus(); e.preventDefault(); }
}
// + 'focus' em captura no document.body: se o foco cair fora de [aria-modal="true"], devolver ao root (maintainFocus)
```
Fonte: `a11y-dialog/src/dom-utils.ts` (`trapTabKey`, `isHidden` com tratamento de `details:not([open])`, shadow DOM `delegatesFocus`) e `a11y-dialog.ts` (`maintainFocus`). Armadilha: só olhar `first/last` falha com `radio` groups e `tabindex` positivo (por isso focus-trap usa a lib `tabbable`).

### 1D. `focus-trap` (lib) — config mínima que cobre tudo
```js
import { createFocusTrap } from 'focus-trap';
const trap = createFocusTrap(panel, {
  escapeDeactivates: true, returnFocusOnDeactivate: true,   // defaults, [LIDO] index.js linhas ~128-129
  clickOutsideDeactivates: true,                            // clique fora fecha (senão o clique é bloqueado)
  allowOutsideClick: false, fallbackFocus: panel,           // panel com tabindex="-1" se não houver focável
  onDeactivate: () => setOpen(false),
});
trap.activate(); /* ... */ trap.deactivate();
```
Fonte: `05_terceiros/repos_ref/focus-trap/index.js` (`checkEscapeKey` no `keydown` em fase separada; `delayInitialFocus: true` evita foco antes do paint). MIT. ~5–6 KB gz com `tabbable`. Para React: `focus-trap-react`.

**Suporte:** `<dialog>`/`inert` widely [API]. `aria-modal` isolado **não** impede foco por teclado (só AT); sempre combine com `inert`/trap.
**Armadilha geral:** (a) devolver foco a elemento que sumiu (checar `isConnected`); (b) esquecer de remover `inert` ao destruir (React Strict Mode: limpe no cleanup); (c) Esc também fechando um `<select>`/popover interno: a11y-dialog ignora Esc quando há popover aberto.

---

## 2. Lenis + GSAP ScrollTrigger / Lenis + Motion (um só loop rAF)

**Problema.** Dois loops (`autoRaf:true` + ticker próprio) ou unidade de tempo errada (segundos x ms) desincronizam pins/parallax.

**Fatos [LIDO] `05_terceiros/repos_ref/lenis/packages/core/src/lenis.ts`, `README.md`:**
- `autoRaf` default **`false`** no core 1.3.26 (README "Custom raf loop"); no wrapper React `<ReactLenis>` (`packages/react/src/provider.tsx`) o default é `autoRaf = true`, e é preciso passar `options={{ autoRaf:false }}` ao integrar com GSAP/Motion.
- `lenis.raf(time)` espera **milissegundos**; GSAP ticker entrega **segundos** (`time * 1000`).
- `README.md` "GSAP ScrollTrigger": `lenis.on('scroll', ScrollTrigger.update)` + `gsap.ticker.add(t => lenis.raf(t*1000))` + `gsap.ticker.lagSmoothing(0)`.
- `lagSmoothing(0)` -> em `gsap/src/gsap-core.js` (~l.949): `_lagThreshold = threshold || Infinity`, ou seja desliga o ajuste que "pula" 500 ms+ de lag para 33 ms; sem isso, após aba em segundo plano o Lenis recebe delta truncado e a animação "engasga".

### 2A. Vanilla + GSAP (pré-pronto)
```js
import Lenis from 'lenis'; import gsap from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
const lenis = new Lenis();                       // autoRaf false (default)
lenis.on('scroll', ScrollTrigger.update);        // ScrollTrigger lê scroll nativo; avisa a cada tick do Lenis
const tick = t => lenis.raf(t * 1000);           // segundos -> ms
gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
// teardown (SPA/React): gsap.ticker.remove(tick); lenis.destroy();
```
Fonte: `lenis/README.md` e `lenis/packages/react/README.md` (MIT, darkroom.engineering). GSAP (`05_terceiros/repos_ref/gsap`, licença "Standard GSAP", gratuita incl. uso comercial desde 2025, mas **não-MIT**: confira `gsap/LICENSE`/site antes de usar em cliente).
**Armadilhas:** manter `ScrollTrigger` com `scroller` padrão (window): Lenis rola a janela nativa, então **não** precisa `scrollerProxy`. `ScrollTrigger.refresh()` após fontes/imagens mudarem a altura. Remover o `tick` do ticker no cleanup, senão acumula a cada hot-reload.

### 2B. React + GSAP
```tsx
useEffect(() => { const f = (t: number) => lenisRef.current?.lenis?.raf(t * 1000);
  gsap.ticker.add(f); return () => gsap.ticker.remove(f); }, []);
<ReactLenis root options={{ autoRaf: false }} ref={lenisRef} />
```
(Fonte: `lenis/packages/react/README.md`, "GSAP integration".)

### 2C. Lenis + Motion (framer-motion) com o frameloop do Motion
```tsx
import { frame, cancelFrame } from 'motion';           // também exportado por 'framer-motion'
useEffect(() => {
  const update = (d: { timestamp: number }) => lenisRef.current?.lenis?.raf(d.timestamp);  // já em ms
  frame.update(update, true);                        // true = keepAlive (roda todo frame)
  return () => cancelFrame(update);
}, []);
<ReactLenis root options={{ autoRaf: false }} ref={lenisRef} />
```
Fonte: `lenis/packages/react/README.md` "Framer Motion integration". `useScroll` do Motion continua certo porque Lenis move o scroll nativo [INFERÊNCIA já em 08; não há teste no repo].
**Armadilha:** `autoRaf:true` + `frame.update` = 2 loops, scroll "dobrado". Com Motion não precisa `lagSmoothing`.

### 2D. Reduced-motion no Lenis (**correção ao guia**)
[LIDO] `lenis.ts` ~l.750-760 e `README.md` "Reduced motion": com `respectReducedMotion:true` (default) o Lenis **continua rodando**; força `lerp=1` (scroll 1:1 com o dispositivo) e `scrollTo`/âncoras viram saltos instantâneos. Detecta via `matchMedia` guardado no construtor, **ao vivo** (sem reload). Logo: *não é necessário* (nem sempre desejável) não instanciar o Lenis em reduce; instanciar e deixar a lib degradar mantém sincronismo com WebGL/ScrollTrigger. Getter: `lenis.prefersReducedMotion`.

---

## 3. `overflow-x: clip` vs `hidden` (e sticky)

**Problema.** `overflow-x:hidden` em `html/body/main/.fold` (Sintetica) pode quebrar `position:sticky` **e** `animation-timeline: view()/scroll()`.

**Mecanismo [LIDO] MDN `overflow` + [WEB]:**
- Qualquer valor de `overflow` diferente de `visible`/`clip` em um eixo faz o **outro eixo `visible` computar para `auto`**. Então `overflow-x:hidden` => `overflow-y:auto`: o elemento vira **scroll container** (mesmo sem rolar) e passa a ser o "scrollport" de `sticky` e das timelines CSS. Resultado: o filho sticky "gruda" relativo a um contêiner que nunca rola, ou seja, nunca gruda.
- `overflow:clip` **não cria scroll container**, não cria BFC, não permite scroll programático (`scrollTo`, foco por Tab não rola até o conteúdo cortado), aceita `overflow-clip-margin`. Regra de combinação: `visible`+`clip` permanece como está (`overflow-x:clip; overflow-y:visible` é válido); `clip` com o outro eixo `hidden/auto/scroll` vira `hidden`.
- Fontes de artigo ([WEB], busca 2026-10-01): polypane.app "getting stuck: all the ways position sticky can fail"; gomakethings.com "the overflow hidden property and sticky headers"; benfrain.com "position: sticky and overflow together"; csswg-drafts issue #865 (sticky dentro de overflow:hidden|auto em pais gerais, aberto/negado).
- Suporte [API] `overflow-clip`: **Baseline widely** (high 2025-03-12): Chrome/Edge 90, Firefox 81, Safari 16 (2022-09-12).

### Receita (pré-pronta)
```css
/* 1º: achar o culpado do scroll horizontal. 2º: conter no wrapper da decoração. */
.decor-wrap { position: relative; overflow: clip; }          /* órbitas, glows, marquee */
/* último recurso global (sem quebrar sticky): */
html, body { overflow-x: clip; }                             /* NÃO use hidden */
@supports not (overflow: clip) { html, body { overflow-x: hidden; } } /* só navegadores < 2022; sticky quebra nesses */
```
**Armadilhas:**
1. `overflow-x: clip` no `body` **sem** `html` também funciona, mas se `html` tiver `overflow:hidden`, vale a regra de propagação ao viewport (spec `css-overflow-3` "overflow propagation"; o polyfill `scroll-timeline/src/scroll-timeline-base.js` ~l.575-585 implementa isso: body propaga ao viewport só quando `html` é `visible`).
2. `clip` corta foco: se o conteúdo cortado tiver links, teclado "some" (MDN). Use apenas em decoração.
3. `contain: paint` também contém sem scroll container (já sugerido em 04), mas cria containing block para `position:fixed` descendentes.
4. **Não existe teste automatizado em repo local**; verificação recomendada: no DevTools, `getComputedStyle(el).overflowY` do ancestral sticky deve ser `visible`; script de auditoria: `[...document.querySelectorAll('*')].filter(e=>{const o=getComputedStyle(e);return /(hidden|auto|scroll)/.test(o.overflowX+o.overflowY)&&e.scrollHeight<=e.clientHeight})` lista candidatos a quebrar sticky/timeline.

---

## 4. Scroll-driven animations em sticky: padrão correto, polyfill, suporte

**Problema.** `animation-timeline: view()` num **filho `position:sticky`** não progride durante o pin: a view timeline mede a posição da caixa do *subject*; um filho sticky fica parado no viewport enquanto o pai rola, logo seu progresso estaciona [INFERÊNCIA, coerente com a spec e com a nota do doc 04 §5; Chrome docs [WEB] só dizem que o range usa a "untransformed principal box", sem tratar sticky. Teste com `scroll-driven-animations.style` antes de adotar].

**Padrão correto:** declare a timeline no **pai alto** e anime os filhos referenciando o nome.
```css
.pin { position: relative; height: 250vh; view-timeline: --pin block; }    /* pai = pista */
.pin__stage { position: sticky; top: 0; height: 100svh; overflow: clip; }  /* clip, não hidden: ver §3 */
@supports (animation-timeline: view()) {
  @keyframes draw { to { stroke-dashoffset: 0; } }
  .pin__stage .c { stroke-dasharray: 1; stroke-dashoffset: 1;
                   animation: draw linear both; animation-timeline: --pin;
                   animation-range: contain 0% contain 100%; }              /* = exatamente a fase fixada */
}
```
- **`animation-range: contain 0% contain 100%`**: para subject **maior** que o scrollport ("contain" = o span em que ele preenche o viewport, Chrome docs [WEB]) isso corresponde ao intervalo do pin (topo do pai no topo do viewport -> base do pai na base). Com `cover 0%..100%` (padrão) a faixa é `H+V` = 350vh e inclui entrada/saída, daí os "10–40%" do guia 09 estarem calibrados no span errado se a ideia for medir só o pin. Conta: `cover` pin = 100/350=28,6% a 250/350=71,4% (H=250vh, V=100vh).
- Filho do pai que declarou `view-timeline-name` enxerga o nome (descendente). Para irmãos/primos use `timeline-scope: --pin` num ancestral comum ([LIDO] Chrome docs: "timeline-scope... hoisting").
- Alternativa sem sticky: `position: sticky` + `animation-timeline: scroll(nearest)` não serve (o scroller é a janela); prefira a timeline do pai.
- Ancestral com `overflow:hidden/auto`: ele vira o scroller da timeline e `view()` fica inativa (polyfill replica em `getScrollParent`, `scroll-timeline-base.js` ~l.560-590, Apache-2.0).

### Polyfill `flackr/scroll-timeline` (v1.1.0, Apache-2.0)
- Uso: `<script src=".../dist/scroll-timeline.js">`; funciona com `animation-timeline` em CSS **desde que o CSS esteja no mesmo domínio/`<style>`** (README; ele busca e reescreve as folhas).
- **Custo [LIDO/INFERÊNCIA]:** roda em JS na main thread (`proxy-animation.js`, `ResizeObserver`, `getComputedStyle` em muitos pontos); perde a vantagem off-main-thread. Há `index-lite.js` (só API JS). O bundle `dist/` não vem no clone raso (build via vite); consultar tamanho no npm antes.
- Não recomendado para efeitos que o site precisa para ser legível; use **fallback com `--p` por JS (guia 09 B)** ou deixe o estado final estático em Firefox.

### Tabela de suporte (consulta **2026-10-01**, `https://api.webstatus.dev/v1/features/<id>`)
| Feature (id webstatus) | Baseline | Chrome/Edge | Firefox | Safari | Nota |
|---|---|---|---|---|---|
| `animation-timeline` (id `scroll-driven-animations`) | limited | 115 (2023-07) | **não disponível** [API ausente]; [WEB]: ainda atrás de flag `layout.css.scroll-driven-animations.enabled` no Firefox 152 (2026-06), ligado só no Nightly | 26 (2025-09-15) | usar `@supports` + fallback |
| `@view-transition` (id `cross-document-view-transitions`) | limited | 126 (2024-06) | **ausente** | 18.2 (2024-12) | MPA |
| `document.startViewTransition` (id `view-transitions`) | **newly** (2025-10-14) | 111 (2023-03) | 144 (2025-10-14) | 18 (2024-09) | mesmo documento |
| `light-dark()` | newly (2024-05-13) | 123 | 120 | 17.5 | |
| anchor positioning | limited [API] | **ausente no dado da API** (erro do dataset: shipou no Chrome 125, 2024-05, conhecimento prévio) | ausente na API; [WEB] Firefox 147 (2026-01-13) "Baseline newly" **conflita com API; reconferir** | 27 (2026-09-14) | confirme em caniuse/MDN antes de depender |
| `text-wrap: balance` | newly (2024-05-13) | 114 | 121 | 17.5 | |
| `content-visibility` | newly (2025-09-15) | 108 | 130 (2024-09) | 26 (2025-09) | |
| container queries (size) | **widely** (2025-08-14) | 105 | 110 | 16 | |
| `:has()` | **widely** (high 2026-06-19) | 105 | 121 (2023-12) | 15.4 | |
| `interpolate-size` | limited | 129 (2024-09) | **não** | **não** | só melhoria progressiva |
| `overflow: clip` | widely | 90 | 81 | 16 | §3 |
| `<dialog>` / `inert` | widely / widely | 37 / 102 | 98 / 112 | 15.4 / 15.5 | §1 |
| scroll-snap | widely | 69 | 68 | 11 | §8 |
Observação: a API devolve "Firefox ausente" = ainda não lançado; o resumo via WebFetch pode perder campos (caso anchor positioning), então valores marcados devem ser conferidos no JSON bruto. O caniuse local (Fyrd/caniuse `data.json`) não foi clonado (≈ 30 MB); se precisar, `git clone --depth 1 --filter=blob:none --sparse https://github.com/Fyrd/caniuse` e `sparse-checkout set features-json`.

---

## 5. `prefers-reduced-motion`: testes automatizados e padrões em libs

**Como cada lib checa [LIDO]:**
| Lib | Arquivo | Comportamento |
|---|---|---|
| Lenis 1.3.26 | `lenis/packages/core/src/lenis.ts` (l.39 `matchMedia` guardado; l.750+ ; getter l.1177) | lê `.matches` **a cada scroll** (ao vivo); `lerp=1`/saltos instantâneos; não desliga o loop |
| Motion 13.5.0 | `motion/packages/framer-motion/src/utils/reduced-motion/use-reduced-motion.ts` e `use-reduced-motion-config.ts` | `useReducedMotion()` = `useState(prefersReducedMotion.current)` **snapshot**; comentário no código: "TODO See if people miss automatically updating". `MotionConfig reducedMotion="user|always|never"`: `"user"` inicializa o listener global (teste `__tests__/index.test.tsx`) |
| GSAP | `gsap/src/gsap-core.js` ~l.2844-2865 | sem checagem automática; padrão oficial `gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {...})` (reverte ao mudar) |
| APG carousel | `aria-practices/.../carousel/examples/js/carousel-prev-next.js` l.17-20 | `if (matchMedia('(prefers-reduced-motion: reduce)').matches) options.paused = true` ("a user setting must always override autoplay") |
| gui-challenges | `gui-challenges/**/*.css` | `@custom-media --motionOK (prefers-reduced-motion: no-preference)`: estilo **opt-in** (animar só quando permitido) |

### Teste automatizado (Playwright) [WEB: doc Playwright `emulateMedia`; exemplo Chromatic]
```ts
import { test, expect } from '@playwright/test';
test.use({ reducedMotion: 'reduce' });                       // opção de contexto (Playwright)
test('sem animação em reduce', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
  const running = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect.getTiming().iterations === Infinity).length);
  expect(running).toBe(0);                                   // sem loops (marquee/pulse)
  await expect(page.locator('video[autoplay]')).toHaveCount(0);
});
// alternar em runtime: await page.emulateMedia({ reducedMotion: 'reduce' }) / 'no-preference'
```
(O exemplo do Chromatic usa `prefersReducedMotion`, nome da opção **deles**; no Playwright puro é `reducedMotion`.) Em DevTools: Rendering > "Emulate CSS media feature prefers-reduced-motion".
**Armadilhas:** (a) `useReducedMotion` do Motion não re-renderiza ao mudar a preferência com a página aberta (limite aceitável; documente); (b) a regra global `.01ms !important` não para loops de rAF/canvas; (c) `scroll-behavior:smooth` e `scrollIntoView({behavior:'smooth'})` precisam do mesmo cuidado; (d) `view-transition` sob reduce: `::view-transition-group(*){animation:none}`.

---

## 6. Detecção de `hover:hover` / `pointer:coarse`

**Problema.** `:hover` "preso" em toque; listeners de mouse inúteis em touch; dispositivos híbridos (notebook com tela).
**Recomendado:**
```css
@media (hover: hover) and (pointer: fine) { .card:hover { transform: translateY(-2px); } }   /* primário = mouse */
@media (any-hover: hover) { .tooltip-trigger:hover + .tip { display: block; } }              /* ALGUM dispositivo com hover */
@media (pointer: coarse) { .btn { min-block-size: 44px; min-inline-size: 44px; } }           /* alvos maiores */
```
```js
const fine = matchMedia('(hover: hover) and (pointer: fine)');       // reavalie quando o usuário conecta/desconecta mouse
const apply = () => (fine.matches ? attachPointerFx() : detachPointerFx());
fine.addEventListener('change', apply); apply();
```
- `hover`/`pointer` = **dispositivo de entrada primário**; `any-hover`/`any-pointer` = qualquer um. Híbridos: `pointer:coarse` com mouse conectado pode ser `fine` em `any-pointer`; nunca "esconda" função só por `pointer:coarse`.
- Padrão do repo: `gui-challenges/*/…css` usa `@custom-media --useSelect (pointer: coarse)` (troca UI por `<select>` nativo em toque). Suporte: universal em navegadores atuais (Interaction Media Features, Level 4), não consultado via webstatus (id `hover-pointer` retornou 404).
- Teste: Playwright `devices['iPhone 13']` (`hasTouch/isMobile`) deve reproduzir `hover:none, pointer:coarse` no Chromium [INFERÊNCIA]; confira com `matchMedia` num teste.
- Armadilha: não use `window.ontouchstart`/UA sniffing; não bloqueie `focus-visible`/teclado só porque `hover:none`.

---

## 7. Vídeo de fundo / autoplay acessível e facade de YouTube

**Regras:** WCAG 2.2.2 (pausar vídeo que roda >5 s e acompanha conteúdo) e 2.3.3; autoplay silencioso `muted playsinline` é obrigatório para tocar sem gesto; sempre `poster` (LCP) e botão pausa.

### 7A. Vídeo decorativo (pré-pronto)
```html
<video id="bg" muted loop playsinline preload="none" poster="/bg.jpg" aria-hidden="true" tabindex="-1" width="1280" height="720">
  <source src="/bg.webm" type="video/webm"><source src="/bg.mp4" type="video/mp4">
</video>
<button id="bg-toggle" type="button" aria-pressed="false" aria-label="Pausar vídeo de fundo">Pausar</button>
```
```js
const v = document.getElementById('bg'), b = document.getElementById('bg-toggle');
const reduce = matchMedia('(prefers-reduced-motion: reduce)'), saver = navigator.connection?.saveData;
const play = () => v.play().catch(() => {});                    // pode falhar (política de autoplay): poster fica
const setPlaying = on => { on ? play() : v.pause(); b.setAttribute('aria-pressed', String(!on)); b.textContent = on ? 'Pausar' : 'Reproduzir'; };
setPlaying(!(reduce.matches || saver));
reduce.addEventListener('change', e => setPlaying(!e.matches));
b.addEventListener('click', () => setPlaying(v.paused));
new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); else if (!v.dataset.userPaused && !reduce.matches) play(); }).observe(v);
```
(Padrão "reduce sobrepõe autoplay": APG carousel `carousel-prev-next.js` l.17-20.) Armadilhas: `autoplay` no HTML ignora reduce (por isso o JS controla); `preload="none"` + `poster` evita baixar MP4 sem necessidade; não use `<video>` decorativo no hero se LCP for crítico; sem áudio = `muted` obrigatório (iOS).

### 7B. Facade `lite-youtube` (v0.3.4, Apache-2.0, `05_terceiros/repos_ref/lite-youtube-embed/src/lite-yt-embed.js`)
[LIDO] comportamento: thumbnail + `<button>` com texto oculto (`playlabel`, l.18-44) -> iframe só no clique, `youtube-nocookie.com`; `pointerover`/`focusin` fazem `preconnect` (l.65-66, 103-112); `<noscript>` com iframe para indexação (l.165); iframe recebe `title=playLabel` e `allow=...autoplay...` (l.201-202).
```html
<script type="module" src="/lite-yt-embed.js"></script><link rel="stylesheet" href="/lite-yt-embed.css">
<lite-youtube videoid="VIDEOID" playlabel="Reproduzir: título real do vídeo" params="rel=0&modestbranding=1"></lite-youtube>
```
Armadilhas: `playlabel` deve descrever **o vídeo** (leitor de tela); `preconnect` automático contata `google.com`/`doubleclick.net` no hover (privacidade/LGPD: se exigir consentimento, remova `warmConnections`); reservar `aspect-ratio:16/9` (CLS); respeitar reduced-motion não se aplica ao iframe do YouTube (adicione `autoplay=0` implícito: só toca por clique do usuário, ok).

---

## 8. Carrossel / scroll-snap acessível

**Problema.** Carrossel auto-rotativo sem pausa; scroller sem foco/teclado; setas que não anunciam.
**Padrão APG [LIDO] `aria-practices/content/patterns/carousel/carousel-pattern.html` + `examples/js/carousel-prev-next.js` (W3C Software License):**
- Container `role="region" aria-roledescription="carousel" aria-label="…"`; cada slide `role="group" aria-roledescription="slide" aria-label="1 de 5"`.
- Botão de pausa/play é o **1º elemento da sequência de Tab**, rótulo muda ("Parar apresentação"/"Iniciar apresentação") (l.131-132).
- Rotação automática **para** com foco de teclado dentro (`focusin`) e **não retoma** sozinha; `hover` também pausa.
- Região viva: `aria-live="off"` enquanto rotaciona automático, `polite` quando parado/em foco (l.201-254 do JS).
- Reduce: nunca iniciar autoplay (l.17-20).

### Pré-pronto: scroll-snap CSS-only (sem autoplay) com navegação por teclado
```html
<section aria-roledescription="carousel" aria-label="Casos de uso">
  <ul class="snap" tabindex="0" role="group" aria-label="Slides (use as setas do teclado)">
    <li role="group" aria-roledescription="slide" aria-label="1 de 3">…</li> <!-- … -->
  </ul>
  <button type="button" data-dir="-1" aria-label="Slide anterior">‹</button>
  <button type="button" data-dir="1" aria-label="Próximo slide">›</button>
</section>
```
```css
.snap { display: flex; gap: 1rem; overflow-x: auto; scroll-snap-type: x mandatory; overscroll-behavior-x: contain;
        scroll-padding-inline: 1rem; scrollbar-width: none; }
.snap > li { flex: 0 0 min(85%, 24rem); scroll-snap-align: start; scroll-snap-stop: always; }  /* stop:always evita pular vários */
.snap:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
@media (prefers-reduced-motion: no-preference) { .snap { scroll-behavior: smooth; } }
```
```js
document.querySelectorAll('[data-dir]').forEach(b => b.addEventListener('click', () => {
  const s = b.closest('section').querySelector('.snap'); s.scrollBy({ left: +b.dataset.dir * s.clientWidth * .85, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}));
```
Fontes: `gui-challenges/carousel/carousel.css` (usa `scroll-snap-stop: always` e `:focus-visible`; licença Apache-2.0); `embla-carousel` (MIT) para drag/loop quando CSS não basta.
**Suporte:** scroll-snap Baseline widely [API]: Safari 11, Chrome 69, Firefox 68.
**Armadilhas:** (a) `overflow-x:auto` num scroller **dentro** de Lenis: marque `data-lenis-prevent-wheel`/`allowNestedScroll` ou o scroll horizontal é engolido; Lenis **não** suporta CSS scroll-snap na janela (README "Limitations": use `lenis/snap`); (b) `scroll-snap-type: mandatory` na janela + conteúdo maior que viewport causa "armadilha"; use `proximity` ou aplique só a scrollers internos; (c) slides fora de vista continuam focáveis: se tiver links, garanta que o foco role o slide (o navegador já rola ao focar; `overflow:clip` **não** faria, §3); (d) setas devem ser `<button>` reais, com foco visível; (e) dots não são `tablist` a menos que implemente o padrão de tabs (APG `carousel-2-tablist`).

---

## Erratas aos guias (o que provavelmente está incompleto/errado)

**`04_receitas_e_snippets.md` §5** — snippet usa `animation-timeline: view()` num filho de `.pin__stage` (sticky) com `animation-range: entry 0% cover 60%`: **errado para pinar** (o filho fica parado; ver §4 acima). Correção: `view-timeline: --pin block` em `.pin` (pai alto) + `animation-timeline: --pin` nos filhos; `animation-range: contain 0% contain 100%` para a fase fixada; trocar `overflow:hidden` por `clip` no stage. Remover o aviso "não testado" ou apontar para este doc §4.
**`04_receitas_e_snippets.md` §1** — Lenis: `requestAnimationFrame` manual está certo, mas a opção `prevent: el => ...` é usada sem citar `data-lenis-prevent`; e "não instanciar em reduce" não é necessário: `respectReducedMotion` (default true) já faz `lerp=1` (ver §2D). Acrescentar `lenis.stop()` quando dialog abrir.
**`03_conhecimento/topicos/06-nav-header-menu-mobile.md`** — o trap do `window` (l.78-82) circula mesmo se o foco estiver fora do painel e usa `preventDefault` sempre; não usa `inert`/`aria-modal`; não trata Safari (`document.activeElement` = body ao clicar em botão). Correção: §1A/1B (dialog nativo ou inert) e distinguir disclosure (sem trap) de modal (com trap). Nota l.109 "trap [NÃO CONFIRMADO]": agora confirmado nos repos (`a11y-dialog`, `focus-trap`).
**`03_conhecimento/topicos/08-scroll-suave-lenis.md`** — (1) l.43 `autoRaf:true` OK, mas dizer que o **default do core é `false`** e o do `<ReactLenis>` é `true`; (2) l.75 "[NÃO CONFIRMADO] ScrollTrigger": está confirmado em `lenis/README.md`; falta `gsap.ticker.lagSmoothing(0)` e `time*1000` (§2A); (3) falta receita Motion `frame.update(fn, true)`/`cancelFrame` (§2C); (4) l.84 "reduced: não instanciar" ≠ comportamento real da lib (§2D); (5) l.97 `overflow-x:hidden` quebra sticky: citar solução `overflow-x:clip` (§3). Lenis README ainda lista limitação: sem CSS scroll-snap na janela e FPS cap em Safari.
**`03_conhecimento/topicos/09-secoes-sticky-pinned-scroll-driven.md`** — (1) já usa timeline do pai (certo), mas as faixas `cover 10% cover 40%` medem `H+V` (350vh), não o pin; para sincronizar com a fase fixada use `contain 0% contain 100%` ou recalcule (pin = 28,6%–71,4% de `cover` com 250vh/100vh); (2) o `overflow: hidden` no `.pin__stage` está ok (é o próprio filho), mas ancestrais com `overflow-x:hidden` quebram **também a timeline** (§3, §4), não só sticky; (3) l.~129 "Firefox/Safari antigo": Safari 26+ **suporta** (2025-09), Firefox **não** (flag); (4) l.~55 fallback `--p`: adicionar `@supports not` coberto; incluir nota sobre polyfill flackr (JS main thread, CSS mesmo domínio); (5) remover "[NÃO CONFIRMADO]" sobre `clip` (confirmado MDN/API).
**`03_conhecimento/topicos/15-reduced-motion.md`** — (1) comentário de `useReducedMotion` "actively respond": no código (`use-reduced-motion.ts`) o valor é **snapshot via `useState`** (TODO no fonte), não re-renderiza ao mudar; (2) Camada 4 (Lenis): corrigir para `respectReducedMotion` = `lerp 1` + saltos (não desliga), e que a leitura é ao vivo (o texto "lê no 1º render... não reavalia" é do Web Star, não do Lenis); (3) adicionar teste Playwright `test.use({reducedMotion:'reduce'})` / `page.emulateMedia` e checagem `document.getAnimations()` (§5); (4) carrossel/vídeo: citar padrão APG (`options.paused=true` em reduce); (5) GSAP: sugerir `gsap.matchMedia()`.
**`03_conhecimento/topicos/13-transicoes-de-pagina.md`** l.74 — "Firefox same-doc [NÃO CONFIRMADO]": confirmado **Firefox 144 (2025-10-14)**; cross-document (`@view-transition`): Chrome 126, Safari 18.2, **Firefox ausente** (limited).
**`03_conhecimento/topicos/05` / `10` / `24`** — `hover:hover and pointer:fine` correto; acrescentar `any-hover`/`any-pointer` para híbridos e reavaliar com `change` (§6).
**`03_conhecimento/topicos/04-layout-container-grid-espacamento.md`** l.58 e l.79 — o `[NÃO CONFIRMADO]` sobre `overflow-x:clip` está confirmado: Baseline widely, não cria scroll container, mantém sticky; mas **não rola foco** para conteúdo cortado (§3). Marcar `html,body{overflow-x:clip}` como aceitável após corrigir o culpado.
**`03_conhecimento/topicos/02`, `03`, `21`** — `light-dark()`, `text-wrap:balance`: newly desde 2024-05-13 (Safari 17.5), Firefox 120/121; fallback só para público <2024. `text-wrap: pretty` não consultado aqui. `interpolate-size` e anchor positioning: ainda "limited" (Firefox/Safari conflitantes) — progressive enhancement (tabela §4).
**`03_conhecimento/topicos/16-acessibilidade-base.md`** l.77 — handler de Esc usa `btn.click(); btn.focus()` (ok para disclosure); para modal faltam `inert`/`aria-modal` e `alertdialog` sem Esc (§1).
**`03_conhecimento/topicos/18` / `19`** — `lite-youtube`: citar `playlabel` descritivo, `preconnect` automático a `google.com`/`doubleclick.net` (revisar privacidade/consent, 19) e `noscript` (§7B); vídeo de fundo: acrescentar botão de pausa + `IntersectionObserver` + `saveData` (§7A).
**`03_conhecimento/topicos/07`, `14`** — `animation-timeline: view()` para reveal só em `@supports` (certo); acrescentar que Firefox estável não suporta (2026-10-01).

## Arquivos-fonte consultados
`05_terceiros/repos_ref/a11y-dialog/src/{a11y-dialog,dom-utils}.ts`; `05_terceiros/repos_ref/focus-trap/index.js`; `05_terceiros/repos_ref/aria-practices/content/patterns/{disclosure,menu-button,dialog-modal,carousel}/…`; `05_terceiros/repos_ref/lenis/{README.md,packages/core/src/lenis.ts,packages/core/lenis.css,packages/react/README.md,packages/react/src/provider.tsx}`; `05_terceiros/repos_ref/gsap/src/{gsap-core,ScrollTrigger}.js`; `05_terceiros/repos_ref/motion/packages/framer-motion/src/utils/reduced-motion/*`; `05_terceiros/repos_ref/scroll-timeline/{README.md,src/scroll-timeline-base.js}`; `05_terceiros/repos_ref/lite-youtube-embed/src/lite-yt-embed.js`; `05_terceiros/repos_ref/gui-challenges/carousel/carousel.css`.
Web: MDN `overflow`; developer.chrome.com/docs/css-ui/scroll-driven-animations; polypane.app e gomakethings.com (sticky/overflow); api.webstatus.dev (tabela §4); web.dev blog "New to the web platform in January" (2026).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Grade responsiva e adaptação](../../03_conhecimento/design/conceitos/22-grade-responsiva.md) — Layout e composição de página
- [Melhoria progressiva (sem JS obrigatório)](../../03_conhecimento/design/conceitos/38-melhoria-progressiva.md) — Qualidade e performance de front-end
- [Acessibilidade: semântica, estrutura e nomes](../../03_conhecimento/design/conceitos/39-semantica-e-nomes.md) — Qualidade e performance de front-end
- [Acessibilidade: teclado e foco](../../03_conhecimento/design/conceitos/40-teclado-e-foco.md) — Qualidade e performance de front-end
- [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](../../03_conhecimento/design/conceitos/41-preferencias-do-usuario.md) — Qualidade e performance de front-end
<!-- indice:fim -->
