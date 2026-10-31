'use client';
/**
 * Fundo de pontos reativo (guia 10). O <canvas> é decorativo (aria-hidden).
 * O código de desenho (lib/dotField.ts) só é BAIXADO quando o canvas se aproxima da viewport
 * (IntersectionObserver + import()), e o próprio módulo pausa fora da tela, com aba oculta
 * e em reduced-motion. Sem JS: o CSS mostra uma grade estática de pontos (html:not(.js)).
 * A cor dos pontos é o `color` do .dot-field (segue o tema).
 */
import { useEffect, useRef } from 'react';
import type { DotFieldOptions } from '@/lib/dotField';

export function DotField({ className = '', options }: { className?: string; options?: DotFieldOptions }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let destroy: (() => void) | undefined;
    let cancelled = false;

    const load = () => {
      import('@/lib/dotField').then(({ initDotField }) => {
        if (!cancelled) destroy = initDotField(canvas, options);
      });
    };

    if (typeof IntersectionObserver === 'undefined') {
      load();
      return () => {
        cancelled = true;
        destroy?.();
      };
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          io.disconnect();
          load();
        }
      },
      { rootMargin: '200px' },
    );
    io.observe(canvas);
    return () => {
      cancelled = true;
      io.disconnect();
      destroy?.();
    };
    // options é estático por uso; evite objetos novos a cada render se for dinâmico
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={ref} className={`dot-field ${className}`.trim()} aria-hidden="true" />;
}
