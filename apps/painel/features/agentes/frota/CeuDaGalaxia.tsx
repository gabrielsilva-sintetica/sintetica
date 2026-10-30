'use client';

// Camadas do céu da galáxia com efeito de paralaxe (D1c - Rodada 2).
// 3 camadas transparentes e emendáveis lado a lado (2048x2048) em public/painel/galaxia/ceu/:
// - ceu-fundo.webp: poeira de estrelas fina e esparsa (paralaxe 0.15)
// - ceu-nebulosa.webp: nebulosa violeta/lavanda <= 15% cobertura (paralaxe 0.35)
// - ceu-perto.webp: partículas hero maiores com brilho (paralaxe 0.70)
// Respeita movimento reduzido (camadas paradas).
import React from 'react';
import { useMovimentoReduzidoDoNavegador } from '../../../components/pecas/PecaVisual';
import estilos from './galaxia.module.css';

export interface CeuDaGalaxiaProps {
  deslocamento: { x: number; y: number };
  zoom?: number;
  className?: string;
}

export const CeuDaGalaxia = React.memo(function CeuDaGalaxia({
  deslocamento,
  zoom = 1,
  className,
}: CeuDaGalaxiaProps) {
  const reduzido = useMovimentoReduzidoDoNavegador();

  // Fatores de paralaxe especificados no roteiro
  const fFundo = 0.15;
  const fNebulosa = 0.35;
  const fPerto = 0.7;

  const transformFundo = reduzido
    ? undefined
    : `translate3d(${deslocamento.x * fFundo}px, ${deslocamento.y * fFundo}px, 0) scale(${1 + (zoom - 1) * 0.05})`;

  const transformNebulosa = reduzido
    ? undefined
    : `translate3d(${deslocamento.x * fNebulosa}px, ${deslocamento.y * fNebulosa}px, 0) scale(${1 + (zoom - 1) * 0.12})`;

  const transformPerto = reduzido
    ? undefined
    : `translate3d(${deslocamento.x * fPerto}px, ${deslocamento.y * fPerto}px, 0) scale(${1 + (zoom - 1) * 0.25})`;

  return (
    <div className={`${estilos.ceuCamadas} ${className ?? ''}`} aria-hidden="true">
      <div
        className={estilos.ceuCamadaFundo}
        style={{ transform: transformFundo }}
      />
      <div
        className={estilos.ceuCamadaNebulosa}
        style={{ transform: transformNebulosa }}
      />
      <div
        className={estilos.ceuCamadaPerto}
        style={{ transform: transformPerto }}
      />
    </div>
  );
});
