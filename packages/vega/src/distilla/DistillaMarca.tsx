'use client';

// O emblema do Distilla, o subagente de front-end do Vega: o funil que destila até sobrar só a gota.
// Irmão do monograma do Vega: a barra é a mesma e as duas pernas, que no Vega abrem, aqui convergem até o gargalo.
// O corte lilás da máscara cruza a gota (a assinatura do Vega). Peça de referência: o emblema do GPT
// (a imagem fica no app em public/painel/distilla, descritor em assets-src/distilla/distilla-emblema.json).

import React, { type CSSProperties } from 'react';
import { useMovimentoReduzido } from '../movimento';
import { CORES } from '../geometria';

export const CORES_DISTILLA = {
  traco: CORES.humano,
  gota: '#E9D5FF',
  halo: '#C084FC',
  brilho: '#7C3AED',
  corte: CORES.vega,
} as const;

export interface DistillaMarcaProps {
  tamanho?: number;
  rotulo?: string;
  decorativo?: boolean;
  /** Gota pingando e funil respirando (só com movimento permitido). */
  animado?: boolean;
  /** Halo violeta em volta dos traços. */
  brilho?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** Traços mais grossos nos tamanhos pequenos, como a máscara do Vega (legível a 16 px). */
function espessura(tamanho: number): number {
  if (tamanho <= 16) return 11;
  if (tamanho <= 24) return 9;
  if (tamanho <= 32) return 8;
  return 7;
}

export const DistillaMarca: React.FC<DistillaMarcaProps> = ({
  tamanho = 24,
  rotulo = 'Distilla',
  decorativo = false,
  animado = false,
  brilho = false,
  className,
  style,
}) => {
  const reduzido = useMovimentoReduzido();
  const e = espessura(tamanho);
  const id = React.useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 120 120"
      width={tamanho}
      height={tamanho}
      className={className ? `distilla-marca ${className}` : 'distilla-marca'}
      style={style}
      fill="none"
      role={decorativo ? undefined : 'img'}
      aria-hidden={decorativo ? true : undefined}
      aria-label={decorativo ? undefined : rotulo}
      focusable="false"
      data-animado={animado && !reduzido ? '' : undefined}
    >
      <defs>
        <radialGradient id={`dg-${id}`} cx="45%" cy="62%" r="60%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor={CORES_DISTILLA.gota} />
          <stop offset="1" stopColor={CORES_DISTILLA.halo} />
        </radialGradient>
        {brilho ? (
          <filter id={`dh-${id}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" result="b" />
            <feFlood floodColor={CORES_DISTILLA.brilho} floodOpacity="0.85" />
            <feComposite in2="b" operator="in" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        ) : null}
      </defs>
      <g filter={brilho ? `url(#dh-${id})` : undefined}>
        <g className="dm-funil" stroke={CORES_DISTILLA.traco} strokeWidth={e} strokeLinecap="round" strokeLinejoin="round">
          {/* a barra do monograma */}
          <line x1="20" y1="22" x2="100" y2="22" />
          {/* as pernas convergem e descem pelo gargalo */}
          <path d="M 28 36 L 51 68 Q 54 72 54 77 L 54 80" />
          <path d="M 92 36 L 69 68 Q 66 72 66 77 L 66 80" />
        </g>
        {/* a gota: o destilado */}
        <path
          className="dm-gota"
          d="M 60 86 C 63 91 71 99 71 105 A 11 11 0 0 1 49 105 C 49 99 57 91 60 86 Z"
          fill={`url(#dg-${id})`}
        />
        {/* o corte da máscara do Vega */}
        <line className="dm-corte" x1="50" y1="92" x2="72" y2="114" stroke={CORES_DISTILLA.corte} strokeWidth={e * 0.72} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** Estilos do emblema animado (gota pingando, funil respirando). Entram uma vez, junto do VegaEstilos. */
export const DISTILLA_CSS = `
.distilla-marca[data-animado] .dm-gota { transform-box: fill-box; transform-origin: 50% 0%; animation: dm-pinga 2.4s cubic-bezier(.45,0,.3,1) infinite; }
.distilla-marca[data-animado] .dm-funil { animation: dm-respira 2.4s ease-in-out infinite; }
@keyframes dm-pinga { 0% { transform: translateY(-6px) scale(.55); opacity: 0; } 35% { transform: translateY(0) scale(1); opacity: 1; } 80% { transform: translateY(0) scale(1); opacity: 1; } 100% { transform: translateY(5px) scale(.96); opacity: 0; } }
@keyframes dm-respira { 0%, 100% { opacity: .82; } 35% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .distilla-marca .dm-gota, .distilla-marca .dm-funil { animation: none !important; } }
`;
