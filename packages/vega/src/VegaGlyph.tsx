'use client';

// O símbolo do Vega: as três barras da marca. Estrela (oficial) ou garra (brincadeira), nos estados do contrato 10.

import { useRef, type CSSProperties } from 'react';
import { CENTRO, COMPRIMENTO, RAIO_DA_ORBITA, espessuraPara } from './geometria';
import { useLoopPausado, useMovimentoReduzido } from './movimento';
import { VegaEstilos } from './estilos';
import type { VegaEstado, VegaModo } from './tipos';

const ROTULO: Record<VegaModo, Record<VegaEstado, string>> = {
  monograma: {
    nascendo: 'Vega',
    repouso: 'Vega em repouso',
    pensando: 'Vega pensando',
    roteando: 'Vega roteando o trabalho',
    esperando_voce: 'Vega esperando a sua decisão',
    ouvindo: 'Vega ouvindo você',
    erro: 'Vega: erro',
    concluido: 'Vega: concluído',
    mascarado: 'Vega de máscara, em modo sério',
  },
  estrela: {
    nascendo: 'Vega',
    repouso: 'Vega em repouso',
    pensando: 'Vega pensando',
    roteando: 'Vega roteando o trabalho',
    esperando_voce: 'Vega esperando a sua decisão',
    ouvindo: 'Vega ouvindo você',
    erro: 'Vega: erro',
    concluido: 'Vega: concluído',
    mascarado: 'Vega de máscara, em modo sério',
  },
  garra: {
    nascendo: 'Vega',
    repouso: 'Vega em guarda',
    pensando: 'Vega pensando',
    roteando: 'Vega: Rolling Crystal Flash',
    esperando_voce: 'Vega esperando a sua decisão',
    ouvindo: 'Vega ouvindo você',
    erro: 'Vega: a garra caiu',
    concluido: 'Vega: golpe de conclusão',
    mascarado: 'Vega de máscara, em modo sério',
  },
};

export function rotuloDoVega(modo: VegaModo, estado: VegaEstado): string {
  return ROTULO[modo][estado];
}

export interface VegaGlyphProps {
  modo?: VegaModo;
  estado?: VegaEstado;
  tamanho?: number;
  rotulo?: string;
  decorativo?: boolean;
  orbita?: boolean;
  className?: string;
  style?: CSSProperties;
}

const NOS_DA_ORBITA = [-90, -18, 54, 126, 198];

export function VegaGlyph({
  modo = 'estrela',
  estado = 'repouso',
  tamanho = 48,
  rotulo,
  decorativo = false,
  orbita,
  className,
  style,
}: VegaGlyphProps) {
  const ref = useRef<SVGSVGElement>(null);
  const reduzido = useMovimentoReduzido();
  const pausado = useLoopPausado(ref);
  const modoVisivel: VegaModo = estado === 'mascarado' || estado === 'nascendo' ? 'estrela' : modo;
  const espessura = espessuraPara(tamanho);
  const mostrarOrbita = orbita ?? tamanho >= 48;
  const barra = (n: 1 | 2 | 3) => (
    <rect
      className={`vg-b vg-b${n}`}
      x={-COMPRIMENTO / 2}
      y={-espessura / 2}
      width={COMPRIMENTO}
      height={espessura}
      rx={espessura / 2}
    />
  );
  return (
    <>
      <VegaEstilos />
      <svg
        ref={ref}
        className={className ? `vega ${className}` : 'vega'}
        style={style}
        viewBox="0 0 120 120"
        width={tamanho}
        height={tamanho}
        data-modo={modoVisivel}
        data-estado={estado}
        data-reduzido={reduzido ? '' : undefined}
        data-pausado={pausado ? '' : undefined}
        role={decorativo ? undefined : 'img'}
        aria-hidden={decorativo ? true : undefined}
        aria-label={decorativo ? undefined : (rotulo ?? rotuloDoVega(modoVisivel, estado))}
        focusable="false"
      >
        <g transform={`translate(${CENTRO} ${CENTRO})`}>
          {mostrarOrbita ? (
            <g className="vg-orbita">
              <circle r={RAIO_DA_ORBITA} />
              {NOS_DA_ORBITA.map((grau) => (
                <circle
                  key={grau}
                  className="vg-no"
                  r={3.5}
                  cx={RAIO_DA_ORBITA * Math.cos((grau * Math.PI) / 180)}
                  cy={RAIO_DA_ORBITA * Math.sin((grau * Math.PI) / 180)}
                />
              ))}
            </g>
          ) : null}
          <g className="vg-corpo">
            {barra(1)}
            {barra(2)}
            {barra(3)}
          </g>
        </g>
      </svg>
    </>
  );
}
