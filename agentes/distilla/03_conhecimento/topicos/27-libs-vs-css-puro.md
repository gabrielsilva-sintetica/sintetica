# Libs vs CSS puro: tabela de decisão e importação mínima

**Resumo em 3 linhas**
- Regra geral: HTML/CSS nativo primeiro, JS pequeno e próprio segundo, lib focada terceiro, lib grande por último; cada lib precisa pagar o próprio KB com um efeito que o nativo não entrega.
- O custo mais caro raramente é "lib leve vs mais leve": é o framework (~69 KB gz do React), a hidratação e os terceiros (doc 11 §0). Trocar 4 KB por 5 KB não muda nada.
- Se usar lib: importar só o que usa (`LazyMotion`, `motion/mini`), carregar lazy (`dynamic`/`import()` por viewport) e sem SSR quando depende de `window`/WebGL.

## Quando usar / quando NÃO usar
- Consulte este guia ao receber "quero scroll suave/globo/partículas/animação de texto". Use a tabela antes de instalar qualquer pacote.
- NÃO adicione Lenis/Motion/GSAP "por padrão". NÃO use lib de partículas (45 KB gz) para 60 pontos (canvas próprio ~1-2 KB).
- Medidas são de 2026-10-01 (doc 11): reconfirme com `bundlephobia`/build do projeto; valores marcados (est.) no doc 11 são estimativas.

## Como funciona (princípio)
1. Pergunte na ordem: (a) HTML/CSS faz? (b) 20-80 linhas próprias fazem? (c) existe lib focada <= 5 KB? (d) só então lib maior, lazy.
2. KB é gzip transferido, mas o custo real é CPU móvel (JS descomprimido, parse, execução): 1 KB de JS custa ~3-10x mais que 1 KB de imagem em main thread (doc 11 §C).
3. Efeitos pesados entram após idle/visível, pausam fora do viewport/aba oculta e desligam com `prefers-reduced-motion` (doc 11 §B.3).

## Receita genérica: tabela de decisão
| Necessidade | Nativo / CSS (0 KB) | Lib focada | Lib pesada | Custo medido (gz) | Regra |
|---|---|---|---|---|---|
| Scroll suave | `scroll-behavior:smooth` (só âncoras; sob `no-preference`) | **Lenis** | - | ~3-4 KB (+~1 React) (doc 08 §1) | Só em site de marca; `syncTouch:false`, off em reduced-motion; evitar em apps/dashboards |
| Reveal ao entrar | `animation-timeline: view()` (limited) ou **IntersectionObserver + classe** (<1 KB) | Motion `whileInView` | - | IO <1 KB; Motion 5-35 KB (doc 08 §3) | IO + classe resolve fade/slide; Motion só com stagger/orquestração se já no bundle |
| Scroll-linked (progresso, parallax, sticky) | `position:sticky` + `animation-timeline: scroll()/view()` (Chromium, Safari 26+; Firefox [não confirmado]) | Motion `useScroll`+`useTransform` | GSAP ScrollTrigger (~12 KB + GSAP ~25) | CSS 0; Motion 5-35 KB (doc 08 §3, §6) | CSS dentro de `@supports`, conteúdo visível por padrão; Motion para valores derivados (pathLength de SVG) |
| Texto animado (blur/split) | `@keyframes` + `animation-delay: calc(var(--i)*60ms)` | - | GSAP/Motion via React Bits | CSS 0; GSAP ~25 + ScrollTrigger ~12 (doc 08 §3) | Blur-reveal em CSS; lib só para scrub/scramble; `aria-label` no pai de texto dividido (doc 08 §4) |
| Globo 3D | Imagem/SVG estático | **cobe** | three.js | cobe 4,9 KB (medido); three ~170 KB (doc 08 §2, §4) | cobe lazy, estático em reduced-motion, `aria-hidden` + texto ao lado |
| Fundo de pontos/partículas | `radial-gradient` + máscara | **canvas próprio** (~80 linhas) | tsparticles slim 45 KB; DotGrid (GSAP+Inertia ~30 KB) | próprio ~1-2 KB (doc 11 §10) | Próprio: DPR <= 2, pausa por IO + visibilitychange, só `hover:hover` |
| Fundos WebGL (aurora...) | gradiente animado CSS | `ogl` (~15 KB) | `three` (~170 KB) | doc 08 §4 | Só se for o diferencial; lazy + `ssr:false` + fallback CSS |
| Transição de página | `@view-transition{navigation:auto}` (MPA; cross-doc **limited**) | next-view-transitions (<1 KB) | Framer `AnimatePresence` | <1 KB vs. motion (doc 08 §5, doc 10 §10.2) | Em App Router: View Transitions; sempre com fallback e reduced-motion |
| Carrossel | `overflow-x:auto` + `scroll-snap` | **Embla** core 7,6 KB | Swiper (não medido) | 0 vs 7,6 KB (doc 11 §6) | Snap CSS se simples; Embla para loop/drag/autoplay; autoplay com pausa |
| Tema claro/escuro | `color-scheme` + variáveis + script inline | next-themes [NÃO CONFIRMADO peso] | - | ~0,3 KB próprio | Próprio (guia 21) |
| Ícones | SVG inline/sprite | `lucide-react` com import por ícone | fonte de ícones | SVG ~0,3-1 KB cada [est.] | Importar ícone a ícone; nunca o pacote inteiro (doc 02: site estudado A usa lucide em chunks por ícone, doc 06 §1) |
| Animações simples (fade/slide/scale) | `element.animate()` / WAAPI | **motion/mini** 3,3 KB | motion híbrido 20,4 KB | 0 / 3,3 / 20,4 KB (doc 11 §10) | `mini` para compositor; híbrido só com spring/gestos |
| Listas dinâmicas | CSS transitions | auto-animate 3,1 KB | - | doc 11 §10 | Cuidado com CLS |
| Vídeo YouTube | `loading="lazy"` no iframe | lite-youtube-embed 1,5 KB | iframe (~500 KB+) | doc 11 §13 | Facade sempre |
| Interatividade HTML-first | `<details>`, `popover`, `dialog` | htmx 16,8 KB / Alpine 19,9 KB | React 68,9 KB | doc 11 §0 | Alpine/htmx só sem bundler e com backend HTML |
| Framework de UI | HTML + ilhas | Preact 4,6 / Solid 4,3 KB | React 68,9 KB | doc 11 §0, §9 | Marketing: Astro/HTML/Preact economiza ~64 KB |

