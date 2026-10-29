'use client';

import React from 'react';
import { PacketPreview } from '../types';
import { Button, Badge } from '@painel/ui';
import { AcoesDeAgente } from '../../tarefas/AcoesDeAgente';
import { X, ExternalLink, CheckCircle2, Circle, FileCode, ShieldCheck, ArrowRight } from 'lucide-react';

interface PacketPreviewDrawerProps {
  packet: PacketPreview | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenTask?: (packetCode: string) => void;
}

export const PacketPreviewDrawer: React.FC<PacketPreviewDrawerProps> = ({
  packet,
  isOpen,
  onClose,
  onOpenTask,
}) => {
  if (!isOpen || !packet) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Prévia do Packet ${packet.code}`}
      data-testid="packet-preview-drawer"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          height: '100%',
          backgroundColor: 'var(--bg-card, #111114)',
          borderLeft: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-8px 0 32px rgba(0, 0, 0, 0.7)',
        }}
      >
        {/* Header da Gaveta */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileCode size={18} color="var(--accent-glow, #a855f7)" />
            <div>
              <span
                style={{
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono, monospace)',
                  color: 'var(--accent-hi, #c084fc)',
                }}
              >
                {packet.code}
              </span>
              <h3
                style={{
                  margin: 0,
                  fontSize: '15px',
                  fontWeight: 600,
                  color: 'var(--text-primary, #fff)',
                }}
              >
                {packet.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar gaveta"
            data-testid="packet-drawer-close-btn"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted, #8e8e93)',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '6px',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Conteúdo com rolagem */}
        <div
          tabIndex={0}
          role="region"
          aria-label="Detalhes do escopo e critérios do packet"
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
          }}
        >
          {/* Metadados Básicos */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '10px',
              padding: '12px',
              borderRadius: 'var(--radius-sm, 10px)',
              backgroundColor: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-color, rgba(255, 255, 255, 0.06))',
              fontSize: '12px',
              fontFamily: 'var(--font-mono, monospace)',
            }}
          >
            <div>
              <span style={{ color: 'var(--text-muted, #8e8e93)' }}>Projeto:</span>{' '}
              <span style={{ color: 'var(--text-primary, #fff)' }}>{packet.project}</span>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted, #8e8e93)' }}>Destinatário:</span>{' '}
              <span style={{ color: 'var(--accent-hi, #c084fc)' }}>{packet.assignee.tool}</span>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted, #8e8e93)' }}>Branch:</span>{' '}
              <span style={{ color: 'var(--text-soft, #c9c9d1)' }}>{packet.branch}</span>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted, #8e8e93)' }}>Camada:</span>{' '}
              <span style={{ color: 'var(--ok, #34d399)' }}>{packet.budget_hint.layer}</span>
            </div>
          </div>

          {/* Objetivo */}
          <div>
            <h4
              style={{
                fontSize: '12px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-muted, #8e8e93)',
                marginBottom: '6px',
              }}
            >
              Objetivo
            </h4>
            <p
              style={{
                margin: 0,
                fontSize: '13px',
                lineHeight: 1.5,
                color: 'var(--text-soft, #c9c9d1)',
              }}
            >
              {packet.objective_md}
            </p>
          </div>

          {/* Escopo: Touch & Do not touch */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <h4
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  color: 'var(--ok, #34d399)',
                  marginBottom: '6px',
                }}
              >
                Touch (Permitido)
              </h4>
              <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                {packet.touch.map((t, idx) => (
                  <li key={idx} style={{ color: 'var(--text-soft)' }}>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  color: 'var(--danger, #f87171)',
                  marginBottom: '6px',
                }}
              >
                Do Not Touch
              </h4>
              <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                {packet.do_not_touch.map((d, idx) => (
                  <li key={idx} style={{ color: 'var(--text-muted)' }}>
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Itens de Aceite */}
          <div>
            <h4
              style={{
                fontSize: '12px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-muted, #8e8e93)',
                marginBottom: '8px',
              }}
            >
              Critérios de Aceite Verificáveis
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {packet.acceptance.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-color, rgba(255, 255, 255, 0.06))',
                  }}
                >
                  {item.passed ? (
                    <CheckCircle2 size={15} color="var(--ok, #34d399)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  ) : (
                    <Circle size={15} color="var(--text-muted, #8e8e93)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--accent-hi)' }}>
                        {item.id}
                      </span>
                      <Badge variant="neutral">
                        {item.verify}
                      </Badge>
                    </div>
                    <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-soft)' }}>
                      {item.check}
                    </p>
                    {item.command && (
                      <code
                        style={{
                          display: 'block',
                          marginTop: '6px',
                          padding: '4px 6px',
                          borderRadius: '4px',
                          backgroundColor: 'rgba(0, 0, 0, 0.5)',
                          fontSize: '11px',
                          fontFamily: 'var(--font-mono)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {item.command}
                      </code>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ padding: '0 20px 12px' }}>
          <AcoesDeAgente
            key={packet.code}
            alvo={{
              tipo: 'packet',
              titulo: packet.title,
              texto: packet.objective_md,
              projeto: packet.project,
              ferramenta: packet.assignee.tool,
              packetCode: packet.code,
              packetStatus: packet.status,
            }}
          />
        </div>

        {/* Rodapé da Gaveta */}
        <div
          style={{
            padding: '16px 20px',
            borderTop: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
            Status: {packet.status}
          </span>
          <Button
            data-testid="packet-drawer-open-task-btn"
            variant="primary"
            size="sm"
            onClick={() => onOpenTask?.(packet.code)}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <span>Abrir Tarefa no Kanban</span>
            <ExternalLink size={13} />
          </Button>
        </div>
      </div>
    </div>
  );
};
