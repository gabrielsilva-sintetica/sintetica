'use client';
/**
 * <Reveal>: entrada suave ao rolar (guia 07).
 * - O HTML do servidor já traz o conteúdo; o CSS só esconde (`.js .reveal`) quando o script inline
 *   do layout marcou <html class="js">. Sem JS => tudo visível.
 * - Um único IntersectionObserver compartilhado (lib/useReveal.ts).
 * - NÃO use no h1/hero (LCP não pode depender de JS).
 * - `delay` em passos (0,1,2...) cria escalonamento via --i.
 */
import { useRef, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { useReveal } from '@/lib/useReveal';

type Props = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
  id?: string;
};

export function Reveal({ children, as: Tag = 'div', className = '', delay = 0, id }: Props) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const style = delay ? ({ '--i': delay } as CSSProperties) : undefined;
  return (
    <Tag ref={ref} id={id} className={`reveal ${className}`.trim()} style={style}>
      {children}
    </Tag>
  );
}
