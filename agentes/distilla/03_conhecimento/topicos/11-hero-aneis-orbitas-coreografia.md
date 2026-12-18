# Hero em camadas: anéis SVG, órbitas, glow e wordmark desenhado

**Resumo em 3 linhas**
- O hero é montado em camadas absolutas (glow radial, anéis SVG, órbitas com nós, conteúdo) que entram em cascata por `transition-delay`, disparadas por uma única classe (`is-ready`).
- Todo o movimento é CSS (`transform`/`opacity`/`stroke-dashoffset`); o JS só liga/desliga duas classes (`is-ready`, `is-static`).
- Em telas pequenas e em reduced-motion a decoração some ou vai direto ao estado final.

**Quando usar / quando NÃO usar**
- Usar: hero de marca (site institucional, SaaS, estúdio) onde a primeira dobra precisa de "assinatura" visual sem imagem pesada.
- NÃO usar: páginas de conversão onde o LCP é o texto e cada ms importa, ou onde a decoração competiria com o formulário; evite órbitas com muitos nós clicáveis em mobile (alvo de toque, ver 16).

## Como funciona (princípio)
1. Estado inicial = escondido/deslocado (`opacity:0; transform:translateY(-100%)` ou `rotate(80deg)`), declarado no CSS (não inline).
2. Um wrapper recebe `.is-ready` ~120 ms após montar (ou na hora, em reduced-motion). Cada camada tem `transition` com `delay` próprio, criando a coreografia (ver 07 §2.2, §3.4).
3. Wordmark: SVG com `pathLength="1"`, `stroke-dasharray:1; stroke-dashoffset:1` e `@keyframes` que leva a `0`, com `animation-delay` escalonado por traço.
4. Nós orbitais posicionados em % sobre um container `aspect-ratio:1` (`left = 50 + 50cosθ %`, `top = 50 − 50sinθ %`) escalam com o container.

