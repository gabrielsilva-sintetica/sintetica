/* marquee.js — botão "pausar" para o marquee (WCAG 2.2.2: movimento > 5 s precisa de pausa).
   O CSS já pausa no hover/foco; aqui só alterna data-paused. Opcional: apague se não usar marquee. */
document.querySelectorAll('[data-marquee-toggle]').forEach(btn => {
  const m = document.getElementById(btn.getAttribute('aria-controls'));
  if (!m) return;
  btn.hidden = false;                                  // sem JS o botão fica escondido (inútil sem JS)
  btn.addEventListener('click', () => {
    const paused = m.dataset.paused !== 'true';
    m.dataset.paused = String(paused);
    btn.setAttribute('aria-pressed', String(paused));
    btn.textContent = paused ? 'Retomar animação' : 'Pausar animação';
  });
});
