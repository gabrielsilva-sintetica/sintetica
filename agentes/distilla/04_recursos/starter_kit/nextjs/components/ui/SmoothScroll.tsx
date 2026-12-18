'use client';
/**
 * Scroll suave com Lenis (guia 08). DESATIVADO POR PADRÃO.
 *
 * Como ligar (qualquer uma):
 *   1. .env: NEXT_PUBLIC_SMOOTH_SCROLL=1  (precisa rebuild, é embutido no bundle); ou
 *   2. <SmoothScroll enabled /> no app/layout.tsx.
 *
 * Quando desligado o componente não baixa nada: o Lenis só é importado dinamicamente se enabled.
 * Com prefers-reduced-motion: reduce o Lenis NÃO é criado (e reavalia se a preferência mudar).
 * Um só motor de scroll: com Lenis ativo o CSS usa `scroll-behavior:auto` (html.lenis, ver components.css).
 * Âncoras (#id) passam por lenis.scrollTo com offset da altura do header.
 */
import { useEffect } from 'react';

type Props = { enabled?: boolean; headerOffset?: number };

export function SmoothScroll({
  enabled = process.env.NEXT_PUBLIC_SMOOTH_SCROLL === '1',
  headerOffset = 80,
}: Props) {
  useEffect(() => {
    if (!enabled) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: import('lenis').default | undefined;
    let cancelled = false;

    async function start() {
      if (mq.matches || lenis) return;
      const { default: Lenis } = await import('lenis');
      if (cancelled || mq.matches || lenis) return;
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false, autoRaf: true });
    }
    function stop() {
      lenis?.destroy();
      lenis = undefined;
    }
    const onChange = () => (mq.matches ? stop() : void start());

    const onClick = (e: MouseEvent) => {
      if (!lenis || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a || a.hash.length < 2) return;
      const target = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -headerOffset, duration: 1.2 });
      history.pushState(null, '', a.hash);
    };

    void start();
    mq.addEventListener('change', onChange);
    document.addEventListener('click', onClick);
    return () => {
      cancelled = true;
      mq.removeEventListener('change', onChange);
      document.removeEventListener('click', onClick);
      stop();
    };
  }, [enabled, headerOffset]);

  return null;
}
