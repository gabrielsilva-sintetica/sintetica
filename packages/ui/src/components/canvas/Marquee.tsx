'use client';

import React from 'react';

export interface MarqueeRow {
  readonly items: readonly string[];
  readonly reverse?: boolean;
}

export interface MarqueeProps {
  readonly rows: readonly MarqueeRow[];
  readonly className?: string;
  readonly separator?: string;
}

export const Marquee: React.FC<MarqueeProps> = ({ rows, className, separator = '✦' }) => {
  return (
    <div
      className={className}
      style={{
        overflow: 'hidden',
        userSelect: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--pad-sm)',
        width: '100%',
        paddingBlock: 'var(--pad-sm)',
      }}
    >
      {rows.map((row, rowIndex) => (
        <div
          key={rowIndex}
          style={{
            display: 'flex',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              gap: 'var(--pad-md)',
              animation: `s-marquee 25s linear infinite ${row.reverse ? 'reverse' : 'normal'}`,
            }}
          >
            {[...row.items, ...row.items, ...row.items].map((item, idx) => (
              <span
                key={idx}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 'var(--pad-sm)',
                  fontSize: 'var(--step--1)',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-soft)',
                }}
              >
                <span>{item}</span>
                <span style={{ color: 'var(--accent-glow)' }} aria-hidden="true">
                  {separator}
                </span>
              </span>
            ))}
          </div>
        </div>
      ))}

      <style>{`
        @keyframes s-marquee {
          from { transform: translateX(0%); }
          to { transform: translateX(-33.33%); }
        }
        @media (prefers-reduced-motion: reduce) {
          div { animation: none !important; }
        }
      `}</style>
    </div>
  );
};
