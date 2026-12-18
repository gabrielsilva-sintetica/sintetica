/* theme.js — alternador claro/escuro. O tema INICIAL já foi aplicado pelo snippet inline do <head>
   (anti-flash, ver index.html / README). Este arquivo só cuida do botão e de mudanças do sistema.
   Botão: <button data-theme-toggle aria-pressed="false" aria-label="Tema escuro"> */
const root = document.documentElement;
const btn = document.querySelector('[data-theme-toggle]');
const mq = matchMedia('(prefers-color-scheme: dark)');
const current = () => root.getAttribute('data-theme') || (mq.matches ? 'dark' : 'light');

function apply(theme) {
  root.setAttribute('data-theme', theme);
  root.style.colorScheme = theme;
  if (btn) {
    btn.setAttribute('aria-pressed', String(theme === 'dark'));
    btn.setAttribute('aria-label', theme === 'dark' ? 'Tema escuro ativo. Mudar para claro' : 'Tema claro ativo. Mudar para escuro');
  }
  const bg = getComputedStyle(root).getPropertyValue('--bg').trim();   // theme-color segue a escolha manual
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.removeAttribute('media'); m.content = bg; });
}

apply(current());
btn?.addEventListener('click', () => {
  const next = current() === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', next); } catch (e) { /* storage bloqueado: vale só nesta visita */ }
  root.classList.add('theme-transition');
  apply(next);
  setTimeout(() => root.classList.remove('theme-transition'), 450);
});
// se o usuário nunca escolheu, acompanha o sistema
mq.addEventListener('change', () => { let s = null; try { s = localStorage.getItem('theme'); } catch (e) {} if (!s) apply(mq.matches ? 'dark' : 'light'); });