**Importar só o que usa (código)**
```tsx
// Motion com LazyMotion: de ~35 KB para ~5-15 KB (doc 08 §3). 'm' no lugar de 'motion'.
'use client';
import { LazyMotion, domAnimation, m, MotionConfig } from 'motion/react';
export function Reveal({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <m.div initial={false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .3 }}
               style={{ opacity: 0, y: 24 }} transition={{ duration: .8, ease: [.16, 1, .3, 1] }}>{children}</m.div>
      </LazyMotion>
    </MotionConfig>);
}
```
(`initial={false}` e estilo base visível evitam conteúdo invisível sem JS: ver guia 24; `opacity:0` no `style` reintroduz esse risco, então prefira estado final no CSS e `initial` só quando o conteúdo não for crítico.)
```js
// motion/mini (WAAPI puro, 3,3 KB): fade-slide no compositor
import { animate } from 'motion/mini';
animate('.card', { opacity: [0, 1], transform: ['translateY(20px)', 'none'] }, { duration: .5, ease: 'easeOut' });
// nativo, 0 KB:
el.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
```
**Lazy por viewport (HTML puro, equivalente a `client:visible`, ~0,3 KB; doc 11 §14)**
```html
<section data-island="/js/globe.js" style="min-height:420px"> <!-- reserva altura: sem CLS -->
<script type="module">
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target);
  import(e.target.dataset.island).then(m => m.default(e.target)); }), { rootMargin: '200px' });
document.querySelectorAll('[data-island]').forEach(el => io.observe(el));
</script>
```
**Next.js**: `const Globe = dynamic(() => import('./Globe'), { ssr: false, loading: () => <div className="globe-ph" /> })` dentro de um Client Component (em Next 15, `ssr:false` só vale em Client Component), e monte-o por IntersectionObserver para não baixar acima da dobra. **Astro**: `<Globe client:visible={{rootMargin:'200px'}} />`. **Vite**: `React.lazy(() => import(...))` + `Suspense` com fallback de altura fixa (o site estudado A usa `min-h-[200px]`, doc 07 §3.7). **Lenis (Next)**: `"use client"` wrapper com `<ReactLenis root>` (instancia em `useEffect`, doc 08 §1); CSS `lenis.css` obrigatório.

## Parâmetros recomendados
- Orçamento de animação: <= 30 KB gz no total, carregado após idle, dentro de JS <= 90 KB (doc 11 §C).
- `rootMargin` de lazy: 200 px (Astro/IO, doc 11 §4) até 2200 px para seções pesadas e já com fallback estático (site estudado A, doc 12 §3).
- cobe: FPS 24 mobile/30 desktop, `mapSamples` 12000 desktop/9000 mobile, DPR <= 2 (doc 12 §2).
- Lenis: `lerp` 0,1, `duration` 1,2, `touchMultiplier` 2, `syncTouch:false` (doc 06 §2).

## Acessibilidade e reduced-motion
- Camadas: Lenis (`respectReducedMotion` padrão true), `MotionConfig reducedMotion="user"`, `@media (prefers-reduced-motion)` no CSS, frame estático nos canvas/globo (doc 08 §"Resumo").
- Fundos decorativos `aria-hidden`; informação do globo em texto real. Marcadores DOM do cobe v2 permitem links reais (doc 08 §2).
- Texto dividido por palavra/letra: `aria-label` no pai.
- Carrossel: `role="region" aria-roledescription="carousel"`, botões reais, sem autoplay se reduced-motion (doc 11 §6).

