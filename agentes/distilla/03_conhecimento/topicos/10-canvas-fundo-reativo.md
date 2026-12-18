# Canvas de fundo reativo: campo de pontos que reage ao cursor

**Resumo em 3 linhas**
1. Grade de pontos num `<canvas>` 2D: cada ponto tem posição âncora e posição atual; perto do cursor é empurrado e volta com mola. Um único `fill()` por frame.
2. Custo ≈ 1–2 KB de JS próprio (contra ~45 KB gz do tsparticles slim) se respeitar o ciclo de vida: DPR ≤ 2, rAF só com o hero visível e a aba ativa, ponteiro só em `hover:hover`, frame estático em reduced-motion.
3. É decoração (`aria-hidden`): nada essencial pode depender dele; sem JS/reduced-motion cai num `radial-gradient` ou num frame estático.

## Quando usar / quando NÃO usar
- Use em hero de marca onde um fundo "vivo" reforça a identidade e há CPU de sobra.
- Não use em páginas de conversão críticas em celular fraco (sem mouse não há interação mesmo), nem como único elemento de significado.
- Se não precisar de reação ao mouse, um `radial-gradient` repetido com máscara custa 0 JS (10 §11 da tabela de repositórios).

## Como funciona (princípio)
- Grade: passo `dotRadius + spacing` (site estudado A: 2 + 20 = 22 px, ponto desenhado com raio `dotRadius/2` = 1 px), centralizada pelo resto da divisão (07 §3.3).
- Empurrão: para cada ponto a `d < R` do cursor, `deslocamento = (1 - d/R)² × força × velocidade`, na direção oposta ao cursor; posição atual segue o alvo com `x += (alvo - x) * k` (k ≈ .15 perto, .1 no retorno).
- A velocidade do mouse modula o efeito (parado → pontos voltam). Site estudado A mede por `setInterval` de 20 ms; abaixo uso o deslocamento por frame (mesma ideia, sem timer).
- Ciclo de vida: rAF só se `IntersectionObserver` diz visível E `!document.hidden`; para sozinho quando tudo assentou (otimização minha, além do site estudado A).

