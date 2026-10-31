'use client';

// A porta da doca de naves, desenhada em código sobre a boca da doca (a da peça do GPT ou a do bordo do corpo): duas folhas
// de blindagem que correm para os lados, o interior que acende, três estados da luz da doca (ok, degradado, caído) e um pulso
// curto quando a verificação chega (`verificadoEm` muda). A abertura (0 a 1) vem da variável CSS `--aberta` do grupo `data-doca`,
// que a nave escreve a cada quadro (faseDaNave em docas.ts); sem nave a porta fica fechada. De longe (incluindo 375 px) mantém
// leitura clara por cor e forma, e respeita `prefers-reduced-motion`.
import React, { useContext, useEffect, useId, useRef, useState } from 'react';
import { NivelDeDetalheContexto, useMovimentoReduzidoDoNavegador } from '../../../components/pecas/PecaVisual';
import estilos from './galaxia.module.css';

export type EstadoDaDoca = 'ok' | 'degraded' | 'down' | 'unknown';
export type EstadoVisualDaDoca = 'ok' | 'degraded' | 'down' | 'padrao';

export interface DocaDeNavesProps {
  /** valor de `data-doca` (idDaDoca em docas.ts) */
  id: string;
  x: number;
  y: number;
  /** largura da boca, em unidades do mundo */
  largura: number;
  /** direção para onde a boca olha, em graus (90 = para baixo, como nas peças desenhadas) */
  ang?: number;
  /** a doca está com problema: luzes vermelhas e a porta não abre */
  alerta?: boolean;
  /** estado da conexão nas estações de serviço ('ok' | 'degraded' | 'down' | 'unknown') */
  estado?: EstadoDaDoca | 'degradado' | 'caido';
  /** carimbo da última verificação (`verificadoEm`): quando muda, dispara um pulso curto na doca */
  verificadoEm?: string | null;
}

/** Paleta estritamente nos tokens de `packages/ui/src/styles/tokens.css` (--ok, --spider-solda, --warm, --danger, --spider-*). */
const PALETA_DA_DOCA: Record<EstadoVisualDaDoca, { cor: string; brilho: string; fundo: string }> = {
  ok: { cor: '#34d399', brilho: '#eaf3ff', fundo: '#11151c' },
  degraded: { cor: '#ffcf70', brilho: '#eaf3ff', fundo: '#c9a38a' },
  down: { cor: '#f87171', brilho: '#eaf3ff', fundo: '#1b1027' },
  padrao: { cor: '#ffcf70', brilho: '#eaf3ff', fundo: '#c9a38a' },
};

export function resolverEstadoDaDoca(estado?: DocaDeNavesProps['estado'], alerta = false): EstadoVisualDaDoca {
  if (estado === 'ok') return 'ok';
  if (estado === 'degraded' || estado === 'degradado') return 'degraded';
  if (estado === 'down' || estado === 'caido') return 'down';
  if (alerta) return 'down';
  return 'padrao';
}

