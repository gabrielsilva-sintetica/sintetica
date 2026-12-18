# Reduced-motion em camadas

**Resumo em 3 linhas**
- `prefers-reduced-motion: reduce` deve ser tratado em camadas: regra global no CSS, regras por componente, JS (`matchMedia`/`useReducedMotion`), libs (Lenis/Motion) e canvas/WebGL/vídeo.
- Reduzir não é remover tudo: mantenha mudanças de `opacity`/cor (instantâneas ou curtas) e remova movimento (translate, scale, parallax, blur, loops).
- Teste emulando a preferência e com JS desligado; garanta que nenhum conteúdo fique invisível.

**Quando usar / quando NÃO usar**
- Sempre. Não há "quando não": toda página com animação precisa disto (WCAG 2.3.3 / 2.2.2).
- Cuidado com a regra global agressiva (`.01ms !important`): ela não substitui tratar canvas, vídeo e libs de scroll.

## Como funciona (princípio)
O SO expõe a preferência; o navegador a reflete em `@media (prefers-reduced-motion: reduce)` e em `matchMedia(...).matches`. CSS reage sozinho; JS precisa ler e **assinar mudanças** (o usuário pode alternar em runtime). Um site estudado lê só no 1º render para o Lenis (07 §3.2, inferido: não reavalia); isso é do site, não da lib (o Lenis lê a media query ao vivo, ver Camada 4).

## Receita genérica
**Camada 1 — CSS global (rede de segurança)**, no início do CSS:
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;   /* mata loops (marquee, pulse) */
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
/* progressive: só declare smooth scroll quando permitido */
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
```
**Camada 2 — por componente** (estado final explícito, sem esperar `.01ms`):
```css
@media (prefers-reduced-motion: reduce) {
  .hero-ring, .hero-orbit, .hero-node__icon { transition: none; opacity: 1; transform: none; }
  .wm-stroke { animation: none; stroke-dashoffset: 0; }          /* wordmark já desenhado */
  .marquee__track { animation: none; transform: none; }
  .btn:hover { transform: none; }
  .gear-focus-beats { display: none; }                           /* decoração que só faz sentido animada */
}
/* View Transitions */
@media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }
```
**Camada 3 — JS (HTML puro/Vite/Astro)**, com listener de mudança:
```js
const mq = matchMedia('(prefers-reduced-motion: reduce)');
let reduce = mq.matches;
mq.addEventListener('change', e => { reduce = e.matches; apply(); });
function apply() { document.documentElement.classList.toggle('reduce-motion', reduce); /* e (re)liga/desliga libs */ }
apply();
```
**Camada 3b — React/Next:**
```tsx
import { MotionConfig, useReducedMotion } from 'motion/react';
// <MotionConfig reducedMotion="user"> desliga transform/layout e mantém opacity automaticamente
const reduced = useReducedMotion();                       // boolean | null — ATENÇÃO: no código do Motion é só um SNAPSHOT via useState (TODO no fonte): NÃO re-renderiza se o usuário mudar a preferência com a página aberta. Para reagir ao vivo use o hook abaixo.
<motion.div initial={reduced ? false : { opacity:0, y:18 }} whileInView={{ opacity:1, y:0 }}
  viewport={{ once:true, amount:.6 }} transition={{ duration: reduced ? 0 : .8 }} />
