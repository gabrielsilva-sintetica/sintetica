'use client';

// VegaAbertura: O Corte de abertura do painel.
// Coreografia em 5 atos:
// 1. Fundo preto.
// 2. O Corte: três riscos de garra revelam a máscara e o nome VEGA.
// 3. Os riscos assentam nas três barras e partem no monograma oficial.
// 4. A estrela Vega acende e dela partem as conexões em constelação de Lira até as pontas do A2A.
// 5. Dissolve no painel (máx 2.2 s, pulável por tecla/clique/toque/Esc, 1x por sessão).

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { isMotionOff } from './movimento';
import { VegaMascara } from './VegaMascara';
import { VegaMarca } from './VegaMarca';
import { CORES } from './geometria';

export interface VegaAberturaProps {
  forcar?: boolean;
  onConcluido?: () => void;
  /** Luz gerada que acompanha o Corte (fase 1). O pacote não carrega mídia: quem usa passa o elemento pronto. */
  luzDoCorte?: React.ReactNode;
  /** Lampejo de impacto quando os riscos assentam nas barras (fase 2). */
  luzDoImpacto?: React.ReactNode;
}

const STORAGE_KEY = 'sintetica:vega:abertura:vista';

// Coordenadas das estrelas da Constelação de Lira (normalizadas para 800 × 500)
// Vega (Alpha Lyrae) no centro-alto, com o paralelogramo característico abaixo (Epsilon, Zeta, Delta, Beta, Gamma)
const CONSTELACAO_LIRA = [
  { id: 'vega', x: 400, y: 140, r: 8, label: 'Vega (Alpha Lyrae)', alpha: true },
  { id: 'sheliak', x: 340, y: 320, r: 5, label: 'Beta (Sheliak) · API & Supabase' },
  { id: 'sulafat', x: 450, y: 360, r: 5, label: 'Gamma (Sulafat) · Grok Bot' },
  { id: 'delta', x: 470, y: 260, r: 4.5, label: 'Delta Lyrae · Claude Code & Antigravity' },
  { id: 'zeta', x: 360, y: 220, r: 4.5, label: 'Zeta Lyrae · Cursor & Colab' },
  { id: 'epsilon', x: 440, y: 180, r: 4, label: 'Epsilon (Double Double) · Gabriel' },
];

const LINHAS_CONSTELACAO = [
  { from: 'vega', to: 'epsilon' },
  { from: 'vega', to: 'zeta' },
  { from: 'zeta', to: 'sheliak' },
  { from: 'sheliak', to: 'sulafat' },
  { from: 'sulafat', to: 'delta' },
  { from: 'delta', to: 'zeta' },
  { from: 'epsilon', to: 'delta' },
];

