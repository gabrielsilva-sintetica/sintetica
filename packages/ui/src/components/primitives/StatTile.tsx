'use client';

import React from 'react';
import { cn } from '../../lib/cn';
import { Card } from './Card';
import { Counter } from '../canvas/Counter';

export interface StatTileProps {
  title: string;
  value: string | number;
  delta?: {
    value: string;
    trend: 'up' | 'down' | 'neutral';
    label?: string;
  };
  subtitle?: string;
  sparklineData?: number[];
  badge?: React.ReactNode;
  glass?: boolean;
  glow?: boolean;
  className?: string;
}

export const StatTile: React.FC<StatTileProps> = ({
  title,
  value,
  delta,
  subtitle,
  sparklineData,
  badge,
  glass = false,
  glow = false,
  className,
}) => {
  // Gera coordenadas SVG do sparkline
  const renderSparkline = () => {
    if (!sparklineData || sparklineData.length < 2) return null;

    const width = 120;
    const height = 36;
    const padding = 2;
    const min = Math.min(...sparklineData);
    const max = Math.max(...sparklineData);
    const range = max - min || 1;

    const points = sparklineData.map((val, idx) => {
      const x = padding + (idx / (sparklineData.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((val - min) / range) * (height - 2 * padding);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    const area = `${padding},${height - padding} ${points} ${width - padding},${height - padding}`;
    const strokeColor = delta?.trend === 'down' ? '#f87171' : '#a855f7';
    const gradientId = `spark-grad-${Math.random().toString(36).slice(2, 7)}`;

    return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ overflow: 'visible' }}
        role="img"
        aria-label={`Tendência recente: valores de ${min} a ${max}`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.3" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <polygon fill={`url(#${gradientId})`} points={area} />
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      </svg>
    );
  };

  return (
    <Card glass={glass} glow={glow} className={cn('s-stat-tile', className)}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
        <span className="s-stat-tile__rotulo">{title}</span>
        {badge}
      </div>

      <div
        style={{
          marginTop: 'var(--pad-sm)',
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 'var(--pad-sm)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
          <span
            className="s-metric"
            style={{
              fontSize: 'clamp(var(--step-1), 2.2vw, var(--step-3))',
              whiteSpace: 'nowrap',
              fontWeight: 800,
              fontStretch: '88%',
              fontFamily: 'var(--font-display)',
              color: '#ffffff',
              lineHeight: 1.1,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <Counter text={String(value)} />
          </span>

          {delta && (
            <span
              style={{
                fontSize: '12px',
                fontFamily: 'var(--font-mono)',
                fontWeight: 600,
                color: delta.trend === 'up' ? 'var(--ok)' : delta.trend === 'down' ? 'var(--danger)' : 'var(--text-muted)',
              }}
            >
              {delta.trend === 'up' ? '↑ ' : delta.trend === 'down' ? '↓ ' : ''}
              {delta.value}
            </span>
          )}
        </div>

        {sparklineData && <div>{renderSparkline()}</div>}
      </div>

      {subtitle && (
        <div
          style={{
            marginTop: 'var(--pad-xs)',
            fontSize: '11px',
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {subtitle}
        </div>
      )}
    </Card>
  );
};
