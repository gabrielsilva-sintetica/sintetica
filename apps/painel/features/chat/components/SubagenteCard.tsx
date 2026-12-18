'use client';

// O Distilla trabalhando dentro da resposta do Vega: emblema (peça do GPT), modo, as rodadas do polimento com a lente
// de cada uma, o passo de agora e o fim do texto que ele escreve. Ao vivo pelo evento `subagent`; na conversa reaberta,
// pelo bloco `execucoes` que a painel-api grava (sem o texto corrido).
import React from 'react';
import { DistillaMarca } from '@painel/vega';
import type { SubagenteExecucao } from '../types';
import { AtlasCard } from './AtlasCard';
import c from './execucoes.module.css';

const MODO: Record<NonNullable<SubagenteExecucao['mode']>, string> = {
  plano: 'Plano de front-end',
  polimento: 'Polimento',
  consulta: 'Consulta',
};

const ESTADO: Record<SubagenteExecucao['status'], string> = {
  running: 'destilando',
  done: 'pronto',
  partial: 'parcial',
  failed: 'falhou',
};

/** Lentes do polimento (DISTILLA.md §4) para quando o histórico não trouxer a lente da rodada. */
const LENTES = ['Estrutura e hierarquia', 'Responsividade e toque', 'Componentes e peças', 'Movimento, som e estados', 'Acabamento'];

export const SubagenteCard: React.FC<{ subagente: SubagenteExecucao }> = ({ subagente: s }) => {
  // o Atlas tem o cartão dele (identidade própria: o céu que carrega)
  if (s.agent === 'atlas') return <AtlasCard subagente={s} />;
  const rodando = s.status === 'running';
  const total = s.totalRounds ?? Math.max(1, s.rounds.length);
  const feitas = s.rounds.filter((r) => r.summary || r.ok).length;
  const modo = s.mode ? MODO[s.mode] : 'Subagente';
  const rotuloModo = s.mode === 'polimento' ? `${modo} ${total}x` : modo;
  const atual = rodando ? s.rounds.find((r) => !r.summary && !r.ok)?.round : undefined;

  return (
    <section className={c.distilla} data-estado={s.status} aria-label={`Distilla, subagente de front-end: ${rotuloModo}, ${ESTADO[s.status]}`}>
      <header className={c.distillaTopo}>
        <span className={c.distillaEmblema} aria-hidden="true">
          {/* A peça do GPT em cima, o vetor animado embaixo (aparece se a imagem não carregar e dá o pingo ao vivo). */}
          <DistillaMarca tamanho={30} decorativo animado={rodando} className={c.distillaVetor} />
          <img src="/painel/distilla/distilla-emblema.webp" alt="" width={44} height={44} decoding="async" className={c.distillaPeca} />
        </span>
        <div className={c.distillaTitulo}>
          <span className={c.distillaNome}>
            {s.name}
            <span className={c.distillaPapel}>subagente de front-end</span>
          </span>
          <span className={c.distillaModo}>
            {rotuloModo}
            <span className={c.distillaEstado} data-estado={s.status}>
              {ESTADO[s.status]}
              {s.mode === 'polimento' ? ` · ${feitas}/${total}` : ''}
            </span>
          </span>
        </div>
      </header>

      {s.mission ? <p className={c.distillaMissao}>{s.mission}</p> : null}

      {s.mode === 'polimento' || total > 1 ? (
        <ol className={c.rodadas} aria-label="Rodadas do polimento">
          {Array.from({ length: total }, (_, i) => {
            const n = i + 1;
            const r = s.rounds.find((x) => x.round === n);
            const estado = r?.summary || r?.ok ? 'feita' : n === atual ? 'agora' : 'falta';
            const lente = r?.lens ?? (s.mode === 'polimento' ? LENTES[i % LENTES.length] : `Rodada ${n}`);
            return (
              <li key={n} className={c.rodada} data-estado={estado} aria-current={estado === 'agora' ? 'step' : undefined}>
                <span className={c.rodadaTraco} aria-hidden="true" />
                <span className={c.rodadaLente}>
                  <span className={c.rodadaNumero}>{n}</span> {lente}
                  <span className="sr-only">{estado === 'feita' ? ' (feita)' : estado === 'agora' ? ' (em andamento)' : ' (a fazer)'}</span>
                </span>
              </li>
            );
          })}
        </ol>
      ) : null}

      {rodando && s.passo ? (
        <p className={c.distillaPasso} aria-live="polite">
          {s.passo}
        </p>
      ) : null}

      {rodando && s.texto.trim() ? (
        <p className={c.distillaTexto} aria-hidden="true">
          {s.texto.slice(-320)}
        </p>
      ) : null}

      {s.rounds.some((r) => r.summary) ? (
        <details className={c.distillaEntregas} open={!rodando && s.rounds.length <= 2}>
          <summary>O que cada rodada entregou</summary>
          <ul>
            {s.rounds
              .filter((r) => r.summary)
              .map((r) => (
                <li key={r.round}>
                  <span className={c.rodadaNumero}>{r.round}</span> {r.summary}
                </li>
              ))}
          </ul>
        </details>
      ) : null}

      {!rodando && s.summary ? <p className={c.distillaResumo}>{s.summary}</p> : null}
    </section>
  );
};
