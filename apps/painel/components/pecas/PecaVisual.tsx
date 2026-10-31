'use client';

// Uma peça visual do catálogo (catalogo.ts) dentro de um SVG: o loop com transparência quando existe e o movimento é
// permitido; a imagem parada no resto. Cada vídeo se pausa sozinho fora da tela. Usar em qualquer tela; a peça nova
// entra só no catálogo.
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { peca, type IdDaPeca } from './catalogo';
import { DECODIFICAR_NA_HORA } from './decodificar';

/**
 * Nível de detalhe de quem desenha as peças (a galáxia passa o zoom): quantos pixels de tela vale uma unidade do SVG e
 * se os vídeos podem tocar. Longe, cada peça usa a imagem pequena (256 px, em `/painel/galaxia/mini/`) e nenhum vídeo
 * carrega (menos o sol); de perto ou com o corpo focado, a imagem cheia e o loop. Fora da galáxia: detalhe total.
 */
export interface NivelDeDetalhe {
  pxPorUnidade: number;
  videos: boolean;
  /** raio mínimo da área de clique e toque de cada corpo, em unidades do SVG (fixo na tela, qualquer zoom) */
  raioDeToque: number;
  /** quem desenha a peça em níveis (a galáxia passa o motor de pirâmide, features/agentes/frota/lod/); sem ele, a imagem só */
  Corpo?: React.ComponentType<CorpoEmNiveisProps>;
}
/** O que o motor de níveis recebe: a chave do corpo (contrato docs/integracoes/niveis-de-detalhe.md) e a caixa. */
export interface CorpoEmNiveisProps {
  corpo: string;
  x: number;
  y: number;
  largura: number;
  altura?: number;
  limita?: boolean;
  ladrilhos?: boolean;
  desdeZero?: boolean;
  className?: string;
  children?: React.ReactNode;
}
/** Px do aparelho a partir dos quais o loop (720 a 1080 px) já estica: dali para perto, a peça parada em níveis. */
export const VIDEO_ATE = 900;
export const NivelDeDetalheContexto = createContext<NivelDeDetalhe>({ pxPorUnidade: 4, videos: true, raioDeToque: 0 });
const MINI_PX = 256;
const PASTA = '/painel/galaxia/';

/** A imagem certa para o tamanho na tela: a pequena quando basta (com folga de 15% para não piscar). */
export function imagemParaOTamanho(imagem: string, pixels: number): string {
  if (pixels > MINI_PX * 0.85 || !imagem.startsWith(PASTA) || imagem.slice(PASTA.length).includes('/')) return imagem;
  return `${PASTA}mini/${imagem.slice(PASTA.length)}`;
}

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
  /** com o motor de níveis: a peça segura a câmera quando esgota a pirâmide (o planeta, que vira superfície, não) */
  limita?: boolean;
  /** corpo próprio publicado sem deploy (máquina viva: `pecas/planeta-<projeto>`): se o índice tiver, a pirâmide dele cobre
   *  esta peça desde o nível 0; se não tiver, fica esta peça */
  corpoProprio?: string;
}

/** A peça posicionada no sistema de coordenadas do SVG (x, y = canto de cima à esquerda). */
/** Tela de toque (celular, tablet): vídeo com alfa dentro de SVG pesa e trava; ali as peças ficam paradas, o sol também: no
 * Chrome do Android e no WebView do APK o vídeo dentro de `foreignObject` vira camada própria que não segue o transform da
 * câmera (o sol ficava parado no meio enquanto só o céu andava). */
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

export function PecaNoSvg({ id, x, y, largura, altura = largura, className, parada = false, limita = true, corpoProprio }: PecaNoSvgProps) {
  const p = peca(id);
  const reduzido = useMovimentoReduzidoDoNavegador();
  const toque = useTelaDeToque();
  const nivel = useContext(NivelDeDetalheContexto);
  const semVideo = !nivel.videos && id !== 'sol';
  const pixels = Math.max(largura, altura) * nivel.pxPorUnidade;
  const { Corpo } = nivel;
  if (Corpo && corpoProprio) {
    return (
      <Corpo corpo={corpoProprio} x={x} y={y} largura={largura} altura={altura} limita={limita} desdeZero className={className}>
        <image {...DECODIFICAR_NA_HORA} href={imagemParaOTamanho(p.imagem, pixels)} x={x} y={y} width={largura} height={altura} data-peca={p.id} />
      </Corpo>
    );
  }
  if (!p.loop || parada || reduzido || semVideo || toque || (Corpo && pixels > VIDEO_ATE)) {
    const imagem = imagemParaOTamanho(p.imagem, pixels);
    if (!Corpo) return <image {...DECODIFICAR_NA_HORA} href={imagem} x={x} y={y} width={largura} height={altura} className={className} data-peca={p.id} />;
    return (
      <Corpo corpo={`pecas/${p.id}`} x={x} y={y} largura={largura} altura={altura} limita={limita} className={className}>
        <image {...DECODIFICAR_NA_HORA} href={imagem} x={x} y={y} width={largura} height={altura} data-peca={p.id} />
      </Corpo>
    );
  }
  const video = (
    <foreignObject x={x} y={y} width={largura} height={altura} pointerEvents="none" data-peca={p.id}>
      <VideoQueSePausa src={p.loop} poster={p.imagem} className={className} />
    </foreignObject>
  );
  // com o motor, o loop também se mede (o limite de zoom já vale antes de ele virar peça parada em níveis)
  return Corpo ? (
    <Corpo corpo={`pecas/${p.id}`} x={x} y={y} largura={largura} altura={altura} limita={limita} ladrilhos={false}>
      {video}
    </Corpo>
  ) : (
    video
  );
}
