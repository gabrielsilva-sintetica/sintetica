'use client';

// RitmoVega: Linha do tempo / mapa de calor das atividades do cliente ao longo do tempo,
// separando o que foi executado autonomamente pelo Vega e o que foi registrado pela equipe.
// Função pura calcularRitmoVega testada em clientes-graficos.test.ts.

import React from 'react';
import { Activity, Sparkles } from 'lucide-react';
import type { Atividade } from '../types';
import styles from './graficos.module.css';

export interface PontoRitmoDia {
  data: string;
  rotulo: string; // D/M
  vegaCount: number;
  equipeCount: number;
  total: number;
}

export interface RitmoVegaDados {
  dias: PontoRitmoDia[];
  totalVega: number;
  totalEquipe: number;
  totalGeral: number;
  taxaAutonomia: number; // % feita pelo Vega
  maxDia: number;
}

/** Separa atividades em ações do Vega vs ações da equipe nos últimos N dias. */
export function calcularRitmoVega(
  atividades: Atividade[],
  totalDias: number = 14,
  dataRef: Date = new Date()
): RitmoVegaDados {
  const mapaPorDia: Record<string, { vega: number; equipe: number }> = {};

  const diasChaves: string[] = [];
  for (let i = totalDias - 1; i >= 0; i--) {
    const d = new Date(dataRef);
    d.setDate(d.getDate() - i);
    const chave = d.toISOString().slice(0, 10);
    mapaPorDia[chave] = { vega: 0, equipe: 0 };
    diasChaves.push(chave);
  }

  let totalVega = 0;
  let totalEquipe = 0;

  for (const a of atividades) {
    if (!a.created_at) continue;
    const chave = a.created_at.slice(0, 10);
    // Mesma regra da linha do tempo (Atividades.tsx): o Vega grava como panel_agent.
    const ehDoVega = a.kind === 'vega' || a.created_by === 'panel_agent';

    if (ehDoVega) {
      totalVega += 1;
      if (mapaPorDia[chave]) mapaPorDia[chave].vega += 1;
    } else {
      totalEquipe += 1;
      if (mapaPorDia[chave]) mapaPorDia[chave].equipe += 1;
    }
  }

  const dias: PontoRitmoDia[] = diasChaves.map((chave) => {
    const [_, mes, dia] = chave.split('-');
    const v = mapaPorDia[chave]?.vega || 0;
    const e = mapaPorDia[chave]?.equipe || 0;
    return {
      data: chave,
      rotulo: `${dia}/${mes}`,
      vegaCount: v,
      equipeCount: e,
      total: v + e,
    };
  });

  const totalGeral = totalVega + totalEquipe;
  const taxaAutonomia = totalGeral > 0 ? Math.round((totalVega / totalGeral) * 100) : 0;
  const maxDia = Math.max(1, ...dias.map((d) => d.total));

  return {
    dias,
    totalVega,
    totalEquipe,
    totalGeral,
    taxaAutonomia,
    maxDia,
  };
}

export function RitmoVega({
  atividades,
  totalDias = 14,
}: {
  atividades: Atividade[];
  totalDias?: number;
}) {
  const dados = React.useMemo(() => calcularRitmoVega(atividades, totalDias), [atividades, totalDias]);

  return (
    <section className={styles.ritmoCaixa} aria-label="Ritmo de atividades do Vega e da equipe">
      <div className={styles.ritmoTopo}>
        <h3 className={styles.ritmoTitulo}>
          <Activity size={15} aria-hidden="true" /> Ritmo de Operação
          <span className={styles.ritmoTagVega}>
            <Sparkles size={11} style={{ display: 'inline', marginRight: 3 }} />
            {dados.taxaAutonomia}% Vega
          </span>
        </h3>
        <span className={styles.temperaturaNumeros}>
          {dados.totalGeral} {dados.totalGeral === 1 ? 'atividade' : 'atividades'} nos últimos {totalDias}d
        </span>
      </div>

      <div className={styles.ritmoBarrasGrid} role="img" aria-label="Gráfico de atividades diárias">
        {dados.dias.map((d) => {
          const alturaTotalPct = Math.max(8, Math.round((d.total / dados.maxDia) * 100));
          const alturaVegaPct = d.total > 0 ? Math.round((d.vegaCount / d.total) * 100) : 0;
          const alturaEquipePct = d.total > 0 ? 100 - alturaVegaPct : 0;

          return (
            <div
              key={d.data}
              className={styles.ritmoColunaDia}
              title={`${d.rotulo}: ${d.total} atividades (${d.vegaCount} Vega, ${d.equipeCount} equipe)`}
            >
              <div className={styles.ritmoBarraEmpilhada} style={{ height: `${alturaTotalPct}%` }}>
                {d.vegaCount > 0 ? (
                  <div
                    className={styles.ritmoSegmentoVega}
                    style={{ height: `${alturaVegaPct}%` }}
                  />
                ) : null}
                {d.equipeCount > 0 ? (
                  <div
                    className={styles.ritmoSegmentoEquipe}
                    style={{ height: `${alturaEquipePct}%` }}
                  />
                ) : null}
              </div>
              <span className={styles.ritmoDiaRotulo}>{d.rotulo.split('/')[0]}</span>
            </div>
          );
        })}
      </div>

      <div className={styles.ritmoLegenda}>
        <div className={styles.ritmoLegendaItens}>
          <span className={styles.ritmoLegendaItem}>
            <span className={styles.ritmoPontoVega} /> Vega ({dados.totalVega})
          </span>
          <span className={styles.ritmoLegendaItem}>
            <span className={styles.ritmoPontoEquipe} /> Equipe ({dados.totalEquipe})
          </span>
        </div>
        <span>Cadência: ~{Number((dados.totalGeral / totalDias).toFixed(1))} ações/dia</span>
      </div>
    </section>
  );
}
