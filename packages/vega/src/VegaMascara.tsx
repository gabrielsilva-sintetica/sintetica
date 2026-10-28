'use client';

// A máscara minimalista do Vega (Contrato 10, seção 1 e 4).
// Traço próprio da marca: contorno alongado, fendas de olhos e um corte diagonal (uma das barras da marca).
// Aprovado pelo auditar_svg.py, legível em 16, 24, 32, 48 e 96 px.

import React, { type CSSProperties } from 'react';
import { useMovimentoReduzido } from './movimento';
import { CORES } from './geometria';

export interface VegaMascaraProps {
  tamanho?: number;
  rotulo?: string;
  decorativo?: boolean;
  animado?: boolean;
  className?: string;
  style?: CSSProperties;
}

function espessuraMascara(tamanho: number): { contorno: number; fenda: number; corte: number } {
  if (tamanho <= 16) return { contorno: 10, fenda: 8, corte: 10 };
  if (tamanho <= 24) return { contorno: 8, fenda: 6.5, corte: 8 };
  if (tamanho <= 32) return { contorno: 7, fenda: 5.5, corte: 7 };
  return { contorno: 6, fenda: 5, corte: 6 };
}

export const VegaMascara: React.FC<VegaMascaraProps> = ({
  tamanho = 24,
  rotulo = 'Máscara do Vega',
  decorativo = false,
  animado = false,
  className,
  style,
}) => {
  const reduzido = useMovimentoReduzido();
  const esp = espessuraMascara(tamanho);

  return (
    <svg
      viewBox="0 0 120 120"
      width={tamanho}
      height={tamanho}
      className={className ? `vega-mascara ${className}` : 'vega-mascara'}
      style={style}
      fill="none"
      role={decorativo ? undefined : 'img'}
      aria-hidden={decorativo ? true : undefined}
      aria-label={decorativo ? undefined : rotulo}
      focusable="false"
      data-animado={animado && !reduzido ? '' : undefined}
      data-reduzido={reduzido ? '' : undefined}
    >
      {/* Contorno alongado que afina no queixo */}
      <path
        className="vg-mascara__contorno"
        d="M 60 18 C 84 18 92 42 92 60 C 92 82 76 98 60 102 C 44 98 28 82 28 60 C 28 42 36 18 60 18 Z"
        stroke={CORES.humano}
        strokeWidth={esp.contorno}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Fendas dos olhos */}
      <line
        className="vg-mascara__olho vg-mascara__olho--esq"
        x1="42"
        y1="52"
        x2="52"
        y2="53"
        stroke={CORES.humano}
        strokeWidth={esp.fenda}
        strokeLinecap="round"
      />
      <line
        className="vg-mascara__olho vg-mascara__olho--dir"
        x1="68"
        y1="53"
        x2="78"
        y2="52"
        stroke={CORES.humano}
        strokeWidth={esp.fenda}
        strokeLinecap="round"
      />
      {/* O Corte diagonal na face (uma das barras da marca) */}
      <line
        className="vg-mascara__corte"
        x1="62"
        y1="36"
        x2="78"
        y2="68"
        stroke={CORES.vega}
        strokeWidth={esp.corte}
        strokeLinecap="round"
      />
    </svg>
  );
};

/**
 * Componente VegaCarregando para o chat e estados de espera.
 * Apresenta a máscara com pulso sutil de luz e acessibilidade completa.
 */
export const VegaCarregando: React.FC<{
  tamanho?: number;
  mensagem?: string;
  className?: string;
}> = ({ tamanho = 24, mensagem = 'Vega pensando…', className }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={className ? `vega-carregando ${className}` : 'vega-carregando'}
      style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
    >
      <VegaMascara tamanho={tamanho} decorativo animado />
      <span className="sr-only">{mensagem}</span>
    </div>
  );
};

/**
 * Lockup visual de marca: Máscara + "VEGA"
 */
export const VegaLockup: React.FC<{
  tamanhoMascara?: number;
  className?: string;
}> = ({ tamanhoMascara = 24, className }) => {
  return (
    <div
      className={className ? `vega-lockup ${className}` : 'vega-lockup'}
      style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
      aria-label="VEGA"
    >
      <VegaMascara tamanho={tamanhoMascara} decorativo />
      <span
        style={{
          fontFamily: 'var(--font-display, "Archivo", sans-serif)',
          fontWeight: 700,
          letterSpacing: '0.14em',
          fontSize: `${Math.round(tamanhoMascara * 0.75)}px`,
          color: 'var(--text-primary, #fff)',
        }}
      >
        VEGA
      </span>
    </div>
  );
};
