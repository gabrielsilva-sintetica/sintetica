'use client';

import React from 'react';
import { AgentLayer } from '../types';
import { Sparkles, Brain, Search, Cpu } from 'lucide-react';

interface AgentLayerIndicatorProps {
  layer: AgentLayer;
  model: string;
  isThinking?: boolean;
  delegated?: boolean;
  /** Esforço que o servidor informou no evento `layer`; sem ele mostra o padrão da camada. */
  effort?: string;
}

export const AgentLayerIndicator: React.FC<AgentLayerIndicatorProps> = ({
  layer,
  model,
  isThinking = false,
  delegated = false,
  effort,
}) => {
  const layerMeta = {
    scout: {
      label: 'Scout (Pesquisa / Leitura)',
      modelDefault: 'claude-haiku-5-5',
      effort: 'low',
      color: 'var(--warm, #c9a38a)',
      icon: Search,
      bg: 'rgba(201, 163, 138, 0.12)',
      border: 'rgba(201, 163, 138, 0.35)',
    },
    worker: {
      label: 'Worker (Execução / Rascunho)',
      modelDefault: 'claude-sonnet-5-5',
      effort: 'medium',
      color: 'var(--accent-glow, #a855f7)',
      icon: Cpu,
      bg: 'rgba(168, 85, 247, 0.12)',
      border: 'rgba(168, 85, 247, 0.35)',
    },
    manager: {
      label: 'Manager (Chat / Controle)',
      modelDefault: 'claude-opus-5-5',
      effort: 'high',
      color: 'var(--accent-hi, #c084fc)',
      icon: Brain,
      bg: 'rgba(192, 132, 252, 0.15)',
      border: 'rgba(192, 132, 252, 0.45)',
    },
  }[layer];

  const Icon = layerMeta.icon;

  return (
    <div
      data-testid="agent-layer-indicator"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 14px',
        borderRadius: 'var(--radius-sm, 10px)',
        backgroundColor: layerMeta.bg,
        border: `1px solid ${layerMeta.border}`,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            color: layerMeta.color,
          }}
        >
          <Icon size={16} />
          {isThinking && (
            <span
              style={{
                position: 'absolute',
                inset: '-2px',
                borderRadius: '50%',
                border: `2px solid ${layerMeta.color}`,
                opacity: 0.8,
                animation: 'pulse 1.8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
              }}
            />
          )}
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--text-primary, #fff)',
              }}
            >
              {layerMeta.label}
            </span>
            {delegated && (
              <span
                style={{
                  fontSize: '10px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-muted)',
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  padding: '1px 5px',
                  borderRadius: '4px',
                }}
              >
                delegado
              </span>
            )}
          </div>
          <div
            style={{
              fontSize: '11px',
              fontFamily: 'var(--font-mono, monospace)',
              color: 'var(--text-muted, #8e8e93)',
              marginTop: '1px',
            }}
          >
            {model || layerMeta.modelDefault} · esforço {effort || layerMeta.effort}
          </div>
        </div>
      </div>

      {isThinking && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
            color: layerMeta.color,
          }}
        >
          <Sparkles size={12} />
          <span>Pensando...</span>
        </div>
      )}
    </div>
  );
};
