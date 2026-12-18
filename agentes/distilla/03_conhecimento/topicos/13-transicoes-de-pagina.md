# Transições de página (View Transitions API, AnimatePresence)

**Resumo em 3 linhas**
- Duas rotas nativas: `@view-transition { navigation: auto }` (MPA, só CSS) e `document.startViewTransition()` (SPA/Next); alternativa em React: `AnimatePresence` + `motion.div`.
- Sempre como melhoria progressiva: sem suporte a navegação é normal; sob reduced-motion, sem animação.
- Depois de animar com `filter`/`transform`, limpe-os (`none`) para não quebrar `position:sticky/fixed`.

**Quando usar / quando NÃO usar**
- Usar: site multipágina ou app com poucas rotas onde um crossfade/morph dá continuidade.
- NÃO usar: se a página destino é pesada (a transição espera o render), em landing de página única, ou quando o fade "esconde" conteúdo crítico (LCP). Evite estado inicial `opacity:0` no HTML do servidor (07 §1.4).

## Como funciona (princípio)
- **View Transitions:** o navegador tira um snapshot da página antiga, aplica a nova e anima os pseudo-elementos `::view-transition-old(root)` / `::view-transition-new(root)` (crossfade por padrão). Elementos com `view-transition-name` único viram "shared elements" (morph).
- **Next App Router:** o layout persiste, então `exit` do Framer não roda bem (03). A lib `next-view-transitions` envolve o `router.push` em `startViewTransition` e resolve a promise quando o pathname muda (08 §5).
- **Framer/Motion SPA:** `<AnimatePresence mode="wait">` com `key={pathname}`: página que sai anima `exit`, depois entra `enter` (07 §3.5).

## Receita genérica
**A) MPA (HTML puro, Astro sem router de cliente, qualquer SSG)** — só CSS, nas duas páginas:
```css
@view-transition { navigation: auto; }               /* crossfade padrão */

@media (prefers-reduced-motion: no-preference) {
  ::view-transition-old(root) { animation: .25s ease-out both vt-out; }
  ::view-transition-new(root) { animation: .35s ease-out both vt-in; }
}
@keyframes vt-out { to   { opacity:0; } }
@keyframes vt-in  { from { opacity:0; } }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation:none !important; }
}
/* morph de um elemento compartilhado: nome ÚNICO por página */
.card-hero { view-transition-name: hero; }
```
**B) SPA sem framework / handler próprio:**
```js
function go(update) {                                  // update = função que troca o DOM
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return update();
  document.startViewTransition(update);               // sem await de rede dentro de update
}
```
**C) Next.js (App Router) com a lib** (`npm i next-view-transitions`, requer React 19):
```tsx
// app/layout.tsx (continua Server Component)
import { ViewTransitions } from 'next-view-transitions';
export default function Root({ children }) {
  return <ViewTransitions><html lang="pt-BR"><body>{children}</body></html></ViewTransitions>;
}
// onde usava next/link
import { Link } from 'next-view-transitions';
<Link href="/sobre">Sobre</Link>
// programático: const router = useTransitionRouter(); router.push('/x', { onTransitionReady })
```
Alternativa sem lib: `experimental.viewTransition: true` no `next.config` (marcado experimental na doc; 08 §5). **Não é só uma flag**: ligar faz o Next trocar para o React experimental embutido e o First Load JS da home subiu de 105 para 118 kB (+12 kB; medido no kit Next, `next@15.5.27`). O `react@19.3` estável já exporta `<ViewTransition>` (não é mais só canary). Só vale a pena com várias rotas.
**D) React Router/SPA com Framer Motion** (padrão do site estudado A):
```tsx
const variants = {
  initial:{ opacity:0, y:20,  filter:'blur(8px)' },
  enter:  { opacity:1, y:0,   filter:'blur(0px)', transition:{ duration:.6, ease:[.25,.1,.25,1] } },
  exit:   { opacity:0, y:-20, filter:'blur(8px)', transition:{ duration:.4, ease:[.25,.1,.25,1] } },
};
function PageTransition({ children }) {
  const ref = useRef<HTMLDivElement>(null);
  const done = (v: string) => { if (v === 'enter' && ref.current) {   // LIMPEZA pós-animação
    const s = ref.current.style; s.filter = 'none'; s.transform = 'none'; s.willChange = 'auto'; } };
  return <motion.div ref={ref} variants={variants} initial="initial" animate="enter" exit="exit" onAnimationComplete={done}>{children}</motion.div>;
}
// <AnimatePresence mode="wait"><Routes location={loc} key={loc.pathname}>…</Routes></AnimatePresence>
```
Sem Framer: classe CSS `.page-enter { animation: fade-in-up .5s both }` na raiz da página e sem `exit`.

