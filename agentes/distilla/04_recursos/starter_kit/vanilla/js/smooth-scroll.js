/* smooth-scroll.js — Lenis OPCIONAL, carregado só se: (a) você apontar a URL e (b) !reduced-motion.
   Sem a URL ou sem o arquivo => nada acontece e o scroll nativo segue (a página não quebra).

   COMO ATIVAR (escolha UMA). Em ambas, adicione data-lenis-src no <html>:
   1) Local (recomendado: sem terceiro em runtime). Baixe o pacote npm pronto (NÃO o 05_terceiros/repos_ref/lenis, que é
      código-fonte sem build):
        npm pack lenis        # gera lenis-X.Y.Z.tgz; extraia e copie:
        #   package/dist/lenis.mjs -> js/vendor/lenis.mjs
        #   package/dist/lenis.css -> css/lenis.css   (+ <link rel="stylesheet" href="css/lenis.css">)
      <html data-lenis-src="js/vendor/lenis.mjs">
   2) CDN: <html data-lenis-src="https://cdn.jsdelivr.net/npm/lenis@1.3.23/dist/lenis.mjs">
      e o CSS: https://cdn.jsdelivr.net/npm/lenis@1.3.23/dist/lenis.css
   Não use `scroll-behavior:smooth` junto (base.css já exclui html.lenis). */
const src = document.documentElement.dataset.lenisSrc;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let lenis = null, loading = null;

async function start() {
  if (!src || reduce.matches || lenis) return;
  try {
    loading ||= import(/* @vite-ignore */ new URL(src, location.href).href);
    const mod = await loading;
    if (reduce.matches || lenis) return;
    const Lenis = mod.default || mod.Lenis;
    lenis = new Lenis({
      lerp: 0.1, smoothWheel: true, syncTouch: false, autoRaf: true,
      prevent: el => !!el.closest('[data-lenis-prevent], [role="dialog"]'),
    });
    window.__lenis = lenis;                             // só para depurar; remova em produção
  } catch (err) {
    loading = null;
    console.warn('[smooth-scroll] Lenis indisponível; usando scroll nativo.', err);
  }
}
function stop() { lenis?.destroy(); lenis = null; delete window.__lenis; }

start();
reduce.addEventListener('change', () => (reduce.matches ? stop() : start()));
// menu mobile aberto = scroll travado (evento disparado por nav.js)
document.addEventListener('nav:toggle', e => { e.detail.open ? lenis?.stop() : lenis?.start(); });
// âncoras com offset do header (sem Lenis o navegador usa scroll-padding-top)
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || !lenis || a.hash.length < 2) return;
  const t = document.querySelector(a.hash);
  if (!t) return;
  e.preventDefault();
  const off = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 80;
  lenis.scrollTo(t, { offset: -off });
  history.replaceState(null, '', a.hash);
  t.tabIndex = -1; t.focus({ preventScroll: true });
});
