'use client';

// TarefasPorDia: Sparkline preenchida com gradiente roxo mostrando tarefas concluídas por dia de cada cliente.
// Usado no herói e na área de estatísticas de ClienteDetalhe.
// Função pura calcularTarefasPorDia testada em clientes-graficos.test.ts.

import React from 'react';
import type { TarefaDoCliente } from '../types';
import styles from './graficos.module.css';

export interface PontoDia {
  data: string; // YYYY-MM-DD
  rotulo: string; // D/M
  concluidas: number;
}

export interface SerieTarefasPorDia {
  pontos: PontoDia[];
  totalPeriodo: number;
  mediaDiaria: number;
  maxDiario: number;
  svgLinha: string;
  svgArea: string;
}

/** Agrupa tarefas com `completed_at` pelos últimos N dias e calcula caminhos SVG da sparkline. */
export function calcularTarefasPorDia(
  tarefas: TarefaDoCliente[],
  totalDias: number = 14,
  dataRef: Date = new Date(),
  svgLargura: number = 240,
  svgAltura: number = 44
): SerieTarefasPorDia {
  const contagemPorDia: Record<string, number> = {};

  // Inicializa os N dias anteriores até hoje
  const diasChaves: string[] = [];
  for (let i = totalDias - 1; i >= 0; i--) {
    const d = new Date(dataRef);
    d.setDate(d.getDate() - i);
    const chave = d.toISOString().slice(0, 10);
    contagemPorDia[chave] = 0;
    diasChaves.push(chave);
  }

  // Agrupa tarefas concluídas
  for (const t of tarefas) {
    if (t.completed_at) {
      const chave = t.completed_at.slice(0, 10);
      if (contagemPorDia[chave] !== undefined) {
        contagemPorDia[chave] += 1;
      }
    }
  }

  const pontos: PontoDia[] = diasChaves.map((chave) => {
    const [_, mes, dia] = chave.split('-');
    return {
      data: chave,
      rotulo: `${dia}/${mes}`,
      concluidas: contagemPorDia[chave] || 0,
    };
  });

  const totalPeriodo = pontos.reduce((s, p) => s + p.concluidas, 0);
  const mediaDiaria = totalDias > 0 ? Number((totalPeriodo / totalDias).toFixed(1)) : 0;
  const maxDiario = Math.max(1, ...pontos.map((p) => p.concluidas));

  // Gera caminhos SVG
  const paddingX = 4;
  const paddingY = 6;
  const w = svgLargura - paddingX * 2;
  const h = svgAltura - paddingY * 2;
  const passoX = pontos.length > 1 ? w / (pontos.length - 1) : w;

  const coordenadas = pontos.map((p, idx) => {
    const x = paddingX + idx * passoX;
    const y = paddingY + h - (p.concluidas / maxDiario) * h;
    return { x, y };
  });

  let svgLinha = '';
  let svgArea = '';

  if (coordenadas.length > 0) {
    svgLinha = `M ${coordenadas[0].x} ${coordenadas[0].y}`;
    for (let i = 1; i < coordenadas.length; i++) {
      svgLinha += ` L ${coordenadas[i].x} ${coordenadas[i].y}`;
    }

    const primeiro = coordenadas[0];
    const ultimo = coordenadas[coordenadas.length - 1];
    const baseChaoY = svgAltura - paddingY;
    svgArea = `${svgLinha} L ${ultimo.x} ${baseChaoY} L ${primeiro.x} ${baseChaoY} Z`;
  }

  return {
    pontos,
    totalPeriodo,
    mediaDiaria,
    maxDiario,
    svgLinha,
    svgArea,
  };
}

export function TarefasPorDia({
  tarefas,
  totalDias = 14,
  titulo = 'Cadência de conclusão',
}: {
  tarefas: TarefaDoCliente[];
  totalDias?: number;
  titulo?: string;
}) {
  const dados = React.useMemo(() => calcularTarefasPorDia(tarefas, totalDias), [tarefas, totalDias]);

  return (
    <div className={styles.sparklineCaixa} aria-label={`${titulo}: ${dados.totalPeriodo} concluídas em ${totalDias} dias`}>
      <div className={styles.sparklineTopo}>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-soft, #c9c9d1)' }}>{titulo}</span>
        <span className={styles.sparklineMetrica}>
          {dados.totalPeriodo} em {totalDias}d (média {dados.mediaDiaria}/dia)
        </span>
      </div>

      <div className={styles.sparklineSvgWrapper}>
        <svg
          className={styles.sparklineSvg}
          viewBox="0 0 240 44"
          preserveAspectRatio="none"
          role="img"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="gradienteSparkline" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--accent-glow, #a855f7)" stopOpacity="0.6" />
              <stop offset="100%" stopColor="var(--accent-ink, #1b1027)" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {dados.svgArea ? <path d={dados.svgArea} className={styles.sparklineArea} /> : null}
          {dados.svgLinha ? <path d={dados.svgLinha} className={styles.sparklineLinha} /> : null}

          {dados.pontos.map((p, idx) => {
            if (p.concluidas === 0) return null;
            const passoX = dados.pontos.length > 1 ? (240 - 8) / (dados.pontos.length - 1) : 240;
            const x = 4 + idx * passoX;
            const y = 6 + (44 - 12) - (p.concluidas / dados.maxDiario) * (44 - 12);
            return (
              <circle
                key={p.data}
                cx={x}
                cy={y}
                r={3}
                className={styles.sparklinePonto}
              >
                <title>{`${p.rotulo}: ${p.concluidas} concluídas`}</title>
              </circle>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
