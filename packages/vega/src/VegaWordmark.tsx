'use client';

// Assinatura VEGA desenhada em traço (sem fonte): V como Λ invertido, E de três barras, A sem travessão (V≡GΛ).

import type { CSSProperties } from 'react';
import { VegaEstilos } from './estilos';
import type { VegaModo } from './tipos';

export interface VegaWordmarkProps {
  altura?: number;
  comSintetica?: boolean;
  modo?: VegaModo;
  className?: string;
  style?: CSSProperties;
}

export function VegaWordmark({ altura = 28, comSintetica = false, modo = 'estrela', className, style }: VegaWordmarkProps) {
  const largura = (altura * 156) / 32;
  const marca = (
    <svg
      className="vega-marca"
      data-modo={modo}
      viewBox="-2 -2 156 32"
      width={largura}
      height={altura}
      role="img"
      aria-label="VEGA"
      focusable="false"
    >
      <g fill="none" stroke="var(--vega-humano)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        <polyline points="0,0 10,28 20,0" />
        <line className="vg-eb" x1={42} y1={0} x2={60} y2={0} />
        <line className="vg-eb" x1={42} y1={14} x2={60} y2={14} />
        <line className="vg-eb" x1={42} y1={28} x2={60} y2={28} />
        <path d="M106.7 5 A14 14 0 1 0 109.8 16.4 L99 16.4" />
        <polyline points="132,28 142,0 152,28" />
      </g>
    </svg>
  );
  return (
    <>
      <VegaEstilos />
      <span
        className={className}
        style={{ display: 'inline-flex', alignItems: 'center', gap: altura * 0.6, ...style }}
      >
        {marca}
        {comSintetica ? (
          <span
            aria-label="SINTETICA"
            style={{
              fontSize: altura * 0.5,
              letterSpacing: '0.42em',
              fontWeight: 300,
              color: 'var(--text-soft, #c9c9d1)',
              whiteSpace: 'nowrap',
            }}
          >
            <span aria-hidden="true" style={{ color: 'var(--vega-cor)', marginRight: '0.6em' }}>
              ·
            </span>
            SINTETICA
          </span>
        ) : null}
      </span>
    </>
  );
}
