/* reveal.js — UM IntersectionObserver para todos os .reveal / .reveal--blur.
   Pré-requisito: <html class="js"> posto por script inline no <head> (ver index.html).
   Sem JS / sem IO / reduced-motion => tudo visível. Sem este arquivo => failsafe do <head>. */
export function initReveal(root = document) {
  window.__revealReady = true;                       // avisa o failsafe do <head> que estamos vivos
  const els = [...root.querySelectorAll('.reveal')].filter(e => !e.dataset.revealBound);

  // stagger automático: filhos diretos de .stagger ganham --i = 0,1,2...
  root.querySelectorAll('.stagger').forEach(p =>
    [...p.children].forEach((c, i) => c.style.setProperty('--i', i)));

  const done = e => {
    e.classList.add('is-visible');
    // zera o transition-delay do stagger depois de entrar (hover/foco não ficam atrasados)
    e.addEventListener('transitionend', () => e.classList.add('is-done'), { once: true });
  };

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('is-visible', 'is-done')); return null; }

  const io = new IntersectionObserver((entries, obs) => {
    for (const en of entries) {
      const above = en.boundingClientRect.top < 0;     // já ficou ACIMA da tela (reload no meio / âncora)
      if (!en.isIntersecting && !above) continue;
      if (above && !en.isIntersecting) { en.target.classList.add('is-visible', 'is-done'); }  // sem animar: já passou
      else done(en.target);
      obs.unobserve(en.target);                        // "once"
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });

  els.forEach(e => { e.dataset.revealBound = '1'; io.observe(e); });
  return io;
}

initReveal();
