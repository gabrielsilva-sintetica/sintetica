# Globo WebGL leve (cobe)

**Resumo em 3 linhas**
- `cobe` desenha um globo de pontos em WebGL com ~4,9 KB gzip, sem three.js; quem anima é você (rAF incrementando `phi`).
- Para produção: carregar só quando visível (IntersectionObserver), limitar FPS/amostras no mobile, pausar com a aba oculta e mostrar frame estático em reduced-motion.
- O canvas é decorativo (`aria-hidden`): a informação (países/números) precisa existir como texto real.

**Quando usar / quando NÃO usar**
- Usar: seção "alcance global / clientes em N países" onde o globo comunica algo. Barato e de alto impacto (03).
- NÃO usar: se não há narrativa global, em hero acima da dobra (LCP), ou em páginas que precisam rodar em GPUs muito fracas. Alternativa: imagem/SVG estático.

## Como funciona (princípio)
`createGlobe(canvas, opts)` retorna `{ update(state), destroy() }`. Fallback interno: tenta `webgl2`, depois `webgl`, senão devolve funções vazias (08 §2). Opções reais (tipos de `05_terceiros/repos_ref/cobe/src/index.d.ts`): `width, height, devicePixelRatio, phi, theta, dark, diffuse, mapSamples, mapBrightness, mapBaseBrightness, baseColor, markerColor, glowColor, markers[{location:[lat,lng], size, color?, id?}], arcs[{from,to,color?,id?}], arcColor, arcWidth, arcHeight, markerElevation, opacity, scale, offset, context`. Arcos/`markerElevation` são novidades da v2.

## Receita genérica
```html
<figure class="globe" role="img" aria-label="Globo interativo com a presença em 8 países: Brasil, Portugal, Espanha...">
  <canvas id="globe" width="600" height="600" aria-hidden="true"></canvas>
</figure>
<ul class="globe-list"><!-- equivalente textual, visível ou .sr-only -->
  <li>Brasil</li><li>Portugal</li><li>Espanha</li>
</ul>
```
```css
.globe { width:clamp(20rem,46vw,42rem); aspect-ratio:1; margin:auto; }   /* reserva espaço: sem CLS */
.globe canvas { width:100%; height:100%; border-radius:50%; cursor:grab; touch-action:pan-y; /* scroll vertical livre no touch */
  opacity:0; transition:opacity 1.2s ease; }
.globe canvas.is-on { opacity:1; }
.globe canvas:active { cursor:grabbing; }
```
```js
// globe.js — carregado por import() só quando a seção entra (IO com margem)
import createGlobe from 'cobe';

export default function init(canvas) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 700px)').matches;
  const size = canvas.clientWidth;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let phi = -0.35, theta = 0.34, vPhi = 0, vTheta = 0, dragging = false, lastX = 0, lastY = 0;
  let visible = true, last = 0;
  const frameMs = 1000 / (mobile ? 24 : 30);           // limite de FPS

  const globe = createGlobe(canvas, {
    width: size * dpr, height: size * dpr, devicePixelRatio: dpr,
    phi, theta, dark: 1, diffuse: 1.4,
    mapSamples: mobile ? 9000 : 12000,                 // menos pontos no mobile
    mapBrightness: 5.4,
    baseColor: [.1, .09, .08], markerColor: [.96, .47, .11], glowColor: [.16, .05, .01],
    markers: [{ location: [-8.05, -34.88], size: .04 }, { location: [38.7, -9.14], size: .03 }],
    arcs: [{ from: [-8.05, -34.88], to: [38.7, -9.14] }], arcColor: [.96, .47, .11], arcWidth: .26, arcHeight: .17,
  });
  canvas.classList.add('is-on');

  function frame(now) {
    if (!visible || document.hidden) return;           // pausa: loop não reagenda
    requestAnimationFrame(frame);
    if (now - last < frameMs) return; last = now;
    if (!dragging) { vPhi *= .95; vTheta *= .95; phi += .00065 * 16 + vPhi; }  // giro + inércia
    theta = Math.max(-.4, Math.min(.4, theta + vTheta));
    globe.update({ phi, theta });
  }
  if (reduce) { globe.update({ phi, theta }); }        // 1 frame estático, sem rAF, sem drag
  else {
    requestAnimationFrame(frame);
    canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (!dragging) return;
      vPhi = (e.clientX - lastX) / 300; vTheta = (e.clientY - lastY) / 1000; phi += vPhi; lastX = e.clientX; lastY = e.clientY; });
    ['pointerup','pointercancel'].forEach(t => canvas.addEventListener(t, () => dragging = false));
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(frame); }).observe(canvas);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(frame); });
    canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  }
  return () => globe.destroy();
}
```
Lazy por IO (HTML puro/Astro/Vite): observar a seção com `rootMargin:'300px'` e fazer `import('./globe.js').then(m => m.default(canvas))` uma única vez (ver 17). Se o import falhar/WebGL ausente, o `<figure>` mantém uma `<img>` estática como fallback.
**React/Next:** componente `'use client'`; `useEffect(() => { const destroy = init(ref.current); return destroy }, [])`; importar o componente com `next/dynamic({ ssr:false })` dentro de um client component, ou montá-lo só após `useInView`.

