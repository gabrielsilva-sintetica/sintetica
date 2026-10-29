'use client';

import React, { useEffect, useRef } from 'react';
import { isMotionOff } from '../../lib/motion';

const NUMBER = /\d[\d.,]*\d|\d/;

/** Valor e formatação do número do texto. Com vírgula é pt-BR ("1.234,56"); só com ponto, o ponto é decimal ("8.18"). */
function analisar(raw: string): { alvo: number; formatar: (n: number) => string } {
  if (raw.includes(',')) {
    const [inteiro, decimal = ''] = raw.split(',');
    const casas = decimal.length;
    const agrupa = inteiro.includes('.');
    return {
      alvo: Number(`${inteiro.replace(/\./g, '')}.${decimal || '0'}`),
      formatar: (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas, useGrouping: agrupa }),
    };
  }
  if (raw.includes('.')) {
    const casas = raw.length - raw.lastIndexOf('.') - 1;
    return { alvo: Number(raw), formatar: (n) => n.toFixed(casas) };
  }
  return { alvo: Number(raw), formatar: (n) => String(Math.round(n)) };
}

/**
 * Número que conta do zero até o valor na primeira vez que entra na tela; depois, cada valor novo aparece direto
 * (os números do painel mudam ao vivo e não podem recomeçar do zero a cada atualização).
 */
export const Counter: React.FC<{ readonly text: string; readonly className?: string }> = ({
  text,
  className,
}) => {
  const valueRef = useRef<HTMLSpanElement>(null);
  const jaContou = useRef(false);
  const match = text.match(NUMBER);
  const numero = match ? match[0] : null;

  useEffect(() => {
    const el = valueRef.current;
    if (!el || !numero) return;
    const semApis = typeof IntersectionObserver === 'undefined' || typeof window.matchMedia !== 'function';
    if (jaContou.current || semApis || isMotionOff()) {
      jaContou.current = true;
      el.textContent = numero;
      return;
    }
    const { alvo, formatar } = analisar(numero);
    let raf = 0;
    let garantia: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        jaContou.current = true;
        const start = performance.now();
        const duration = 1400;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 4);
          el.textContent = t < 1 ? formatar(alvo * eased) : numero;
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        el.textContent = formatar(0);
        raf = requestAnimationFrame(tick);
        // Sem quadros de animação (aba em segundo plano, navegador embutido), o valor final entra mesmo assim.
        garantia = setTimeout(() => {
          cancelAnimationFrame(raf);
          el.textContent = numero;
        }, duration + 300);
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(garantia);
      if (el.textContent !== numero) el.textContent = numero;
    };
  }, [numero]);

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
