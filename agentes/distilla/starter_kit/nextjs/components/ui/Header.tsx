'use client';
/**
 * Header fixo com menu mobile acessível (guia 06).
 * - Botão com aria-expanded/aria-controls; painel usa o atributo `hidden`.
 * - Esc fecha e devolve o foco ao botão; clicar num link fecha; foco saindo do header fecha;
 *   crescer a tela para desktop fecha.
 * - Fundo "vidro" aparece após scrollY > 50 (só opacity; listener passivo).
 * - aria-current="location" pela seção visível (1 IntersectionObserver).
 * - Sem JS: o CSS mostra os links do painel em linha (html:not(.js)).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { NavItem } from '@/lib/site';
import { ThemeToggle } from './ThemeToggle';

type Props = { brand: string; items: NavItem[]; ctaLabel?: string; ctaHref?: string };

export function Header({ brand, items, ctaLabel = 'Fale conosco', ctaHref = '#contato' }: Props) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) btnRef.current?.focus();
  }, []);

  // fundo do header após rolar
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // seção atual (faixa fina no meio da tela)
  useEffect(() => {
    const targets = items
      .map((i) => (i.href.startsWith('#') ? document.getElementById(i.href.slice(1)) : null))
      .filter((el): el is HTMLElement => !!el);
    if (!targets.length || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent('#' + e.target.id);
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [items]);

  // Esc, resize para desktop, foco fora
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(true);
    };
    const mq = window.matchMedia('(min-width: 56.25em)');
    const onMq = (e: MediaQueryListEvent) => e.matches && close(false);
    const onFocusIn = (e: FocusEvent) => {
      if (headerRef.current && e.target instanceof Node && !headerRef.current.contains(e.target)) close(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocusIn);
    mq.addEventListener('change', onMq);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocusIn);
      mq.removeEventListener('change', onMq);
    };
  }, [open, close]);

  // foco no primeiro link ao abrir
  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLAnchorElement>('a')?.focus();
  }, [open]);

  const linkProps = (href: string) => ({
    href,
    'aria-current': current === href ? ('location' as const) : undefined,
  });

  return (
    <header ref={headerRef} className={`site-header${scrolled || open ? ' is-scrolled' : ''}`}>
      <nav className="site-nav" aria-label="Principal">
        <a className="brand" href="#top" aria-label={`${brand}, início da página`}>
          {brand}
        </a>
        <ul className="nav-links">
          {items.map((i) => (
            <li key={i.href}>
              <a {...linkProps(i.href)}>{i.label}</a>
            </li>
          ))}
        </ul>
        <div className="nav-actions">
          <ThemeToggle />
          <a className="btn btn--sm nav-cta" href={ctaHref}>
            {ctaLabel}
          </a>
          <button
            ref={btnRef}
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="nav-toggle__label">Menu</span>
            <span className="nav-toggle__icon" aria-hidden="true">
              <b />
              <b />
            </span>
          </button>
        </div>
        <div id="mobile-nav" ref={panelRef} className="mobile-nav" hidden={!open}>
          {items.map((i) => (
            <a key={i.href} {...linkProps(i.href)} onClick={() => setOpen(false)}>
              {i.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
