'use client';

import React from 'react';
import { PainelEvent } from './types';
import { Badge } from '@painel/ui';
import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

export interface AuditFindingsListProps {
  findings: PainelEvent[];
  onSelectFinding: (eventId: string) => void;
}

export const AuditFindingsList: React.FC<AuditFindingsListProps> = ({
  findings,
  onSelectFinding,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ShieldAlert size={16} style={{ color: 'var(--warm)' }} />
          <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
            Achados de Auditoria do Sentinela ({findings.length})
          </h4>
        </div>
        <span style={{ fontSize: '11px', color: 'var(--text-soft)' }}>
          Grok Bot & Invariantes
        </span>
      </div>

      {findings.length === 0 ? (
        <div
          style={{
            padding: '24px',
            textAlign: 'center',
            color: 'var(--text-soft)',
            fontSize: '12px',
            border: '1px dashed var(--border-color)',
            borderRadius: 'var(--radius-md)',
            fontStyle: 'italic',
          }}
        >
          Nenhum apontamento adverso ou violação de invariante registrada.
        </div>
      ) : (
        findings.map((evt) => {
          const audit = (evt.data as any)?.audit;
          const verdict = audit?.verdict || 'attention';

          return (
            <div
              key={evt.id}
              onClick={() => onSelectFinding(evt.id)}
              tabIndex={0}
              role="button"
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSelectFinding(evt.id);
              }}
              style={{
                background:
                  verdict === 'fail'
                    ? 'rgba(248, 113, 113, 0.08)'
                    : 'rgba(201, 163, 138, 0.08)',
                border: `1px solid ${
                  verdict === 'fail' ? 'rgba(248, 113, 113, 0.3)' : 'rgba(201, 163, 138, 0.3)'
                }`,
                borderRadius: 'var(--radius-md)',
                padding: '10px 12px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              className="hover:scale-[1.01]"
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Agente: {evt.agent || evt.reporter.agent}
                </span>
                <Badge variant={verdict === 'fail' ? 'danger' : 'warm'}>
                  {verdict === 'fail' ? 'Não Conforme' : 'Atenção'}
                </Badge>
              </div>

              <p style={{ fontSize: '12px', color: 'var(--text-soft)', margin: '0 0 6px 0', lineHeight: 1.4 }}>
                {evt.summary}
              </p>

              {audit?.notes && audit.notes.length > 0 && (
                <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '11px', color: 'var(--text-soft)' }}>
                  {audit.notes.map((note: string, idx: number) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};