## Receita genérica
```html
<section class="hero">
  <canvas class="dot-field" aria-hidden="true"></canvas>
  <div class="hero__content"><h1>…</h1></div>
</section>
```
```css
.hero { position: relative; overflow: hidden; min-height: 100svh; }
.dot-field { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;
  color: hsl(var(--fg, 0 0% 100%) / .22);                    /* a cor dos pontos vem do CSS (segue o tema) */
  -webkit-mask-image: radial-gradient(ellipse 66% 58% at 50% 30%, #000 12%, transparent 74%);
          mask-image: radial-gradient(ellipse 66% 58% at 50% 30%, #000 12%, transparent 74%);
  opacity: 0; transition: opacity 1s cubic-bezier(.16,1,.3,1); }
.dot-field.is-ready { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .dot-field { transition: none; } }
/* fallback sem JS (ou se preferir sem canvas): grade estática em CSS */
html:not(.js) .dot-field { display: none; }
html:not(.js) .hero { background: radial-gradient(hsl(var(--fg, 0 0% 100%) / .22) 1px, transparent 1px) 0 0 / 22px 22px; }
```
```js
// dotField.js — vanilla; devolve destroy()
export function initDotField(canvas, options = {}) {
  const o = { dotRadius: 2, spacing: 20, cursorRadius: 460, strength: 58, maxDpr: 2, resizeDebounce: 100, ...options };
  const ctx = canvas.getContext('2d'); if (!ctx) return () => {};
  const host = options.host || canvas.parentElement, TAU = Math.PI * 2;
  const reduceMq = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;   // sem mouse: sem listener
  let dots = [], w = 0, h = 0, raf = 0, inView = false, visible = !document.hidden, reduce = reduceMq.matches;
  let mx = -1e4, my = -1e4, moved = 0, lx = null, ly = null, S = 0, color = 'rgba(255,255,255,.22)', rt = 0;

  const readColor = () => { color = getComputedStyle(canvas).color; };

  function build() {                                          // (re)cria a grade; chamado no init e no resize
    const r = canvas.getBoundingClientRect(); w = r.width; h = r.height; if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, o.maxDpr);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);   // bitmap em px reais
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);                                    // desenha em px CSS
    const step = o.dotRadius + o.spacing;
    const cols = Math.max(1, Math.floor(w / step)), rows = Math.max(1, Math.floor(h / step));
    const ox = (w - (cols - 1) * step) / 2, oy = (h - (rows - 1) * step) / 2;  // centraliza
    dots = [];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const ax = ox + i * step, ay = oy + j * step; dots.push({ ax, ay, x: ax, y: ay });  // âncora + atual
    }
  }

  function draw() {                                           // retorna true se algum ponto ainda está em movimento
    const R = o.cursorRadius, R2 = R * R, r = o.dotRadius / 2; let busy = false;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = color; ctx.beginPath();        // UM path para todos os pontos
    for (const d of dots) {
      let tx = d.ax, ty = d.ay, k = 0.1;                                       // alvo = âncora, mola de retorno
      if (S > 0.001) {
        const dx = d.ax - mx, dy = d.ay - my, d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0) {
          const dist = Math.sqrt(d2), f = 1 - dist / R, push = f * f * o.strength * S;   // curva quadrática
          tx += (dx / dist) * push; ty += (dy / dist) * push; k = 0.15;                  // afasta do cursor
        }
      }
      d.x += (tx - d.x) * k; d.y += (ty - d.y) * k;
      if (Math.abs(tx - d.x) > 0.05 || Math.abs(ty - d.y) > 0.05) busy = true;
      ctx.moveTo(d.x + r, d.y); ctx.arc(d.x, d.y, r, 0, TAU);                  // sem save/restore por ponto
    }
    ctx.fill(); return busy;
  }

  const canRun = () => inView && visible && !reduce;
  const schedule = () => { if (!raf && canRun()) raf = requestAnimationFrame(frame); };
  const cancel = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  function frame() {
    raf = 0;
    S += (Math.min(moved / 6, 1) - S) * 0.06; moved = 0; if (S < 0.001) S = 0;  // velocidade suavizada (0..1)
    if (draw() || S > 0) schedule();                                             // para quando assentou
  }

  function onMove(e) {
    if (reduce) return;
    const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
    if (lx !== null) moved += Math.hypot(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; schedule();
  }
  const onLeave = () => { mx = my = -1e4; lx = ly = null; };

  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView ? schedule() : cancel(); }, { threshold: 0 });
  const onVis = () => { visible = !document.hidden; visible ? schedule() : cancel(); };
  const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { build(); draw(); }, o.resizeDebounce); });
  const mo = new MutationObserver(() => { readColor(); draw(); });             // troca de tema recolore
  const onReduce = e => { reduce = e.matches; if (reduce) { cancel(); S = 0; build(); draw(); } else schedule(); };

  readColor(); build(); draw();                                                 // 1º frame estático (também p/ reduced-motion)
  io.observe(canvas); ro.observe(canvas); document.addEventListener('visibilitychange', onVis);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  reduceMq.addEventListener('change', onReduce);
  if (fine) { host.addEventListener('pointermove', onMove, { passive: true }); host.addEventListener('pointerleave', onLeave); }
  setTimeout(() => canvas.classList.add('is-ready'), 120);                      // fade-in (site estudado A: is-ready em 120 ms)

  return () => { cancel(); clearTimeout(rt); io.disconnect(); ro.disconnect(); mo.disconnect();
    document.removeEventListener('visibilitychange', onVis); reduceMq.removeEventListener('change', onReduce);
    host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave); };
}
// uso: const destroy = initDotField(document.querySelector('.dot-field'));
```
### React / Next (Client Component)
```tsx
'use client';
import { useEffect, useRef } from 'react';
import { initDotField } from '@/lib/dotField';
export function DotField({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = ref.current; return c ? initDotField(c) : undefined; }, []);   // cleanup = destroy()
  return <canvas ref={ref} className={`dot-field ${className}`} aria-hidden="true" />;
}
```
O hero pode continuar Server Component e só importar `<DotField/>`. Astro: `<canvas>` + `<script>` ou ilha `client:visible`. Se o canvas ficar abaixo da dobra, carregue o módulo com `import()` via IO (tópico 01).

## Parâmetros recomendados
- Site estudado A (07 §3.3): `dotRadius 2`, `dotSpacing 20` (passo 22 px, ponto de 1 px de raio), cor `foreground/.22`, `cursorRadius 460`, `bulgeStrength 58`, mola `.15` perto / `.1` retorno, `S += (min(speed/5,1)-S)*.06`, DPR `min(dpr,2)`, `resize` debounce 100 ms, `IntersectionObserver threshold 0`, `is-ready` em 120 ms (fade `1 s`).
- Máscara radial `ellipse 66% 58% at 50% 30%` (black 12% → transparent 74%). Glow na cor de destaque que segue o cursor (alfa ~`.10`, raio 170) é opcional (SVG separado).
- Constantes `moved/6` e `.06` são adaptação minha do `speed/5` do site estudado A; ajuste a olho. Para menos CPU: aumente `spacing` (24–28) ou reduza `cursorRadius` (240–320).
- Densidade: 1440×900 ≈ 65×40 = 2600 pontos; 375×812 ≈ 17×36 = 612.

## Acessibilidade e reduced-motion
- `aria-hidden="true"`, `pointer-events:none`, sem foco; conteúdo e CTAs ficam acima (`z-index`) e nunca dependem do canvas.
- Reduced-motion: 1 frame estático, sem listeners de ponteiro, rAF nunca inicia (site estudado A: `K()` desenha uma grade, 07 §3.3); o código reage também à mudança da preferência em runtime.
- Contraste: pontos a `.22` de alfa são decorativos; não coloque texto crítico sem fundo sólido suficiente.

