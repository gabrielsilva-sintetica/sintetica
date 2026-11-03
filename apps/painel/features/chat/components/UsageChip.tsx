'use client';

import React, { useState } from 'react';
import { UsageMetrics } from '../types';
import { AlertTriangle } from 'lucide-react';
import c from '../chat.module.css';

interface UsageChipProps {
  /** Sem uso ainda (conversa nova ou API fora do ar): o chip mostra traços, nunca números inventados. */
  usage: UsageMetrics | null;
}

/** Custo e cache da conversa como o chip do site (mono, ponto de luz); abre o detalhe em vidro com a barra do teto.
 *  Abaixo de um centavo mostra 4 casas (os turnos do VEGA gerenciado custam frações de centavo). */
export const UsageChip: React.FC<UsageChipProps> = ({ usage: usoRecebido }) => {
  const [showDetails, setShowDetails] = useState(false);
  const semDados = usoRecebido === null;
  const usage: UsageMetrics = usoRecebido ?? {
    layer: 'manager',
    model: '',
    inputTokens: 0,
    outputTokens: 0,
    cacheCreationInputTokens: 0,
    cacheReadInputTokens: 0,
    costUsd: 0,
    threadSpentUsd: 0,
    ceilingUsd: 0,
  };

  // Calcula a taxa de leitura de cache (meta: >= 90%)
  const totalInputTokens = usage.inputTokens + usage.cacheReadInputTokens;
  const cacheHitPercent =
    totalInputTokens > 0
      ? Math.round((usage.cacheReadInputTokens / totalInputTokens) * 100)
      : 0;

  const costPercent = Math.min(
    100,
    usage.ceilingUsd > 0 ? Math.round((usage.threadSpentUsd / usage.ceilingUsd) * 100) : 0
  );

  const isNearCeiling = usage.warn === 'near_ceiling' || costPercent >= 80;
  const cacheNaMeta = cacheHitPercent >= 90;

  return (
    <div data-testid="usage-chip-container" className={c.uso}>
      <button
        type="button"
        data-testid="usage-chip-btn"
        onClick={() => setShowDetails((prev) => !prev)}
        aria-expanded={showDetails}
        aria-label="Indicadores de uso e custo da conversa"
        className={`${c.usoChip} ${isNearCeiling ? c.usoChipAlerta : ''}`}
      >
        <span className={c.usoPonto} aria-hidden="true" />
        <span>{semDados ? '—' : `$${usage.threadSpentUsd.toFixed(usage.threadSpentUsd > 0 && usage.threadSpentUsd < 0.01 ? 4 : 2)}`}</span>
        <span className={c.usoApagado}>/ {usage.ceilingUsd > 0 ? `$${usage.ceilingUsd.toFixed(2)}` : '—'}</span>
        <span className={c.usoSeparador} aria-hidden="true" />
        <span className={cacheNaMeta ? c.usoOk : undefined}>{semDados ? '—' : `${cacheHitPercent}%`} cache</span>
        {isNearCeiling && <AlertTriangle size={12} color="var(--danger, #f87171)" />}
      </button>

      {showDetails && (
        <div data-testid="usage-details-popover" className={c.usoDetalhe}>
          <div className={c.usoDetalheTopo}>
            <span className={c.usoDetalheRotulo}>[Uso / LLM]</span>
            <span className={`${c.usoMeta} ${cacheNaMeta ? c.usoOk : ''}`}>Meta ≥ 90%</span>
          </div>
          <p className={c.usoModelo}>Métricas LLM{usage.model ? ` (${usage.model})` : ''}</p>

          <dl className={c.usoLinhas}>
            <dt>Tokens entrada</dt>
            <dd>{usage.inputTokens.toLocaleString()}</dd>
            <dt>Tokens saída</dt>
            <dd>{usage.outputTokens.toLocaleString()}</dd>
            <dt>Cache lido</dt>
            <dd className={c.usoOk}>
              {usage.cacheReadInputTokens.toLocaleString()} ({cacheHitPercent}%)
            </dd>
            <dt>Cache criado</dt>
            <dd>{usage.cacheCreationInputTokens.toLocaleString()}</dd>
          </dl>

          <div className={c.usoTeto}>
            <div className={c.usoTetoLinha}>
              <span>Consumo do teto</span>
              <span className={isNearCeiling ? c.usoPerigo : undefined}>{costPercent}%</span>
            </div>
            <div className={c.usoBarra}>
              <div
                className={`${c.usoBarraLuz} ${isNearCeiling ? c.usoBarraPerigo : ''}`}
                style={{ width: `${costPercent}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
