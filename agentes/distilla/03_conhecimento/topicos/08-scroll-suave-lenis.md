# Scroll suave com Lenis

**Resumo em 3 linhas**
1. Lenis interpola o scroll NATIVO (não usa `transform` no conteúdo), então `position: sticky`, âncoras, busca da página e leitores de tela continuam funcionando.
2. Custa ~3–4 KB gz no core (+~1 KB para `lenis/react`; chunk lazy medido no kit Next: 18,7 kB raw / 5,5 kB gz); instancie só no cliente, uma vez, com cleanup e respeitando `prefers-reduced-motion`.
3. É efeito de "sensação" para sites de marca/portfólio; não vale para apps, dashboards ou páginas com muitas áreas roláveis internas.

## Quando usar / quando NÃO usar
- Use em landing/portfólio onde a inércia suave faz parte da identidade e há scroll-driven/sticky.
- Não use em apps/dashboards (08 §1), páginas de leitura longa onde o scroll nativo é esperado, nem se o público é sensível a movimento sem tratar reduced-motion.
- Não ative por padrão com `syncTouch`: no toque, o scroll nativo com inércia é melhor (site estudado A mantém `syncTouch:false`, 06 §2).

## Como funciona (princípio)
- Intercepta `wheel`, calcula um alvo e anima `scrollTo` nativo por rAF (lerp ou duração+easing).
- `html` ganha a classe `lenis`; CSS oficial corrige `height`, `overflow` e `iframe` durante o smooth.
- O loop rAF pode ser interno (`autoRaf:true`) ou seu (`autoRaf:false` + `lenis.raf(t)` do ticker de GSAP/Motion, para um só loop). **Default do core = `autoRaf:false`; o `<ReactLenis>` usa `true`** (13 §2).
- Reduced-motion: a lib lê `matchMedia('(prefers-reduced-motion: reduce)')` **ao vivo** com `respectReducedMotion` (default `true`) e, em `reduce`, força `lerp=1`/saltos instantâneos **sem desligar o loop** (não "desliga" o Lenis); o construtor chama `window.matchMedia`, então não roda no servidor (08 §1; 13 §2D).

