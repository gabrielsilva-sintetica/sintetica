'use client';

// DistribuicaoTemperatura: Medidor segmentado proporcional por temperatura (quente, morno, frio).
// Função pura calcularDistribuicaoTemperatura testada em clientes-graficos.test.ts.

import React from 'react';
import type { NegocioDoCrm, Temperatura } from '../types';
import { formatarValor, valorDoNegocio } from '../api';
import { IconeDaTemperatura } from '../pecas/Icones';
import styles from './graficos.module.css';

export interface MetricaTemperatura {
  count: number;
  valor: number;
  pct: number;
}

export interface DistribuicaoTemperaturaDados {
  hot: MetricaTemperatura;
  warm: MetricaTemperatura;
  cold: MetricaTemperatura;
  totalCount: number;
  totalValor: number;
}

/** Calcula a proporção, quantidade e valor por temperatura (hot, warm, cold). */
export function calcularDistribuicaoTemperatura(deals: NegocioDoCrm[]): DistribuicaoTemperaturaDados {
  const abertos = deals.filter((d) => d.outcome === 'open');
  const totalCount = abertos.length;

  const grupos: Record<Temperatura, { count: number; valor: number }> = {
    hot: { count: 0, valor: 0 },
    warm: { count: 0, valor: 0 },
    cold: { count: 0, valor: 0 },
  };

  for (const d of abertos) {
    const val = valorDoNegocio(d);
    grupos[d.temperature].count += 1;
    grupos[d.temperature].valor += val;
  }

  const totalValor = grupos.hot.valor + grupos.warm.valor + grupos.cold.valor;

  function compilar(t: Temperatura): MetricaTemperatura {
    const count = grupos[t].count;
    const valor = grupos[t].valor;
    const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
    return { count, valor, pct };
  }

  return {
    hot: compilar('hot'),
    warm: compilar('warm'),
    cold: compilar('cold'),
    totalCount,
    totalValor,
  };
}

export function DistribuicaoTemperatura({
  deals,
  temperaturaAtiva,
  onSelecionarTemperatura,
}: {
  deals: NegocioDoCrm[];
  temperaturaAtiva?: Temperatura | 'todas';
  onSelecionarTemperatura?: (t: Temperatura | 'todas') => void;
}) {
  const dados = React.useMemo(() => calcularDistribuicaoTemperatura(deals), [deals]);

  return (
    <section className={styles.temperaturaCaixa} aria-label="Distribuição da esteira por temperatura">
      <div className={styles.temperaturaTopo}>
        <span className={styles.temperaturaTitulo}>
          <IconeDaTemperatura t="hot" tamanho={14} className={styles.pontoQuente} />
          Temperatura dos Negócios Abertos
        </span>
        <span className={styles.temperaturaNumeros}>
          {dados.totalCount} leads · {formatarValor(dados.totalValor)}
        </span>
      </div>

      <div className={styles.temperaturaTrilho} role="meter" aria-label="Proporção por temperatura">
        {dados.hot.pct > 0 ? (
          <div
            className={`${styles.temperaturaSegmento} ${styles.temperaturaSegmentoQuente}`}
            style={{ width: `${dados.hot.pct}%` }}
            title={`Quente: ${dados.hot.count} leads (${dados.hot.pct}%)`}
          >
            {dados.hot.pct >= 10 ? <IconeDaTemperatura t="hot" tamanho={10} className={styles.pontoQuente} /> : null}
          </div>
        ) : null}
        {dados.warm.pct > 0 ? (
          <div
            className={`${styles.temperaturaSegmento} ${styles.temperaturaSegmentoMorno}`}
            style={{ width: `${dados.warm.pct}%` }}
            title={`Morno: ${dados.warm.count} leads (${dados.warm.pct}%)`}
          >
            {dados.warm.pct >= 10 ? <IconeDaTemperatura t="warm" tamanho={10} className={styles.pontoMorno} /> : null}
          </div>
        ) : null}
        {dados.cold.pct > 0 ? (
          <div
            className={`${styles.temperaturaSegmento} ${styles.temperaturaSegmentoFrio}`}
            style={{ width: `${dados.cold.pct}%` }}
            title={`Frio: ${dados.cold.count} leads (${dados.cold.pct}%)`}
          >
            {dados.cold.pct >= 10 ? <IconeDaTemperatura t="cold" tamanho={10} className={styles.pontoFrio} /> : null}
          </div>
        ) : null}
      </div>

      <div className={styles.temperaturaLegenda}>
        <button
          type="button"
          className={`${styles.temperaturaBotao} ${temperaturaAtiva === 'hot' ? styles.temperaturaBotaoAtivo : ''}`}
          onClick={() => onSelecionarTemperatura?.(temperaturaAtiva === 'hot' ? 'todas' : 'hot')}
        >
          <IconeDaTemperatura t="hot" tamanho={13} className={styles.pontoQuente} />
          <span>Quentes: {dados.hot.count}</span>
          <span className={styles.temperaturaNumeros}>({formatarValor(dados.hot.valor)})</span>
        </button>

        <button
          type="button"
          className={`${styles.temperaturaBotao} ${temperaturaAtiva === 'warm' ? styles.temperaturaBotaoAtivo : ''}`}
          onClick={() => onSelecionarTemperatura?.(temperaturaAtiva === 'warm' ? 'todas' : 'warm')}
        >
          <IconeDaTemperatura t="warm" tamanho={13} className={styles.pontoMorno} />
          <span>Mornos: {dados.warm.count}</span>
          <span className={styles.temperaturaNumeros}>({formatarValor(dados.warm.valor)})</span>
        </button>

        <button
          type="button"
          className={`${styles.temperaturaBotao} ${temperaturaAtiva === 'cold' ? styles.temperaturaBotaoAtivo : ''}`}
          onClick={() => onSelecionarTemperatura?.(temperaturaAtiva === 'cold' ? 'todas' : 'cold')}
        >
          <IconeDaTemperatura t="cold" tamanho={13} className={styles.pontoFrio} />
          <span>Frios: {dados.cold.count}</span>
          <span className={styles.temperaturaNumeros}>({formatarValor(dados.cold.valor)})</span>
        </button>
      </div>
    </section>
  );
}
