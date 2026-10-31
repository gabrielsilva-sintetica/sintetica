'use client';

// VegaNucleo: A cena principal do Vega no nível do hero do site da Sintetica.
// Campo de luz generativo (Canvas 2D), monograma no centro, anéis de órbita do A2A,
// assinatura com a máscara e fala de terminal em JetBrains Mono.

import React, { useEffect, useRef, useState } from 'react';
import { VegaMarca } from './VegaMarca';
import { VegaLockup } from './VegaMascara';
import { CORES } from './geometria';
import { isMotionOff, observeActivity, onMotionChange } from './movimento';
import type { VegaEstado, VegaModo } from './tipos';

export interface PontaA2AView {
  id: string;
  nome: string;
  papel: string;
  estado: 'working' | 'waiting' | 'idle' | 'error';
  ultimoBatimento: string;
}

const LINHA_DO_ESTADO: Record<VegaEstado, string> = {
  nascendo: 'iniciando…',
  repouso: 'pronto.',
  pensando: 'pensando…',
  roteando: 'roteando o trabalho…',
  esperando_voce: 'esperando a sua decisão.',
  ouvindo: 'ouvindo você…',
  erro: 'algo falhou. o detalhe está no fluxo de eventos.',
  concluido: 'concluído.',
  mascarado: 'modo sério.',
};

export interface VegaNucleoProps {
  modo?: VegaModo;
  estado?: VegaEstado;
  camadaAtiva?: 'scout' | 'worker' | 'manager' | null;
  fala?: string;
  pontas?: readonly PontaA2AView[];
  className?: string;
  fundoDecorativo?: React.ReactNode;
}

const PONTAS_PADRAO: readonly PontaA2AView[] = [
  { id: 'claude', nome: 'Claude Code', papel: 'Raciocínio & Arquitetura', estado: 'working', ultimoBatimento: 'há 1 min' },
  { id: 'antigravity', nome: 'Antigravity', papel: 'Front-end & Polimento', estado: 'working', ultimoBatimento: 'há 2 min' },
  { id: 'grok', nome: 'Grok Bot', papel: 'Auditoria & Chão', estado: 'idle', ultimoBatimento: 'há 3 min' },
  { id: 'cursor', nome: 'Cursor Cloud', papel: 'Código Base & Worktrees', estado: 'idle', ultimoBatimento: 'há 5 min' },
  { id: 'colab', nome: 'Colab', papel: 'Cargas Pesadas & GPU', estado: 'waiting', ultimoBatimento: 'há 4 min' },
  { id: 'supabase', nome: 'Supabase', papel: 'Banco, Vault & RPC', estado: 'idle', ultimoBatimento: 'há 1 min' },
  { id: 'painel_api', nome: 'Painel API', papel: 'Regras em Rust & SSE', estado: 'idle', ultimoBatimento: 'há 1 min' },
];

