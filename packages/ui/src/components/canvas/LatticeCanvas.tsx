'use client';

import React, { useEffect, useRef } from 'react';
import { isMotionOff, observeActivity, onMotionChange } from '../../lib/motion';

interface Lattice {
  nodes: Array<[number, number, number]>;
  edges: Array<[number, number]>;
}

function proceduralLattice(): Lattice {
  const nodes: Array<[number, number, number]> = [];
  const count = 180;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const wobble = 0.86 + 0.14 * Math.sin(i * 1.7);
    nodes.push([Math.cos(theta) * r * 0.62 * wobble, y * 0.62 * wobble, Math.sin(theta) * r * 0.62 * wobble]);
  }
  const edges: Array<[number, number]> = [];
  for (let i = 0; i < count; i += 1) {
    const distances: Array<[number, number]> = [];
    for (let j = 0; j < count; j += 1) {
      if (i === j) continue;
      const dx = nodes[i][0] - nodes[j][0];
      const dy = nodes[i][1] - nodes[j][1];
      const dz = nodes[i][2] - nodes[j][2];
      distances.push([dx * dx + dy * dy + dz * dz, j]);
    }
    distances.sort((a, b) => a[0] - b[0]);
    for (let k = 0; k < 2; k += 1) {
      const j = distances[k][1];
      if (i < j) edges.push([i, j]);
    }
  }
  return { nodes, edges };
}

export const LatticeCanvas: React.FC<{ readonly className?: string }> = ({ className }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let time = 0;
    let raf = 0;
    let active = false;
    let lastNow = 0;

    const lattice = proceduralLattice();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const render = (now: number) => {
      if (!lastNow) lastNow = now;
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      if (!isMotionOff()) {
        time += dt * 0.4;
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const scale = Math.min(width, height) * 0.7;

      const cosY = Math.cos(time);
      const sinY = Math.sin(time);
      const cosX = Math.cos(time * 0.7);
      const sinX = Math.sin(time * 0.7);

      const projected = lattice.nodes.map(([x, y, z]) => {
        // Rotação Y
        const x1 = x * cosY + z * sinY;
        const z1 = -x * sinY + z * cosY;
        // Rotação X
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;

        const p = 1.6 / (1.6 + z2);
        return [cx + x1 * scale * p, cy + y2 * scale * p, z2];
      });

      // Arestas
      ctx.lineWidth = 1;
      lattice.edges.forEach(([i, j]) => {
        const p1 = projected[i];
        const p2 = projected[j];
        const depth = (p1[2] + p2[2]) / 2;
        const alpha = Math.max(0.08, Math.min(0.5, 0.3 + depth * 0.2));
        ctx.strokeStyle = `rgba(168, 85, 247, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
      });

      // Nós
      projected.forEach(([px, py, pz]) => {
        const alpha = Math.max(0.1, Math.min(0.8, 0.4 + pz * 0.3));
        ctx.fillStyle = `rgba(192, 132, 252, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        ctx.fill();
      });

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
