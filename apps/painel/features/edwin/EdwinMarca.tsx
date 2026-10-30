'use client';

// A marca do Edwin, o gravador de bordo da frota: um "E" feito de três barras de onda dentro de dois arcos de som, em
// cobre (o Vega é o roxo). As barras dançam com o nível do microfone enquanto ele grava e respiram devagar quando ouve.

import React from 'react';
import styles from './edwin.module.css';

export function EdwinMarca({ tamanho = 40, nivel = 0, gravando = false }: { tamanho?: number; nivel?: number; gravando?: boolean }) {
  const n = Math.max(0, Math.min(1, nivel));
  const barra = (base: number, peso: number) => base + (gravando ? n * peso : 0);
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
        <radialGradient id="edwin-nucleo" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="var(--edwin-claro)" stopOpacity="0.45" />
          <stop offset="100%" stopColor="var(--bg-base, #050307)" stopOpacity="0.95" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#edwin-nucleo)" stroke="var(--edwin)" strokeOpacity="0.55" />
      <path className={styles.marcaArco} d="M14 22a22 22 0 0 0 0 20" fill="none" stroke="var(--edwin)" strokeWidth="2.2" strokeLinecap="round" />
      <path className={styles.marcaArco2} d="M50 22a22 22 0 0 1 0 20" fill="none" stroke="var(--edwin)" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="22" y="20" width="4" height="24" rx="2" fill="var(--edwin-claro)" />
      <rect x="26" y="20" width={barra(16, 6)} height="4" rx="2" fill="var(--edwin-claro)" />
      <rect x="26" y="30" width={barra(11, 10)} height="4" rx="2" fill="var(--edwin)" />
      <rect x="26" y="40" width={barra(16, 4)} height="4" rx="2" fill="var(--edwin-claro)" />
    </svg>
  );
}
