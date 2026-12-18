'use client';

// O emblema do Atlas, a camada 1 da Sintetica (o agente interno que executa tudo no painel e carrega o céu onde o Vega
// trabalha): as duas pernas do monograma do Vega, que abrem, viram braços erguidos e sustentam a esfera armilar do céu.
// Anéis em ouro claro, halo cobalto e o corte lilás da máscara cruzando a esfera (a assinatura do Vega). Peça de
// referência: o emblema do GPT (a imagem fica no app em public/painel/atlas, descritor em assets-src/atlas/atlas-emblema.json).

import React, { type CSSProperties } from 'react';
import { useMovimentoReduzido } from '../movimento';
import { CORES } from '../geometria';

export const CORES_ATLAS = {
  traco: CORES.humano,
  aneis: '#FDE68A',
  halo: '#60A5FA',
  brilho: '#1D4ED8',
  ceu: '#1E1B4B',
  corte: CORES.vega,
} as const;

export interface AtlasMarcaProps {
  tamanho?: number;
  rotulo?: string;
  decorativo?: boolean;
  /** Esfera girando devagar e braços respirando (só com movimento permitido): o Atlas trabalhando. */
  animado?: boolean;
  /** Halo cobalto em volta dos traços. */
  brilho?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** Traços mais grossos nos tamanhos pequenos, como a máscara do Vega (legível a 16 px). */
function espessura(tamanho: number): number {
  if (tamanho <= 16) return 10;
  if (tamanho <= 24) return 8.5;
  if (tamanho <= 32) return 7.5;
  return 6.5;
}

export const AtlasMarca: React.FC<AtlasMarcaProps> = ({
  tamanho = 24,
  rotulo = 'Atlas',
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
      className={className ? `atlas-marca ${className}` : 'atlas-marca'}
      style={style}
      fill="none"
      role={decorativo ? undefined : 'img'}
      aria-hidden={decorativo ? true : undefined}
      aria-label={decorativo ? undefined : rotulo}
      focusable="false"
      data-animado={animado && !reduzido ? '' : undefined}
    >
      <defs>
        <radialGradient id={`ac-${id}`} cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor={CORES_ATLAS.brilho} stopOpacity="0.55" />
          <stop offset="1" stopColor={CORES_ATLAS.ceu} stopOpacity="0.9" />
        </radialGradient>
        {brilho ? (
          <filter id={`ah-${id}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" result="b" />
            <feFlood floodColor={CORES_ATLAS.brilho} floodOpacity="0.9" />
            <feComposite in2="b" operator="in" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        ) : null}
      </defs>
      <g filter={brilho ? `url(#ah-${id})` : undefined}>
        {/* o céu dentro da esfera */}
        <circle cx="60" cy="40" r="25" fill={`url(#ac-${id})`} />
        {/* os anéis da esfera armilar: equador e meridiano (giram devagar quando ele trabalha) */}
        <g className="am-aneis" stroke={CORES_ATLAS.aneis} strokeWidth={e * 0.62} strokeLinecap="round">
          <ellipse cx="60" cy="40" rx="25" ry="7" />
          <ellipse className="am-meridiano" cx="60" cy="40" rx="8" ry="25" />
        </g>
        {/* a esfera */}
        <circle cx="60" cy="40" r="25" stroke={CORES_ATLAS.traco} strokeWidth={e} />
        {/* as pernas do monograma abrem e viram os braços que sustentam o céu */}
        <g className="am-bracos" stroke={CORES_ATLAS.traco} strokeWidth={e} strokeLinecap="round" strokeLinejoin="round">
          <path d="M 55 108 L 55 92 Q 55 88 52 84 L 30 56" />
          <path d="M 65 108 L 65 92 Q 65 88 68 84 L 90 56" />
        </g>
        {/* o corte da máscara do Vega */}
        <line className="am-corte" x1="64" y1="25" x2="75" y2="47" stroke={CORES_ATLAS.corte} strokeWidth={e * 0.72} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** Estilos do emblema animado (meridiano girando, braços respirando). Entram uma vez, junto do VegaEstilos. */
export const ATLAS_CSS = `
.atlas-marca[data-animado] .am-meridiano { transform-box: fill-box; transform-origin: 50% 50%; animation: am-gira 3.2s linear infinite; }
.atlas-marca[data-animado] .am-bracos { animation: am-respira 3.2s ease-in-out infinite; }
@keyframes am-gira { 0% { transform: scaleX(1); } 25% { transform: scaleX(.15); } 50% { transform: scaleX(-1); } 75% { transform: scaleX(-.15); } 100% { transform: scaleX(1); } }
@keyframes am-respira { 0%, 100% { opacity: .82; } 50% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .atlas-marca .am-meridiano, .atlas-marca .am-bracos { animation: none !important; } }
`;
