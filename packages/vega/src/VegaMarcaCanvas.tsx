'use client';

// VegaMarcaCanvas: Versão em Canvas 2D da geometria oficial do Monograma Sintetica.
// Base: packages/ui/src/components/canvas/Emblem.tsx e geometria-marca.ts.
// Pausa fora de vista, respeita DPR <= 2 e prefers-reduced-motion.

import React, { useEffect, useRef } from 'react';
import {
  SEGMENTS,
  type Pose,
  lerp,
  poseNascimento,
  POSES_GARRA,
  espessuraOptica,
  CORES,
} from './geometria-marca';
import { isMotionOff, observeActivity, onMotionChange } from './movimento';
import type { VegaEstado, VegaModo } from './tipos';

export interface VegaMarcaCanvasProps {
  modo?: VegaModo;
  estado?: VegaEstado;
  progresso?: number;
  className?: string;
  largura?: number;
  altura?: number;
  rotulo?: string;
}

export const VegaMarcaCanvas: React.FC<VegaMarcaCanvasProps> = ({
  modo = 'monograma',
  estado = 'repouso',
  progresso,
  className,
  largura,
  altura,
  rotulo = 'Monograma Vega',
}) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let raf = 0;
    let localTime = 0;
    let active = false;

    const render = () => {
      const reduced = isMotionOff();
      const p =
        progresso !== undefined
          ? progresso
          : reduced
          ? 1
          : estado === 'nascendo'
          ? Math.min(1, localTime / 1.1)
          : (Math.sin(localTime * 1.5) + 1) / 2;

      const rect = canvas.getBoundingClientRect();
      const w = largura ?? rect.width ?? 300;
      const h = altura ?? rect.height ?? 300;
      const size = Math.min(w, h);
      if (!size) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const scale = size / 1254;
      const ox = (w - 1254 * scale) / 2;
      const oy = (h - 1254 * scale) / 2;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);
      ctx.lineWidth = espessuraOptica(size);
      ctx.lineCap = 'round';

      // Cor por estado
      if (estado === 'erro') ctx.strokeStyle = CORES.erro;
      else if (estado === 'esperando_voce') ctx.strokeStyle = CORES.decisao;
      else ctx.strokeStyle = CORES.vega;

      SEGMENTS.forEach((seg) => {
        if (modo === 'garra' && seg.id === 'top') return;

        let pose: Pose;
        if (modo === 'garra') {
          pose = POSES_GARRA[seg.id];
        } else if (estado === 'nascendo') {
          pose = poseNascimento(seg, p);
        } else if (estado === 'erro') {
          const k0 = seg.k0;
          const deslocX = seg.id === 'top' ? -40 : seg.id === 'mid-left' || seg.id === 'mid-right' ? 35 : 0;
          pose = { ...k0, cx: k0.cx + deslocX };
        } else {
          pose = seg.k2;
        }

        const rad = (pose.angle * Math.PI) / 180;
        const half = pose.len / 2;
        const x1 = pose.cx - Math.cos(rad) * half;
        const y1 = pose.cy - Math.sin(rad) * half;
        const x2 = pose.cx + Math.cos(rad) * half;
        const y2 = pose.cy + Math.sin(rad) * half;

        // Efeito pensando: onda de opacidade por camada (scout -> worker -> manager)
        if (estado === 'pensando' && !reduced) {
          const layerPhase = seg.papel === 'scout' ? 0 : seg.papel === 'worker' ? 0.7 : 1.4;
          const op = 0.35 + 0.65 * ((Math.sin(localTime * 4 - layerPhase) + 1) / 2);
          ctx.globalAlpha = op;
        } else if (estado === 'repouso' && seg.papel === 'scout' && !reduced) {
          ctx.globalAlpha = 0.75 + 0.25 * ((Math.sin(localTime * 2) + 1) / 2);
        } else {
          ctx.globalAlpha = 1;
        }

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });

      ctx.restore();

      if (active && !reduced && (progresso === undefined || estado === 'pensando' || estado === 'repouso')) {
        localTime += 0.016;
        raf = requestAnimationFrame(render);
      }
    };

    const stopObs = observeActivity(canvas, (isActive: boolean) => {
      active = isActive;
      if (active) render();
      else cancelAnimationFrame(raf);
    });

    const stopMotion = onMotionChange(() => {
      render();
    });

    render();

    return () => {
      stopObs();
      stopMotion();
      cancelAnimationFrame(raf);
    };
  }, [modo, estado, progresso, largura, altura]);

  return (
    <canvas
      ref={ref}
      className={className}
      style={{ display: 'block', width: largura ? `${largura}px` : '100%', height: altura ? `${altura}px` : '100%' }}
      aria-label={rotulo}
    />
  );
};
