// Selos da esteira usados na Carteira, no Cliente, no quadro do CRM e na gaveta do negócio: temperatura, etapa e
// prioridade. Um só desenho para os três lugares.

import React from 'react';
import { Flame, Snowflake, ThermometerSun } from 'lucide-react';
import { ETAPAS, TEMPERATURAS, type Etapa, type Resultado, type Temperatura } from './types';
import styles from './clientes.module.css';

const ICONE_DA_TEMPERATURA: Record<Temperatura, React.ComponentType<{ size?: number }>> = {
  hot: Flame,
  warm: ThermometerSun,
  cold: Snowflake,
};

export const CLASSE_DA_TEMPERATURA: Record<Temperatura, string> = {
  hot: styles.quente,
  warm: styles.morno,
  cold: styles.frio,
};

export function SeloTemperatura({ t }: { t: Temperatura }) {
  const Icone = ICONE_DA_TEMPERATURA[t];
  const nome = TEMPERATURAS.find((x) => x.id === t)?.nome ?? t;
  return (
    <span className={`${styles.chip} ${CLASSE_DA_TEMPERATURA[t]}`}>
      <Icone size={11} aria-hidden="true" /> {nome}
    </span>
  );
}

export function nomeDaEtapa(e: Etapa, resultado: Resultado = 'open'): string {
  if (e === 'closed') return resultado === 'lost' ? 'Perdido' : 'Fechado';
  return ETAPAS.find((x) => x.id === e)?.nome ?? e;
}

export function SeloEtapa({ e, resultado = 'open' }: { e: Etapa; resultado?: Resultado }) {
  const cor = resultado === 'lost' ? 'var(--text-faint)' : ETAPAS.find((x) => x.id === e)?.cor;
  return (
    <span className={styles.chip} style={{ ['--cor-etapa' as string]: cor }}>
      <span className={styles.pontoEtapa} aria-hidden="true" /> {nomeDaEtapa(e, resultado)}
    </span>
  );
}

/** Prioridade 1 (mais alta) a 5: barrinhas preenchidas, legível por leitor de tela. */
export function SeloPrioridade({ p }: { p: number }) {
  const nivel = Math.max(1, Math.min(5, Math.round(p)));
  return (
    <span className={styles.prioridade} role="img" aria-label={`Prioridade ${nivel} de 5`} title={`Prioridade ${nivel}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= 6 - nivel ? styles.prioridadeCheia : undefined} />
      ))}
      <span className={styles.prioridadeTexto}>P{nivel}</span>
    </span>
  );
}
