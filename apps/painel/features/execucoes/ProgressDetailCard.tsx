'use client';

import React from 'react';
import { PainelEvent, ProgressData } from './types';
import { Badge, Card, CardHeader, CardTitle, CardContent } from '@painel/ui';
import {
  CheckCircle2,
  ArrowRightCircle,
  FileCode2,
  TestTube2,
  AlertOctagon,
  ShieldAlert,
  ShieldCheck,
  GitBranch,
  Activity,
  Terminal,
} from 'lucide-react';

export interface ProgressDetailCardProps {
  event: PainelEvent | null;
}

export const ProgressDetailCard: React.FC<ProgressDetailCardProps> = ({ event }) => {
  if (!event) {
    return (
      <div
        style={{
          padding: '32px',
          textAlign: 'center',
          color: 'var(--text-soft)',
          border: '1px dashed var(--border-color)',
          borderRadius: 'var(--radius-lg)',
          fontStyle: 'italic',
        }}
      >
        Selecione um evento na lista para ver os detalhes operacionais do progresso.
      </div>
    );
  }

  // Se o payload contém dados estruturados de progress
  const progress: ProgressData = (event.data as any)?.progress || (event.data as any) || {};

  const isAuditHighlight =
    event.type === 'audit_finding' ||
    progress.audit?.verdict === 'attention' ||
    progress.audit?.verdict === 'fail';

  return (
    <Card
      style={{
        background: 'var(--bg-card)',
        border: isAuditHighlight ? '1px solid rgba(248, 113, 113, 0.4)' : '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--pad-md)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--pad-md)',
      }}
      data-testid="progress-detail-card"
    >
      <CardHeader style={{ padding: 0, borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Badge variant={event.severity === 'error' || event.severity === 'critical' ? 'danger' : 'accent'}>
              {event.type.toUpperCase()}
            </Badge>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-primary)', fontWeight: 600 }}>
              {event.agent || event.reporter.agent}
            </span>
            <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-soft)' }}>
              Seq #{event.seq}
            </span>
          </div>

          <span style={{ fontSize: '12px', color: 'var(--text-soft)' }}>
            {new Date(event.occurred_at).toLocaleTimeString('pt-BR')}
          </span>
        </div>

        <p style={{ fontSize: '13px', color: 'var(--text-soft)', marginTop: '8px', margin: 0, fontWeight: 500 }}>
          {event.summary}
        </p>
      </CardHeader>

      <CardContent style={{ padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--pad-md)' }}>
        {/* Etapa Atual e Percentual */}
        {progress.current_step && (
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 12px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '11px' }}>
              <span style={{ color: 'var(--text-soft)', textTransform: 'uppercase' }}>Etapa Atual</span>
              {typeof progress.percent === 'number' && (
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--accent-glow)' }}>
                  {progress.percent}%
                </span>
              )}
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-primary)', margin: 0, fontWeight: 500 }}>
              {progress.current_step}
            </p>
          </div>
        )}

        {/* Alerta de Bloqueios (se houver) */}
        {progress.blockers && progress.blockers.length > 0 && (
          <div
            style={{
              background: 'rgba(248, 113, 113, 0.08)',
              border: '1px solid rgba(248, 113, 113, 0.3)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--danger)', marginBottom: '4px' }}>
              <AlertOctagon size={16} />
              <span style={{ fontSize: '12px', fontWeight: 600 }}>Bloqueios Reportados</span>
            </div>
            <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '12px', color: 'var(--text-primary)' }}>
              {progress.blockers.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Feito (Done) e Próximo (Next) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--pad-sm)' }}>
          {/* Feito */}
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <CheckCircle2 size={14} style={{ color: 'var(--ok)' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                Itens Concluídos ({progress.done?.length || 0})
              </span>
            </div>
            {progress.done && progress.done.length > 0 ? (
              <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '12px', color: 'var(--text-soft)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {progress.done.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            ) : (
              <span style={{ fontSize: '11px', color: 'var(--text-soft)', fontStyle: 'italic' }}>
                Nenhum item marcado como feito ainda.
              </span>
            )}
          </div>

          {/* Próximo */}
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <ArrowRightCircle size={14} style={{ color: 'var(--accent-glow)' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                Próximos Passos ({progress.next?.length || 0})
              </span>
            </div>
            {progress.next && progress.next.length > 0 ? (
              <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '12px', color: 'var(--text-soft)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {progress.next.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            ) : (
              <span style={{ fontSize: '11px', color: 'var(--text-soft)', fontStyle: 'italic' }}>
                Próximos passos não declarados.
              </span>
            )}
          </div>
        </div>

        {/* Arquivos Tocados e Testes */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--pad-sm)' }}>
          {/* Arquivos Tocados */}
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <FileCode2 size={14} style={{ color: 'var(--text-soft)' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                Arquivos Tocados ({progress.files_touched?.length || 0})
              </span>
            </div>
            {progress.files_touched && progress.files_touched.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', maxHeight: '120px', overflowY: 'auto' }}>
                {progress.files_touched.map((file, idx) => (
                  <span key={idx} style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-soft)' }}>
                    {file}
                  </span>
                ))}
              </div>
            ) : (
              <span style={{ fontSize: '11px', color: 'var(--text-soft)', fontStyle: 'italic' }}>
                Nenhum arquivo reportado.
              </span>
            )}
          </div>

          {/* Testes */}
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <TestTube2 size={14} style={{ color: 'var(--ok)' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                Resultados de Testes
              </span>
            </div>
            {progress.tests ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-soft)' }}>Passaram:</span>
                  <Badge variant="ok">{progress.tests.passed ?? 0}</Badge>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-soft)' }}>Falharam:</span>
                  <Badge variant={progress.tests.failed && progress.tests.failed > 0 ? 'danger' : 'neutral'}>
                    {progress.tests.failed ?? 0}
                  </Badge>
                </div>
                {progress.tests.not_run && (
                  <span style={{ fontSize: '11px', color: 'var(--warm)', fontStyle: 'italic' }}>
                    Suíte completa não executada nesta iteração
                  </span>
                )}
              </div>
            ) : (
              <span style={{ fontSize: '11px', color: 'var(--text-soft)', fontStyle: 'italic' }}>
                Nenhum resultado de teste incluído neste evento.
              </span>
            )}
          </div>
        </div>

        {/* Achados de Auditoria com Destaque */}
        {progress.audit && (
          <div
            style={{
              background:
                progress.audit.verdict === 'fail'
                  ? 'rgba(248, 113, 113, 0.08)'
                  : progress.audit.verdict === 'attention'
                  ? 'rgba(201, 163, 138, 0.08)'
                  : 'rgba(52, 211, 153, 0.05)',
              border: `1px solid ${
                progress.audit.verdict === 'fail'
                  ? 'rgba(248, 113, 113, 0.3)'
                  : progress.audit.verdict === 'attention'
                  ? 'rgba(201, 163, 138, 0.3)'
                  : 'rgba(52, 211, 153, 0.2)'
              }`,
              borderRadius: 'var(--radius-md)',
              padding: '10px 12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {progress.audit.verdict === 'ok' ? (
                  <ShieldCheck size={16} style={{ color: 'var(--ok)' }} />
                ) : (
                  <ShieldAlert size={16} style={{ color: 'var(--danger)' }} />
                )}
                <span style={{ fontSize: '12px', fontWeight: 600 }}>Auditoria Sentinela</span>
              </div>
              <Badge variant={progress.audit.verdict === 'ok' ? 'ok' : progress.audit.verdict === 'attention' ? 'warm' : 'danger'}>
                {progress.audit.verdict.toUpperCase()}
              </Badge>
            </div>

            {progress.audit.notes && progress.audit.notes.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '12px', color: 'var(--text-soft)' }}>
                {progress.audit.notes.map((note, i) => (
                  <li key={i}>{note}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
