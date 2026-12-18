# Seções sticky/pinned e animação dirigida pelo scroll

**Resumo em 3 linhas**
1. Padrão: pai alto (ex.: `250vh`) + filho `position: sticky; top: 0; height: 100vh`. O pai cria a "pista" de scroll, o filho fica fixo enquanto a pista passa.
2. O progresso (0→1) vem de `useScroll`/`useTransform` (Motion), de `animation-timeline: view()` (CSS, "limited") ou de um scroll listener que escreve `--p`; cada efeito ocupa uma faixa do progresso.
3. Armadilhas clássicas: ancestral com `overflow`/transform quebrando sticky, alturas instáveis de `content-visibility` e medir o efeito em poucos pontos de scroll.

## Quando usar / quando NÃO usar
- Use para narrativas curtas (2–4 etapas): desenhar traços SVG, revelar rótulos, escalar um diagrama, trocar etapas.
- Não use para conteúdo que o usuário precisa ler/pesquisar (fica preso numa pista longa), nem em mobile sem testar; considere desligar o pin em telas pequenas/reduced-motion.
- Não faça scroll-jacking (capturar/alterar a velocidade da roda); aqui o scroll continua nativo.

## Como funciona (princípio)
- `sticky` é nativo: dentro do pai, o filho gruda no topo até o fim do pai. Distância pinada = altura do pai − altura do filho (250vh − 100vh = 150vh ≈ 1350 px a 900 px de altura, 06 §3).
- Progresso: `useScroll({target, offset})` expõe `scrollYProgress` 0→1; `useTransform(p, [a,b], [x,y], {clamp:true})` mapeia faixas. Quando suportado, o Motion delega a `ScrollTimeline/ViewTimeline` nativo, fora da main thread (08 §3).
- Faixas escalonadas dão coreografia: cada efeito começa/termina em pontos diferentes do mesmo progresso.

