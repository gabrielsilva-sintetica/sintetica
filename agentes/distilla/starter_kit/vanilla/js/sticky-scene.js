/* sticky-scene.js — FALLBACK JS da cena sticky (pai alto + filho sticky).
   Se o navegador tem animation-timeline (CSS scroll-driven), este arquivo NÃO faz nada:
   o motion.css cuida de tudo. Se não tem (Firefox/Safari antigos), escreve --p (0..1) no .scene
   e põe <html class="scene-fallback"> para o CSS usar --p.
   --p = progresso da PISTA PINADA: 0 quando o topo do .scene encosta no topo da tela,
   1 quando o fim do .scene encosta no fim da tela (igual ao `contain 0%..100%` do CSS nativo).
   Teste forçado do fallback: abra a página com ?scene=js. */
export function initStickyScenes(root = document) {
  const scenes = [...root.querySelectorAll('.scene')];
  if (!scenes.length) return () => {};
  const native = typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()');
  const force = new URLSearchParams(location.search).get('scene') === 'js';
  if ((native && !force) || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  document.documentElement.classList.add('scene-fallback');
  const active = new Set();
  let raf = 0, listening = false;

  const update = () => {
    raf = 0;
    for (const s of active) {
      const r = s.getBoundingClientRect(), total = r.height - innerHeight;   // distância pinada
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
      s.style.setProperty('--p', p.toFixed(4));
    }
  };
  const onScroll = () => { raf ||= requestAnimationFrame(update); };
  const listen = on => {                                // 1 listener passivo, só enquanto há cena perto
    if (on === listening) return;
    listening = on;
    const f = on ? addEventListener : removeEventListener;
    f('scroll', onScroll, { passive: true }); f('resize', onScroll);
  };
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) active.add(e.target);
      else { active.delete(e.target); e.target.style.setProperty('--p', e.boundingClientRect.top < 0 ? 1 : 0); }
    });
    listen(active.size > 0); onScroll();
  }, { rootMargin: '100px 0px' });
  scenes.forEach(s => { s.style.setProperty('--p', 0); io.observe(s); });
  return () => { io.disconnect(); listen(false); };
}
initStickyScenes();
