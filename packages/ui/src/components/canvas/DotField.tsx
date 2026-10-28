'use client';

import React, { useEffect, useRef } from 'react';
import { isMotionOff, observeActivity, onMotionChange } from '../../lib/motion';

interface DotFieldProps {
  readonly className?: string;
  readonly spacing?: number;
}

export const DotField: React.FC<DotFieldProps> = ({ className, spacing = 26 }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const host = canvas.parentElement ?? canvas;
    const fine = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    type Dot = { ax: number; ay: number; x: number; y: number; glow: number };
    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let raf = 0;
    let active = false;
    let mx = -1e4;
    let my = -1e4;
    let energy = 0;

    const RADIUS = 220;
    const PUSH = 28;

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const step = width < 640 ? spacing + 6 : spacing;
      const cols = Math.floor(width / step);
      const rows = Math.floor(height / step);
      const ox = (width - (cols - 1) * step) / 2;
      const oy = (height - (rows - 1) * step) / 2;
      dots = [];
      for (let i = 0; i < cols; i += 1) {
        for (let j = 0; j < rows; j += 1) {
          const ax = ox + i * step;
          const ay = oy + j * step;
          dots.push({ ax, ay, x: ax, y: ay, glow: 0 });
        }
      }
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.beginPath();
      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];
        if (d.glow < 0.05) {
          ctx.moveTo(d.x + 1, d.y);
          ctx.arc(d.x, d.y, 1, 0, Math.PI * 2);
        }
      }
      ctx.fill();

      // Pontos iluminados perto do mouse
      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];
        if (d.glow >= 0.05) {
          ctx.fillStyle = `rgba(168, 85, 247, ${0.15 + d.glow * 0.75})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, 1 + d.glow * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const tick = () => {
      const reduced = isMotionOff();
      energy = 0;
      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];
        const dx = d.ax - mx;
        const dy = d.ay - my;
        const dist2 = dx * dx + dy * dy;
        let targetX = d.ax;
        let targetY = d.ay;
        let targetGlow = 0;

        if (dist2 < RADIUS * RADIUS) {
          const dist = Math.sqrt(dist2) || 1;
          const f = (1 - dist / RADIUS) ** 2;
          targetX = d.ax + (dx / dist) * PUSH * f;
          targetY = d.ay + (dy / dist) * PUSH * f;
          targetGlow = f;
        }

        if (reduced) {
          d.x = d.ax;
          d.y = d.ay;
          d.glow = 0;
        } else {
          d.x += (targetX - d.x) * 0.2;
          d.y += (targetY - d.y) * 0.2;
          d.glow += (targetGlow - d.glow) * 0.2;
          energy += Math.abs(targetX - d.x) + Math.abs(targetY - d.y) + Math.abs(targetGlow - d.glow);
        }
      }

      drawFrame();

      if (active && !reduced && (energy > 0.1 || mx > -1e3)) {
        raf = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!fine) return;
      const rect = canvas.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };

    const onPointerLeave = () => {
      mx = -1e4;
      my = -1e4;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };

    build();
    drawFrame();
    window.addEventListener('resize', build);

    if (fine) {
      host.addEventListener('pointermove', onPointerMove as EventListener);
      host.addEventListener('pointerleave', onPointerLeave as EventListener);
    }

    const stopObs = observeActivity(canvas, (isActive: boolean) => {
      active = isActive;
      if (active) tick();
      else cancelAnimationFrame(raf);
    });

    return () => {
      window.removeEventListener('resize', build);
      if (fine) {
        host.removeEventListener('pointermove', onPointerMove as EventListener);
        host.removeEventListener('pointerleave', onPointerLeave as EventListener);
      }
      stopObs();
      cancelAnimationFrame(raf);
    };
  }, [spacing]);

  return (
    <canvas
      ref={ref}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%' }}
      aria-hidden="true"
    />
  );
};