## Receita genérica
### A) CSS puro com timeline nomeada (0 JS; progressive enhancement)
```html
<section class="pin" aria-label="Como funciona">
  <div class="pin__stage">
    <svg viewBox="0 0 900 600" role="img" aria-label="Automação + Inteligência = Design">
      <circle class="c" cx="320" cy="300" r="220" pathLength="1"/><circle class="c" cx="580" cy="300" r="220" pathLength="1"/>
    </svg>
    <p class="label">Design</p>
  </div>
</section>
```
```css
.pin { position: relative; height: 250vh; view-timeline: --pin block; view-timeline-inset: 0; }   /* a "pista"; inset 0: scroll-padding-top do html encurtaria a faixa em --header-h */
.pin__stage { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: clip; display: grid; place-items: center; }
.pin .c { fill: none; stroke: hsl(var(--brand) / .4); stroke-dasharray: 1; stroke-dashoffset: 0; }   /* default = estado final visível */
.pin .label { opacity: 1; }
@supports (animation-timeline: view()) {
  @keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
  @keyframes fade { from { opacity: 0; filter: blur(12px); } to { opacity: 1; filter: blur(0); } }
  /* contain 0%..100% = exatamente o trecho PRESO (medido: coincide com o pin) */
  .pin .c     { animation: draw linear both; animation-timeline: --pin; animation-range: contain 10% contain 50%; }
  .pin .label { animation: fade linear both; animation-timeline: --pin; animation-range: contain 30% contain 60%; }
}
@media (prefers-reduced-motion: reduce) { .pin { height: auto; } .pin__stage { position: static; height: auto; } .pin .c, .pin .label { animation: none; } }
```
Importante: use a timeline NOMEADA do PAI alto com `animation-range: contain 0% contain 100%` (coincide exato com o pin) e `view-timeline-inset: 0`. Aplicar `animation-timeline: view()` direto num filho `sticky`: **progride** no Chromium 152 (usa a posição de layout, sem o deslocamento do sticky; a suspeita anterior de que "não progride" estava errada), mas a faixa acompanha o percurso do filho pela pista inteira, não o trecho preso: difícil alinhar a coreografia. `cover X% … cover Y%` equivale ao `offset ["start end","end start"]` do Motion (faixas de 12 §1), mas com pai 250vh e filho 100svh o pin ocupa só ~28,6%–71,4% do range `cover` (medido calibrando `cover 28%–55%` e `45%–62%`), não 0–100%. `scroll-padding-top` no `html` entra no cálculo e encurta a faixa em `--header-h`: por isso o `view-timeline-inset: 0`.
### B) Vanilla com fallback para navegadores sem timeline (escreve `--p`)
```js
export function pinProgress(section) {
  let raf = 0, on = false;
  const update = () => { raf = 0;
    const r = section.getBoundingClientRect(), total = r.height - innerHeight;      // distância pinada
    section.style.setProperty('--p', Math.min(1, Math.max(0, -r.top / total)).toFixed(4)); };
  const onScroll = () => { raf ||= requestAnimationFrame(update); };
  const io = new IntersectionObserver(([e]) => {                                      // só escuta quando perto
    if (e.isIntersecting && !on) { on = true; addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); update(); }
    else if (!e.isIntersecting && on) { on = false; removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); }
  }, { rootMargin: '100px 0px' });
  io.observe(section); return () => { io.disconnect(); removeEventListener('scroll', onScroll); };
}
```
```css
@supports not (animation-timeline: view()) {          /* só onde a versão A não existe */
  .js .pin { --draw: clamp(0, calc((var(--p, 0) - .10) / .40), 1); --lab: clamp(0, calc((var(--p, 0) - .30) / .30), 1); }   /* mesmas faixas de A (contain) */
  .js .pin .c { stroke-dashoffset: calc(1 - var(--draw)); }
  .js .pin .label { opacity: var(--lab); }
}
```
(Aqui `--p` é o progresso do trecho preso e equivale a `contain 0%..100%` da versão A: as mesmas faixas valem; medido no kit vanilla com `?scene=js`. Já `cover` e o Motion `["start end","end start"]` precisam de recalibração.)
### C) React/Next com Motion (padrão de um site estudado; Client Component)
Nota: as faixas abaixo usam `offset ['start end','end start']` (equivalente a `cover`): o pin ocupa só ~28,6%–71,4% de `p`. Para alinhar ao pin use `offset: ['start start','end end']` (= `contain`) [INFERÊNCIA, não testado] e recalibre.
```tsx
'use client';
import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
export function PinnedScene() {
  const ref = useRef<HTMLElement>(null), reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const draw   = useTransform(p, [.10, .40], [0, 1],        { clamp: true });  // pathLength
  const circle = useTransform(p, [.08, .20], [0, 1],        { clamp: true });
  const label  = useTransform(p, [.15, .30], [0, 1],        { clamp: true });
  const blurN  = useTransform(p, [.15, .30], [12, 0],       { clamp: true });
  const blur   = useTransform(blurN, v => `blur(${v}px)`);
  const hint   = useTransform(p, [.40, .50, .65, .75], [0, 1, 1, 0]);
  const fade   = useTransform(p, [.75, .88], [1, 0]);                           // sai ao fim
  const scale  = useTransform(p, [.10, .35], [.85, 1]);
  return (
    <section ref={ref} style={{ height: reduce ? 'auto' : '250vh' }} className="relative">
      <motion.div className="sticky top-0 h-screen overflow-hidden" style={{ opacity: reduce ? 1 : fade }}>
        <motion.svg viewBox="0 0 900 600" role="img" aria-label="Automação + Inteligência = Design" style={{ scale: reduce ? 1 : scale }}>
          <motion.circle cx="320" cy="300" r="220" pathLength={1} style={{ pathLength: reduce ? 1 : draw, opacity: reduce ? 1 : circle }} />
          <motion.circle cx="580" cy="300" r="220" pathLength={1} style={{ pathLength: reduce ? 1 : draw, opacity: reduce ? 1 : circle }} />
        </motion.svg>
        <motion.span style={{ opacity: reduce ? 1 : label, filter: reduce ? 'none' : blur }}>Design</motion.span>
        <motion.p style={{ opacity: reduce ? 0 : hint }} aria-hidden>Deslize ↓</motion.p>
      </motion.div>
    </section>
  );
}
```
Importe de `motion/react` (`motion/react-client` permite `<motion.div>` em Server Components). Para valores simples prefira A: ~0 KB vs `vendor-motion` 83 KB gz no site estudado A (06).

## Parâmetros recomendados
- Altura da pista: `250vh` (site estudado A: 2250 px a 900; 2560 a 768x1024; 2030 a 375x812, 06 §3). Mais curta no mobile (ex.: 200vh).
- Faixas do Venn (12 §1, com `offset ["start end","end start"]`): desenhar `.10–.40`; opacidade círculos `.08–.20`; rótulos+blur `.15–.30` (blur 12→0); glow `.30–.45`; dica `.40/.50/.65/.75`; saída `.75–.88`; escala `.10–.35` de `.85→1`. Sempre `clamp:true`.
- Parallax do hero: `offset ["start start","end start"]`, `[0,1]→[0,-60]` px em `y` (07 §3.4).
- SVG: `viewBox 900x600` com `aspect-ratio:900/600` reserva espaço (07 §1.2).
- Cena central ocupa 100svh; `overflow:hidden` apenas no filho sticky.

## Acessibilidade e reduced-motion
- Reduced-motion: pai com `height:auto`, filho `position:static`, todos os efeitos no estado final (código acima). Site estudado A usa `useReducedMotion`/`MotionConfig reducedMotion="user"` (07 §3.1).
- O significado da cena deve estar em texto/`aria-label` (SVG `role="img"`), nunca só no traço animado; rolagem por teclado/leitor continua funcionando por ser nativa.
- Evite blur forte e escala grande rápidos; o scrub é guiado pelo usuário, mas conteúdo essencial não pode depender dele.

## Performance
- CSS/Motion nativo: transform/opacity no compositor. Listener JS (B): 1 `scroll` passivo + rAF + 1 custom property (~0,4 KB); só ativo perto da viewport.
- `filter: blur()` animado é caro: limite a 1–3 elementos e evite em mobile fraco.
- Motion: 5–35 KB gz (com `LazyMotion` menos); site estudado A paga `vendor-motion` 83 KB gz (06, 08 §3).

