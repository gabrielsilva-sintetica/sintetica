'use client';

// FunilEsteira: Visualização do funil da esteira comercial com 5 etapas, quantidade e valor por etapa.
// Função pura calcularFunil testada em clientes-graficos.test.ts.

import React from 'react';
import { Filter, TrendingDown } from 'lucide-react';
import { ETAPAS, type Etapa, type NegocioDoCrm } from '../types';
import { formatarValor, valorDoNegocio } from '../api';
import styles from './graficos.module.css';

export interface EtapaFunil {
  id: Etapa;
  nome: string;
  cor: string;
  quantidade: number;
  valorTotal: number;
  taxaConversao: number; // % dos que chegaram à etapa anterior e chegaram a esta (100% na primeira)
}

/**
 * Calcula quantidades, somatório de tickets e taxas de conversão do funil da esteira.
 * Cada negócio está numa etapa só; quem está numa etapa passou pelas anteriores. Conversão da etapa =
 * quantos chegaram até ela ou além ÷ quantos chegaram até a anterior ou além (nunca passa de 100%).
 * Em Fechado só conta o ganho (perdido não converteu).
 */
export function calcularFunil(deals: NegocioDoCrm[]): EtapaFunil[] {
  const indice = (d: NegocioDoCrm) => ETAPAS.findIndex((e) => e.id === d.stage);
  const alcancou = ETAPAS.map((_, idx) =>
    deals.filter((d) => indice(d) > idx || (indice(d) === idx && !(d.stage === 'closed' && d.outcome === 'lost'))).length,
  );
  return ETAPAS.map((e, idx) => {
    const itens = deals.filter((d) => d.stage === e.id);
    const valorTotal = itens.filter((d) => d.outcome !== 'lost').reduce((s, d) => s + valorDoNegocio(d), 0);
    const anterior = idx === 0 ? alcancou[0] : alcancou[idx - 1];
    const taxaConversao = anterior > 0 ? Math.round((alcancou[idx] / anterior) * 100) : 0;
    return { id: e.id, nome: e.nome, cor: e.cor, quantidade: itens.length, valorTotal, taxaConversao };
  });
}

export function FunilEsteira({
  deals,
  etapaSelecionada,
  onSelecionarEtapa,
}: {
  deals: NegocioDoCrm[];
  etapaSelecionada?: Etapa | null;
  onSelecionarEtapa?: (etapa: Etapa) => void;
}) {
  const etapas = React.useMemo(() => calcularFunil(deals), [deals]);
  const maxQtd = Math.max(1, ...etapas.map((e) => e.quantidade));
  const valorTotalPipeline = etapas.reduce((s, e) => s + e.valorTotal, 0);
  const totalLeads = deals.length;

  return (
    <section className={styles.funilCaixa} aria-label="Funil de conversão da esteira">
      <div className={styles.funilTopo}>
        <div className={styles.funilTituloCaixa}>
          <h2 className={styles.funilTitulo}>
            <Filter size={15} aria-hidden="true" /> Funil da Esteira Comercial
          </h2>
          <span className={styles.funilSubtitulo}>
            5 etapas da prospecção ao fechamento com volume e valor acumulado
          </span>
        </div>
        <div className={styles.funilResumoGlobal}>
          <span className={styles.funilValorGlobal}>{formatarValor(valorTotalPipeline)}</span>
          <span className={styles.funilTotalLeads}>{totalLeads} {totalLeads === 1 ? 'negócio' : 'negócios'}</span>
        </div>
      </div>

      <div className={styles.funilGrade} role="list">
        {etapas.map((etapa, idx) => {
          const larguraPct = Math.max(12, Math.round((etapa.quantidade / maxQtd) * 100));
          const ativa = etapaSelecionada === etapa.id;

          return (
            <button
              key={etapa.id}
              type="button"
              role="listitem"
              className={`${styles.funilEtapa} ${ativa ? styles.funilEtapaAtiva : ''}`}
              onClick={() => onSelecionarEtapa?.(etapa.id)}
              aria-label={`${etapa.nome}: ${etapa.quantidade} negócios, ${formatarValor(etapa.valorTotal)}`}
            >
              <div className={styles.funilEtapaCabecalho}>
                <span className={styles.funilEtapaNome}>
                  <span className={styles.funilEtapaNumero}>{String(idx + 1).padStart(2, '0')}</span>
                  {etapa.nome}
                </span>
                {idx > 0 ? (
                  <span className={styles.funilTaxaConversao} title="Dos que chegaram à etapa anterior, quantos chegaram a esta">
                    <TrendingDown size={10} aria-hidden="true" /> {etapa.taxaConversao}%
                  </span>
                ) : null}
              </div>

              <div className={styles.funilEtapaQtd}>{etapa.quantidade}</div>
              <div className={styles.funilEtapaValor}>
                {etapa.valorTotal > 0 ? formatarValor(etapa.valorTotal) : 'R$ 0'}
              </div>

              <div className={styles.funilBarraTrilho}>
                <div
                  className={styles.funilBarraPreenchida}
                  style={{
                    width: `${larguraPct}%`,
                    background: etapa.cor || 'var(--accent-glow, #a855f7)',
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
