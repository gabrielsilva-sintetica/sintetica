// Selos da esteira usados na Carteira, no Cliente, no quadro do CRM e na gaveta do negócio: temperatura, etapa e
// prioridade. Um só desenho para os três lugares.

import React from 'react';
import { IconeDaEtapa, IconeDaTemperatura } from './pecas/Icones';
import { ETAPAS, TEMPERATURAS, type Etapa, type Resultado, type Temperatura } from './types';
import styles from './clientes.module.css';

export const CLASSE_DA_TEMPERATURA: Record<Temperatura, string> = {
  hot: styles.quente,
  warm: styles.morno,
  cold: styles.frio,
};

export function SeloTemperatura({ t }: { t: Temperatura }) {
  const nome = TEMPERATURAS.find((x) => x.id === t)?.nome ?? t;
  return (
    <span className={`${styles.chip} ${CLASSE_DA_TEMPERATURA[t]}`}>
      <IconeDaTemperatura t={t} tamanho={12} /> {nome}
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
      <IconeDaEtapa etapa={e} tamanho={13} className={styles.iconeEtapa} /> {nomeDaEtapa(e, resultado)}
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

/** Selo da fonte: o domínio do link, em chip, para a lista de fontes da Ficha da empresa. */
export function SeloDaFonte({ url }: { url: string }) {
  let dominio = url;
  try {
    dominio = new URL(url).hostname.replace(/^www\./, '');
  } catch {
    /* link solto: mostra como veio */
  }
  return <span className={`${styles.chip} ${styles.seloFonte}`}>{dominio}</span>;
}
