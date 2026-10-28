'use client';

import React, { useEffect, useRef } from 'react';
import { isMotionOff } from '../../lib/motion';

const NUMBER = /(\d[\d.]*)(,\d+)?/;

export const Counter: React.FC<{ readonly text: string; readonly className?: string }> = ({
  text,
  className,
}) => {
  const valueRef = useRef<HTMLSpanElement>(null);
  const match = text.match(NUMBER);

  useEffect(() => {
    const el = valueRef.current;
    if (!el || !match || isMotionOff()) return;
    const raw = match[1];
    const target = Number(raw.replace(/\./g, ''));
    const grouped = raw.includes('.');
    const decimals = match[2] ?? '';
    let raf = 0;
    const format = (n: number) => (grouped ? n.toLocaleString('pt-BR') : String(n)) + decimals;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const duration = 1400;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 4);
          el.textContent = format(Math.round(target * eased));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        el.textContent = format(0);
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text, match]);

  if (!match || match.index === undefined) return <span className={className}>{text}</span>;

  const prefix = text.slice(0, match.index);
  const suffix = text.slice(match.index + match[0].length);

  return (
    <span className={className}>
      {prefix}
      <span ref={valueRef}>{match[0]}</span>
      {suffix}
    </span>
  );
};
