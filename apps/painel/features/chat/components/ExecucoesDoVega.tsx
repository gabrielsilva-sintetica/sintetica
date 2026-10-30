'use client';

// O que o Vega executou nesta resposta, com a máscara dele (contrato 10): ao vivo a máscara anima e a lista fica aberta;
// no fim ela para e a lista recolhe num resumo. O subagente (Distilla) entra no lugar da ferramenta que o chamou.
import React, { useState } from 'react';
import { VegaMascara } from '@painel/vega';
import type { SubagenteExecucao, ToolCallItem } from '../types';
import { SubagenteCard } from './SubagenteCard';
import c from './execucoes.module.css';

interface ExecucoesDoVegaProps {
  tools?: ToolCallItem[];
  subagentes?: SubagenteExecucao[];
  /** A resposta ainda está chegando. */
  aoVivo?: boolean;
}

const ROTULO_STATUS: Record<ToolCallItem['status'], string> = {
  running: 'rodando',
  completed: 'feito',
  failed: 'falhou',
  flagged: 'feito com aviso',
};

export const ExecucoesDoVega: React.FC<ExecucoesDoVegaProps> = ({ tools = [], subagentes = [], aoVivo = false }) => {
  const rodando = aoVivo && (tools.some((t) => t.status === 'running') || subagentes.some((s) => s.status === 'running'));
  // Ao vivo fica aberto; quando a resposta termina, recolhe. O clique da pessoa vale mais que o padrão.
  const [escolha, setEscolha] = useState<boolean | null>(null);
  const aberto = escolha ?? aoVivo;

  if (tools.length === 0 && subagentes.length === 0) return null;

  const porId = new Map(subagentes.map((s) => [s.toolUseId, s]));
  const usados = new Set<string>();
  const itens: React.ReactNode[] = [];
  for (const t of tools) {
    const sub = porId.get(t.toolUseId);
    if (sub) {
      usados.add(sub.toolUseId);
      continue; // o cartão do subagente vai fora da lista, sempre à vista
    }
    itens.push(
      <li key={t.toolUseId} className={c.passo} data-status={t.status}>
        <span className={c.passoPonto} aria-hidden="true" />
        <span className={c.passoTexto}>
          {t.summary || t.name}
          {t.resultSummary && t.status !== 'running' ? <span className={c.passoResultado}> — {t.resultSummary}</span> : null}
        </span>
        <span className="sr-only">({ROTULO_STATUS[t.status]})</span>
      </li>,
    );
  }
  const cartoes = [...subagentes.filter((s) => usados.has(s.toolUseId)), ...subagentes.filter((s) => !usados.has(s.toolUseId))];
  const feitos = tools.filter((t) => t.status !== 'running').length;
  const falhas = tools.filter((t) => t.status === 'failed').length;

  return (
    <div className={c.execucoes} data-ao-vivo={rodando ? '' : undefined}>
      {tools.length > 0 ? (
        <div className={c.execucoesBloco}>
          <button
            type="button"
            className={c.execucoesTopo}
            aria-expanded={itens.length > 0 ? aberto : undefined}
            disabled={itens.length === 0}
            onClick={() => setEscolha(!aberto)}
          >
            <VegaMascara tamanho={18} decorativo animado={rodando} />
            <span className={c.execucoesRotulo}>{rodando ? 'Vega executando' : 'Vega executou'}</span>
            <span className={c.execucoesConta}>
              {rodando ? `${feitos} de ${tools.length}` : `${tools.length} ${tools.length === 1 ? 'passo' : 'passos'}`}
              {falhas ? ` · ${falhas} ${falhas === 1 ? 'falhou' : 'falharam'}` : ''}
            </span>
            {itens.length > 0 ? <span className={c.execucoesSeta} aria-hidden="true" /> : null}
          </button>
          {aberto && itens.length > 0 ? <ol className={c.passos}>{itens}</ol> : null}
        </div>
      ) : null}
      {cartoes.map((s) => (
        <SubagenteCard key={s.toolUseId} subagente={s} />
      ))}
    </div>
  );
};
