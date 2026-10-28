'use client';

import React from 'react';
import { PainelEvent } from './types';
import { Badge, StatusDot } from '@painel/ui';
import { IconeDoAgente } from '../../components/vega/IconeDoAgente';
import { Activity, AlertTriangle, ShieldAlert, CheckCircle2, GitCommit, Bot, Terminal } from 'lucide-react';

export interface LiveEventStreamProps {
  events: PainelEvent[];
  selectedEventId: string | null;
  onSelectEvent: (eventId: string) => void;
}

export const LiveEventStream: React.FC<LiveEventStreamProps> = ({
  events,
  selectedEventId,
  onSelectEvent,
}) => {
  const getSeverityStatus = (severity: PainelEvent['severity']): 'ok' | 'danger' | 'accent' | 'idle' => {
    switch (severity) {
      case 'critical':
      case 'error':
        return 'danger';
      case 'warning':
        return 'accent';
      default:
        return 'ok';
    }
  };

  const getEventIcon = (type: PainelEvent['type']) => {
    switch (type) {
      case 'audit_finding':
        return <ShieldAlert size={14} style={{ color: 'var(--warm)' }} />;
      case 'commit_made':
        return <GitCommit size={14} style={{ color: 'var(--accent-glow)' }} />;
      case 'blocked':
      case 'error':
        return <AlertTriangle size={14} style={{ color: 'var(--danger)' }} />;
      default:
        return <Activity size={14} style={{ color: 'var(--accent-glow)' }} />;
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        maxHeight: '600px',
        overflowY: 'auto',
        paddingRight: '4px',
      }}
      role="feed"
      aria-label="Fluxo ao vivo de eventos"
    >
      {events.length === 0 ? (
        <div
          style={{
            padding: '32px 16px',
            textAlign: 'center',
            color: 'var(--text-soft)',
            fontStyle: 'italic',
            border: '1px dashed var(--border-color)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          Nenhum evento corresponde aos filtros selecionados.
        </div>
      ) : (
        events.map((evt) => {
          const isSelected = evt.id === selectedEventId;
          const isWarningOrError = evt.severity === 'warning' || evt.severity === 'error' || evt.severity === 'critical';
          const isAuditFinding = evt.type === 'audit_finding';

          return (
            <div
              key={evt.id}
              onClick={() => onSelectEvent(evt.id)}
              tabIndex={0}
              role="article"
              aria-label={`Evento ${evt.type} de ${evt.agent || evt.reporter.agent}: ${evt.summary}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSelectEvent(evt.id);
              }}
              style={{
                background: isSelected
                  ? 'rgba(168, 85, 247, 0.08)'
                  : isAuditFinding
                  ? 'rgba(201, 163, 138, 0.05)'
                  : 'var(--bg-card)',
                border: isSelected
                  ? '1px solid var(--accent-glow)'
                  : isWarningOrError
                  ? '1px solid rgba(248, 113, 113, 0.3)'
                  : '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '10px 12px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
              className="hover:border-[var(--border-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-glow)]"
            >
              {/* Linha superior: Severidade, Tipo, Agente e Horário */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <IconeDoAgente
                    agente={evt.agent || evt.reporter.agent}
                    estado={isWarningOrError ? 'error' : 'running'}
                    tamanho={26}
                  />
                  <StatusDot status={getSeverityStatus(evt.severity)} pulse={evt.severity === 'critical'} />
                  {getEventIcon(evt.type)}
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      color: 'var(--text-soft)',
                      fontWeight: 600,
                    }}
                  >
                    {evt.agent || evt.reporter.agent}
                  </span>
                  <Badge variant={isWarningOrError ? 'danger' : 'neutral'} style={{ fontSize: '10px', padding: '1px 5px' }}>
                    {evt.type}
                  </Badge>
                </div>

                <span style={{ fontSize: '11px', color: 'var(--text-soft)', fontFamily: 'var(--font-mono)' }}>
                  {new Date(evt.occurred_at).toLocaleTimeString('pt-BR')}
                </span>
              </div>

              {/* Resumo do Evento em Texto Puro */}
              <p
                style={{
                  fontSize: '12px',
                  color: 'var(--text-soft)',
                  lineHeight: 1.4,
                  margin: 0,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {evt.summary}
              </p>

              {/* Metadados: Projeto e Seq */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-soft)' }}>
                <span>Projeto: {evt.project || 'sistema'}</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>#{evt.seq}</span>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};
