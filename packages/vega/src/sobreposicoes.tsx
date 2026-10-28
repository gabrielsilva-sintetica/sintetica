'use client';

// Cenas por cima da tela:
// 1. VegaGolpe: três riscos com rastro (gradiente de opacidade ao longo do traço, sem blur) e corte fino que se fecha em 600 ms.
// 2. VegaCenaOnda: o monograma se monta grande, vem o golpe, o título em Archivo e "Sem um arranhão." (3 s, uma vez por onda).

import React, { useEffect, useState } from 'react';
import { VegaMarca } from './VegaMarca';
import { CORES } from './geometria';

export function VegaGolpe({ reduzido = false }: { reduzido?: boolean }) {
  const [ativo, setAtivo] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setAtivo(false), 650);
    return () => clearTimeout(t);
  }, []);

  if (!ativo) return null;

  return (
    <svg
      className="vega-golpe"
      data-reduzido={reduzido ? '' : undefined}
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1000 600"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 2147483000,
        pointerEvents: 'none',
      }}
    >
      <defs>
        {/* Gradiente de opacidade ao longo do traço (rastro nítido, sem blur) */}
        <linearGradient id="vg-golpe-rastro" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="60%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="100%" stopColor={CORES.vega} stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* Três cortes da garra */}
      <line
        x1="120"
        y1="640"
        x2="680"
        y2="-40"
        stroke="url(#vg-golpe-rastro)"
        strokeWidth="4"
        strokeLinecap="round"
        className="vg-golpe-linha vg-golpe-linha--1"
      />
      <line
        x1="260"
        y1="640"
        x2="820"
        y2="-40"
        stroke="url(#vg-golpe-rastro)"
        strokeWidth="4"
        strokeLinecap="round"
        className="vg-golpe-linha vg-golpe-linha--2"
      />
      <line
        x1="400"
        y1="640"
        x2="960"
        y2="-40"
        stroke="url(#vg-golpe-rastro)"
        strokeWidth="4"
        strokeLinecap="round"
        className="vg-golpe-linha vg-golpe-linha--3"
      />
    </svg>
  );
}

export function VegaCenaOnda({
  titulo,
  fala = 'Sem um arranhão.',
  fundoDecorativo,
}: {
  titulo: string;
  fala?: string | null;
  fundoDecorativo?: React.ReactNode;
}) {
  return (
    <aside
      className="vega-cena"
      role="status"
      aria-label={`Celebração de onda: ${titulo}`}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2147483000,
        display: 'grid',
        placeItems: 'center',
        background: 'rgba(10, 10, 12, 0.92)',
        backdropFilter: 'blur(16px)',
      }}
    >
      {fundoDecorativo && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
            opacity: 0.35,
          }}
        >
          {fundoDecorativo}
        </div>
      )}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '18px',
          textAlign: 'center',
          color: '#ffffff',
          padding: '34px',
        }}
      >
        <VegaMarca modo="monograma" estado="concluido" tamanho={160} decorativo />
        <strong
          style={{
            fontFamily: 'var(--font-display, "Archivo", sans-serif)',
            fontSize: 'clamp(28px, 5vw, 44px)',
            fontWeight: 800,
            letterSpacing: '0.12em',
          }}
        >
          {titulo}
        </strong>
        {fala ? (
          <span
            style={{
              fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
              color: CORES.vega,
              fontSize: '18px',
            }}
          >
            &gt; {fala}
          </span>
        ) : null}
      </div>
    </aside>
  );
}
