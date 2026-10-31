// O ícone pequeno do Spider (16 a 32 px): só o que sobrevive no tamanho de ícone — tórax hexagonal com as lentes,
// abdômen de placas e seis pernas grossas com a ponta do fio de luz. Traço em `currentColor` (prata-aço por padrão).
// A aranha completa, com oito pernas e juntas, é o `SpiderLogo`.
import React from 'react';

export function SpiderIcone({ tamanho = 20, className, titulo }: { tamanho?: number; className?: string; titulo?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={tamanho} height={tamanho} className={className} role={titulo ? 'img' : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true} fill="none" style={{ color: 'var(--spider, #aeb9ca)' }}>
      {titulo ? <title>{titulo}</title> : null}
      <g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 9.5 L6.2 6.2 L3 9.4" />
        <path d="M12 11.2 L5.2 12.4 L2.8 16" />
        <path d="M12 12.8 L6.4 17.6 L5 21" />
        <path d="M12 9.5 L17.8 6.2 L21 9.4" />
        <path d="M12 11.2 L18.8 12.4 L21.2 16" />
        <path d="M12 12.8 L17.6 17.6 L19 21" />
      </g>
      <path d="M12 7.2 L14.4 8.6 L14.4 11.2 L12 12.6 L9.6 11.2 L9.6 8.6 Z" fill="currentColor" />
      <path d="M12 12.4 L14.6 14 L14.1 17.6 L12 19.4 L9.9 17.6 L9.4 14 Z" fill="currentColor" fillOpacity="0.55" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      <circle cx="12" cy="15.4" r="1.3" fill="var(--spider-hi, #eaf3ff)" />
      <circle cx="11" cy="9.5" r="0.7" fill="#0a0a0c" />
      <circle cx="13" cy="9.5" r="0.7" fill="#0a0a0c" />
    </svg>
  );
}