## Performance
- Ordem de custo (gz): React 68,9 >> motion híbrido 20,4 ≈ Alpine 19,9 > htmx 16,8 > Embla 7,6 > Preact 4,6 ≈ Solid 4,3 ≈ Lenis 3-4 ≈ cobe 4,9 > motion/mini 3,3 ≈ web-vitals 3,1 ≈ auto-animate 3,1 > quicklink 2,5 > instant.page 1,7 (doc 11 §0, doc 08).
- Site estudado A na prática (doc 06): `vendor-motion` 83 KB gz (provável import completo, doc 08 §3), `vendor-markdown` 196 KB gz só para o chat: candidato a lazy real.
- Quando já há React, o custo marginal de Motion/Embla é só o da lib; sem React, evite trazê-lo para uma landing (Astro/Preact).

## Armadilhas
- Import de pacote inteiro (`import * as`, Open Props completo ~10 KB gz, ícones); tree-shaking falha com CJS.
- Libs que acessam `window` no import quebram o SSR: Lenis chama `matchMedia` no construtor (doc 08 §1); instancie em `useEffect`.
- Lib "leve" que puxa peer pesado (React Bits usa GSAP/three/ogl, doc 08 §4); licença do GSAP/plugins. Corrigido em 2026-10-23: no React Bits atual, 154 de 218 componentes não usam lib externa, GSAP aparece em 18, ogl em 10 e three em 6; o DotGrid não usa mais GSAP. O GSAP é grátis inclusive para uso comercial e com plugins ("Standard No Charge", não open source), e o React Bits é MIT + Commons Clause (doc 16 §2).
- Motion `initial={{opacity:0}}` renderiza `opacity:0` no HTML do servidor: sem JS, conteúdo invisível (doc 08 §3).
- Polyfill de `scroll-timeline` é lento e pesado: evite (doc 08 §6).
- Partytown é beta e quebra alguns terceiros (doc 11 §3). Carregar lib "em idle" mas apontar `rootMargin` enorme baixa tudo cedo (site estudado A baixou chunks de seção ~3 s após o load, doc 06 §1).
- Preact/compat com libs que tocam internals do React (Radix, Framer) pode falhar (doc 11 §9).

## Como validar/medir
- `npx vite-bundle-visualizer`/`@next/bundle-analyzer`/`size-limit --why` para ver o peso real; DevTools Coverage para JS não usado.
- Comparar build com e sem a lib: Lighthouse TBT/LCP e tamanho (guia 26).
- Network: o chunk da lib não deve baixar acima da dobra se for lazy; com reduced-motion emulado, a lib de animação não deve nem carregar (ideal).
- Teste sem JS e com reduced-motion.

## Checklist
- [ ] Antes de instalar: nativo faz? 80 linhas próprias fazem?
- [ ] Custo em KB gz anotado no PR e dentro do orçamento (guia 26).
- [ ] Imports nomeados/por ícone; `LazyMotion`/`motion/mini` no lugar do pacote cheio.
- [ ] Efeito pesado lazy (IO/idle), `ssr:false` quando depende de `window`/WebGL, altura reservada.
- [ ] Pausa fora do viewport e aba oculta; DPR limitado; reduced-motion respeitado.
- [ ] Conteúdo visível sem JS (estado inicial não esconde).
- [ ] Fallback estático/CSS para cada efeito.
- [ ] Nenhum terceiro novo sem consentimento/idle.

## Estudos de caso
- **Web Star** (docs 02, 06, 07, 12): Lenis próprio no bundle (31 menções, `autoRaf:false` + rAF manual), Motion completo (`vendor-motion` 83 KB gz) para reveals/scroll, cobe lazy (~5 KB + wrapper ~20 KB min), canvas de pontos próprio, `vendor-markdown` 196 KB gz carregado só pelo chat, `DeferredBrickSystems` com outline estático até `rootMargin 2200px`. Sem GSAP/Three (busca textual).
- **Sintetica** (doc 01): zero libs de UI/animação (só `next`, `react`, `nodemailer`); 1 IntersectionObserver global para `.reveal`; CSS para marquee/cursor. First Load ~103-112 kB (doc original).

## Fontes
Docs: 01, 02, 03 (o que vale adotar), 04, 06 §1/§2, 07 §3, 08 (tabela final), 10 §9/§10.2, 11 §0/§3/§4/§6/§9/§10/§14/§C, 12 §2-§3.
Repos: `05_terceiros/repos_ref/lenis`, `05_terceiros/repos_ref/cobe`, `05_terceiros/repos_ref/motion`, `05_terceiros/repos_ref/react-bits`, `05_terceiros/repos_ref/embla-carousel`, `05_terceiros/repos_ref/auto-animate`, `05_terceiros/repos_ref/next-view-transitions`.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Animação e transição](../design/conceitos/18-animacao-e-transicao.md) — Design gráfico
- [Resposta à interação (INP) e desempenho percebido](../design/conceitos/35-resposta-a-interacao.md) — Qualidade e performance de front-end
- [Fronteira cliente/servidor e modo de renderização](../design/conceitos/37-fronteira-cliente-servidor.md) — Qualidade e performance de front-end
- [Sistema de design: do brandbook aos tokens](../design/conceitos/46-sistema-de-design.md) — Branding
<!-- indice:fim -->