export const VegaAbertura: React.FC<VegaAberturaProps> = ({ forcar = false, onConcluido, luzDoCorte, luzDoImpacto }) => {
  const [visivel, setVisivel] = useState<boolean>(() => {
    if (forcar) return true;
    if (typeof window === 'undefined') return false;
    try {
      return !sessionStorage.getItem(STORAGE_KEY);
    } catch {
      return false;
    }
  });

  const [fase, setFase] = useState<1 | 2 | 3 | 4>(1); // 1: corte, 2: monograma, 3: constelação, 4: dissolve
  const timerRef = useRef<NodeJS.Timeout[]>([]);

  const fechar = useCallback(() => {
    timerRef.current.forEach(clearTimeout);
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // storage restrito
    }
    setVisivel(false);
    onConcluido?.();
  }, [onConcluido]);

  useEffect(() => {
    if (!visivel) return;

    // Se movimento reduzido ou saveData: quadro curto de 400ms
    const reduzido = isMotionOff();
    if (reduzido) {
      const t = setTimeout(fechar, 400);
      return () => clearTimeout(t);
    }

    // Teclado completo: qualquer tecla pula na hora
    const onKey = (e: KeyboardEvent) => {
      fechar();
    };
    window.addEventListener('keydown', onKey);

    // Sons: o corte junto dos três riscos (agora) e o sinal da logo quando o monograma aparece (650 ms).
    const som = import('./som');
    void som.then((m) => {
      m.tocarNaAbertura('corte');
      m.vibrarGolpe();
    });

    // Escalonamento da coreografia (teto total: 2.15 s)
    timerRef.current.push(
      setTimeout(() => {
        setFase(2);
        void som.then((m) => m.tocarNaAbertura('logo'));
      }, 650),
      setTimeout(() => setFase(3), 1250),
      setTimeout(() => setFase(4), 1800),
      setTimeout(() => fechar(), 2150)
    );

    return () => {
      window.removeEventListener('keydown', onKey);
      timerRef.current.forEach(clearTimeout);
    };
  }, [visivel, fechar]);

  if (!visivel) return null;

  return (
    <aside
      className={`vega-abertura vega-abertura--fase-${fase}`}
      onClick={fechar}
      onTouchStart={fechar}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2147483600,
        background: '#000000',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        userSelect: 'none',
        overflow: 'hidden',
        transition: 'opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        opacity: fase === 4 ? 0 : 1,
      }}
    >
      <span className="sr-only" role="status">
        Vega pronto
      </span>

      {/* Fase 1: O Corte (3 riscos de garra revelam a máscara e o nome VEGA) */}
      {fase === 1 && luzDoCorte && (
        <div className="vega-abertura__luz vega-abertura__luz--corte" aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {luzDoCorte}
        </div>
      )}
      {fase === 2 && luzDoImpacto && (
        <div className="vega-abertura__luz vega-abertura__luz--impacto" aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {luzDoImpacto}
        </div>
      )}

      {fase === 1 && (
        <div className="vega-abertura__corte-container" style={{ textAlign: 'center', position: 'relative' }}>
          <svg
            viewBox="0 0 600 300"
            style={{ display: 'block', margin: '0 auto', width: 'min(85vw, 600px)', height: 'auto' }}
          >
            <defs>
              {/* Máscara de recorte pelos três riscos de garra */}
              <mask id="vg-abertura-corte-mask">
                <rect width="600" height="300" fill="#000" />
                <line
                  x1="50"
                  y1="50"
                  x2="550"
                  y2="250"
                  stroke="#fff"
                  strokeWidth="32"
                  strokeLinecap="round"
                  className="vg-abertura__corte-traco vg-abertura__corte-traco--1"
                />
                <line
                  x1="90"
                  y1="30"
                  x2="590"
                  y2="230"
                  stroke="#fff"
                  strokeWidth="32"
                  strokeLinecap="round"
                  className="vg-abertura__corte-traco vg-abertura__corte-traco--2"
                />
                <line
                  x1="10"
                  y1="70"
                  x2="510"
                  y2="270"
                  stroke="#fff"
                  strokeWidth="32"
                  strokeLinecap="round"
                  className="vg-abertura__corte-traco vg-abertura__corte-traco--3"
                />
              </mask>
            </defs>

            {/* Conteúdo revelado pela abertura do corte: Máscara e VEGA */}
            <g mask="url(#vg-abertura-corte-mask)">
              <g transform="translate(300, 100)">
                <foreignObject x="-40" y="-40" width="80" height="80">
                  <VegaMascara tamanho={72} decorativo />
                </foreignObject>
              </g>
              <text
                x="300"
                y="210"
                textAnchor="middle"
                fill="#ffffff"
                style={{
                  fontFamily: 'var(--font-display, "Archivo", sans-serif)',
                  fontWeight: 800,
                  fontSize: '54px',
                  letterSpacing: '0.22em',
                }}
              >
                VEGA
              </text>
            </g>

            {/* As linhas brilhantes do corte */}
            <line x1="50" y1="50" x2="550" y2="250" stroke={CORES.vega} strokeWidth="6" strokeLinecap="round" />
            <line x1="90" y1="30" x2="590" y2="230" stroke={CORES.vega} strokeWidth="6" strokeLinecap="round" />
            <line x1="10" y1="70" x2="510" y2="270" stroke={CORES.vega} strokeWidth="6" strokeLinecap="round" />
          </svg>
        </div>
      )}

      {/* Fase 2: O Monograma nasce das 3 barras assentadas */}
      {fase === 2 && (
        <div className="vega-abertura__monograma-container" style={{ textAlign: 'center' }}>
          <VegaMarca tamanho={180} estado="nascendo" decorativo />
          <h2
            style={{
              marginTop: '24px',
              color: '#F4F3F0',
              fontFamily: 'var(--font-display, "Archivo", sans-serif)',
              letterSpacing: '0.18em',
              fontWeight: 700,
              fontSize: '28px',
            }}
          >
            SINTETICA
          </h2>
        </div>
      )}

      {/* Fase 3 & 4: Estrela Vega e as conexões interestelares do A2A (Constelação de Lira) */}
      {(fase === 3 || fase === 4) && (
        <div className="vega-abertura__constelacao-container" style={{ width: 'min(90vw, 760px)' }}>
          <svg viewBox="0 0 800 500" style={{ width: '100%', height: 'auto', display: 'block' }}>
            {/* Linhas da constelação que se desenham com stroke-dashoffset */}
            {LINHAS_CONSTELACAO.map((l, idx) => {
              const n1 = CONSTELACAO_LIRA.find((n) => n.id === l.from)!;
              const n2 = CONSTELACAO_LIRA.find((n) => n.id === l.to)!;
              return (
                <line
                  key={`${l.from}-${l.to}`}
                  x1={n1.x}
                  y1={n1.y}
                  x2={n2.x}
                  y2={n2.y}
                  stroke={CORES.vega}
                  strokeWidth="2"
                  strokeDasharray="400"
                  className="vg-abertura__trilho-constelacao"
                  style={{ animation: `vg-trilho-desenha 0.5s ease-out forwards ${idx * 0.06}s` }}
                />
              );
            })}

            {/* Estrelas / Nós da constelação */}
            {CONSTELACAO_LIRA.map((star) => (
              <g key={star.id} transform={`translate(${star.x}, ${star.y})`}>
                {star.alpha ? (
                  <>
                    <circle r="18" fill="none" stroke={CORES.vega} strokeWidth="1.5" opacity="0.4" />
                    <circle r={star.r} fill="#ffffff" />
                  </>
                ) : (
                  <circle r={star.r} fill={CORES.vega} />
                )}
                <text
                  x="0"
                  y={star.y > 300 ? star.r + 18 : -(star.r + 10)}
                  textAnchor="middle"
                  fill="var(--text-soft, #c9c9d1)"
                  style={{
                    fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                    fontSize: '11px',
                    letterSpacing: '0.04em',
                  }}
                >
                  {star.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}

      {/* Dica para pular */}
      <span
        style={{
          position: 'absolute',
          bottom: '24px',
          fontSize: '12px',
          color: 'var(--text-faint, #5c5c63)',
          letterSpacing: '0.08em',
        }}
      >
        Toque ou pressione qualquer tecla para pular
      </span>
    </aside>
  );
};
