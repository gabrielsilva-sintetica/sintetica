'use client';

// O retrato do Spider (hero): a peça do GPT com upscaling no Gemini Pro e o loop do Grok Imagine (WebM com alfa).
// Com movimento reduzido ou sem loop, a imagem parada. Usado no topo da teia e na ficha do Manual de Bordo.
import React from 'react';
import { PECAS } from '../pecas/catalogo';
import { useMovimentoReduzidoDoNavegador } from '../pecas/PecaVisual';
import type { EstadoDoSpider } from './spider-api';
import estilos from './spider.module.css';

export function HeroDoSpider({ altura = 180, estado = 'tecendo', className }: { altura?: number; estado?: EstadoDoSpider; className?: string }) {
  const reduzido = useMovimentoReduzidoDoNavegador();
  const p = estado === 'consertando' ? PECAS['spider-hero-conserta'] : PECAS['spider-hero'];
  return (
    <div className={`${estilos.hero} ${className ?? ''}`} style={{ height: altura }} data-estado={estado}>
      <span className={estilos.heroFio} aria-hidden="true" />
      {'loop' in p && p.loop && !reduzido ? (
        <video key={p.loop} className={estilos.heroMidia} src={p.loop} poster={p.imagem} autoPlay loop muted playsInline aria-label="Spider, a aranha mecânica da teia" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={estilos.heroMidia} src={p.imagem} alt="Spider, a aranha mecânica da teia" />
      )}
    </div>
  );
}
