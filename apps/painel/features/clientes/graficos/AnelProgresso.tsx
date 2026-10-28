'use client';

// AnelProgresso: Anel SVG circular de progresso com glow em roxo Sintetica #a855f7.
// Substitui ou complementa a barra nos cartões da Carteira.
// Função pura calcularProgresso testada em clientes-graficos.test.ts.

import React from 'react';
import styles from './graficos.module.css';

export interface ProgressoAnelDados {
  pct: number;
  concluidas: number;
  total: number;
  circumference: number;
  strokeDashoffset: number;
}

/** Calcula valores SVG para o anel de progresso circular. */
export function calcularProgresso(concluidas: number, total: number, raio: number = 18): ProgressoAnelDados {
  const c = Math.max(0, concluidas);
  const t = Math.max(0, total);
  const pct = t > 0 ? Math.round((c / t) * 100) : 0;
  const circumference = 2 * Math.PI * raio;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  return {
    pct,
    concluidas: c,
    total: t,
    circumference,
    strokeDashoffset,
  };
}

export function AnelProgresso({
  concluidas,
  total,
  tamanho = 48,
  espessura = 4,
  mostrarRotulo = true,
  rotulo = 'tarefas do Vega',
}: {
  concluidas: number;
  total: number;
  tamanho?: number;
  espessura?: number;
  mostrarRotulo?: boolean;
  rotulo?: string;
}) {
  const raio = (tamanho - espessura * 2) / 2;
  const centro = tamanho / 2;
  const dados = React.useMemo(() => calcularProgresso(concluidas, total, raio), [concluidas, total, raio]);
  const completo = dados.pct >= 100;

  return (
    <div className={styles.anelContainer}>
      <div className={styles.anelSvgWrapper} style={{ width: tamanho, height: tamanho }}>
        <svg
          className={styles.anelSvg}
          width={tamanho}
          height={tamanho}
          viewBox={`0 0 ${tamanho} ${tamanho}`}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={dados.pct}
          aria-label={`${rotulo}: ${dados.pct}% concluído`}
        >
          <circle
            className={styles.anelTrilho}
            cx={centro}
            cy={centro}
            r={raio}
            strokeWidth={espessura}
            fill="transparent"
          />
          <circle
            className={`${styles.anelProgresso} ${completo ? styles.anelProgressoCompleto : ''}`}
            cx={centro}
            cy={centro}
            r={raio}
            strokeWidth={espessura}
            fill="transparent"
            strokeDasharray={dados.circumference}
            strokeDashoffset={dados.strokeDashoffset}
          />
        </svg>
        <span className={styles.anelTextoCentral}>{dados.pct}%</span>
      </div>

      {mostrarRotulo ? (
        <div className={styles.anelMeta}>
          <span className={styles.anelRotulo}>{rotulo}</span>
          <span className={styles.anelValores}>
            {dados.concluidas}/{dados.total} concluídas
          </span>
        </div>
      ) : null}
    </div>
  );
}
