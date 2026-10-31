'use client';

// A porta da doca de naves, desenhada em código sobre a boca da doca (a da peça do GPT ou a do bordo do corpo): duas folhas
// de blindagem que correm para os lados, o interior âmbar que acende, luzes de estado e o feixe de luz que escapa quando
// abre. A abertura (0 a 1) vem da variável CSS `--aberta` do grupo `data-doca`, que a nave escreve a cada quadro
// (faseDaNave em docas.ts); sem nave a porta fica fechada. De longe é só um ponto de luz (nível de detalhe).
import React, { useContext, useId } from 'react';
import { NivelDeDetalheContexto } from '../../../components/pecas/PecaVisual';

export interface DocaDeNavesProps {
  /** valor de `data-doca` (idDaDoca em docas.ts) */
  id: string;
  x: number;
  y: number;
  /** largura da boca, em unidades do mundo */
  largura: number;
  /** direção para onde a boca olha, em graus (90 = para baixo, como nas peças desenhadas) */
  ang?: number;
  /** a doca está com problema: luzes vermelhas e a porta não abre */
  alerta?: boolean;
}

export function DocaDeNaves({ id, x, y, largura: w, ang = 90, alerta = false }: DocaDeNavesProps) {
  const nivel = useContext(NivelDeDetalheContexto);
  const uid = useId().replace(/:/g, '');
  const h = w * 0.42;
  const longe = nivel.pxPorUnidade * w < 15;
  const cor = alerta ? '#f87171' : '#fbbf24';
  const abre = 'var(--aberta, 0)';
  return (
    <g data-doca={id} transform={`translate(${x} ${y}) rotate(${ang - 90})`} pointerEvents="none">
      {longe ? (
        <circle r={Math.max(1.2, w * 0.18)} fill={cor} style={{ opacity: `calc(0.25 + 0.7 * ${abre})` }} />
      ) : (
        <>
          <defs>
            <linearGradient id={`d-luz-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff3c4" />
              <stop offset="45%" stopColor={cor} />
              <stop offset="100%" stopColor="#7c2d12" />
            </linearGradient>
            <linearGradient id={`d-folha-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3a4250" />
              <stop offset="100%" stopColor="#11151c" />
            </linearGradient>
            <linearGradient id={`d-feixe-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={cor} stopOpacity="0.55" />
              <stop offset="100%" stopColor={cor} stopOpacity="0" />
            </linearGradient>
            <clipPath id={`d-boca-${uid}`}>
              <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.12} />
            </clipPath>
          </defs>
          {/* feixe de luz que escapa quando a porta abre */}
          <polygon points={`${-w * 0.42},${h / 2} ${w * 0.42},${h / 2} ${w * 0.95},${h * 3.2} ${-w * 0.95},${h * 3.2}`} fill={`url(#d-feixe-${uid})`} style={{ opacity: abre }} />
          {/* moldura e interior */}
          <rect x={-w / 2 - w * 0.05} y={-h / 2 - w * 0.05} width={w * 1.1} height={h + w * 0.1} rx={h * 0.2} fill="#0b0d12" stroke={cor} strokeOpacity="0.55" strokeWidth={Math.max(0.25, w * 0.012)} />
          <g clipPath={`url(#d-boca-${uid})`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#05060a" />
            <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={`url(#d-luz-${uid})`} style={{ opacity: `calc(${abre} * 0.9)` }} />
            {/* trilhos de pouso no piso da baia */}
            {[-0.3, 0, 0.3].map((k) => (
              <line key={k} x1={k * w} y1={-h * 0.1} x2={k * w * 1.25} y2={h / 2} stroke="#fff7d6" strokeWidth={Math.max(0.15, w * 0.008)} style={{ opacity: `calc(${abre} * 0.7)` }} />
            ))}
            {/* as duas folhas: correm para os lados e somem dentro da moldura */}
            <g style={{ transform: `translateX(calc(${abre} * ${-w * 0.5}px))` }}>
              <rect x={-w / 2} y={-h / 2} width={w / 2 + w * 0.01} height={h} fill={`url(#d-folha-${uid})`} />
              <path d={`M ${-w / 2} ${h * 0.3} h ${w / 2} M ${-w / 2} ${-h * 0.3} h ${w / 2}`} stroke="#aeb9ca" strokeOpacity="0.35" strokeWidth={Math.max(0.15, w * 0.008)} />
              <path d={`M ${-w * 0.45} ${-h / 2} l ${h * 0.5} ${h} M ${-w * 0.3} ${-h / 2} l ${h * 0.5} ${h} M ${-w * 0.15} ${-h / 2} l ${h * 0.5} ${h}`} stroke={cor} strokeOpacity="0.5" strokeWidth={Math.max(0.2, w * 0.012)} />
            </g>
            <g style={{ transform: `translateX(calc(${abre} * ${w * 0.5}px))` }}>
              <rect x={-w * 0.01} y={-h / 2} width={w / 2 + w * 0.01} height={h} fill={`url(#d-folha-${uid})`} />
              <path d={`M 0 ${h * 0.3} h ${w / 2} M 0 ${-h * 0.3} h ${w / 2}`} stroke="#aeb9ca" strokeOpacity="0.35" strokeWidth={Math.max(0.15, w * 0.008)} />
              <path d={`M ${w * 0.45} ${-h / 2} l ${-h * 0.5} ${h} M ${w * 0.3} ${-h / 2} l ${-h * 0.5} ${h} M ${w * 0.15} ${-h / 2} l ${-h * 0.5} ${h}`} stroke={cor} strokeOpacity="0.5" strokeWidth={Math.max(0.2, w * 0.012)} />
            </g>
          </g>
          {/* luzes de estado nos cantos da moldura */}
          {[-1, 1].map((l) => (
            <circle key={l} cx={l * (w / 2 + w * 0.02)} cy={-h / 2} r={Math.max(0.5, w * 0.03)} fill={cor} style={{ opacity: `calc(0.45 + 0.55 * ${abre})` }} />
          ))}
        </>
      )}
    </g>
  );
}