export const VegaNucleo: React.FC<VegaNucleoProps> = ({
  modo = 'monograma',
  estado = 'repouso',
  camadaAtiva = null,
  fala,
  pontas = PONTAS_PADRAO,
  className,
  fundoDecorativo,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [noAtivo, setNoAtivo] = useState<string | null>(null);
  // celular: os nós não cabem na órbita (a seção é mais estreita que o anel) e saem para uma fileira sob o lockup
  const [estreito, setEstreito] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 560px)');
    const ler = () => setEstreito(mq.matches);
    ler();
    mq.addEventListener('change', ler);
    return () => mq.removeEventListener('change', ler);
  }, []);
  const [mouseOffset, setMouseOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Campo generativo de luz em Canvas 2D
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let raf = 0;
    let localTime = 0;
    let active = false;

    type Particula = { x: number; y: number; vx: number; vy: number; r: number; alpha: number };
    const NUM_PARTICULAS = 54;
    let particulas: Particula[] = [];

    const initParticulas = (w: number, h: number) => {
      particulas = [];
      const cx = w / 2;
      const cy = h / 2;
      for (let i = 0; i < NUM_PARTICULAS; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 60 + Math.random() * (Math.min(w, h) * 0.42);
        particulas.push({
          x: cx + Math.cos(ang) * dist,
          y: cy + Math.sin(ang) * dist,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          r: 1 + Math.random() * 2,
          alpha: 0.15 + Math.random() * 0.45,
        });
      }
    };

    const render = () => {
      const reduced = isMotionOff();
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (!w || !h) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (particulas.length === 0) initParticulas(w, h);

      const cx = w / 2;
      const cy = h / 2;

      // Cor do campo reativo ao estado
      let fillCol = 'rgba(177, 170, 228, ';
      if (estado === 'erro') fillCol = 'rgba(248, 113, 113, ';
      else if (estado === 'esperando_voce') fillCol = 'rgba(201, 163, 138, ';

      // Renderizar partículas e linhas conectivas sutis
      for (let i = 0; i < particulas.length; i++) {
        const p = particulas[i];

        if (!reduced) {
          // Dinâmica por estado
          if (estado === 'pensando') {
            // Convergem para o centro
            const dx = cx - p.x;
            const dy = cy - p.y;
            p.vx += dx * 0.0006;
            p.vy += dy * 0.0006;
          } else if (estado === 'roteando') {
            // Escoam em espiral
            const dx = cx - p.x;
            const dy = cy - p.y;
            p.vx += -dy * 0.0008;
            p.vy += dx * 0.0008;
          } else if (estado === 'erro') {
            // Dispersam
            const dx = p.x - cx;
            const dy = p.y - cy;
            p.vx += dx * 0.0005;
            p.vy += dy * 0.0005;
          }

          p.vx *= 0.98;
          p.vy *= 0.98;
          p.x += p.vx;
          p.y += p.vy;

          // Manter dentro da área circular
          const d = Math.hypot(p.x - cx, p.y - cy);
          if (d > Math.min(w, h) * 0.48) {
            p.x = cx + ((p.x - cx) / d) * 60;
            p.y = cy + ((p.y - cy) / d) * 60;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `${fillCol}${p.alpha})`;
        ctx.fill();

        // Linhas de proximidade
        for (let j = i + 1; j < particulas.length; j++) {
          const p2 = particulas[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 65) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `${fillCol}${0.08 * (1 - dist / 65)})`;
            ctx.stroke();
          }
        }
      }

      if (active && !reduced) {
        localTime += 0.016;
        raf = requestAnimationFrame(render);
      }
    };

    const stopObs = observeActivity(canvas, (isActive: boolean) => {
      active = isActive;
      if (active) render();
      else cancelAnimationFrame(raf);
    });

    const stopMotion = onMotionChange(() => render());
    render();

    return () => {
      stopObs();
      stopMotion();
      cancelAnimationFrame(raf);
    };
  }, [estado]);

  const renderNo = (ponta: PontaA2AView, i: number, emFileira: boolean) => {
    const ang = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const r = 180;
    const posicao: React.CSSProperties = emFileira
      ? { position: 'relative' }
      : { position: 'absolute', left: `calc(50% + ${Math.cos(ang) * r}px)`, top: `calc(50% + ${Math.sin(ang) * r}px)`, transform: 'translate(-50%, -50%)' };
    const isHovered = noAtivo === ponta.id;

    return (
      <div
        key={ponta.id}
        onMouseEnter={() => setNoAtivo(ponta.id)}
        onMouseLeave={() => setNoAtivo(null)}
        style={{
          ...posicao,
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: isHovered ? 'var(--bg-raised, #17171c)' : 'rgba(17, 17, 20, 0.85)',
          border: `1px solid ${isHovered ? CORES.vega : 'rgba(255, 255, 255, 0.12)'}`,
          padding: '4px 10px',
          borderRadius: '999px',
          fontSize: '11px',
          fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
          color: isHovered ? '#ffffff' : 'var(--text-soft, #c9c9d1)',
          pointerEvents: 'auto',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          whiteSpace: 'nowrap',
        }}
      >
        <span
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background:
              ponta.estado === 'working'
                ? CORES.vega
                : ponta.estado === 'waiting'
                ? CORES.decisao
                : ponta.estado === 'error'
                ? CORES.erro
                : 'var(--text-faint, #5c5c63)',
          }}
        />
        <span>{ponta.nome}</span>
      </div>
    );
  };

  // Parallax sutil no desktop com ponteiro fino
  const onMouseMove = (e: React.MouseEvent) => {
    if (isMotionOff()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseOffset({ x: nx * 14, y: ny * 14 });
  };

  const onMouseLeave = () => {
    setMouseOffset({ x: 0, y: 0 });
  };

  return (
    <section
      className={className ? `vega-nucleo ${className}` : 'vega-nucleo'}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '480px',
        borderRadius: 'var(--radius-lg, 18px)',
        background: 'radial-gradient(ellipse at center, #0f0f15 0%, #050507 70%, #000000 100%)',
        border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '34px 21px',
      }}
      aria-label="Núcleo Central do Vega"
    >
      {/* Camada 0: Fundo decorativo injetado pela aplicação */}
      {fundoDecorativo}

      {/* Camada 1: Campo generativo de luz em Canvas 2D */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />

      {/* Camada 2: Órbita e Monograma central */}
      <div
        className="vega-nucleo__centro"
        aria-hidden="true"
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `translate(${mouseOffset.x}px, ${mouseOffset.y}px)`,
          transition: 'transform 0.15s ease-out',
          zIndex: 2,
        }}
      >
        {/* Anéis de órbita decorativos com os nós */}
        <div
          className="vega-nucleo__orbitas"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 'min(90vw, 380px)',
            height: 'min(90vw, 380px)',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              border: '1px solid rgba(177, 170, 228, 0.18)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: '35px',
              borderRadius: '50%',
              border: '1px dashed rgba(177, 170, 228, 0.12)',
            }}
          />

          {/* Nós distribuídos na órbita externa (no celular, em fileira abaixo) */}
          {estreito ? null : pontas.slice(0, 5).map((ponta, i) => renderNo(ponta, i, false))}
        </div>

        {/* Monograma vivo no centro */}
        <div data-testid="vega-nucleo-marca" style={{ margin: '24px 0' }}>
          <VegaMarca
            tamanho={232}
            estado={estado}
            modo={modo}
            camadaAtiva={camadaAtiva}
            decorativo
          />
        </div>

        {/* Lockup Máscara + VEGA */}
        <div style={{ marginTop: '12px' }}>
          <VegaLockup tamanhoMascara={26} />
        </div>

        {estreito ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px', marginTop: '16px', maxWidth: '100%' }}>
            {pontas.slice(0, 5).map((ponta, i) => renderNo(ponta, i, true))}
          </div>
        ) : null}
      </div>

      {/* Camada 3: Linha de comando com a fala do Vega */}
      <div
        className="vega-nucleo__terminal"
        style={{
          marginTop: '28px',
          zIndex: 3,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(0, 0, 0, 0.65)',
          border: '1px solid var(--border-accent, rgba(168, 85, 247, 0.35))',
          borderRadius: 'var(--radius-sm, 6px)',
          padding: '8px 18px',
          fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
          fontSize: '13px',
          color: CORES.humano,
          maxWidth: '90%',
        }}
      >
        <span style={{ color: CORES.vega, fontWeight: 700 }}>&gt;</span>
        <span>{fala ?? LINHA_DO_ESTADO[estado]}</span>
        <span
          className="vega-cursor"
          style={{
            display: 'inline-block',
            width: '7px',
            height: '14px',
            background: CORES.vega,
            animation: 'vg-cursor 1s steps(2, start) infinite',
          }}
        />
      </div>

      {/* Conteúdo acessível para leitor de tela */}
      <div className="sr-only">
        <h3>Nós do A2A conectados ao Vega</h3>
        <ul>
          {pontas.map((p) => (
            <li key={p.id}>
              {p.nome} ({p.papel}): {p.estado}, último batimento {p.ultimoBatimento}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
