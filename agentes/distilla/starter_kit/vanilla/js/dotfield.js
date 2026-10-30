/* dotfield.js — campo de pontos que reage ao cursor (decorativo, aria-hidden).
   Uso: <canvas class="dot-field" data-dotfield aria-hidden="true"></canvas> dentro de um pai posicionado.
   Ciclo de vida: DPR <= 2; rAF só se visível (IntersectionObserver) E aba ativa (visibilitychange);
   ponteiro só em (hover:hover) and (pointer:fine); reduced-motion = 1 frame estático;
   resize com debounce; recolore ao trocar tema. Opções pelo 2º argumento de initDotField. */
export function initDotField(canvas, options = {}) {
  const o = { dotRadius: 2, spacing: 20, cursorRadius: 360, strength: 58, maxDpr: 2, resizeDebounce: 120, ...options };
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const host = options.host || canvas.parentElement, TAU = Math.PI * 2;
  const reduceMq = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let dots = [], w = 0, h = 0, raf = 0, inView = false, visible = !document.hidden, reduce = reduceMq.matches;
  let mx = -1e4, my = -1e4, moved = 0, lx = null, ly = null, S = 0, color = 'rgba(255,255,255,.22)', rt = 0;

  const readColor = () => { color = getComputedStyle(canvas).color; };

  function build() {                                    // (re)cria a grade; init e resize
    const r = canvas.getBoundingClientRect(); w = r.width; h = r.height;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, o.maxDpr);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const step = o.dotRadius + o.spacing;
    const cols = Math.max(1, Math.floor(w / step)), rows = Math.max(1, Math.floor(h / step));
    const ox = (w - (cols - 1) * step) / 2, oy = (h - (rows - 1) * step) / 2;
    dots = [];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const ax = ox + i * step, ay = oy + j * step; dots.push({ ax, ay, x: ax, y: ay });
    }
  }

  function draw() {                                     // true se ainda há pontos se movendo
    const R = o.cursorRadius, R2 = R * R, r = o.dotRadius / 2; let busy = false;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = color; ctx.beginPath();   // 1 path, 1 fill
    for (const d of dots) {
      let tx = d.ax, ty = d.ay, k = 0.1;
      if (S > 0.001) {
        const dx = d.ax - mx, dy = d.ay - my, d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0) {
          const dist = Math.sqrt(d2), f = 1 - dist / R, push = f * f * o.strength * S;
          tx += (dx / dist) * push; ty += (dy / dist) * push; k = 0.15;
        }
      }
      d.x += (tx - d.x) * k; d.y += (ty - d.y) * k;
      if (Math.abs(tx - d.x) > 0.05 || Math.abs(ty - d.y) > 0.05) busy = true;
      ctx.moveTo(d.x + r, d.y); ctx.arc(d.x, d.y, r, 0, TAU);
    }
    ctx.fill(); return busy;
  }

  const canRun = () => inView && visible && !reduce;
  const schedule = () => { if (!raf && canRun()) raf = requestAnimationFrame(frame); };
  const cancel = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  function frame() {
    raf = 0;
    S += (Math.min(moved / 6, 1) - S) * 0.06; moved = 0; if (S < 0.001) S = 0;
    if (draw() || S > 0) schedule();                    // para sozinho quando assenta
  }

  function onMove(e) {
    if (reduce) return;
    const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
    if (lx !== null) moved += Math.hypot(e.clientX - lx, e.clientY - ly);
    lx = e.clientX; ly = e.clientY; schedule();
  }
  const onLeave = () => { mx = my = -1e4; lx = ly = null; };

  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView ? schedule() : cancel(); });
  const onVis = () => { visible = !document.hidden; visible ? schedule() : cancel(); };
  const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { build(); draw(); }, o.resizeDebounce); });
  const mo = new MutationObserver(() => { readColor(); draw(); });       // troca de tema recolore
  const onReduce = e => { reduce = e.matches; if (reduce) { cancel(); S = 0; build(); draw(); } else schedule(); };

  readColor(); build(); draw();                         // 1º frame estático (vale também p/ reduced-motion)
  io.observe(canvas); ro.observe(canvas);
  document.addEventListener('visibilitychange', onVis);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  reduceMq.addEventListener('change', onReduce);
  if (fine) { host.addEventListener('pointermove', onMove, { passive: true }); host.addEventListener('pointerleave', onLeave); }
  setTimeout(() => canvas.classList.add('is-ready'), 120);               // fade-in via CSS (timer, não rAF)

  return function destroy() {
    cancel(); clearTimeout(rt); io.disconnect(); ro.disconnect(); mo.disconnect();
    document.removeEventListener('visibilitychange', onVis); reduceMq.removeEventListener('change', onReduce);
    host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave);
  };
}

document.querySelectorAll('canvas[data-dotfield]').forEach(c => initDotField(c));
