'use client';

import React from 'react';
import { Badge, Button } from '@painel/ui';
import { Play, Sparkles, RefreshCw, Shield, AlertTriangle } from 'lucide-react';

export type DemoScenarioId =
  | 'scenario-approve'
  | 'scenario-reject'
  | 'scenario-stream-reconnect'
  | 'scenario-xss-payload';

interface DemoScenarioSelectorProps {
  onRunScenario: (scenarioId: DemoScenarioId) => void;
  isStreaming: boolean;
}

/** Cenários roteirizados. Só existe na demonstração (chave explícita); o chat real não monta este componente. */
export const DemoScenarioSelector: React.FC<DemoScenarioSelectorProps> = ({
  onRunScenario,
  isStreaming,
}) => {
  return (
    <div
      data-testid="demo-scenario-controls"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        // Encolhe e rola de lado no cabeçalho do chat, sem apertar o título [03 / Conversa].
        flex: '1 1 0',
        minWidth: 0,
        overflowX: 'auto',
        scrollbarWidth: 'none',
      }}
    >
      <span
        data-testid="demo-mode-label"
        style={{
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          borderRadius: '14px',
          backgroundColor: 'rgba(168, 85, 247, 0.2)',
          border: '1px solid var(--accent-glow, #a855f7)',
          color: 'var(--accent-hi, #c084fc)',
          fontSize: '11px',
          fontFamily: 'var(--font-mono, monospace)',
          fontWeight: 600,
        }}
      >
        <Sparkles size={12} />
        <span>Modo Demonstração</span>
      </span>

      {(
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Button
            data-testid="run-scenario-approve-btn"
            variant="outline"
            size="sm"
            onClick={() => onRunScenario('scenario-approve')}
            disabled={isStreaming}
            style={{ fontSize: '11px', padding: '4px 8px', height: '26px' }}
          >
            <Play size={11} style={{ marginRight: '4px' }} />
            Leitura + Aprovação
          </Button>

          <Button
            data-testid="run-scenario-reject-btn"
            variant="outline"
            size="sm"
            onClick={() => onRunScenario('scenario-reject')}
            disabled={isStreaming}
            style={{ fontSize: '11px', padding: '4px 8px', height: '26px' }}
          >
            <AlertTriangle size={11} style={{ marginRight: '4px' }} />
            Recusar Ação
          </Button>

          <Button
            data-testid="run-scenario-reconnect-btn"
            variant="outline"
            size="sm"
            onClick={() => onRunScenario('scenario-stream-reconnect')}
            disabled={isStreaming}
            style={{ fontSize: '11px', padding: '4px 8px', height: '26px' }}
          >
            <RefreshCw size={11} style={{ marginRight: '4px' }} />
            Queda e Retomada
          </Button>

          <Button
            data-testid="run-scenario-xss-btn"
            variant="outline"
            size="sm"
            onClick={() => onRunScenario('scenario-xss-payload')}
            disabled={isStreaming}
            style={{ fontSize: '11px', padding: '4px 8px', height: '26px' }}
          >
            <Shield size={11} style={{ marginRight: '4px' }} />
            Teste XSS Hostil
          </Button>
        </div>
      )}
    </div>
  );
};
