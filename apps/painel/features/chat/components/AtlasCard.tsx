'use client';

// O Atlas trabalhando dentro da resposta do VEGA (ou do Edwin) gerenciado: emblema (peça do GPT, vetor animado por
// cima enquanto trabalha), o pedido, o céu correndo enquanto ele executa, os passos que ele fez (ferramenta e resumo) e
// o resultado. Ao vivo pelo evento `subagent` (agent "atlas"); na conversa reaberta, pelo bloco `execucoes`.
import React from 'react';
import { AtlasMarca } from '@painel/vega';
import type { SubagenteExecucao } from '../types';
import c from './atlas.module.css';

const ESTADO: Record<SubagenteExecucao['status'], string> = {
  running: 'carregando o céu',
  done: 'entregue',
  partial: 'pede confirmação',
  failed: 'falhou',
};

export const AtlasCard: React.FC<{ subagente: SubagenteExecucao }> = ({ subagente: s }) => {
  const rodando = s.status === 'running';
  const passos = s.rounds.filter((r) => r.lens || r.summary);

  return (
    <section className={c.atlas} data-estado={s.status} aria-label={`Atlas, camada 1: ${ESTADO[s.status]}`}>
      <header className={c.topo}>
        <span className={c.emblema} aria-hidden="true">
          <AtlasMarca tamanho={34} decorativo animado={rodando} className={c.vetor} />
          <img src="/painel/atlas/atlas-emblema.webp" alt="" width={44} height={44} decoding="async" className={c.peca} />
        </span>
        <div className={c.titulo}>
          <span className={c.nome}>
            {s.name}
            <span className={c.papel}>camada 1 · executa no painel</span>
          </span>
          <span className={c.estado} data-estado={s.status}>
            {ESTADO[s.status]}
            {passos.length ? ` · ${passos.length} ${passos.length === 1 ? 'passo' : 'passos'}` : ''}
          </span>
        </div>
      </header>

      {s.mission ? <p className={c.missao}>{s.mission}</p> : null}

      {rodando ? <span className={c.ceu} aria-hidden="true" /> : null}

      {passos.length ? (
        <ol className={c.passos} aria-label="Passos do Atlas">
          {passos.map((r) => (
            <li key={r.round} className={c.passo} data-ok={r.ok === false ? 'nao' : 'sim'}>
              <span className={c.passoNumero}>{r.round}</span>
              <span className={c.passoNome}>{r.lens ?? 'passo'}</span>
              {r.summary ? <span className={c.passoResumo}>{r.summary}</span> : null}
            </li>
          ))}
        </ol>
      ) : null}

      {!rodando && s.summary ? <p className={c.resultado}>{s.summary}</p> : null}
    </section>
  );
};
