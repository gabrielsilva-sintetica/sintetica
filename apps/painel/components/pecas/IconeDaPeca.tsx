import React from 'react';
import type { IdDaPeca } from './catalogo';

export interface IconeDaPecaProps extends React.SVGProps<SVGSVGElement> {
  id: IdDaPeca | string;
  tamanho?: number;
  className?: string;
}

/**
 * Ícones vetoriais das peças da frota desenhados a partir das coordenadas exatas da marca Vega
 * (docs/marca/vega-monograma.svg e docs/marca/vega-mascara.svg).
 *
 * Traço principal em currentColor com o lilás #C084FC de destaque.
 * Legível e nítido de 12 a 32 px.
 */
export function IconeDaPeca({
  id,
  tamanho = 20,
  className,
  style,
  ...props
}: IconeDaPecaProps) {
  const estiloFinal: React.CSSProperties = {
    display: 'inline-block',
    verticalAlign: 'middle',
    flexShrink: 0,
    ...style,
  };

  switch (id) {
    case 'sol':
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
          style={estiloFinal}
          aria-hidden={props['aria-label'] ? undefined : true}
          {...props}
        >
          {/* Núcleo do Sol Vega */}
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="1.5" fill="#C084FC" stroke="none" />
          {/* Coroa solar cardeal */}
          <line x1="12" y1="2.5" x2="12" y2="5" />
          <line x1="12" y1="19" x2="12" y2="21.5" />
          <line x1="2.5" y1="12" x2="5" y2="12" />
          <line x1="19" y1="12" x2="21.5" y2="12" />
          {/* Sinapses / raios diagonais com destaque lilás */}
          <line x1="5.3" y1="5.3" x2="7" y2="7" stroke="#C084FC" strokeWidth="1.4" />
          <line x1="17" y1="7" x2="18.7" y2="5.3" stroke="#C084FC" strokeWidth="1.4" />
          <line x1="5.3" y1="18.7" x2="7" y2="17" stroke="#C084FC" strokeWidth="1.4" />
          <line x1="17" y1="17" x2="18.7" y2="18.7" stroke="#C084FC" strokeWidth="1.4" />
        </svg>
      );

    case 'estacao-de-batalha':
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
          style={estiloFinal}
          aria-hidden={props['aria-label'] ? undefined : true}
          {...props}
        >
          {/* Esfera da Estação de Batalha (Grok Bot central) */}
          <circle cx="12" cy="12" r="9" />
          {/* Trincheira equatorial */}
          <line x1="3.2" y1="12" x2="20.8" y2="12" strokeWidth="1" strokeDasharray="1.5 1.2" />
          {/* Prato do superlaser com monograma do Vega */}
          <circle cx="8" cy="8" r="3.2" strokeWidth="1.2" />
          {/* Monograma do Vega dentro do prato em lilás */}
          <line x1="6.5" y1="6.8" x2="9.5" y2="6.8" stroke="#C084FC" strokeWidth="0.9" />
          <line x1="7.3" y1="7.4" x2="6.6" y2="9.3" stroke="#C084FC" strokeWidth="0.8" />
          <line x1="8.7" y1="7.4" x2="9.4" y2="9.3" stroke="#C084FC" strokeWidth="0.8" />
          <line x1="8" y1="7.8" x2="8" y2="9.3" stroke="#C084FC" strokeWidth="0.8" />
        </svg>
      );

    case 'estacao-vega':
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
          style={estiloFinal}
          aria-hidden={props['aria-label'] ? undefined : true}
          {...props}
        >
          {/* Contorno da Máscara do Vega (geometria exata de vega-mascara.svg) */}
          <path d="M 12 3.6 C 16.8 3.6 18.4 8.4 18.4 12 C 18.4 16.4 15.2 19.6 12 20.4 C 8.8 19.6 5.6 16.4 5.6 12 C 5.6 8.4 7.2 3.6 12 3.6 Z" />
          {/* Fendas dos olhos / hangares */}
          <line x1="8.4" y1="10.4" x2="10.4" y2="10.6" strokeWidth="1.2" />
          <line x1="13.6" y1="10.6" x2="15.6" y2="10.4" strokeWidth="1.2" />
          {/* Corte diagonal lilás da marca */}
          <line x1="12.4" y1="7.2" x2="15.6" y2="13.6" stroke="#C084FC" strokeWidth="1.5" />
        </svg>
      );

    case 'estacao':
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
          style={estiloFinal}
          aria-hidden={props['aria-label'] ? undefined : true}
          {...props}
        >
          {/* Painéis laterais em corte */}
          <polygon points="2,8 7,10 7,14 2,12" strokeWidth="1.1" />
          <polygon points="22,8 17,10 17,14 22,12" strokeWidth="1.1" />
          {/* Conexões modulares */}
          <line x1="7" y1="12" x2="8.8" y2="12" strokeWidth="1.2" />
          <line x1="15.2" y1="12" x2="17" y2="12" strokeWidth="1.2" />
          {/* Módulo central em forma de máscara */}
          <path d="M 12 5.5 C 14.8 5.5 15.6 8.5 15.6 11.5 C 15.6 15 13.8 17.5 12 18.2 C 10.2 17.5 8.4 15 8.4 11.5 C 8.4 8.5 9.2 5.5 12 5.5 Z" strokeWidth="1.3" />
          {/* Corte lilás no módulo */}
          <line x1="12.2" y1="8" x2="14.4" y2="12.5" stroke="#C084FC" strokeWidth="1.3" />
        </svg>
      );

    case 'lua':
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
          style={estiloFinal}
          aria-hidden={props['aria-label'] ? undefined : true}
          {...props}
        >
          {/* Silhueta da Lua */}
          <circle cx="12" cy="12" r="9" />
          {/* Crateras que formam o monograma do Vega */}
          {/* Barra superior */}
          <circle cx="8" cy="8" r="0.9" fill="#C084FC" stroke="none" />
          <circle cx="12" cy="8" r="0.9" fill="#C084FC" stroke="none" />
          <circle cx="16" cy="8" r="0.9" fill="#C084FC" stroke="none" />
          {/* Pernas do monograma em crateras contornadas */}
          <circle cx="9.5" cy="12" r="1.1" strokeWidth="1" />
          <circle cx="7.5" cy="15.5" r="1.3" strokeWidth="1" />
          <circle cx="14.5" cy="12" r="1.1" strokeWidth="1" />
          <circle cx="16.5" cy="15.5" r="1.3" strokeWidth="1" />
          {/* Haste central em destaque lilás */}
          <circle cx="12" cy="12.8" r="0.9" fill="#C084FC" stroke="none" />
          <circle cx="12" cy="16" r="1" fill="#C084FC" stroke="none" />
        </svg>
      );

    case 'nave':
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
          style={estiloFinal}
          aria-hidden={props['aria-label'] ? undefined : true}
          {...props}
        >
          {/* Monograma do Vega deitado apontando para a direita */}
          {/* Barra traseira vertical */}
          <line x1="5" y1="6" x2="5" y2="18" strokeWidth="1.6" />
          {/* Haste frontal da fuselagem apontando para a direita */}
          <line x1="8.5" y1="12" x2="20" y2="12" strokeWidth="1.6" />
          {/* Asas delta com ângulo das pernas do monograma */}
          <line x1="6.8" y1="10.6" x2="15.5" y2="6.5" strokeWidth="1.4" />
          <line x1="6.8" y1="13.4" x2="15.5" y2="17.5" strokeWidth="1.4" />
          {/* Propulsão de plasma traseira em lilás */}
          <line x1="2.2" y1="12" x2="5" y2="12" stroke="#C084FC" strokeWidth="2" />
          {/* Corte lilás da cabine */}
          <line x1="11.5" y1="10.2" x2="13.5" y2="13.8" stroke="#C084FC" strokeWidth="1.3" />
        </svg>
      );

    default:
      // Fallback para planetas ou peças secundárias: esfera com anel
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
          style={estiloFinal}
          aria-hidden={props['aria-label'] ? undefined : true}
          {...props}
        >
          <circle cx="12" cy="12" r="6" />
          <ellipse
            cx="12"
            cy="12"
            rx="10"
            ry="3.4"
            transform="rotate(-25 12 12)"
            stroke="#C084FC"
            strokeWidth="1.2"
          />
        </svg>
      );
  }
}
