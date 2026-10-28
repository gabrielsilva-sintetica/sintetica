'use client';

import React, { useEffect, useRef } from 'react';
import { isMotionOff, observeActivity, onMotionChange } from '../../lib/motion';

const TAU = Math.PI * 2;
const POINTS = 144;

function organicRadius(theta: number, t: number): number {
  return (
    1 +
    0.09 * Math.sin(3 * theta + t * 0.7) +
    0.06 * Math.sin(5 * theta - t * 0.5 + 1.3) +
    0.035 * Math.sin(9 * theta + t * 0.9 + 0.4)
  );
}

function hexRadius(theta: number): number {
  const sector = Math.PI / 3;
  const local = ((theta % sector) + sector) % sector;
  return Math.cos(Math.PI / 6) / Math.cos(local - Math.PI / 6);
}

export const SynthesisCanvas: React.FC<{ readonly className?: string }> = ({ className }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let size = 0;
    let time = 0;
    let raf = 0;
    let active = false;
    let lastNow = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      size = Math.min(rect.width, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const shape = (radiusFn: (theta: number) => number, cx: number, cy: number, R: number, rot: number) => {
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < POINTS; i += 1) {
        const theta = (i / POINTS) * TAU;
        const r = R * radiusFn(theta);
        const x = cx + Math.cos(theta + rot) * r;
        const y = cy + Math.sin(theta + rot) * r;
        pts.push([x, y]);
      }
      return pts;
    };

    const render = (now: number) => {
      if (!lastNow) lastNow = now;
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      if (!isMotionOff()) {
        time += dt;
      }

      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const baseR = Math.min(w, h) * 0.35;

      const pts = shape((th) => organicRadius(th, time), cx, cy, baseR, time * 0.1);

      ctx.save();
      ctx.beginPath();
      pts.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Malha interna
      const hexPts = shape(hexRadius, cx, cy, baseR * 0.8, -time * 0.05);
      ctx.beginPath();
      hexPts.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.25)';
      ctx.stroke();

      ctx.restore();

      if (active && !isMotionOff()) {
        raf = requestAnimationFrame(render);
      }
    };

    const start = () => {
      cancelAnimationFrame(raf);
      lastNow = 0;
      raf = requestAnimationFrame(render);
    };

    resize();
    window.addEventListener('resize', resize);
    const stopObs = observeActivity(canvas, (isActive: boolean) => {
      active = isActive;
      if (active) start();
      else cancelAnimationFrame(raf);
    });

    const stopMotion = onMotionChange(() => {
      start();
    });

    start();

    return () => {
      window.removeEventListener('resize', resize);
      stopObs();
      stopMotion();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%' }}
      aria-hidden="true"
    />
  );
};