## Receita genérica
```html
<section class="hero">
  <div class="hero-backdrop" id="heroBackdrop" aria-hidden="true">
    <div class="hero-glow"></div>
    <div class="hero-rings">
      <svg class="hero-ring hero-ring--lg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49.6"/></svg>
      <svg class="hero-ring hero-ring--md" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49.6"/></svg>
      <svg class="hero-ring hero-ring--sm" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49.6"/></svg>
    </div>
  </div>
  <div class="hero-orbs" id="heroOrbs"><!-- decorativo mas com links reais: sem aria-hidden no <a> -->
    <div class="hero-orbit hero-orbit--l">
      <a class="hero-node" style="left:1.1%;top:60.4%" href="/servico-a" aria-label="Serviço A"><span class="hero-node__icon"></span></a>
    </div>
    <div class="hero-orbit hero-orbit--r">
      <a class="hero-node" style="left:98.9%;top:60.4%" href="/servico-b" aria-label="Serviço B"><span class="hero-node__icon"></span></a>
    </div>
  </div>
  <div class="hero-content">
    <svg class="hero-wordmark" viewBox="0 0 400 80" role="img" aria-label="Nome da Marca">
      <!-- 1 path por letra; pathLength=1 normaliza o comprimento -->
      <path class="wm-stroke" pathLength="1" style="--d:0s"    d="M5 70 L25 10 L45 70"/>
      <path class="wm-stroke" pathLength="1" style="--d:.12s"  d="M60 70 V10 H95 V40 H60"/>
    </svg>
    <h1>Título principal</h1>
  </div>
</section>
```
```css
:root { --brand: 220 90% 56%; --ease-fluid: cubic-bezier(.16,1,.3,1); }
.hero { position:relative; min-height:100svh; overflow:hidden; isolation:isolate; }
.hero-backdrop, .hero-orbs { position:absolute; inset:0; pointer-events:none; }
.hero-orbs { z-index:20; }
.hero-rings, .hero-orbs {           /* mesma caixa quadrada para anéis e órbitas */
  position:absolute; left:50%; bottom:11%; translate:-50% 0;
  width:min(1100px,142vmin,72vw); aspect-ratio:1; inset-inline:auto; top:auto; }

/* glow radial */
.hero-glow { position:absolute; inset:0; opacity:0; transition:opacity 1.2s ease .36s;
  background:radial-gradient(closest-side at 50% 32%, hsl(var(--brand)/.16) 18%, hsl(var(--brand)/0)); }

/* anéis: entram de cima, escalonados */
.hero-ring { position:absolute; left:50%; top:50%; translate:-50% -50%; aspect-ratio:1;
  opacity:0; transform:translateY(-100%);
  transition:transform 1.15s var(--ease-fluid), opacity .9s var(--ease-fluid); }
.hero-ring circle { fill:none; stroke:hsl(0 0% 100%/.1); stroke-width:.085; vector-effect:non-scaling-stroke; }
.hero-ring--lg{width:100%; transition-delay:.14s} .hero-ring--md{width:72%; transition-delay:.23s} .hero-ring--sm{width:44%; transition-delay:.32s}

/* órbitas: começam giradas e assentam */
.hero-orbit { position:absolute; inset:0; transition:transform 2s var(--ease-fluid) 1.3s; }
.hero-orbit--l{transform:rotate(80deg)} .hero-orbit--r{transform:rotate(-80deg)}
.hero-node { position:absolute; translate:-50% -50%; pointer-events:auto; }
.hero-node__icon { display:block; width:56px; height:56px; border-radius:999px; opacity:0;
  background:hsl(var(--brand)); transition:opacity .9s var(--ease-fluid) .9s, transform .3s var(--ease-fluid); }
.hero-node:hover .hero-node__icon, .hero-node:focus-visible .hero-node__icon { transform:scale(1.08); }
.hero-node:focus-visible { outline:2px solid hsl(var(--brand)); outline-offset:4px; }

/* wordmark desenhado */
.wm-stroke { fill:none; stroke:currentColor; stroke-width:2; stroke-dasharray:1; stroke-dashoffset:1;
  animation:wm-draw .76s cubic-bezier(.62,.02,.3,1) forwards; animation-delay:var(--d,0s); }
@keyframes wm-draw { to { stroke-dashoffset:0; } }

/* gatilho único */
.is-ready .hero-glow, .hero-glow.is-ready { opacity:1; }
.is-ready .hero-ring { opacity:1; transform:none; }
.is-ready .hero-orbit { transform:rotate(0); }
.is-ready .hero-node__icon { opacity:1; }

/* estado estático: tudo no final, sem transição */
.is-static .hero-glow, .is-static .hero-ring, .is-static .hero-orbit, .is-static .hero-node__icon
  { transition:none; opacity:1; transform:none; }
.is-static .wm-stroke, .wm-stroke.is-static { animation:none; stroke-dashoffset:0; }

/* esconder decoração onde não cabe */
@media (max-width:1199px){ .hero-orbs{display:none} }
@media (max-width:700px){ .hero-ring{transform:scale(.94)} .is-ready .hero-ring{transform:scale(1)} }
@media (prefers-reduced-motion:reduce){
  .hero *{transition-duration:1ms!important; transition-delay:0ms!important}
  .wm-stroke{animation:none; stroke-dashoffset:0}
}
```
```js
// HTML puro / Astro / Vite: 120 ms depois do load liga is-ready; reduced => estático imediato
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const els = document.querySelectorAll('#heroBackdrop, #heroOrbs');
if (reduce) els.forEach(e => e.classList.add('is-static', 'is-ready'));
else setTimeout(() => els.forEach(e => e.classList.add('is-ready')), 120);
```
React/Next (client component): `const reduced = useReducedMotion(); const [ready,setReady]=useState(false); useEffect(()=>{ if(reduced){setReady(true);return} const t=setTimeout(()=>setReady(true),120); return ()=>clearTimeout(t)},[reduced]); className={\`hero-backdrop\${ready?' is-ready':''}\${reduced?' is-static':''}\`}`. Sem Motion: troque por o `matchMedia` acima dentro do `useEffect`.

## Parâmetros recomendados (valores medidos no site estudado A, ver 07 §2.2/§3.4)
- `is-ready` após **120 ms**; easing `cubic-bezier(.16,1,.3,1)`.
- Anéis: 100/72/44 % de largura, delays **.14/.23/.32 s**, transform **1.15 s**, opacity **.9 s**, stroke ~.085.
- Órbitas: ±**80deg** → 0 em **2 s**, delay **1.3 s**; ícones 56 px, opacity .9 s + delay .9 s; rótulos delay 1.8 s.
- Glow: `radial-gradient(closest-side at 50% 32%, brand/.16 → 0)`, fade 1.2 s + .36 s.
- Wordmark: 20 traços, `.76 s` cada, delays 0 → 1.44 s (término ≈ 2.2 s).
- Caixa decorativa: `min(1100px,142vmin,72vw)`; ≤900px `min(860px,168vmin)`.
- Breakpoints: ≤1199px esconde órbitas; ≤700px anéis `scale(.94)→1`.

