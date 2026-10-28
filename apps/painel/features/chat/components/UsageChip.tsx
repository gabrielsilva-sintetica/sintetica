'use client';

import React, { useState } from 'react';
import { UsageMetrics } from '../types';
import { Badge } from '@painel/ui';
import { Coins, Zap, AlertTriangle, Layers, Database } from 'lucide-react';

interface UsageChipProps {
  /** Sem uso ainda (conversa nova ou API fora do ar): o chip mostra traços, nunca números inventados. */
  usage: UsageMetrics | null;
}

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

  return (
    <div
      data-testid="usage-chip-container"
      style={{ position: 'relative' }}
    >
      <button
        type="button"
        data-testid="usage-chip-btn"
        onClick={() => setShowDetails((prev) => !prev)}
        aria-expanded={showDetails}
        aria-label="Indicadores de uso e custo da conversa"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 12px',
          borderRadius: '20px',
          backgroundColor: 'var(--bg-card, #111114)',
          border: `1px solid ${
            isNearCeiling
              ? 'rgba(248, 113, 113, 0.4)'
              : 'var(--border-color, rgba(255, 255, 255, 0.08))'
          }`,
          cursor: 'pointer',
          fontFamily: 'var(--font-mono, monospace)',
          fontSize: '12px',
          color: 'var(--text-soft, #c9c9d1)',
          transition: 'all 0.2s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Coins size={13} color="var(--accent-hi, #c084fc)" />
          <span>{semDados ? '—' : `$${usage.threadSpentUsd.toFixed(2)}`}</span>
          <span style={{ color: 'var(--text-muted)' }}>
            / {usage.ceilingUsd > 0 ? `$${usage.ceilingUsd.toFixed(2)}` : '—'}
          </span>
        </div>

        <span style={{ color: 'rgba(255, 255, 255, 0.2)' }}>|</span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Zap size={13} color="var(--ok, #34d399)" />
          <span style={{ color: cacheHitPercent >= 90 ? 'var(--ok, #34d399)' : 'var(--text-soft)' }}>
            {semDados ? '—' : `${cacheHitPercent}%`} cache
          </span>
        </div>

        {isNearCeiling && (
          <AlertTriangle size={13} color="var(--danger, #f87171)" />
        )}
      </button>

      {/* Popover detalhado */}
      {showDetails && (
        <div
          data-testid="usage-details-popover"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            zIndex: 40,
            width: '280px',
            backgroundColor: 'var(--bg-card, #111114)',
            border: '1px solid var(--border-color, rgba(255, 255, 255, 0.12))',
            borderRadius: 'var(--radius-sm, 10px)',
            padding: '14px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)',
            fontFamily: 'var(--font-mono, monospace)',
            fontSize: '11px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px',
              paddingBottom: '8px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
            }}
          >
            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Métricas LLM{usage.model ? ` (${usage.model})` : ''}</span>
            <Badge variant={cacheHitPercent >= 90 ? 'ok' : 'neutral'}>
              Meta ≥ 90%
            </Badge>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Tokens Entrada:</span>
              <span style={{ color: 'var(--text-soft)' }}>{usage.inputTokens.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Tokens Saída:</span>
              <span style={{ color: 'var(--text-soft)' }}>{usage.outputTokens.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Cache Lido:</span>
              <span style={{ color: 'var(--ok, #34d399)' }}>
                {usage.cacheReadInputTokens.toLocaleString()} ({cacheHitPercent}%)
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Cache Criado:</span>
              <span style={{ color: 'var(--text-soft)' }}>
                {usage.cacheCreationInputTokens.toLocaleString()}
              </span>
            </div>

            <div
              style={{
                marginTop: '8px',
                paddingTop: '8px',
                borderTop: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Consumo do Teto:</span>
                <span style={{ color: isNearCeiling ? 'var(--danger)' : 'var(--text-soft)' }}>
                  {costPercent}%
                </span>
              </div>
              <div
                style={{
                  height: '4px',
                  borderRadius: '2px',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${costPercent}%`,
                    backgroundColor: isNearCeiling ? 'var(--danger, #f87171)' : 'var(--accent-glow, #a855f7)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
