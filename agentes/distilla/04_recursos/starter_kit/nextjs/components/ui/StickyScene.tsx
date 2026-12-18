'use client';
/**
 * Cena "pinada" (guia 09): pai alto (.pin, 250vh) + filho sticky (.pin__stage, 100svh).
 * - Navegadores com scroll-driven animations: o CSS (view-timeline no PAI + @supports) anima sem JS.
 * - Sem suporte: este componente escreve --p (0..1) no pai via rAF, só enquanto a seção está
 *   perto da viewport, e o CSS (@supports not) usa --p. Sem JS nem suporte: estado final visível.
 * - reduced-motion: sem pin (altura auto), estado final.
 * Passe o conteúdo animável como children (classes .pin-draw / .pin-fade; ver styles/components.css).
 */
import { useEffect, useRef, type ReactNode } from 'react';

type Props = { label: string; children: ReactNode; className?: string };

export function StickyScene({ label, children, className = '' }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    // Só precisa do fallback quando o navegador NÃO suporta scroll-driven animations.
    if (CSS.supports('animation-timeline: view()')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let on = false;
    const update = () => {
      raf = 0;
      const r = section.getBoundingClientRect();
      const total = r.height - window.innerHeight; // distância pinada
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
      section.style.setProperty('--p', p.toFixed(4));
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting && !on) {
          on = true;
          window.addEventListener('scroll', onScroll, { passive: true });
          window.addEventListener('resize', onScroll);
          update();
        } else if (e && !e.isIntersecting && on) {
          on = false;
          window.removeEventListener('scroll', onScroll);
          window.removeEventListener('resize', onScroll);
        }
      },
      { rootMargin: '100px 0px' },
    );
    io.observe(section);
    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section ref={ref} className={`pin ${className}`.trim()} aria-label={label}>
      <div className="pin__stage">{children}</div>
    </section>
  );
}