## Acessibilidade e reduced-motion
- Backdrop/anéis/glow `aria-hidden="true"`; wordmark SVG informativo com `role="img"` + `aria-label`.
- Nós que são links precisam de `aria-label`, `:focus-visible` e alvo ≥44 px.
- Reduced: `is-static` (estado final, `transition:none`) e `animation:none; stroke-dashoffset:0`. Mantenha opacidade visível; não deixe o conteúdo em `opacity:0` esperando JS (ver 15).
- Não esconder a informação só nas órbitas: os mesmos links devem existir no HTML/nav (nós somem <1200px).

## Performance
- Custo JS ≈ 0 KB (2 classes). Só `transform`/`opacity` animam (compositor). `stroke-dashoffset` repinta o SVG, mas é leve para ~20 paths.
- `vector-effect:non-scaling-stroke` evita redesenho ao escalar. `will-change` apenas durante a entrada.
- Orbitas com `filter:blur` ou sombras grandes custam raster; mantenha sombras simples.

## Armadilhas
- `display:none` por breakpoint não impede download de imagens de ícones: use SVG inline/CSS.
- O ocultamento das órbitas no mobile no site estudado A vem de `max-width:1199px` (07 §2.2); o 06 não achou a regra e inferiu outra: confirme no seu CSS.
- Se o estado inicial fica só no JS/inline, o hero fica invisível sem JS: coloque o estado inicial no CSS e use classe `js` no `<html>` se necessário.
- `translate`/`rotate` individuais (propriedades CSS modernas) e `transform` na mesma camada se sobrescrevem: padronize um só.
- Anéis com `transform` criam containing block para `position:fixed` filhos: não ponha nav fixa dentro.

## Como validar/medir
- DevTools > Rendering > "Paint flashing" e Performance: só Composite durante a entrada.
- Teste com `prefers-reduced-motion` emulado (Rendering) e com JS desligado.
- Redimensione 1440/1199/900/700/375 e confirme o que some. Lighthouse: sem `non-composited-animations` relevantes.

## Checklist
- [ ] Estado inicial no CSS, gatilho único `is-ready`.
- [ ] `is-static` cobre reduced-motion (estado final, sem transição).
- [ ] Decoração `aria-hidden`; links reais com `aria-label` e foco visível.
- [ ] Órbitas escondidas onde não cabem; nav/CTAs cobrem os mesmos destinos.
- [ ] Apenas `transform`/`opacity`/`stroke-dashoffset` animados.
- [ ] Wordmark com `pathLength="1"` e `role="img"`.
- [ ] Testado em 5 larguras e com JS desligado.

## Estudos de caso
- **Web Star** (07 §1.2-A, §2.2, §3.4; 06 §3): exatamente esta estrutura (`.hero-backdrop`, `.hero-ring--lg/md/sm`, `.hero-orbit--l/r`, `.hero-node`, `is-ready` 120 ms, `is-static` com reduced). Nós só ≥1200px; 4 nós com ângulos 192/215/325/348.
- **Sintetica** (01, 09): hero com `.line-wrapper > .reveal-line` e IntersectionObserver global, sem anéis/órbitas; `.reveal` fica `opacity:0` até o JS rodar (dívida registrada em 09).

## Fontes
02 §3; 03; 04 §9; 06 §3; 07 §1.2, §2.2, §3.4; 09.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Elementos de forma: ponto, linha, plano](../design/conceitos/01-elementos-de-forma.md) — Design gráfico
- [Ênfase e ponto focal](../design/conceitos/08-enfase-e-ponto-focal.md) — Design gráfico
- [Movimento (direção do olhar)](../design/conceitos/09-movimento.md) — Design gráfico
- [Equilíbrio, simetria e assimetria](../design/conceitos/13-equilibrio.md) — Design gráfico
- [Primeira dobra e herói](../design/conceitos/19-primeira-dobra-e-heroi.md) — Layout e composição de página
<!-- indice:fim -->
