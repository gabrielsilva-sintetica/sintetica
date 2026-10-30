'use client';

// O painel de gravação do Edwin (o "deck"): VU de agulha que sobe com o microfone, dois carretes de fita (a fita passa do
// esquerdo para o direito conforme o tempo, até o limite de 1 h), o botão de gravar com o próprio Edwin, o mostrador
// LCD do tempo e a lâmpada de estado. Peças puras (`anguloDoVU`, `raiosDaFita`, `lampadaDoDeck`) são testadas.

import React from 'react';
import { EdwinMarca } from './EdwinMarca';
import { duracao } from './api';
import type { EstadoDoGravador } from './gravador';
import styles from './edwin.module.css';

const clamp = (v: number) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

/** Ângulo da agulha do VU em graus: de -52 (silêncio) a +52 (pico). */
export function anguloDoVU(nivel: number): number {
  return -52 + clamp(nivel) * 104;
}

/** Raio da fita enrolada em cada carretes: o da esquerda esvazia e o da direita enche com o tempo gravado. */
export function raiosDaFita(fracao: number): { esquerda: number; direita: number } {
  const f = clamp(fracao);
  return { esquerda: 13 + 13 * (1 - f), direita: 13 + 13 * f };
}

/** A lâmpada e o texto do estado do gravador. */
export function lampadaDoDeck(estado: EstadoDoGravador): { cor: 'rec' | 'pausa' | 'espera' | 'sobe'; texto: string } {
  switch (estado) {
    case 'gravando':
      return { cor: 'rec', texto: 'REC' };
    case 'pausado':
      return { cor: 'pausa', texto: 'PAUSA' };
    case 'pedindo':
      return { cor: 'sobe', texto: 'MICROFONE' };
    case 'fechando':
      return { cor: 'sobe', texto: 'SUBINDO' };
    case 'pronto':
      return { cor: 'espera', texto: 'NO STORAGE' };
    case 'erro':
      return { cor: 'pausa', texto: 'ERRO' };
    default:
      return { cor: 'espera', texto: 'PRONTO' };
  }
}

export function VuMetro({ nivel }: { nivel: number }) {
  const pivo = { x: 100, y: 92 };
  const pontos = Array.from({ length: 11 }, (_, i) => {
    const a = ((-52 + i * 10.4) * Math.PI) / 180;
    const r2 = i % 5 === 0 ? 70 : 64;
    return { i, x1: pivo.x + 56 * Math.sin(a), y1: pivo.y - 56 * Math.cos(a), x2: pivo.x + r2 * Math.sin(a), y2: pivo.y - r2 * Math.cos(a) };
  });
  return (
    <svg className={styles.vu} viewBox="0 0 200 100" role="img" aria-label={`Nível do microfone ${Math.round(clamp(nivel) * 100)}%`}>
      <path d="M 28 78 A 76 76 0 0 1 172 78" fill="none" stroke="var(--edwin)" strokeOpacity="0.35" strokeWidth="1.5" />
      {pontos.map((p) => (
        <line key={p.i} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} className={p.i >= 8 ? styles.vuPico : styles.vuTique} strokeWidth={p.i % 5 === 0 ? 2.2 : 1.4} strokeLinecap="round" />
      ))}
      <text x="100" y="58" textAnchor="middle" className={styles.vuRotulo}>
        VU
      </text>
      <line
        className={styles.vuAgulha}
        x1={pivo.x}
        y1={pivo.y}
        x2={pivo.x}
        y2="30"
        style={{ transform: `rotate(${anguloDoVU(nivel)}deg)`, transformOrigin: `${pivo.x}px ${pivo.y}px` }}
      />
      <circle cx={pivo.x} cy={pivo.y} r="5" fill="var(--edwin-claro)" />
    </svg>
  );
}

function Carrete({ raio, girando }: { raio: number; girando: boolean }) {
  return (
    <svg className={styles.carrete} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="none" stroke="var(--edwin)" strokeOpacity="0.55" strokeWidth="2" />
      <circle cx="32" cy="32" r={raio} className={styles.carreteFita} />
      <g className={`${styles.carreteHub} ${girando ? styles.carreteGira : ''}`}>
        <circle cx="32" cy="32" r="11" fill="var(--edwin-fundo)" stroke="var(--edwin-claro)" strokeWidth="1.8" />
        <path d="M32 21v6M32 37v6M21.5 26.5l5.2 3M37.3 34.5l5.2 3M42.5 26.5l-5.2 3M26.7 34.5l-5.2 3" stroke="var(--edwin-claro)" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <circle cx="32" cy="32" r="2.4" fill="var(--edwin-claro)" />
    </svg>
  );
}

export function EdwinDeck({
  estado,
  ms,
  nivel,
  fracao,
  subidas,
  pendentes,
  desabilitado,
  aoClicar,
}: {
  estado: EstadoDoGravador;
  ms: number;
  nivel: number;
  /** Tempo gravado sobre o limite (0 a 1). */
  fracao: number;
  subidas: number;
  pendentes: number;
  desabilitado: boolean;
  aoClicar: () => void;
}) {
  const gravando = estado === 'gravando';
  const l = lampadaDoDeck(estado);
  const fita = raiosDaFita(fracao);
  const rotulo = gravando ? 'Pausar a gravação' : estado === 'pausado' ? 'Retomar a gravação' : 'Gravar com o Edwin';
  return (
    <div className={`${styles.deck} ${gravando ? styles.deckGravando : ''}`}>
      <div className={styles.deckTopo}>
        <span className={`${styles.lampada} ${styles[`lampada_${l.cor}`]}`} aria-hidden="true" />
        <span className={styles.deckEstado}>{l.texto}</span>
        <span className={styles.deckMarca}>GRAVADOR DE BORDO</span>
      </div>
      <VuMetro nivel={gravando ? nivel : 0} />
      <div className={styles.carretes}>
        <Carrete raio={fita.esquerda} girando={gravando} />
        <button type="button" className={styles.botaoGravar} onClick={aoClicar} disabled={desabilitado} aria-label={rotulo}>
          <EdwinMarca tamanho={92} nivel={nivel} gravando={gravando} />
        </button>
        <Carrete raio={fita.direita} girando={gravando} />
      </div>
      <div className={styles.lcd} aria-live="polite">
        <span className={styles.lcdTempo}>{duracao(ms)}</span>
        <span className={styles.lcdNota}>
          {subidas || pendentes ? `${subidas} partes no Storage${pendentes ? ` · ${pendentes} subindo` : ''}` : gravando ? 'gravando' : 'toque no Edwin para gravar'}
        </span>
      </div>
    </div>
  );
}
