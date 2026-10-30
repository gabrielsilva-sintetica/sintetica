import React from 'react';
import type { IdDaPeca } from './catalogo';

export interface IconeDaPecaProps extends React.SVGProps<SVGSVGElement> {
  id: IdDaPeca | string;
  tamanho?: number;
  className?: string;
}

const LILAS = '#C084FC';

// Monograma do Vega normalizado (0 a 1) a partir de docs/marca/vega-monograma.svg (viewBox 177 170 900 900):
// barra, perna esquerda, perna direita, haste.
const MONOGRAMA: [number, number, number, number][] = [
  [0.251, 0.249, 0.748, 0.249],
  [0.44, 0.33, 0.22, 0.745],
  [0.559, 0.33, 0.781, 0.744],
  [0.5, 0.442, 0.5, 0.751],
];

/** O monograma dentro de um quadrado de lado `l` com o canto em (x, y). */
function Monograma({ x, y, l, cor = LILAS, traco = 1 }: { x: number; y: number; l: number; cor?: string; traco?: number }) {
  return (
    <g stroke={cor} strokeWidth={traco}>
      {MONOGRAMA.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x + x1 * l} y1={y + y1 * l} x2={x + x2 * l} y2={y + y2 * l} />
      ))}
    </g>
  );
}

/** Crateras em fileira ao longo de cada traço do monograma (a lua). */
function MonogramaEmCrateras({ x, y, l }: { x: number; y: number; l: number }) {
  const pontos = MONOGRAMA.flatMap(([x1, y1, x2, y2]) =>
    [0, 0.25, 0.5, 0.75, 1].map((t) => [x + (x1 + (x2 - x1) * t) * l, y + (y1 + (y2 - y1) * t) * l] as const),
  );
  return (
    <g fill={LILAS} stroke="none">
      {pontos.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={0.62} />
      ))}
    </g>
  );
}

