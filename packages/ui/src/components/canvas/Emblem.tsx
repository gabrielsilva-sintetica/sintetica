'use client';

import React, { useEffect, useRef } from 'react';
import { isMotionOff, observeActivity, onMotionChange } from '../../lib/motion';

interface Pose {
  readonly cx: number;
  readonly cy: number;
  readonly angle: number;
  readonly len: number;
}

interface Segment {
  readonly id: string;
  readonly k0: Pose;
  readonly k1: Pose;
  readonly k2: Pose;
  readonly window: readonly [number, number];
}

const SEGMENTS: readonly Segment[] = [
  {
    id: 'top',
    k0: { cx: 630, cy: 493, angle: 0, len: 500 },
    k1: { cx: 630, cy: 493, angle: 0, len: 500 },
    k2: { cx: 626.5, cy: 394, angle: 0, len: 447 },
    window: [0.3, 0.92],
  },
  {
    id: 'mid-left',
    k0: { cx: 505, cy: 626, angle: 180, len: 250 },
    k1: { cx: 499.5, cy: 626, angle: 180, len: 239 },
    k2: { cx: 474, cy: 653.5, angle: 117.96, len: 423 },
    window: [0.16, 0.82],
  },
  {
    id: 'mid-right',
    k0: { cx: 755, cy: 626, angle: 0, len: 250 },
    k1: { cx: 760.5, cy: 626, angle: 0, len: 239 },
    k2: { cx: 780, cy: 653.5, angle: 61.8, len: 423 },
    window: [0.16, 0.82],
  },
  {
    id: 'low-left',
    k0: { cx: 505, cy: 759, angle: 180, len: 250 },
    k1: { cx: 499.5, cy: 759, angle: 180, len: 239 },
    k2: { cx: 627, cy: 707, angle: 90, len: 278 },
    window: [0.26, 1],
  },
  {
    id: 'low-right',
    k0: { cx: 755, cy: 759, angle: 0, len: 250 },
    k1: { cx: 760.5, cy: 759, angle: 0, len: 239 },
    k2: { cx: 627, cy: 707, angle: 90, len: 278 },
    window: [0.26, 1],
  },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const Emblem: React.FC<{ readonly className?: string; readonly progress?: number }> = ({
  className,
  progress: explicitProgress,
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
        explicitProgress !== undefined
          ? explicitProgress
          : reduced
          ? 1
          : (Math.sin(localTime * 1.5) + 1) / 2;

      const rect = canvas.getBoundingClientRect();
      const size = Math.min(rect.width, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      const scale = size / 1254;
      const ox = (rect.width - 1254 * scale) / 2;
      const oy = (rect.height - 1254 * scale) / 2;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);
      ctx.lineWidth = 42;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#c084fc';
      ctx.shadowColor = 'rgba(168, 85, 247, 0.6)';
      ctx.shadowBlur = 24;

      SEGMENTS.forEach((seg) => {
        let pose: Pose;
        if (p < 0.2) {
          const t = p / 0.2;
          pose = {
            cx: lerp(seg.k0.cx, seg.k1.cx, t),
            cy: lerp(seg.k0.cy, seg.k1.cy, t),
            angle: lerp(seg.k0.angle, seg.k1.angle, t),
            len: lerp(seg.k0.len, seg.k1.len, t),
          };
        } else {
          const t = (p - 0.2) / 0.8;
          pose = {
            cx: lerp(seg.k1.cx, seg.k2.cx, t),
            cy: lerp(seg.k1.cy, seg.k2.cy, t),
            angle: lerp(seg.k1.angle, seg.k2.angle, t),
            len: lerp(seg.k1.len, seg.k2.len, t),
          };
        }

        const rad = (pose.angle * Math.PI) / 180;
        const half = pose.len / 2;
        const x1 = pose.cx - Math.cos(rad) * half;
        const y1 = pose.cy - Math.sin(rad) * half;
        const x2 = pose.cx + Math.cos(rad) * half;
        const y2 = pose.cy + Math.sin(rad) * half;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });

      ctx.restore();

      if (active && !reduced && explicitProgress === undefined) {
        localTime += 0.015;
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
  }, [explicitProgress]);

  return (
    <canvas
      ref={ref}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%' }}
      aria-label="Emblema da Sintetica"
    />
  );
};
