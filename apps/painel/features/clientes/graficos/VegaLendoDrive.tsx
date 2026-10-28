'use client';

// VegaLendoDrive: Loop de vídeo curto do Vega "lendo o Drive" (Veo)
// Usado no botão "Atualizar com o Vega" enquanto a rotina/atualização está rodando.
// Respeita prefers-reduced-motion e carrega pôster leve em WebP.

import React from 'react';
import styles from './graficos.module.css';

export function VegaLendoDrive({ tamanho = 20 }: { tamanho?: number }) {
  return (
    <video
      autoPlay
      loop
      muted
      playsInline
      poster="/painel/clientes/vega-lendo-drive-poster.webp"
      className={styles.vegaVideoLoopMini}
      style={{ width: tamanho, height: tamanho }}
      aria-label="Vega lendo o Google Drive"
    >
      <source src="/painel/clientes/vega-lendo-drive-loop.webm" type="video/webm" />
      <source src="/painel/clientes/vega-lendo-drive-loop.mp4" type="video/mp4" />
    </video>
  );
}
