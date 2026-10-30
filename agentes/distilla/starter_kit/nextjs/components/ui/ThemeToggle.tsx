'use client';
/**
 * Alternância claro/escuro (guia 21). O tema inicial já foi aplicado pelo script inline do layout
 * (sem flash). Aqui só lemos data-theme depois de montar, para não causar mismatch de hidratação:
 * o ícone troca por CSS ([data-theme]) e aria-pressed é preenchido no efeito.
 */
import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const t = document.documentElement.getAttribute('data-theme');
    setTheme(t === 'dark' ? 'dark' : 'light');
  }, []);

  function toggle() {
    const root = document.documentElement;
    const next: Theme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.classList.add('theme-transition');
    root.setAttribute('data-theme', next);
    root.style.colorScheme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* storage bloqueado: o tema vale só nesta sessão */
    }
    // theme-color do navegador segue o toggle manual
    const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
      m.removeAttribute('media');
      m.content = bg;
    });
    setTheme(next);
    window.setTimeout(() => root.classList.remove('theme-transition'), 450);
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label="Alternar tema claro/escuro"
      aria-pressed={theme === null ? undefined : theme === 'dark'}
      onClick={toggle}
    >
      <svg className="icon-sun" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <svg className="icon-moon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
        <path d="M21 13.5A9 9 0 1 1 10.5 3a7 7 0 0 0 10.5 10.5z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
