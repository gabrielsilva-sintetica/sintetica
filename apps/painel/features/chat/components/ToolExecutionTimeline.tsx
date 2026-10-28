'use client';

import React, { useState } from 'react';
import { ToolCallItem } from '../types';
import { codigoDePacketDe } from '../lib/eventos';
import { Badge } from '@painel/ui';
import { Wrench, CheckCircle2, AlertTriangle, XCircle, Clock, ChevronDown, ChevronRight, Eye } from 'lucide-react';

interface ToolExecutionTimelineProps {
  tools: ToolCallItem[];
  onOpenPacket?: (code: string) => void;
}

export const ToolExecutionTimeline: React.FC<ToolExecutionTimelineProps> = ({
  tools,
  onOpenPacket,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (!tools || tools.length === 0) {
    return (
      <div
        data-testid="tool-timeline-empty"
        style={{
          padding: '16px',
          textAlign: 'center',
          fontSize: '12px',
          fontFamily: 'var(--font-mono, monospace)',
          color: 'var(--text-muted, #8e8e93)',
          border: '1px dashed var(--border-color, rgba(255, 255, 255, 0.08))',
          borderRadius: 'var(--radius-sm, 10px)',
        }}
      >
        Nenhuma ferramenta acionada neste turno.
      </div>
    );
  }

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div
      data-testid="tool-execution-timeline"
      role="region"
      aria-label="Linha do tempo de execução de ferramentas"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      {tools.map((tool, idx) => {
        const isExpanded = expandedId === tool.toolUseId;
        const codigoDoPacket = codigoDePacketDe(tool);
        const isPacketTool =
          (tool.name === 'rascunhar_packet' || tool.name === 'despachar_packet') && codigoDoPacket !== null;

        return (
          <div
            key={tool.toolUseId || idx}
            data-testid={`tool-item-${tool.name}`}
            style={{
              borderRadius: 'var(--radius-sm, 10px)',
              backgroundColor: 'var(--bg-card, #111114)',
              border: `1px solid ${
                tool.flagged
                  ? 'var(--danger, #f87171)'
                  : 'var(--border-color, rgba(255, 255, 255, 0.08))'
              }`,
              padding: '10px 12px',
              transition: 'border-color 0.2s ease',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
              onClick={() => toggleExpand(tool.toolUseId)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                {isExpanded ? (
                  <ChevronDown size={14} color="var(--text-muted)" />
                ) : (
                  <ChevronRight size={14} color="var(--text-muted)" />
                )}

                <div
                  style={{
                    padding: '4px',
                    borderRadius: '4px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    display: 'flex',
                  }}
                >
                  <Wrench size={13} color="var(--accent-glow, #a855f7)" />
                </div>

                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        fontSize: '12px',
                        fontFamily: 'var(--font-mono, monospace)',
                        fontWeight: 600,
                        color: 'var(--text-primary, #fff)',
                      }}
                    >
                      {tool.name}
                    </span>
                    <Badge variant={tool.toolClass === 'confirm' ? 'warm' : 'neutral'}>
                      {tool.toolClass === 'read'
                        ? 'leitura'
                        : tool.toolClass === 'confirm'
                        ? 'confirma'
                        : 'escrita interna'}
                    </Badge>
                  </div>
                  <p
                    style={{
                      margin: '2px 0 0 0',
                      fontSize: '11px',
                      color: 'var(--text-muted, #8e8e93)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {tool.summary}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                {tool.durationMs && (
                  <span
                    style={{
                      fontSize: '10px',
                      fontFamily: 'var(--font-mono, monospace)',
                      color: 'var(--text-muted, #8e8e93)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px',
                    }}
                  >
                    <Clock size={10} />
                    {tool.durationMs}ms
                  </span>
                )}

                {tool.status === 'completed' && (
                  <CheckCircle2 size={14} color="var(--ok, #34d399)" />
                )}
                {tool.status === 'running' && (
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--accent-glow, #a855f7)',
                      animation: 'pulse 1.2s infinite',
                    }}
                  />
                )}
                {tool.status === 'failed' && (
                  <XCircle size={14} color="var(--danger, #f87171)" />
                )}
                {tool.flagged && (
                  <AlertTriangle size={14} color="var(--danger, #f87171)" />
                )}
              </div>
            </div>

            {/* Detalhe expandido */}
            {isExpanded && (
              <div
                style={{
                  marginTop: '10px',
                  paddingTop: '8px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono, monospace)',
                }}
              >
                {tool.resultSummary && (
                  <div style={{ marginBottom: '6px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Resultado: </span>
                    <span style={{ color: 'var(--text-soft)' }}>{tool.resultSummary}</span>
                  </div>
                )}

                {tool.flagged && (
                  <div
                    style={{
                      padding: '6px 8px',
                      borderRadius: '6px',
                      backgroundColor: 'rgba(248, 113, 113, 0.1)',
                      border: '1px solid rgba(248, 113, 113, 0.3)',
                      color: 'var(--danger, #f87171)',
                      marginBottom: '6px',
                    }}
                  >
                    Instrução embutida detectada no dado lido. Ação externa bloqueada para este turno.
                  </div>
                )}

                {isPacketTool && onOpenPacket && (
                  <button
                    type="button"
                    onClick={() => onOpenPacket(codigoDoPacket!)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--accent-hi, #c084fc)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 0',
                      textDecoration: 'underline',
                    }}
                  >
                    <Eye size={12} />
                    <span>Ver detalhes do Packet na Gaveta</span>
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