## Performance
- JS próprio ~1–2 KB gz; zero dependências. rAF só visível + aba ativa; sem mouse não há loop contínuo (só 1 frame). Nesta versão o loop também para quando assenta.
- Evite `ctx.save()/translate()/restore()` por ponto e `setState`/re-render por movimento (React Bits DotGrid e o CustomCursor do site estudado B caem nisso, 08 §4, 09).
- Canvas mobile em DPR 2 ocupa 750×1624 (06 §2): ou desative o canvas no mobile (CSS `display:none` + não inicializar) ou limite `maxDpr: 1.5`.
- Opcional: `fillRect(x-r, y-r, 2r, 2r)` em vez de `arc` é mais barato para pontos de 1–2 px [INFERÊNCIA, não medido].

## Armadilhas
- Esquecer `setTransform(dpr…)`/dimensionar o bitmap → pontos borrados; usar `window.devicePixelRatio` sem teto.
- `resize` sem debounce reconstrói a grade a cada pixel; no mobile a barra de endereço muda a altura e dispara resize (use altura de hero estável com `svh`).
- Ouvir `pointermove` em `window` em dispositivos touch; `mousemove` sem `{passive:true}`.
- Não pausar fora da tela/aba oculta: rAF consome CPU de graça.
- Recriar a grade em cada render do React (use `useEffect` + ref, `[]`).
- Ler `getComputedStyle` por frame (leia só no init e na troca de tema).
- Interação "só com mouse rápido" pode parecer quebrada ao testar com movimentos lentos.

Corrigido em 2026-10-01: `hover:hover and pointer:fine` descreve só o dispositivo **primário**; em híbridos (notebook com tela) use também `any-hover`/`any-pointer` e reavalie com listener `change` (13 §6). Aqui: reavalie `fine` com `change` para ligar/desligar o listener de ponteiro.

## Como validar/medir
- DevTools Performance: role para fora do hero e troque de aba; não deve haver frames de rAF do canvas. Rendering > FPS meter durante o hover.
- `canvas.width === Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2))`.
- Emule `prefers-reduced-motion: reduce` e "Touch": 1 frame, nenhum listener de ponteiro (Event Listeners).
- Redimensione a janela: a grade se recentra após ~100 ms.
- Observação: o hover do site estudado A ficou "inconclusivo" na medição (06 §2); valide a interação manualmente, movendo o mouse rápido sobre o hero.

## Checklist
- [ ] Canvas `aria-hidden`, `pointer-events:none`, com `position:absolute; inset:0`.
- [ ] Bitmap = tamanho CSS × `min(DPR, 2)`; `setTransform`.
- [ ] Um `beginPath/fill` por frame; sem `save/restore` por ponto.
- [ ] rAF pausado por IO e `visibilitychange`; cleanup completo.
- [ ] Ponteiro só em `(hover:hover) and (pointer:fine)`, listener passivo.
- [ ] Resize com debounce (~100 ms).
- [ ] Reduced-motion: frame estático; sem JS: gradiente CSS.
- [ ] Cor via CSS e recolorida na troca de tema.

## Estudos de caso
- **Web Star**: `canvas.dot-field__canvas` no hero com `DotField`: grade 22 px, bulge 460/58 proporcional à velocidade do mouse, rAF só visível e aba ativa, estático em reduced-motion e fora de `pointer:fine`, recolore por `MutationObserver` (07 §3.3; 02 §3). Medido: canvas 1425×900 (1440), 750×1624 (375, DPR 2) (06 §2).
- **React Bits DotGrid**: comparável, mas `draw()` contínuo, `save/restore` por ponto, sem reduced-motion e sem teto de DPR; custa GSAP+Inertia ~30 KB (08 §4, 11 §10). Corrigido em 2026-10-23: no commit `e12c221` (2026-10-19) o DotGrid foi reescrito em WebGL sem GSAP, com DPR ≤ 2, pausa por IntersectionObserver/`visibilitychange` e reduced-motion (doc 16 §2.3, §6); a descrição acima vale para o clone de 2026-09-30.
- **Sintetica**: não tem campo de pontos; o cursor custom re-renderiza a cada `mousemove` (anti-padrão, 09); ganho estimado ~1–2 KB com este canvas (03).

## Fontes
Docs: 02 §3, 03, 04 §2, 06 §2, 07 §3.3, 08 §4/§7, 09, 11 §10. Repos: `05_terceiros/repos_ref/react-bits` (`Backgrounds/DotGrid`), `05_terceiros/webstar_raw/` (bundle principal, apenas estudo; o código acima é original).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Elementos de forma: ponto, linha, plano](../design/conceitos/01-elementos-de-forma.md) — Design gráfico
- [Textura e padrão](../design/conceitos/04-textura-e-padrao.md) — Design gráfico
<!-- indice:fim -->