## Receita genérica
### CSS (import do pacote ou copie as 4 regras)
```css
/* lenis.css: importe 'lenis/dist/lenis.css' OU copie estas regras (medido no kit Next: dispensa o import) */
html.lenis, html.lenis body { height: auto; }
.lenis.lenis-stopped { overflow: clip; }
[data-lenis-prevent] { overscroll-behavior: contain; }
.lenis.lenis-smooth iframe { pointer-events: none; }
html.lenis { scroll-behavior: auto; }   /* o smooth é do Lenis; não duplique com scroll-behavior:smooth */
```
### Vanilla (HTML/Vite/Astro)
Obtenção do código: `05_terceiros/repos_ref/lenis` é só código-fonte (**não tem `dist/`**). Use `npm pack lenis` (extraia `package/dist/lenis.mjs` e `lenis.css`) ou a CDN `https://cdn.jsdelivr.net/npm/lenis@1.3.23/dist/lenis.mjs` (e `lenis.css`).
```js
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let lenis;
function start() {
  if (reduce.matches || lenis) return;                 // opcional: o Lenis já cai em lerp=1 sob reduce; não instanciar é escolha de design, não exigência
  lenis = new Lenis({
    lerp: 0.1,                                         // padrão da lib; alternativa site estudado A: duration:1.2 + easing expo-out
    smoothWheel: true,
    syncTouch: false,                                  // toque = scroll nativo
    touchMultiplier: 2,                                // valor do site estudado A
    autoRaf: true,                                     // no CORE o default é false; aqui ligamos. Com GSAP/Motion: autoRaf:false (ver "Combinar")
    prevent: el => !!el.closest('[data-lenis-prevent], [role="dialog"]'),
  });
}
function stop() { lenis?.destroy(); lenis = undefined; }
start();
reduce.addEventListener('change', () => (reduce.matches ? stop() : start()));   // reavalia (um site estudado não reavalia, 07 §3.2; o Lenis em si lê ao vivo)

// âncoras com offset do header (sem Lenis o navegador usa scroll-padding-top)
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = document.querySelector(a.hash); if (!t || !lenis) return;
  e.preventDefault(); lenis.scrollTo(t, { offset: -80, duration: 1.2 });
}));
// menu/modal aberto: lenis.stop();  fechou: lenis.start();
// trocou de rota (SPA): lenis.scrollTo(0, { immediate: true });
// conteúdo mudou de altura (lazy, acordeão): lenis.resize();
```
Variante site estudado A (duration+easing): `new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), touchMultiplier: 2 })`. Não está confirmado nos docs qual dos dois (`lerp` ou `duration`) domina quando ambos existem [NÃO CONFIRMADO]: defina só um.
### React / Next.js (App Router)
```tsx
// components/ui/SmoothScroll.tsx
'use client';
import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return <ReactLenis root options={{ lerp: 0.1, touchMultiplier: 2, syncTouch: false }}>{children}</ReactLenis>;
}
// app/layout.tsx continua Server Component:  <body><SmoothScroll>{children}</SmoothScroll></body>
// hook: const lenis = useLenis(l => { /* onScroll */ });  lenis?.scrollTo('#id', { offset: -80 })
```
O provider cria no `useEffect` e faz `destroy()` no cleanup (08 §1). Sem `ReactLenis`: crie no `useEffect`, `requestAnimationFrame` próprio e `return () => { cancelAnimationFrame(id); lenis.destroy(); }` (04 §1).
### Combinar com scroll-driven
Lenis move o scroll nativo da janela, então `useScroll`/`animation-timeline` continuam corretos [INFERÊNCIA, 07 §3.2]. 
**GSAP ScrollTrigger** (confirmado em `lenis/README.md`, 13 §2A): o ticker do GSAP entrega **segundos**, o Lenis quer **ms**:
```js
const lenis = new Lenis({ autoRaf: false });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));   // segundos -> ms
gsap.ticker.lagSmoothing(0);                  // senão o GSAP "compensa" quedas de frame e dessincroniza
```
**Motion** (um só loop): `import { frame, cancelFrame } from 'motion'; const tick = ({ timestamp }) => lenis.raf(timestamp); frame.update(tick, true); /* cleanup: cancelFrame(tick) */` — o `true` mantém o callback a cada frame (13 §2C).

## Parâmetros recomendados
- Site estudado A (medido, 06 §2): `smoothWheel:true`, `duration:1.2` (0.85 na rota `/lab`), `lerp:.1`, `wheelMultiplier:1`, `touchMultiplier:2`, `syncTouch:false`, `autoRaf:false`, `anchors:false`, `orientation:'vertical'`, `autoResize:true`. Easing expo-out `min(1, 1.001 - 2^(-10t))`.
- Botão "Deslize": `scrollTo('#id', { duration: 1.2, offset: -80 })` (07 §3.2).
- Lenis v1.3.26 default `lerp 0.1`, `respectReducedMotion true`, `overscroll true` (08 §1).
- Peso: core ~3–4 KB gz; `lenis/react` +~1 KB.

## Acessibilidade e reduced-motion
- Reduced-motion: deixar `respectReducedMotion:true` (a lib vira `lerp=1`/saltos instantâneos, sem desligar o loop) e/ou não instanciar (escolha de design; um site estudado faz isso); âncoras viram `scrollTo` com `immediate` ou nativo. Aberto um dialog: `lenis.stop()`.
- Teclado/âncoras: mova o foco ao destino após `scrollTo` (`tabindex="-1"` + `focus({preventScroll:true})`).
- Modais/listas roláveis: `data-lenis-prevent` e `lenis.stop()` (site estudado A previne `[role=dialog]`, Radix e vaul).
- Não use `scroll-behavior:smooth` global junto com Lenis; só sob `no-preference` quando Lenis estiver ausente.

## Performance
- 17 usos de `requestAnimationFrame` no bundle do site estudado A (inclui Lenis); o loop do Lenis roda enquanto há scroll/animação.
- Um único rAF: se tem GSAP/Motion, pendure `lenis.raf` no ticker deles.
- Em celular fraco o smooth em wheel não afeta toque (`syncTouch:false`).

