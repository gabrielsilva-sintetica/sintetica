import React from 'react';
import type { IdDaPeca } from './catalogo';

export interface IconeDaPecaProps extends React.SVGProps<SVGSVGElement> {
  id: IdDaPeca | string;
  tamanho?: number;
  className?: string;
}

const LILAS = '#C084FC';

// A máscara do Vega (docs/marca/vega-mascara.svg, caixa 120 × 120): contorno, fendas dos olhos e o corte lilás. O Vega
// vem da logo da Sintetica mas não é ela: as peças dele levam a máscara, não o monograma.
const CONTORNO = 'M 60 18 C 84 18 92 42 92 60 C 92 82 76 98 60 102 C 44 98 28 82 28 60 C 28 42 36 18 60 18 Z';

/** A máscara centrada em (cx, cy), com altura ~0,7 de `l`. */
function Mascara({ cx, cy, l, cor = 'currentColor', traco = 1 }: { cx: number; cy: number; l: number; cor?: string; traco?: number }) {
  const k = l / 120;
  return (
    <g transform={`translate(${cx - l / 2} ${cy - l / 2}) scale(${k})`} strokeWidth={traco / k}>
      <path d={CONTORNO} stroke={cor} />
      <line x1="42" y1="52" x2="52" y2="53" stroke={cor} />
      <line x1="68" y1="53" x2="78" y2="52" stroke={cor} />
      <line x1="62" y1="36" x2="78" y2="68" stroke={LILAS} />
    </g>
  );
}

function desenho(id: string) {
  switch (id) {
    case 'sol':
      // O sol é o Vega: núcleo com a máscara e a coroa em volta
      return (
        <>
          <circle cx="12" cy="12" r="6.2" />
          <Mascara cx={12} cy={12} l={11} traco={1} />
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
      // Esfera com a trincheira equatorial e a máscara no prato do superlaser (em cima, à esquerda)
      return (
        <>
          <circle cx="12" cy="12" r="9.2" />
          <path d="M 2.9 12.8 Q 12 15.2 21.1 12.8" strokeWidth="1.1" stroke={LILAS} />
          <circle cx="8.6" cy="7.9" r="3.4" strokeWidth="1.2" />
          <Mascara cx={8.6} cy={7.9} l={6.4} traco={0.8} />
          <line x1="15.6" y1="17.6" x2="16.8" y2="15.4" strokeWidth="1" stroke={LILAS} />
        </>
      );
    case 'estacao-vega':
      // Anel atravessado na diagonal pelo corte lilás, a máscara no núcleo, hangares nas pontas da horizontal
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3.4" strokeWidth="1.2" />
          <Mascara cx={12} cy={12} l={6.4} traco={0.8} />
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
    case 'estaleiro':
      // Estaleiro (fábrica: Cursor Cloud, Colab, VM): doca em U, a nave em construção no meio, o braço de solda em
      // cima com o ponto aceso e a placa redonda da logo na ponta direita
      return (
        <>
          <path d="M 3 6.4 L 3 17.4 C 3 19 4 20 5.6 20 L 18.4 20 C 20 20 21 19 21 17.4 L 21 6.4" strokeWidth="1.4" />
          <path d="M 6.4 7.6 L 6.4 16.6 L 17.6 16.6 L 17.6 7.6" strokeWidth="1" />
          <path d="M 8.4 12.4 L 13.4 10.6 C 15 10.6 15.8 11.6 15.8 12.4 C 15.8 13.2 15 14.2 13.4 14.2 Z" stroke={LILAS} strokeWidth="1.1" />
          <line x1="12" y1="2.4" x2="12" y2="9" strokeWidth="1.1" />
          <line x1="9.4" y1="2.4" x2="14.6" y2="2.4" strokeWidth="1.1" />
          <circle cx="12" cy="9.8" r="0.9" fill="#FFB86B" stroke="none" />
          <circle cx="19.2" cy="18" r="1.6" stroke={LILAS} strokeWidth="1" />
        </>
      );
    case 'nave':
      // Caça esguio apontando para a direita: nariz no perfil da máscara com as fendas dos olhos, o corte lilás em
      // diagonal na fuselagem, asas varridas para trás e dois motores com chama violeta
      return (
        <>
          <path d="M 4.6 10.2 L 15.4 10 C 19.4 10 22.2 11 22.6 12 C 22.2 13 19.4 14 15.4 14 L 4.6 13.8 Z" strokeWidth="1.3" />
          <path d="M 11 10.1 L 7.2 3.8 L 5.2 4.2 L 7.4 10.2" strokeWidth="1.1" />
          <path d="M 11 13.9 L 7.2 20.2 L 5.2 19.8 L 7.4 13.8" strokeWidth="1.1" />
          <line x1="17.2" y1="11.6" x2="19.6" y2="11.6" strokeWidth="0.9" />
          <line x1="9.6" y1="10.4" x2="12.4" y2="13.6" stroke={LILAS} strokeWidth="1.3" />
          <g stroke={LILAS} strokeWidth="1.8">
            <line x1="1.2" y1="10.9" x2="3.6" y2="10.9" />
            <line x1="1.2" y1="13.1" x2="3.6" y2="13.1" />
          </g>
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
 * Ícones vetoriais das peças da frota, desenhados como as peças estão na tela (public/painel/galaxia) e com a
 * máscara do Vega nas coordenadas da marca (docs/marca). Traço em currentColor com o lilás de destaque; nítidos de 12 a 32 px,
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
