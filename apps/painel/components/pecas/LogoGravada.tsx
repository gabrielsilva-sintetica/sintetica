// Logo gravada no casco (pedido do Gabriel, 2026-10-30): no lugar da logo chapada por cima da peça, a forma da logo vira
// relevo de metal aceso — luz especular de cima à esquerda, corpo lilás e brilho em volta —, por um filtro de SVG.
// Serve para a logo da ferramenta no satélite do agente, a do Grok no casco da estação de batalha e a do projeto na
// superfície do planeta. Logo colorida (Claude, Gemini) entra na paleta da galáxia; nítida em qualquer zoom.
import React from 'react';

export const ID_DO_FILTRO = 'galaxia-gravacao';
export const ID_DO_FILTRO_SUAVE = 'galaxia-gravacao-suave';

/** Os dois filtros (casco: forte; planeta: luz de cidade espalhada). Uma vez dentro do <defs> do SVG. */
export function FiltrosDeGravacao() {
  return (
    <>
      <filter id={ID_DO_FILTRO} x="-25%" y="-25%" width="150%" height="150%" primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="0.012" result="relevo" />
        <feSpecularLighting in="relevo" surfaceScale="3" specularConstant="1.15" specularExponent="20" lightingColor="#F4F3F0" result="luz">
          <feDistantLight azimuth="225" elevation="42" />
        </feSpecularLighting>
        <feComposite in="luz" in2="SourceAlpha" operator="in" result="luzNaForma" />
        <feFlood floodColor="#C084FC" result="lilas" />
        <feComposite in="lilas" in2="SourceAlpha" operator="in" result="corpo" />
        <feGaussianBlur in="corpo" stdDeviation="0.05" result="brilho" />
        <feMerge>
          <feMergeNode in="brilho" />
          <feMergeNode in="corpo" />
          <feMergeNode in="luzNaForma" />
        </feMerge>
      </filter>
      <filter id={ID_DO_FILTRO_SUAVE} x="-25%" y="-25%" width="150%" height="150%" primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
        <feFlood floodColor="#E9D5FF" result="lavanda" />
        <feComposite in="lavanda" in2="SourceAlpha" operator="in" result="corpo" />
        <feGaussianBlur in="corpo" stdDeviation="0.035" result="brilho" />
        <feGaussianBlur in="SourceAlpha" stdDeviation="0.01" result="relevo" />
        <feSpecularLighting in="relevo" surfaceScale="2" specularConstant="0.9" specularExponent="16" lightingColor="#C084FC" result="luz">
          <feDistantLight azimuth="225" elevation="35" />
        </feSpecularLighting>
        <feComposite in="luz" in2="SourceAlpha" operator="in" result="luzNaForma" />
        <feMerge>
          <feMergeNode in="brilho" />
          <feMergeNode in="luzNaForma" />
        </feMerge>
      </filter>
    </>
  );
}

/**
 * A logo (qualquer imagem: só a forma conta) gravada num quadrado de lado `lado` centrado em (cx, cy).
 * `planeta`: gravação suave, espalhada na superfície (luz de cidade), em vez do relevo forte de casco.
 */
export function LogoGravada({
  href,
  cx,
  cy,
  lado,
  planeta = false,
  opacidade,
  clipPath,
}: {
  href: string;
  cx: number;
  cy: number;
  lado: number;
  planeta?: boolean;
  opacidade?: number;
  clipPath?: string;
}) {
  return (
    <image
      href={href}
      x={cx - lado / 2}
      y={cy - lado / 2}
      width={lado}
      height={lado}
      preserveAspectRatio="xMidYMid meet"
      filter={`url(#${planeta ? ID_DO_FILTRO_SUAVE : ID_DO_FILTRO})`}
      opacity={opacidade ?? (planeta ? 0.62 : 0.95)}
      clipPath={clipPath}
      style={{ mixBlendMode: 'screen', pointerEvents: 'none' }}
      aria-hidden="true"
      data-logo-gravada={href}
    />
  );
}