## Armadilhas
- Instanciar no servidor (SSR) → erro de `matchMedia`; só em `useEffect`/`<script>` de cliente.
- Dois loops rAF (`autoRaf:true` + `raf` manual) ou `useEffect` sem `destroy()` (Strict Mode duplica).
- `overflow-x:hidden` em html/body junto com Lenis quebra sticky e `limit` (força `overflow-y:auto`; também quebra timelines): use `overflow-x: clip` (13 §3; ver 04/09).
- Next: `NEXT_PUBLIC_*` é embutido no bundle: mudar o toggle do Lenis exige **rebuild**.
- `limit` do Lenis muda com a altura do documento: placeholders de `content-visibility` e seções lazy fazem a altura oscilar (06 mediu limit 8 → 0 → 10437 conforme a carga); chame `lenis.resize()` após montar conteúdo.
- Textarea/select/popups com rolagem própria: use `data-lenis-prevent`.
- `ScrollToTop` nativo (`window.scrollTo(0,0)`) a cada rota é o que o site estudado A faz; com Lenis ativo prefira `lenis.scrollTo(0,{immediate:true})` [INFERÊNCIA].

Corrigido em 2026-10-01: (1) `autoRaf` default é `false` no core e `true` no `<ReactLenis>`; (2) GSAP: `lenis.raf(t*1000)`, `lagSmoothing(0)`, `lenis.on('scroll', ScrollTrigger.update)` (antes "[NÃO CONFIRMADO]", confirmado em `lenis/README.md`); Motion: `frame.update(fn, true)`; (3) reduced-motion: o Lenis lê a media query ao vivo e usa `lerp=1` sem desligar o loop (o texto "não instanciar" era escolha do site estudado, não da lib); (4) `overflow-x:hidden` → `clip`; (5) `05_terceiros/repos_ref/lenis` não tem `dist/` (usar `npm pack lenis` ou CDN); (6) kit Next: pode copiar as 4 regras do `lenis.css` em vez de importar; chunk lazy 18,7 kB raw/5,5 kB gz. Fonte: 13 (Erratas), 04_recursos/starter_kit/TESTADO.md, 04_recursos/starter_kit/nextjs/TESTADO.md.

## Como validar/medir
- Console: `document.documentElement.classList.contains('lenis')`; no site estudado A `window.__lenis` expõe a instância (só para debug, não exponha em produção).
- Ative "Emulate prefers-reduced-motion": o scroll deve ser nativo.
- Performance panel: sem long tasks no scroll; teste em mobile real (toque nativo).
- Verifique sticky e âncoras após ativar; veja `lenis.limit` vs `scrollHeight`.

## Checklist
- [ ] Lenis só no cliente, instanciado uma vez, com `destroy()`.
- [ ] CSS do Lenis importado; `scroll-behavior:auto` com ele ativo.
- [ ] Reduced-motion desliga/ignora (e reavalia, se possível).
- [ ] `syncTouch:false`; `touchMultiplier` conforme teste.
- [ ] `data-lenis-prevent` em modais e áreas roláveis; `stop()/start()` com menu.
- [ ] Âncoras com offset do header + foco no destino.
- [ ] `lenis.resize()` quando a altura muda.
- [ ] Um único loop rAF.

## Estudos de caso
- **Web Star**: Lenis `1.3.23` embutido no bundle (31 menções), provider em `useEffect`, retorna cedo se `prefers-reduced-motion`, loop rAF manual, `window.__lenis`, `prevent` para dialog/radix/vaul, duração por rota (07 §3.2; 06 §2). `useScroll` do Motion convive com ele (07 §3.2, inferência).
- **Sintetica**: sem scroll suave; âncora manual com offset 80 px e foco programático; ganho previsto ~3–4 KB com reduced-motion (03, 09).

## Fontes
Docs: 03, 04 §1, 06 §2, 07 §2.1/§3.2, 08 §1, 09. Repo: `05_terceiros/repos_ref/lenis` (`packages/core/src/lenis.ts`, `packages/react/src/provider.tsx`, `lenis.css`).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Animação e transição](../design/conceitos/18-animacao-e-transicao.md) — Design gráfico
<!-- indice:fim -->