// SSR-safe sem Motion:
function usePrefersReduced(){ const [r,s]=useState(false); useEffect(()=>{const m=matchMedia('(prefers-reduced-motion: reduce)'); s(m.matches); const f=(e:MediaQueryListEvent)=>s(e.matches); m.addEventListener('change',f); return ()=>m.removeEventListener('change',f)},[]); return r }
```
**Camada 4 — Lenis (scroll suave):** a opção `respectReducedMotion` (padrão `true` no Lenis 1.3.26) **lê a media query ao vivo** e, em reduce, força `lerp=1`/saltos instantâneos **sem desligar o loop** (não é "desligar"; 08 §1, 13 §2D). Não instanciar é uma escolha de design válida (um site estudado faz), mas precisa de `change` listener para ligar/desligar:
```js
const start = () => { if (!lenis && !mq.matches) lenis = new Lenis({ lerp: 0.1, autoRaf: true }); };   // autoRaf: no core o default é false (08)
mq.addEventListener('change', () => (mq.matches ? (lenis?.destroy(), lenis = undefined) : start())); start();
```
**Camada 4b — GSAP:** use `gsap.matchMedia()` (`mm.add('(prefers-reduced-motion: no-preference)', () => { /* animações */ })`): reverte tudo sozinho quando a preferência muda.
**Camada 5 — canvas/WebGL:** com reduce, desenhar **um** frame estático e não iniciar rAF nem `mousemove` (DotField do site estudado A, 07 §3.3; cobe: `update()` uma vez, ver 12).
**Camada 6 — vídeo/GIF autoplay:** com reduce, não autoplay: mostre `poster` e controles.
```js
document.querySelectorAll('video[autoplay]').forEach(v => { if (reduce) { v.pause(); v.removeAttribute('autoplay'); v.controls = true; } });
```
Mesmo para carrosséis automáticos (`setInterval`): não iniciar o autoplay (um site estudado não checa; 07 §3.14). Padrão APG (carousel): começar com `options.paused = true` em reduce e manter botão de pausa/retomar visível (13 §8).

## Parâmetros recomendados
- Duração em reduce: `.01ms` (CSS global) ou `1ms` por componente; `0` no Motion.
- Manter: `opacity` (fade curto ≤ 150–200 ms é aceitável), mudança de cor, foco visível.
- Remover: translate/scale/rotate, parallax, blur animado, loops, auto-scroll, trilhas de marquee, cursor customizado seguindo o mouse.

## Acessibilidade e reduced-motion
Este tópico é a própria a11y. Complementos: dar ao usuário controle de pausar movimento >5 s (botão de pausa em carrossel/marquee, WCAG 2.2.2); não depender do movimento para transmitir informação (estado final sempre visível); `scroll-behavior:auto`.

## Performance
Reduce **economiza** CPU/GPU: sem rAF, sem Lenis, sem animações infinitas. Custo da implementação: 0 KB (CSS) e <0,3 KB (JS).

## Armadilhas
- Deixar `opacity:0` esperando animação que nunca roda (conteúdo some). Estado final deve ser o padrão sob reduce.
- Só a regra global: ticker, SVG, landing e Preloader da site estudado B ficaram de fora (09: "reduced-motion incompleto").
- Ler a media query só uma vez: usar `change` listener. `useReducedMotion` do Motion é snapshot (não re-renderiza); o Lenis lê ao vivo.
- `resize_window`/emulação de viewport **não** emula a preferência; use DevTools > Rendering > "Emulate CSS prefers-reduced-motion" (06 §4).
- `animation-iteration-count:1` não cobre `transition` JS/WAAPI (`element.animate`): trate no JS.

## Como validar/medir
- Chrome DevTools > Rendering > Emulate `prefers-reduced-motion: reduce`; Firefox: `about:config` `ui.prefersReducedMotion=1`; SO: Windows "Efeitos de animação" off / macOS "Reduzir movimento".
- Checar: nenhum rAF ativo (Performance), `window.__lenis`/instância ausente, vídeo pausado, marquee parado, hero no estado final, conteúdo visível.
- Automatizado (Playwright): `test.use({ reducedMotion: 'reduce' })` ou `page.emulateMedia({ reducedMotion: 'reduce' })`; depois cheque `document.getAnimations().filter(a => a.playState === 'running')` (deve estar vazio fora de transições curtas) e que nada ficou `opacity:0` (13 §5).
- Painel de navegador embutido/oculto: `IntersectionObserver`/rAF só avançam após um screenshot e alguns emuladores não expõem `reduce`; nesse caso simule falsificando `matchMedia` (testa só os ramos JS, não o bloco CSS). Isso afeta o teste, não a produção.
- Auditar com `grep -c "prefers-reduced-motion"` no CSS final e revisar `@keyframes` sem contrapartida.

## Checklist
- [ ] Regra global `.01ms` + `iteration-count:1`.
- [ ] Cada componente com animação tem estado final sob reduce.
- [ ] JS com `matchMedia` + listener `change` (ou `useReducedMotion`).
- [ ] Lenis com `respectReducedMotion` (default; lerp=1) ou não instanciado com listener `change`; parallax zerado; GSAP em `gsap.matchMedia()`.
- [ ] Canvas/WebGL: 1 frame estático, sem rAF/mousemove.
- [ ] Vídeo/GIF/carrossel automático parados.
- [ ] `scroll-behavior:smooth` só em `no-preference`.
- [ ] Testado com emulação e com o SO.

Corrigido em 2026-10-01: (1) `useReducedMotion` do Motion é snapshot de `useState` (não re-renderiza ao mudar); (2) Lenis lê a media query ao vivo e usa `lerp=1`/saltos sem desligar o loop (o texto "lê no 1º render, não reavalia" era do site estudado); (3) adicionados teste Playwright/`getAnimations`, padrão APG de carrossel pausado e `gsap.matchMedia()`; (4) nota do painel oculto (IO/rAF só após screenshot). Fonte: doc 13 §2D/§5/§8 e 04_recursos/starter_kit/*/TESTADO.md.

## Estudos de caso
- **Web Star** (06 §4, 07 §2.5, §3.3–§3.4): 14 blocos `@media (prefers-reduced-motion: reduce)` (06) / 9 regras no CSS principal (07): global `.01ms`, hero (`is-static`), wordmark (`stroke-dashoffset:0`), botões, `paper-parallax`, `why-webstar`, `faq`, etc.; `MotionConfig reducedMotion="user"`; Lenis não instanciado se reduce; DotField desenha 1 frame; métricas `initial:false`/`duration:0` (12 §5). Carrossel não checa. (O Lenis em si lê a media query ao vivo; a decisão de não instanciar é do site.)
- **Sintetica** (01, 03, 09): trata `.reveal`, cursor e preloader (`globals.css:839-847` e hook); ticker, diagrama e a landing `/seu-site-novo` (`snGradientShift` infinita) não.

## Fontes
01; 03; 06 §4; 07 §2.5, §3.2–§3.4, §3.14; 08 §1, §3, §5; 09; 12 §5; 10 §3.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Animação e transição](../design/conceitos/18-animacao-e-transicao.md) — Design gráfico
- [Resposta à interação (INP) e desempenho percebido](../design/conceitos/35-resposta-a-interacao.md) — Qualidade e performance de front-end
- [Melhoria progressiva (sem JS obrigatório)](../design/conceitos/38-melhoria-progressiva.md) — Qualidade e performance de front-end
- [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](../design/conceitos/41-preferencias-do-usuario.md) — Qualidade e performance de front-end
<!-- indice:fim -->