## Parâmetros recomendados
- Enter **0,6 s**, exit **0,4 s**, ease `[.25,.1,.25,1]`, `y ±20 px`, `blur 8px` (site estudado A, 07 §3.5). Para View Transitions: **.25–.4 s** é suficiente (navegação não deve parecer lenta).
- Rotas "admin"/abas internas com a mesma `key` para não re-animar entre sub-abas.
- Suporte: View Transitions mesmo-documento "newly" (2025-10-14); **cross-document (`@view-transition`) ainda "limited"** em 2026-10-01 (10 §9–§10.2). Firefox same-doc: **Firefox 144 (2025-10-14)** (confirmado, 13 §4 errata); cross-document (`@view-transition`): Chrome 126, Safari 18.2, Firefox ausente.

## Acessibilidade e reduced-motion
- `@media (prefers-reduced-motion: reduce)` zerando os pseudo-elementos (acima) ou usando só `no-preference` para declarar animação.
- Em Framer: `<MotionConfig reducedMotion="user">` e/ou `useReducedMotion()` para trocar `y`/`blur` por só `opacity`.
- Gerencie foco/scroll: após navegar, mover foco para `<main>` ou `h1` e fazer `scrollTo(0,0)` (site estudado A usa `ScrollToTop` nativo por rota, 07 §3.2). Não esconda conteúdo atrás da transição.

## Performance
- View Transitions: 0 KB (nativo) / <1 KB gz com a lib de Next (08 §5). Snapshots usam memória; evite `view-transition-name` em muitos elementos.
- Framer: faz parte do `vendor-motion` (~83 KB gz no site estudado A): só justifica se já está no bundle.
- `filter: blur` animado é caro em páginas grandes; prefira só `opacity`+`transform`.

## Armadilhas
- `transform`/`filter` residual em ancestral cria *containing block* e quebra `position:fixed/sticky` (nav fixa, seção sticky): sempre limpar ao fim (`none`) ou animar só no wrapper e remover.
- Nomes `view-transition-name` duplicados na mesma página invalidam a transição.
- `exit` do AnimatePresence não funciona no App Router do Next; há TODO assumido sobre Suspense aninhado na lib (08 §5).
- Conteúdo servido com `opacity:0` no HTML (estado inicial do wrapper) só aparece após JS: LCP depende de hidratação (07 §1.4).
- Prerender/Speculation Rules executam a página: cuidado com analytics (ver 19).

Corrigido em 2026-10-01: (1) Firefox same-document confirmado a partir do 144 (antes "[NÃO CONFIRMADO]"); cross-document segue ausente no Firefox; (2) `experimental.viewTransition` troca para React experimental embutido e custou +12 kB de First Load (105 -> 118 kB) no kit Next; (3) React 19.3 estável já exporta `ViewTransition`. Fontes: doc 13 (Erratas), 04_recursos/starter_kit/nextjs/TESTADO.md.

## Como validar/medir
- DevTools > Animations (Chrome) desacelera e mostra `::view-transition-*`; checar `document.startViewTransition` no console.
- Desabilitar JS e testar a navegação (MPA deve seguir normal). Emular reduced-motion. Performance panel: INP da navegação.
- Verificar que `sticky`/`fixed` continuam funcionando após a transição.

## Checklist
- [ ] Feature-detect (`startViewTransition` / `@view-transition`) e fallback = navegação normal.
- [ ] Duração total ≤ ~0,4 s para View Transitions.
- [ ] Reduced-motion zera a animação.
- [ ] `filter/transform/will-change` limpos pós-animação.
- [ ] `view-transition-name` único por página.
- [ ] Foco movido para `main`/`h1`; scroll ao topo.
- [ ] Nenhum conteúdo crítico fica `opacity:0` no HTML inicial.

## Estudos de caso
- **Web Star** (07 §3.5, 03): `PageTransition` com Framer `AnimatePresence mode="wait"`, enter 0,6/exit 0,4, limpeza de `filter/transform/will-change` em `onAnimationComplete` (inferido: protege sticky/fixed). O 06 §5 não identificou o componente em runtime ([NÃO MEDIDO]), mas o HTML estático traz o wrapper com `opacity:0;filter:blur(8px);transform:translateY(20px)`.
- **Sintetica** (09): sem transição de página; Next App Router, candidato natural a `next-view-transitions`/`experimental.viewTransition` (03).

## Fontes
03 (correções); 07 §1.4, §3.2, §3.5; 08 §5; 10 §9, §10.2; `05_terceiros/repos_ref/next-view-transitions/src`, `05_terceiros/repos_ref/dom-examples/view-transitions`.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Animação e transição](../design/conceitos/18-animacao-e-transicao.md) — Design gráfico
- [Acessibilidade: teclado e foco](../design/conceitos/40-teclado-e-foco.md) — Qualidade e performance de front-end
<!-- indice:fim -->