export function DocaDeNaves({ id, x, y, largura: w, ang = 90, alerta = false, estado, verificadoEm }: DocaDeNavesProps) {
  const nivel = useContext(NivelDeDetalheContexto);
  const reduzido = useMovimentoReduzidoDoNavegador();
  const uid = useId().replace(/:/g, '');
  const estadoVisual = resolverEstadoDaDoca(estado, alerta);
  const paleta = PALETA_DA_DOCA[estadoVisual];
  const cor = paleta.cor;

  // Pulso curto quando `verificadoEm` muda (chegada de nova verificação da conexão), desligado em prefers-reduced-motion.
  const anteriorRef = useRef<string | null | undefined>(verificadoEm);
  const [pulsoEm, setPulsoEm] = useState<string | null>(null);
  if (verificadoEm != null && verificadoEm !== anteriorRef.current) {
    anteriorRef.current = verificadoEm;
    if (!reduzido && pulsoEm !== verificadoEm) {
      setPulsoEm(verificadoEm);
    }
  } else if (verificadoEm !== anteriorRef.current) {
    anteriorRef.current = verificadoEm;
  }

  useEffect(() => {
    if (!pulsoEm || reduzido) return;
    const timer = window.setTimeout(() => {
      setPulsoEm((atual) => (atual === pulsoEm ? null : atual));
    }, 850);
    return () => window.clearTimeout(timer);
  }, [pulsoEm, reduzido]);

  const pulsando = !reduzido && pulsoEm !== null && pulsoEm === verificadoEm;
  const h = w * 0.42;
  const px = 1 / Math.max(0.25, nivel.pxPorUnidade);
  const longe = nivel.pxPorUnidade * w < 15;
  const trancada = estadoVisual === 'down';
  const abre = trancada ? '0' : 'var(--aberta, 0)';
  const rLonge = Math.min(w * 0.46, Math.max(1.8, w * 0.24, px * 2.8));
  const tracoLonge = Math.max(0.45, w * 0.04, px * 0.85);
  const rCanto = Math.max(0.65, w * 0.042, px * 1.35);
  const ySinal = -h / 2 - Math.max(0.45, h * 0.16);

  return (
    <g
      data-doca={id}
      data-estado={estadoVisual}
      data-verificado={verificadoEm ?? undefined}
      data-pulso={pulsando ? 'true' : undefined}
      className={estilos.doca}
      transform={`translate(${x} ${y}) rotate(${ang - 90})`}
      pointerEvents="none"
    >
      {pulsando ? (
        <g key={pulsoEm} className={estilos.docaPulsoVerificacao} data-pulso-verificacao="true">
          <circle
            r={Math.max(w * 0.58, rLonge * 1.9, px * 5)}
            fill="none"
            stroke={cor}
            strokeWidth={Math.max(0.45, w * 0.032, px * 1.1)}
            className={estilos.docaPulsoOnda}
          />
          <circle
            r={Math.max(w * 0.36, rLonge * 1.25, px * 3.2)}
            fill={cor}
            fillOpacity="0.2"
            stroke={paleta.brilho}
            strokeWidth={Math.max(0.3, w * 0.018, px * 0.7)}
            className={estilos.docaPulsoOndaInterna}
          />
        </g>
      ) : null}

      {longe ? (
        estadoVisual === 'ok' ? (
          <g data-sinal="ok" className={estilos.docaLuzOk}>
            <circle r={rLonge * 1.42} fill="none" stroke={cor} strokeWidth={tracoLonge} opacity="0.82" />
            <circle r={rLonge} fill={cor} />
            <circle r={rLonge * 0.42} fill={paleta.brilho} opacity="0.92" />
          </g>
        ) : estadoVisual === 'degraded' ? (
          <g data-sinal="degraded" className={estilos.docaLuzDegradada}>
            <circle
              r={rLonge * 1.48}
              fill="none"
              stroke={cor}
              strokeWidth={tracoLonge}
              strokeDasharray={`${(rLonge * 0.92).toFixed(2)} ${(rLonge * 0.62).toFixed(2)}`}
            />
            <polygon points={`0,${-rLonge * 1.12} ${rLonge * 1.12},0 0,${rLonge * 1.12} ${-rLonge * 1.12},0`} fill={cor} />
            <circle r={rLonge * 0.36} fill={paleta.brilho} />
          </g>
        ) : estadoVisual === 'down' ? (
          <g data-sinal="down" className={estilos.docaLuzCaida}>
            <circle r={rLonge * 1.5} fill="none" stroke={cor} strokeWidth={tracoLonge} />
            <circle r={rLonge * 0.92} fill={cor} />
            <path
              d={`M ${-rLonge * 0.68} ${-rLonge * 0.68} L ${rLonge * 0.68} ${rLonge * 0.68} M ${rLonge * 0.68} ${-rLonge * 0.68} L ${-rLonge * 0.68} ${rLonge * 0.68}`}
              stroke={paleta.brilho}
              strokeWidth={tracoLonge}
              strokeLinecap="round"
            />
          </g>
        ) : (
          <circle r={Math.max(1.2, w * 0.18)} fill={cor} style={{ opacity: `calc(0.25 + 0.7 * ${abre})` }} />
        )
      ) : (
        <>
          <defs>
            <linearGradient id={`d-luz-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={paleta.brilho} />
              <stop offset="45%" stopColor={cor} />
              <stop offset="100%" stopColor={paleta.fundo} />
            </linearGradient>
            <linearGradient id={`d-folha-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6b7789" />
              <stop offset="100%" stopColor="#11151c" />
            </linearGradient>
            <linearGradient id={`d-feixe-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={cor} stopOpacity="0.55" />
              <stop offset="100%" stopColor={cor} stopOpacity="0" />
            </linearGradient>
            <clipPath id={`d-boca-${uid}`}>
              <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.12} />
            </clipPath>
          </defs>
          {/* feixe de luz que escapa quando a porta abre */}
          <polygon points={`${-w * 0.42},${h / 2} ${w * 0.42},${h / 2} ${w * 0.95},${h * 3.2} ${-w * 0.95},${h * 3.2}`} fill={`url(#d-feixe-${uid})`} style={{ opacity: abre }} />
          {/* moldura e interior */}
          <rect
            x={-w / 2 - w * 0.05}
            y={-h / 2 - w * 0.05}
            width={w * 1.1}
            height={h + w * 0.1}
            rx={h * 0.2}
            fill="#0a0a0c"
            stroke={cor}
            strokeOpacity={estadoVisual === 'padrao' ? '0.55' : '0.82'}
            strokeWidth={Math.max(0.25, w * 0.012, px * 0.7)}
          />
          <g clipPath={`url(#d-boca-${uid})`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#000000" />
            <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={`url(#d-luz-${uid})`} style={{ opacity: `calc(${abre} * 0.9)` }} />
            {/* trilhos de pouso no piso da baia */}
            {[-0.3, 0, 0.3].map((k) => (
              <line key={k} x1={k * w} y1={-h * 0.1} x2={k * w * 1.25} y2={h / 2} stroke={paleta.brilho} strokeWidth={Math.max(0.15, w * 0.008)} style={{ opacity: `calc(${abre} * 0.7)` }} />
            ))}
            {/* as duas folhas: correm para os lados e somem dentro da moldura */}
            <g style={{ transform: `translateX(calc(${abre} * ${-w * 0.5}px))` }}>
              <rect x={-w / 2} y={-h / 2} width={w / 2 + w * 0.01} height={h} fill={`url(#d-folha-${uid})`} />
              <path d={`M ${-w / 2} ${h * 0.3} h ${w / 2} M ${-w / 2} ${-h * 0.3} h ${w / 2}`} stroke="#aeb9ca" strokeOpacity="0.35" strokeWidth={Math.max(0.15, w * 0.008)} />
              <path d={`M ${-w * 0.45} ${-h / 2} l ${h * 0.5} ${h} M ${-w * 0.3} ${-h / 2} l ${h * 0.5} ${h} M ${-w * 0.15} ${-h / 2} l ${h * 0.5} ${h}`} stroke={cor} strokeOpacity="0.5" strokeWidth={Math.max(0.2, w * 0.012)} />
            </g>
            <g style={{ transform: `translateX(calc(${abre} * ${w * 0.5}px))` }}>
              <rect x={-w * 0.01} y={-h / 2} width={w / 2 + w * 0.01} height={h} fill={`url(#d-folha-${uid})`} />
              <path d={`M 0 ${h * 0.3} h ${w / 2} M 0 ${-h * 0.3} h ${w / 2}`} stroke="#aeb9ca" strokeOpacity="0.35" strokeWidth={Math.max(0.15, w * 0.008)} />
              <path d={`M ${w * 0.45} ${-h / 2} l ${-h * 0.5} ${h} M ${w * 0.3} ${-h / 2} l ${-h * 0.5} ${h} M ${w * 0.15} ${-h / 2} l ${-h * 0.5} ${h}`} stroke={cor} strokeOpacity="0.5" strokeWidth={Math.max(0.2, w * 0.012)} />
            </g>
            {/* trava em X sobre as folhas quando a conexão do serviço está caída */}
            {estadoVisual === 'down' ? (
              <path
                d={`M ${-w * 0.24} ${-h * 0.28} L ${w * 0.24} ${h * 0.28} M ${w * 0.24} ${-h * 0.28} L ${-w * 0.24} ${h * 0.28}`}
                stroke={cor}
                strokeWidth={Math.max(0.35, w * 0.022, px * 0.85)}
                strokeLinecap="round"
                className={estilos.docaLuzCaida}
              />
            ) : null}
          </g>

          {/* barra e luzes de estado nos cantos da moldura: 3 desenhos distintos (ok contínuo, degradado tracejado/losango, caído bloqueado) */}
          {estadoVisual === 'ok' ? (
            <g data-sinal="ok" className={estilos.docaLuzOk}>
              <line
                x1={-w * 0.34}
                y1={ySinal}
                x2={w * 0.34}
                y2={ySinal}
                stroke={cor}
                strokeWidth={Math.max(0.35, w * 0.022, px * 0.9)}
                strokeLinecap="round"
              />
              {[-1, 1].map((l) => {
                const cx = l * (w / 2 + w * 0.02);
                return (
                  <g key={l}>
                    <circle cx={cx} cy={-h / 2} r={rCanto * 1.45} fill="none" stroke={cor} strokeWidth={Math.max(0.25, rCanto * 0.28)} opacity="0.75" />
                    <circle cx={cx} cy={-h / 2} r={rCanto} fill={cor} />
                    <circle cx={cx} cy={-h / 2} r={rCanto * 0.42} fill={paleta.brilho} />
                  </g>
                );
              })}
            </g>
          ) : estadoVisual === 'degraded' ? (
            <g data-sinal="degraded" className={estilos.docaLuzDegradada}>
              <line
                x1={-w * 0.36}
                y1={ySinal}
                x2={w * 0.36}
                y2={ySinal}
                stroke={cor}
                strokeWidth={Math.max(0.38, w * 0.024, px * 0.95)}
                strokeDasharray={`${(w * 0.14).toFixed(2)} ${(w * 0.08).toFixed(2)}`}
                strokeLinecap="round"
              />
              {[-1, 1].map((l) => {
                const cx = l * (w / 2 + w * 0.02);
                const cy = -h / 2;
                const d = rCanto * 1.25;
                return (
                  <polygon
                    key={l}
                    points={`${cx},${cy - d} ${cx + d},${cy} ${cx},${cy + d} ${cx - d},${cy}`}
                    fill={cor}
                    stroke={paleta.brilho}
                    strokeWidth={Math.max(0.2, rCanto * 0.22)}
                  />
                );
              })}
            </g>
          ) : estadoVisual === 'down' ? (
            <g data-sinal="down" className={estilos.docaLuzCaida}>
              <line x1={-w * 0.36} y1={ySinal} x2={-w * 0.08} y2={ySinal} stroke={cor} strokeWidth={Math.max(0.4, w * 0.024, px * 0.95)} strokeLinecap="round" />
              <line x1={w * 0.08} y1={ySinal} x2={w * 0.36} y2={ySinal} stroke={cor} strokeWidth={Math.max(0.4, w * 0.024, px * 0.95)} strokeLinecap="round" />
              {[-1, 1].map((l) => {
                const cx = l * (w / 2 + w * 0.02);
                const cy = -h / 2;
                return (
                  <g key={l}>
                    <circle cx={cx} cy={cy} r={rCanto * 1.55} fill="none" stroke={cor} strokeWidth={Math.max(0.3, rCanto * 0.32)} />
                    <circle cx={cx} cy={cy} r={rCanto} fill={cor} />
                  </g>
                );
              })}
            </g>
          ) : (
            [-1, 1].map((l) => (
              <circle
                key={l}
                cx={l * (w / 2 + w * 0.02)}
                cy={-h / 2}
                r={Math.max(0.5, w * 0.03)}
                fill={cor}
                style={{ opacity: `calc(0.45 + 0.55 * ${abre})` }}
              />
            ))
          )}
        </>
      )}
    </g>
  );
}
