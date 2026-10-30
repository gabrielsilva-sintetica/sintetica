'use client';

// A marca do Edwin, o gravador de bordo da frota: um robozinho-gravador de cobre e latão. Os olhos são dois carretes de
// fita (que giram quando ele grava), a boca é um equalizador (as três barras sobem com o nível do microfone), as
// orelhas são fones e a antena tem o LED de REC. O Vega é o roxo; o Edwin é o cobre, com a assinatura dos carretes.

import React, { useId } from 'react';
import styles from './edwin.module.css';

export function EdwinMarca({ tamanho = 40, nivel = 0, gravando = false }: { tamanho?: number; nivel?: number; gravando?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const n = Math.max(0, Math.min(1, nivel));
  const altura = (peso: number) => 3 + (gravando ? n * peso : 0);
  return (
    <svg
      className={`${styles.marca} ${gravando ? styles.marcaGravando : ''}`}
      width={tamanho}
      height={tamanho}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Edwin"
    >
      <defs>
        <linearGradient id={`${uid}-corpo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--edwin-claro)" stopOpacity="0.6" />
          <stop offset="50%" stopColor="var(--edwin)" stopOpacity="0.38" />
          <stop offset="100%" stopColor="var(--edwin-fundo)" />
        </linearGradient>
      </defs>
      {/* antena e LED de REC */}
      <line x1="32" y1="14" x2="32" y2="8" stroke="var(--edwin)" strokeWidth="2" strokeLinecap="round" />
      <circle className={styles.marcaLed} cx="32" cy="6.5" r="3.4" />
      {/* fones */}
      <rect x="2.5" y="27" width="7" height="16" rx="3.5" fill="var(--edwin-fundo)" stroke="var(--edwin)" strokeWidth="1.6" />
      <rect x="54.5" y="27" width="7" height="16" rx="3.5" fill="var(--edwin-fundo)" stroke="var(--edwin)" strokeWidth="1.6" />
      {/* corpo */}
      <rect x="8" y="14" width="48" height="42" rx="15" fill={`url(#${uid}-corpo)`} stroke="var(--edwin)" strokeWidth="2" />
      {/* olhos: carretes de fita */}
      {[23, 41].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="31" r="9" fill="var(--edwin-fundo)" stroke="var(--edwin-claro)" strokeWidth="1.6" />
          <g className={styles.marcaRoda}>
            <path d={`M${cx - 6} 31h12M${cx - 3} ${31 - 5.2}l6 10.4M${cx - 3} ${31 + 5.2}l6 -10.4`} stroke="var(--edwin-claro)" strokeWidth="1.6" strokeLinecap="round" />
          </g>
          <circle cx={cx} cy="31" r="1.9" fill="var(--edwin-claro)" />
        </g>
      ))}
      {/* boca: equalizador */}
      {[
        [24, 8],
        [30, 14],
        [36, 10],
      ].map(([x, peso]) => {
        const h = altura(peso);
        return <rect key={x} x={x} y={48 - h / 2} width="4" height={h} rx="2" fill="var(--edwin-claro)" />;
      })}
    </svg>
  );
}
