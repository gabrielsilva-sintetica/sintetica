'use client';
import { useEffect, type RefObject } from 'react';

/**
 * UM IntersectionObserver para a página inteira (guia 07): cada <Reveal> só registra o elemento aqui.
 * Adiciona a classe .is-visible direto no DOM (sem estado React => sem re-render) e para de observar (once).
 * Sem IntersectionObserver ou com reduced-motion: mostra tudo na hora (o CSS também neutraliza a animação).
 */
let observer: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver | null {
  if (observer) return observer;
  if (typeof IntersectionObserver === 'undefined') return null;
  observer = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }, // valores de referência (guia 07)
  );
  return observer;
}

export function useReveal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = reduce ? null : getObserver();
    if (!io) {
      el.classList.add('is-visible');
      return;
    }
    io.observe(el);
    return () => io.unobserve(el);
  }, [ref]);
}
