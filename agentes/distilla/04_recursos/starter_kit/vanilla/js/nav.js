/* nav.js — header com fundo ao rolar + menu mobile acessível + aria-current por seção.
   Marcação esperada (ver index.html):
   header.site-header > nav > button.nav-toggle[aria-expanded][aria-controls=ID] + ul#ID.nav-links
   Acessibilidade: aria-expanded, ESC fecha e devolve foco ao botão, Tab circula (trap),
   resto da página fica `inert` enquanto o menu está aberto, fecha ao navegar e ao ir p/ desktop. */
const header = document.querySelector('.site-header');
if (header) {
  const btn = header.querySelector('.nav-toggle');
  const panel = btn && document.getElementById(btn.getAttribute('aria-controls'));
  const desktop = matchMedia('(min-width: 56.25em)');          // = breakpoint do CSS (900px)
  const others = () => [...document.querySelectorAll('body > :not(header):not(script):not(.skip)')];
  const isOpen = () => !!btn && btn.getAttribute('aria-expanded') === 'true';
  const sync = () => header.classList.toggle('is-scrolled', scrollY > 50 || isOpen());

  function setOpen(open, { restoreFocus = true } = {}) {
    if (!btn || !panel) return;
    btn.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('nav-open', open);   // trava o scroll do body (CSS)
    others().forEach(el => { el.inert = open; });                  // foco/leitor de tela só no menu
    btn.querySelector('.nav-toggle__label')?.replaceChildren(open ? 'Fechar' : 'Menu');
    document.dispatchEvent(new CustomEvent('nav:toggle', { detail: { open } }));   // p/ Lenis: stop()/start()
    if (open) panel.querySelector('a')?.focus();
    else if (restoreFocus) btn.focus();
    sync();
  }

  btn?.addEventListener('click', () => setOpen(!isOpen()));
  panel?.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false, { restoreFocus: false }); });

  addEventListener('keydown', e => {
    if (!isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false); return; }
    if (e.key === 'Tab') {                                         // trap: circula botão + links + tema
      const f = [...header.querySelectorAll('a[href], button:not([disabled])')].filter(el => el.offsetParent !== null);
      const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  desktop.addEventListener('change', e => { if (e.matches && isOpen()) setOpen(false, { restoreFocus: false }); });
  addEventListener('scroll', sync, { passive: true });
  sync();

  // aria-current por seção (scrollspy): faixa fina no meio da tela
  const links = [...header.querySelectorAll('.nav-links a[href^="#"]')];
  if ('IntersectionObserver' in window && links.length) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(a => a.hash === '#' + en.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    }), { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(a => { const s = a.hash && document.querySelector(a.hash); if (s) io.observe(s); });
  }
}
