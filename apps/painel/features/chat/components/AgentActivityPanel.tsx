'use client';

import React from 'react';
import { AgentLayer, ToolCallItem, AgentTarget } from '../types';
import { AgentLayerIndicator } from './AgentLayerIndicator';
import { FrotaAtiva } from './FrotaAtiva';
import { ToolExecutionTimeline } from './ToolExecutionTimeline';
import { Activity, X } from 'lucide-react';
import { PalcoDoAgente } from '../../../components/vega/PalcoDoAgente';
import { ferramentaDoAlvo } from '../../../components/vega/useVegaDoChat';

interface AgentActivityPanelProps {
  currentLayer: AgentLayer;
  currentModel: string;
  currentEffort?: string;
  isThinking?: boolean;
  delegated?: boolean;
  activeAgent?: AgentTarget | null;
  lastDispatchedAgent?: AgentTarget | null;
  isDispatching?: boolean;
  tools: ToolCallItem[];
  onOpenPacket?: (code: string) => void;
  onFechar?: () => void;
}

export const AgentActivityPanel: React.FC<AgentActivityPanelProps> = ({
  currentLayer,
  currentModel,
  currentEffort,
  isThinking = false,
  delegated = false,
  activeAgent = null,
  lastDispatchedAgent = null,
  isDispatching = false,
  tools,
  onOpenPacket,
  onFechar,
}) => {
  return (
    <aside
      data-testid="agent-activity-panel"
      role="complementary"
      aria-label="Painel Trabalho dos Agentes"
      tabIndex={0}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: 'var(--bg-surface, #0a0a0c)',
        borderLeft: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
        overflowY: 'auto',
        padding: '16px',
        gap: '16px',
      }}
    >
      {/* Cabeçalho do Painel */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
          paddingBottom: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity size={16} color="var(--accent-glow, #a855f7)" />
          <h2
            style={{
              margin: 0,
              fontSize: '14px',
              fontWeight: 600,
              color: 'var(--text-primary, #fff)',
            }}
          >
            Trabalho do Vega
          </h2>
        </div>

        {onFechar && (
          <button
            type="button"
            onClick={onFechar}
            aria-label="Recolher o painel Trabalho do Vega" title="Recolher o painel" data-testid="fechar-atividade"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted, #8e8e93)',
              cursor: 'pointer',
              padding: '4px',
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* 0. O Vega no comando: núcleo do agente (A6) no estado do turno e o monograma vivo */}
      <PalcoDoAgente
        estado={isDispatching ? 'dispatching' : isThinking ? 'thinking' : 'idle'}
        ferramenta={ferramentaDoAlvo(activeAgent)}
      />

      {/* 1. Indicador da Camada Pensando */}
      <div>
        <span
          style={{
            display: 'block',
            fontSize: '11px',
            fontFamily: 'var(--font-mono, monospace)',
            textTransform: 'uppercase',
            color: 'var(--text-muted, #8e8e93)',
            marginBottom: '6px',
          }}
        >
          Camada Ativa
        </span>
        <AgentLayerIndicator
          layer={currentLayer}
          model={currentModel}
          effort={currentEffort}
          isThinking={isThinking}
          delegated={delegated}
        />
      </div>

      {/* 2. Frota ativa agora, por camada (dado real da API) */}
      <div>
        <FrotaAtiva
          activeAgent={activeAgent}
          lastDispatchedAgent={lastDispatchedAgent}
          isDispatching={isDispatching}
        />
      </div>

      {/* 3. Linha do Tempo das Ferramentas */}
      <div style={{ flex: 1, minHeight: 0 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '8px',
          }}
        >
          <span
            style={{
              fontSize: '11px',
              fontFamily: 'var(--font-mono, monospace)',
              textTransform: 'uppercase',
              color: 'var(--text-muted, #8e8e93)',
            }}
          >
            Ferramentas Acionadas ({tools.length})
          </span>
        </div>
        <ToolExecutionTimeline tools={tools} onOpenPacket={onOpenPacket} />
      </div>
    </aside>
  );
};