function desenho(id: string) {
  switch (id) {
    case 'sol':
      // O sol é o Vega: núcleo com o monograma e a coroa em volta
      return (
        <>
          <circle cx="12" cy="12" r="6.2" />
          <Monograma x={8.4} y={8.6} l={7.2} traco={1.2} />
          <g stroke={LILAS} strokeWidth="1.2">
            <line x1="12" y1="1.8" x2="12" y2="3.8" />
            <line x1="12" y1="20.2" x2="12" y2="22.2" />
            <line x1="1.8" y1="12" x2="3.8" y2="12" />
            <line x1="20.2" y1="12" x2="22.2" y2="12" />
          </g>
          <g strokeWidth="1">
            <line x1="4.8" y1="4.8" x2="6.3" y2="6.3" />
            <line x1="17.7" y1="6.3" x2="19.2" y2="4.8" />
            <line x1="4.8" y1="19.2" x2="6.3" y2="17.7" />
            <line x1="17.7" y1="17.7" x2="19.2" y2="19.2" />
          </g>
        </>
      );
    case 'estacao-de-batalha':
      // Esfera com a trincheira equatorial e o monograma no prato do superlaser (em cima, à esquerda)
      return (
        <>
          <circle cx="12" cy="12" r="9.2" />
          <path d="M 2.9 12.8 Q 12 15.2 21.1 12.8" strokeWidth="1.1" stroke={LILAS} />
          <circle cx="8.6" cy="7.9" r="3.4" strokeWidth="1.2" />
          <Monograma x={6.3} y={5.7} l={4.6} traco={0.9} />
          <line x1="15.6" y1="17.6" x2="16.8" y2="15.4" strokeWidth="1" stroke={LILAS} />
        </>
      );
    case 'estacao-vega':
      // Anel atravessado na diagonal pelo corte lilás, monograma no núcleo, hangares nas pontas da horizontal
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3.4" strokeWidth="1.2" />
          <Monograma x={9.6} y={9.7} l={4.8} cor="currentColor" traco={0.9} />
          <line x1="10.8" y1="3.6" x2="20.6" y2="16.4" stroke={LILAS} strokeWidth="2.2" />
          <rect x="1.4" y="10.9" width="2.8" height="2.2" rx="1" strokeWidth="1.1" />
          <rect x="19.8" y="10.9" width="2.8" height="2.2" rx="1" strokeWidth="1.1" />
        </>
      );
    case 'estacao':
      // Módulo octogonal com o escudo da máscara e o corte, dois painéis lilás inclinados, antenas
      return (
        <>
          <path d="M 9.6 7.6 L 14.4 7.6 L 16.4 9.6 L 16.4 14.4 L 14.4 16.4 L 9.6 16.4 L 7.6 14.4 L 7.6 9.6 Z" strokeWidth="1.3" />
          <path d="M 12 9.4 C 13.5 9.4 14 10.6 14 11.7 C 14 13.1 13 14.2 12 14.6 C 11 14.2 10 13.1 10 11.7 C 10 10.6 10.5 9.4 12 9.4 Z" strokeWidth="1" />
          <line x1="11.6" y1="10.6" x2="13" y2="12.6" stroke={LILAS} strokeWidth="1" />
          <polygon points="1.8,4.6 4.4,4 6,19.4 3.4,20" stroke={LILAS} strokeWidth="1.1" />
          <polygon points="22.2,4.6 19.6,4 18,19.4 20.6,20" stroke={LILAS} strokeWidth="1.1" />
          <line x1="5.2" y1="12" x2="7.6" y2="12" strokeWidth="1.1" />
          <line x1="16.4" y1="12" x2="18.8" y2="12" strokeWidth="1.1" />
          <line x1="12" y1="7.6" x2="12" y2="3.6" strokeWidth="1" />
          <line x1="12" y1="16.4" x2="12" y2="20.4" strokeWidth="1" />
          <circle cx="12" cy="2.8" r="0.8" fill={LILAS} stroke="none" />
          <circle cx="12" cy="21.2" r="0.8" fill={LILAS} stroke="none" />
        </>
      );
    case 'satelite':
      // Satélite do agente: corpo redondo, a placa onde a logo é gravada e dois painéis com o corte
      return (
        <>
          <circle cx="12" cy="12" r="6.6" />
          <circle cx="12.6" cy="12.2" r="3.4" stroke={LILAS} strokeWidth="1.2" />
          <polygon points="1.6,8.6 4.6,7.6 5.4,13.4 2.4,14.4" stroke={LILAS} strokeWidth="1" />
          <polygon points="22.4,8.6 19.4,7.6 18.6,13.4 21.6,14.4" stroke={LILAS} strokeWidth="1" />
          <line x1="8.6" y1="6" x2="7.6" y2="3.2" strokeWidth="1" />
          <line x1="15.4" y1="6" x2="16.4" y2="3.2" strokeWidth="1" />
        </>
      );
    case 'lua':
      // Lua com o monograma desenhado por crateras em fileira
      return (
        <>
          <circle cx="12" cy="12" r="9.2" />
          <MonogramaEmCrateras x={3.8} y={3.9} l={16.4} />
        </>
      );
    case 'nave':
      // Monograma deitado apontando para a direita: barra = asa da frente (vertical, à direita), pernas = asas
      // traseiras abrindo em V para a esquerda com um motor em cada ponta, haste = fuselagem
      return (
        <>
          <line x1="18.4" y1="4.6" x2="18.4" y2="19.4" strokeWidth="1.6" />
          <path d="M 6.4 12 L 20.4 12 L 22.4 12" strokeWidth="1.6" />
          <line x1="15" y1="10.8" x2="6.2" y2="6" strokeWidth="1.4" />
          <line x1="15" y1="13.2" x2="6.2" y2="18" strokeWidth="1.4" />
          <g stroke={LILAS} strokeWidth="1.8">
            <line x1="1.8" y1="6" x2="5" y2="6" />
            <line x1="1.8" y1="18" x2="5" y2="18" />
          </g>
          <line x1="10" y1="12" x2="16" y2="12" stroke={LILAS} strokeWidth="1" />
        </>
      );
    default:
      // Planetas e peças sem ícone próprio: esfera com anel
      return (
        <>
          <circle cx="12" cy="12" r="6" />
          <ellipse cx="12" cy="12" rx="10" ry="3.4" transform="rotate(-25 12 12)" stroke={LILAS} strokeWidth="1.2" />
        </>
      );
  }
}

/**
 * Ícones vetoriais das peças da frota, desenhados como as peças estão na tela (public/painel/galaxia) e com o
 * monograma nas coordenadas da marca (docs/marca). Traço em currentColor com o lilás de destaque; nítidos de 12 a 32 px,
 * onde a imagem raster vira borrão (mapa de sistemas, cartão flutuante, legendas).
 */
export function IconeDaPeca({ id, tamanho = 20, className, style, ...props }: IconeDaPecaProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={tamanho}
      height={tamanho}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
      aria-hidden={props['aria-label'] ? undefined : true}
      data-icone={id}
      {...props}
    >
      {desenho(id)}
    </svg>
  );
}
