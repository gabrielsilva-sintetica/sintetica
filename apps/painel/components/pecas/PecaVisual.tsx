'use client';

// Uma peça visual do catálogo (catalogo.ts) dentro de um SVG: o loop com transparência quando existe e o movimento é
// permitido; a imagem parada no resto. Cada vídeo se pausa sozinho fora da tela. Usar em qualquer tela; a peça nova
// entra só no catálogo.
import React, { useEffect, useRef, useState } from 'react';
import { peca, type IdDaPeca } from './catalogo';

export function useMovimentoReduzidoDoNavegador(): boolean {
  const [reduzido, setReduzido] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduzido(mq.matches);
    const aoMudar = (e: MediaQueryListEvent) => setReduzido(e.matches);
    mq.addEventListener('change', aoMudar);
    return () => mq.removeEventListener('change', aoMudar);
  }, []);
  return reduzido;
}

function VideoQueSePausa({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) v.play().catch(() => undefined);
      else v.pause();
    }, { threshold: 0.05 });
    obs.observe(v);
    return () => obs.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster={poster}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none' }}
      aria-hidden="true"
      data-peca-loop
    >
      <source src={src} type="video/webm" />
    </video>
  );
}

export interface PecaNoSvgProps {
  id: IdDaPeca;
  x: number;
  y: number;
  largura: number;
  altura?: number;
  className?: string;
  /** força a imagem parada (ex.: bot aposentado, muitas cópias na tela) */
  parada?: boolean;
}

/** A peça posicionada no sistema de coordenadas do SVG (x, y = canto de cima à esquerda). */
/** Tela de toque (celular, tablet): vídeo com alfa dentro de SVG pesa e trava; ali as peças ficam paradas, menos o sol. */
export function useTelaDeToque(): boolean {
  const [toque, setToque] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(pointer: coarse)');
    setToque(mq.matches);
    const aoMudar = (e: MediaQueryListEvent) => setToque(e.matches);
    mq.addEventListener('change', aoMudar);
    return () => mq.removeEventListener('change', aoMudar);
  }, []);
  return toque;
}

export function PecaNoSvg({ id, x, y, largura, altura = largura, className, parada = false }: PecaNoSvgProps) {
  const p = peca(id);
  const reduzido = useMovimentoReduzidoDoNavegador();
  const toque = useTelaDeToque();
  if (!p.loop || parada || reduzido || (toque && id !== 'sol')) {
    return <image href={p.imagem} x={x} y={y} width={largura} height={altura} className={className} data-peca={p.id} />;
  }
  return (
    <foreignObject x={x} y={y} width={largura} height={altura} pointerEvents="none" data-peca={p.id}>
      <VideoQueSePausa src={p.loop} poster={p.imagem} className={className} />
    </foreignObject>
  );
}
