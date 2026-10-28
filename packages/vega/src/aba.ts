'use client';

// Presença na aba do navegador:
// 1. Ícone do MONOGRAMA desenhado no estado (16 e 32 px)
// 2. Título dinâmico: "Vega · <aba>" ou "(n) Vega espera você · Vega · <aba>"

import { useEffect } from 'react';
import { CORES } from './geometria';
import type { VegaEstado } from './tipos';

export function corDoEstado(estado: VegaEstado): string {
  if (estado === 'erro') return CORES.erro;
  if (estado === 'esperando_voce') return CORES.decisao;
  return CORES.vega;
}

/**
 * Desenha o monograma oficial Sintetica (A+T+i) otimizado para favicons (16 e 32 px)
 */
export function desenharMonogramaFavicon(
  ctx: CanvasRenderingContext2D,
  estado: VegaEstado,
  tamanho: number
): void {
  ctx.clearRect(0, 0, tamanho, tamanho);
  ctx.lineCap = 'round';
  ctx.strokeStyle = corDoEstado(estado);

  if (tamanho <= 16) {
    ctx.lineWidth = 2;
    if (estado === 'erro') {
      // 3 barras desalinhadas no erro
      ctx.beginPath();
      ctx.moveTo(2, 4);
      ctx.lineTo(11, 4);
      ctx.moveTo(5, 8);
      ctx.lineTo(14, 8);
      ctx.moveTo(3, 12);
      ctx.lineTo(12, 12);
      ctx.stroke();
      return;
    }

    // Monograma legível a 16 px (A+T+i)
    ctx.beginPath();
    // Topo (T)
    ctx.moveTo(3, 3.5);
    ctx.lineTo(13, 3.5);
    // Pernas do Λ (A)
    ctx.moveTo(8, 4.5);
    ctx.lineTo(3.5, 13.5);
    ctx.moveTo(8, 4.5);
    ctx.lineTo(12.5, 13.5);
    // Haste vertical (i)
    ctx.moveTo(8, 7.5);
    ctx.lineTo(8, 13.5);
    ctx.stroke();
    return;
  }

  // Tamanho 32 px ou superior
  const scale = tamanho / 32;
  ctx.lineWidth = 3.2 * scale;

  if (estado === 'erro') {
    ctx.beginPath();
    ctx.moveTo(4 * scale, 8 * scale);
    ctx.lineTo(24 * scale, 8 * scale);
    ctx.moveTo(10 * scale, 16 * scale);
    ctx.lineTo(29 * scale, 16 * scale);
    ctx.moveTo(6 * scale, 24 * scale);
    ctx.lineTo(26 * scale, 24 * scale);
    ctx.stroke();
    return;
  }

  // Monograma a 32 px
  ctx.beginPath();
  // Barra superior
  ctx.moveTo(6 * scale, 7 * scale);
  ctx.lineTo(26 * scale, 7 * scale);
  // Perna esquerda do Λ
  ctx.moveTo(16 * scale, 9 * scale);
  ctx.lineTo(7 * scale, 27 * scale);
  // Perna direita do Λ
  ctx.moveTo(16 * scale, 9 * scale);
  ctx.lineTo(25 * scale, 27 * scale);
  // Haste central
  ctx.moveTo(16 * scale, 15 * scale);
  ctx.lineTo(16 * scale, 27 * scale);
  ctx.stroke();
}

export function iconeDoEstado(estado: VegaEstado, tamanho = 32): string | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = tamanho;
  canvas.height = tamanho;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  desenharMonogramaFavicon(ctx, estado, tamanho);
  return canvas.toDataURL('image/png');
}

/**
 * Atualiza o favicon para o monograma no estado atual do Vega
 */
export function useVegaFavicon(estado: VegaEstado, ativo = true): void {
  useEffect(() => {
    if (!ativo || typeof document === 'undefined') return;
    const dados = iconeDoEstado(estado, 32);
    if (!dados) return;

    let link = document.head.querySelector<HTMLLinkElement>('link[rel="icon"][data-vega]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      link.type = 'image/png';
      link.setAttribute('data-vega', '');
      document.head.appendChild(link);
    }
    link.href = dados;
    link.setAttribute('data-vega-estado', estado);
  }, [estado, ativo]);

  useEffect(() => {
    if (!ativo || typeof document === 'undefined') return;
    return () => {
      document.head.querySelector('link[rel="icon"][data-vega]')?.remove();
    };
  }, [ativo]);
}

const PREFIXO = /^\(\d+\) Vega espera você · /;

export function formatarTituloVega(aba = 'Visão', pendencias = 0): string {
  const base = `Vega · ${aba}`;
  return pendencias > 0 ? `(${pendencias}) Vega espera você · ${base}` : base;
}

export function tituloComPendencias(titulo: string, pendencias: number): string {
  const base = titulo.replace(PREFIXO, '');
  return pendencias > 0 ? `(${pendencias}) Vega espera você · ${base}` : base;
}

export function useVegaTitle(pendencias: number, aba = 'Visão'): void {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const anterior = document.title;
    document.title = formatarTituloVega(aba, pendencias);
    return () => {
      document.title = anterior;
    };
  }, [pendencias, aba]);
}