## Armadilhas
- **Ancestral com `overflow` ≠ visible** (hidden/auto/scroll) vira o contêiner de sticky e o efeito some (e **quebra também a timeline**, 13 §3-§4): um site estudado tem `overflow-x:hidden` em html/body/main/.fold (09). `overflow-x:hidden` força `overflow-y:auto`; use `overflow: clip` (confirmado: Baseline widely, não cria scroll container, mantém sticky, mas não rola foco para o conteúdo cortado).
- Ancestral com `transform`/`filter` residual (ex.: transição de página) quebra `fixed/sticky` [INFERÊNCIA, 07 §3.5]; limpe-os ao fim da animação.
- `content-visibility:auto` na seção pinada com `contain-intrinsic-size: 600px`: o progresso muda quando a altura real aparece (06 §1; o `cv-auto` envolve a seção Venn, 07 §1.3).
- Medir mal: o 06 amostrou 5 posições e concluiu "não muda"; o código provou scroll-linked (12 §1). O Motion escreve em `style` (`stroke-dasharray`, `opacity`, `filter`), não em atributos, e as faixas começam em ~10% do progresso.
- Unidades: `100vh` no mobile salta com a barra; use `svh` no filho (e a mesma base na pista).
- `view()` aplicado ao filho sticky: progride, mas a faixa é o percurso do filho pela pista, não o pin (ver A); prefira timeline nomeada no pai + `contain`.
- `scroll-padding-top` do `html` encurta a faixa da timeline em `--header-h`: use `view-timeline-inset: 0` no pai.
- Tema claro: o site estudado A mantém contorno na cor de destaque nos círculos; confira contraste nos dois temas.

Corrigido em 2026-10-01: (1) o texto dizia que `view()` em filho sticky "não progride": medido, progride no Chromium 152, mas a faixa não coincide com o pin; recomendação mantida (timeline nomeada no pai, `contain 0%..100%`); (2) `view-timeline-inset: 0` por causa do `scroll-padding-top`; (3) pin = ~28,6%–71,4% do range `cover` com 250vh/100svh (as faixas `cover 10–40%` do snippet antigo eram de `H+V`, não do pin); (4) `overflow:hidden` em ancestrais quebra também a timeline → `clip` (confirmado); (5) o `--p` do fallback JS = `contain 0..100%`. Fontes: 13 §3-§4, 04_recursos/starter_kit/TESTADO.md, 04_recursos/starter_kit/nextjs/TESTADO.md.

## Como validar/medir
- Console: amostre `getComputedStyle(circle).strokeDasharray/opacity` em ~10 pontos de scroll (`window.scrollTo`) entre 10% e 90% da pista.
- Motion: `p.on('change', console.log)`; CSS: DevTools > Animations mostra a timeline nomeada.
- Meça a pista (`section.offsetHeight - innerHeight`) em 375/768/1440; confira CLS (altura reservada).
- Teste sem Lenis e com Lenis; teste reduced-motion e navegador sem `animation-timeline` (Firefox estável: não suporta, só flag; Safari 26+ suporta desde 2025-09; Safari antigo não). Polyfill flackr `scroll-timeline` (JS na main thread, CSS no mesmo domínio) é opção, não requisito.

## Checklist
- [ ] Pai alto + filho `sticky; top:0; height:100svh`.
- [ ] Nenhum ancestral com `overflow`/transform residual.
- [ ] Efeitos em faixas com `clamp`; estado padrão = final visível.
- [ ] `@supports` para `animation-timeline`, fallback JS ou Motion.
- [ ] Reduced-motion remove o pin e mostra o final.
- [ ] Texto/`aria-label` equivalente à animação.
- [ ] Altura reservada (`aspect-ratio`) e `cv-auto` com tamanho real.
- [ ] Testado em 375/768/1440 e com teclado.

## Estudos de caso
- **Web Star (Venn)**: `section style="height:250vh"` + `motion.div sticky top-0 h-screen overflow-hidden`; `useScroll({target, offset:["start end","end start"]})` e `useTransform` por faixas (desenha círculos por `pathLength`, rótulos com blur 12→0, glow, dica e fade de saída) (12 §1). A medição inicial (06 §3) foi inconclusiva, não negativa. Hero: parallax `y 0→-60` (07 §3.4).
- **Sintetica**: nenhuma seção scroll-driven; `overflow-x:hidden` global é risco para sticky (09, 03).
- Outras seções do Web Star: coluna `lg:sticky lg:top-32` em Serviços (07 §1.2-H).

## Fontes
Docs: 03, 04 §5, 06 §1/§3, 07 §1.2/§1.3/§3.4/§3.5/§3.6, 08 §3/§6, 09, 10 §9, 12 §1. Repos: `05_terceiros/repos_ref/motion` (`value/use-scroll.ts`), `05_terceiros/repos_ref/io23-scroll-driven-animations-codelab` (sintaxe do codelab/MDN).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Animação e transição](../design/conceitos/18-animacao-e-transicao.md) — Design gráfico
<!-- indice:fim -->