## Parâmetros recomendados (cobe-globe do site estudado A, 12 §2)
`dark:1, mapBrightness:5.4, markerSize:.019, markerElevation:.009, arcWidth:.26, arcHeight:.17, speed:.00065, theta:.34, initialPhi:-.35, diffuse:1.42, mapSamples:12000` (desktop) / **9000 no mobile**; FPS **30 desktop / 24 mobile**; drag `phi = dx/300`, `theta = dy/1000`, decaimento `.95^t`, `theta ∈ [-.4,.4]`; DPR ≤ 2; `opacity` de entrada 1.2 s. Tamanho desktop `clamp(32rem,46vw,42rem)`; mobile `min(112vw,26rem)` abaixo do texto.

## Acessibilidade e reduced-motion
- Canvas `aria-hidden="true"`; wrapper com `role="img"` + `aria-label` descrevendo o conteúdo e/ou lista textual (os 8 países foram listados como texto no site estudado A, 07 §1.2-C).
- Reduced: sem rAF, um único `update()`; sem arrasto automático; mantenha só interação por clique se houver.
- Marcadores/rótulos como elementos DOM (anchor positioning no site estudado A) devem ser links reais ou texto, com foco visível. `touch-action:pan-y` mantém scroll vertical no mobile.

## Performance
- ~4,9 KB gz (medido, 08 §2); wrapper próprio ~20 KB min (12 §2). Custo real é GPU: limite FPS, `mapSamples`, DPR.
- Um WebGL context por página é o ideal; `destroy()` libera textura/buffer/programa.

## Armadilhas
- `toDataURL()` de canvas WebGL sai vazio sem `preserveDrawingBuffer`: não dá para "printar" o frame (06 §2).
- Esquecer `destroy()` em SPA vaza contexto GL (limite ~16 contextos).
- Rotação 3,4× mais rápida no hemisfério sem países (12 §2) é um refinamento opcional; não confirmado como necessário.
- Canvas sem tamanho no markup gera CLS: use `aspect-ratio`.
- Não prove a rotação só por screenshot; teste por `phi` mudando.

## Como validar/medir
- Chrome DevTools > Performance: rAF ≤ 30 fps no mobile emulado; GPU memory no Task Manager do Chrome.
- Aba oculta/rolar para fora: confirmar que o rAF para (Performance > Frames vazio).
- Emular `prefers-reduced-motion`; bloquear WebGL (flags) e ver o fallback; Lighthouse sem long tasks no load.

## Checklist
- [ ] Import dinâmico só quando a seção está a ~300px da viewport.
- [ ] Tamanho reservado (`aspect-ratio`), sem CLS.
- [ ] FPS e `mapSamples` menores no mobile; DPR ≤ 2.
- [ ] Pausa por IO e `visibilitychange`; `destroy()` no cleanup.
- [ ] `aria-hidden` no canvas + texto equivalente.
- [ ] Reduced-motion = frame estático; fallback sem WebGL.
- [ ] `touch-action:pan-y`.

## Estudos de caso
- **Web Star** (07 §3.7, 12 §2, 06 §2): seção lazy `JourneyGlobeSection` + `cobe-globe`; 8 cidades, arcos da sede, drag com inércia, 24/30 FPS, 9000 amostras no mobile, canvas `cursor:grab; touch-action:pan-y; opacity 0→1 em 1.2s`, wrapper `role="img"`. Carrega sem rolar (~3 s pós-load, 06 §1): é lazy de componente, não por scroll.
- **Sintetica:** não tem globo (03).

## Fontes
08 §2; 12 §2–§3, §6; 07 §3.7; 06 §2; 03; `05_terceiros/repos_ref/cobe/src/index.d.ts`, `index.js`.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Elementos de forma: ponto, linha, plano](../design/conceitos/01-elementos-de-forma.md) — Design gráfico
- [Animação e transição](../design/conceitos/18-animacao-e-transicao.md) — Design gráfico
<!-- indice:fim -->
