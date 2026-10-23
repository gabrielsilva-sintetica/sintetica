/**
 * Campo de pontos reativo ao cursor (porte do guia 10). Módulo SEM React, carregado sob demanda
 * por components/ui/DotField.tsx (import() quando o canvas entra na viewport).
 * - Pausa quando fora da viewport, aba oculta ou reduced-motion (desenha 1 frame estático).
 * - Só escuta o ponteiro em dispositivos com hover/mouse.
 * - A cor vem do CSS (`color` do canvas), então segue o tema; MutationObserver recolore.
 */
export type DotFieldOptions = {
  dotRadius?: number;
  spacing?: number;
  cursorRadius?: number;
  strength?: number;
  maxDpr?: number;
  resizeDebounce?: number;
  host?: HTMLElement | null;
};

type Dot = { ax: number; ay: number; x: number; y: number };

export function initDotField(canvas: HTMLCanvasElement, options: DotFieldOptions = {}): () => void {
  const o = { dotRadius: 2, spacing: 20, cursorRadius: 420, strength: 52, maxDpr: 2, resizeDebounce: 100, ...options };
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const host = options.host ?? canvas.parentElement ?? canvas;
  const TAU = Math.PI * 2;
  const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let dots: Dot[] = [];
  let w = 0;
  let h = 0;
  let raf = 0;
  let inView = false;
  let visible = !document.hidden;
  let reduce = reduceMq.matches;
  let mx = -1e4;
  let my = -1e4;
  let moved = 0;
  let lx: number | null = null;
  let ly: number | null = null;
  let S = 0;
  let color = 'rgba(128,128,128,.3)';
  let resizeTimer: ReturnType<typeof setTimeout> | undefined;

  const readColor = () => {
    color = getComputedStyle(canvas).color;
  };

  function build() {
    const r = canvas.getBoundingClientRect();
    w = r.width;
    h = r.height;
    if (!w || !h || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, o.maxDpr);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const step = o.dotRadius + o.spacing;
    const cols = Math.max(1, Math.floor(w / step));
    const rows = Math.max(1, Math.floor(h / step));
    const ox = (w - (cols - 1) * step) / 2;
    const oy = (h - (rows - 1) * step) / 2;
    dots = [];
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const ax = ox + i * step;
        const ay = oy + j * step;
        dots.push({ ax, ay, x: ax, y: ay });
      }
    }
  }

  /** Retorna true se algum ponto ainda está se movendo (senão o loop para). */
  function draw(): boolean {
    if (!ctx) return false;
    const R = o.cursorRadius;
    const R2 = R * R;
    const r = o.dotRadius / 2;
    let busy = false;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color;
    ctx.beginPath(); // UM path para todos os pontos
    for (const d of dots) {
      let tx = d.ax;
      let ty = d.ay;
      let k = 0.1;
      if (S > 0.001) {
        const dx = d.ax - mx;
        const dy = d.ay - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0) {
          const dist = Math.sqrt(d2);
          const f = 1 - dist / R;
          const push = f * f * o.strength * S;
          tx += (dx / dist) * push;
          ty += (dy / dist) * push;
          k = 0.15;
        }
      }
      d.x += (tx - d.x) * k;
      d.y += (ty - d.y) * k;
      if (Math.abs(tx - d.x) > 0.05 || Math.abs(ty - d.y) > 0.05) busy = true;
      ctx.moveTo(d.x + r, d.y);
      ctx.arc(d.x, d.y, r, 0, TAU);
    }
    ctx.fill();
    return busy;
  }

  const canRun = () => inView && visible && !reduce;
  const schedule = () => {
    if (!raf && canRun()) raf = requestAnimationFrame(frame);
  };
  const cancel = () => {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  function frame() {
    raf = 0;
    S += (Math.min(moved / 6, 1) - S) * 0.06;
    moved = 0;
    if (S < 0.001) S = 0;
    if (draw() || S > 0) schedule();
  }

  function onMove(e: PointerEvent) {
    if (reduce) return;
    const r = canvas.getBoundingClientRect();
    mx = e.clientX - r.left;
    my = e.clientY - r.top;
    if (lx !== null && ly !== null) moved += Math.hypot(e.clientX - lx, e.clientY - ly);
    lx = e.clientX;
    ly = e.clientY;
    schedule();
  }
  const onLeave = () => {
    mx = my = -1e4;
    lx = ly = null;
  };

  const io = new IntersectionObserver(([entry]) => {
    inView = !!entry?.isIntersecting;
    if (inView) schedule();
    else cancel();
  });
  const onVis = () => {
    visible = !document.hidden;
    if (visible) schedule();
    else cancel();
  };
  const ro = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      build();
      draw();
    }, o.resizeDebounce);
  });
  const mo = new MutationObserver(() => {
    readColor();
    draw();
  });
  const onReduce = (e: MediaQueryListEvent) => {
    reduce = e.matches;
    if (reduce) {
      cancel();
      S = 0;
      build();
      draw();
    } else schedule();
  };

  readColor();
  build();
  draw(); // 1º frame estático (também serve ao reduced-motion)
  io.observe(canvas);
  ro.observe(canvas);
  document.addEventListener('visibilitychange', onVis);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  reduceMq.addEventListener('change', onReduce);
  if (fine) {
    host.addEventListener('pointermove', onMove as EventListener, { passive: true });
    host.addEventListener('pointerleave', onLeave);
  }
  const readyTimer = setTimeout(() => canvas.classList.add('is-ready'), 60);

  return () => {
    cancel();
    clearTimeout(resizeTimer);
    clearTimeout(readyTimer);
    io.disconnect();
    ro.disconnect();
    mo.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    reduceMq.removeEventListener('change', onReduce);
    host.removeEventListener('pointermove', onMove as EventListener);
    host.removeEventListener('pointerleave', onLeave);
  };
}
