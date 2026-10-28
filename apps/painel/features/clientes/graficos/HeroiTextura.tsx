'use client';

// HeroiTextura: Textura 4K de fundo do herói do Cliente com luz roxa #a855f7 e grade isométrica.
// Peça Gemini Antigravity (contrato 11 §1), servida via <picture> em AVIF e WebP responsivo.

import React from 'react';
import styles from './graficos.module.css';

export function HeroiTextura() {
  return (
    <div className={styles.heroiTexturaFundo} aria-hidden="true">
      <picture>
        <source
          type="image/avif"
          srcSet="/painel/clientes/heroi-textura-3840.avif 3840w, /painel/clientes/heroi-textura-1920.avif 1920w"
          sizes="100vw"
        />
        <source
          type="image/webp"
          srcSet="/painel/clientes/heroi-textura-3840.webp 3840w, /painel/clientes/heroi-textura-1920.webp 1920w"
          sizes="100vw"
        />
        <img
          src="/painel/clientes/heroi-textura-1920.webp"
          alt=""
          loading="eager"
          decoding="async"
          className={styles.heroiTexturaImg}
        />
      </picture>
    </div>
  );
}
