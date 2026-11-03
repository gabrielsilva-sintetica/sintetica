'use client';

import React from 'react';
import { Agent } from './types';
import { useAgora } from '../../lib/use-agora';
import { IconeDoAgente, type EstadoDoIcone } from '../../components/vega/IconeDoAgente';
import { LogoDoAgente } from '../../components/vega/LogoDoAgente';
import { Card, CardHeader, CardTitle, CardContent, Badge, StatusDot } from '@painel/ui';
import Link from 'next/link';
import type { SeloVivo } from '../spider/aranhas/reorganizado';
import { Bot, HardDrive, Cpu, ShieldCheck, AlertCircle, Clock } from 'lucide-react';

export interface AgentCardProps {
  agent: Agent;
  onClick?: () => void;
  selected?: boolean;
  /** estado vivo do que foi reorganizado (gerenciado da Claude Platform, Atlas, conta do Grok), com porquê, último log e conexão */
  selo?: SeloVivo | null;
}

/** Estado do agente no vocabulário dos ícones do A6. */
export function estadoDoIcone(status: Agent['status']): EstadoDoIcone {
  return status === 'busy' ? 'running' : status === 'offline' ? 'offline' : status === 'error' ? 'error' : 'idle';
}

export const AgentCard: React.FC<AgentCardProps> = ({ agent, onClick, selected, selo }) => {
  const getStatusVariant = (status: Agent['status']): 'ok' | 'danger' | 'accent' | 'idle' => {
    switch (status) {
      case 'online':
      case 'busy':
        return 'ok';
      case 'idle':
        return 'idle';
      case 'error':
        return 'danger';
      default:
        return 'idle';
    }
  };

  const getAuditBadge = (verdict?: Agent['audit_verdict']) => {
    switch (verdict) {
      case 'ok':
        return <Badge variant="ok">Auditoria: Conforme</Badge>;
      case 'attention':
        return <Badge variant="warm">Auditoria: Atenção</Badge>;
      case 'fail':
        return <Badge variant="danger">Auditoria: Não Conforme</Badge>;
      default:
        return <Badge variant="neutral">Auditoria: Pendente</Badge>;
    }
  };

  // "há X" depende do relógio: só no navegador, a cada 15 s (o servidor não pode gravar esse texto no HTML).
  const agora = useAgora(15_000);

  const formatRelativeTime = (isoString: string | null) => {
    if (!isoString) return 'Desconhecido';
    if (agora === null) return '—';
    try {
      const diffMs = agora - new Date(isoString).getTime();
      const diffSec = Math.floor(diffMs / 1000);
      if (diffSec < 15) return 'há poucos segundos';
      if (diffSec < 60) return `há ${diffSec}s`;
      const diffMin = Math.floor(diffSec / 60);
      if (diffMin < 60) return `há ${diffMin} min`;
      const diffHours = Math.floor(diffMin / 60);
      return `há ${diffHours}h`;
    } catch {
      return 'recente';
    }
  };

  const progressVal = agent.progress_percent ?? 0;

  return (
    <Card
      tabIndex={0}
      role="button"
      aria-label={`Agente ${agent.display_name}. Status ${agent.status}. Progresso ${progressVal}%.`}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      data-testid={`agent-card-${agent.slug}`}
      interactive
      className={`cursor-pointer transition-all duration-200 ${
        selected ? 'ring-2 ring-[var(--accent-glow)]' : 'hover:border-[var(--border-accent)]'
      }`}
      style={{
        ...(selected ? { border: '1px solid var(--accent-glow)' } : {}),
        padding: 'var(--pad-md)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
      }}
    >
      <CardHeader style={{ padding: 0, marginBottom: 'var(--pad-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
          <IconeDoAgente agente={agent.kind} estado={estadoDoIcone(agent.status)} tamanho={42} conteudo={<LogoDoAgente tipo={agent.kind} tamanho={22} />} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <StatusDot
                status={getStatusVariant(agent.status)}
                pulse={agent.status === 'busy' || agent.status === 'online'}
              />
              <span
                style={{
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-soft)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                {agent.slug}
              </span>
            </div>
            <CardTitle style={{ fontSize: 'var(--step-0)', fontWeight: 600, color: 'var(--text-primary)' }}>
              {agent.display_name}
            </CardTitle>
          </div>
          </div>

          <Badge variant={agent.status === 'busy' ? 'accent' : 'neutral'}>
            {agent.status === 'busy'
              ? 'Ocupado'
              : agent.status === 'online'
              ? 'Online'
              : agent.status === 'idle'
              ? 'Ocioso'
              : agent.status === 'error'
              ? 'Erro'
              : 'Offline'}
          </Badge>
        </div>
      </CardHeader>
      {selo ? (
        <div data-testid={`agent-selo-${agent.slug}`} data-estado={selo.estado} style={{ fontSize: '12px', color: 'var(--text-soft)', marginBottom: 'var(--pad-sm)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span>
            <strong style={{ color: 'var(--text-primary)' }}>{selo.rotulo}</strong> · {selo.porque}
          </span>
          {selo.ultimo ? (
            <span>
              Último log {selo.ultimo.em ? `(${formatRelativeTime(selo.ultimo.em)})` : ''}: {selo.ultimo.texto}
            </span>
          ) : null}
          {selo.conexao ? (
            <Link href={selo.conexao.href} onClick={(e) => e.stopPropagation()} style={{ color: 'var(--accent-glow)' }}>
              {selo.conexao.rotulo}
              {selo.conexao.estado ? ` (${selo.conexao.estado})` : ''}
            </Link>
          ) : null}
        </div>
      ) : null}

      <CardContent style={{ padding: 0, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
        {/* Passo Atual e Execução Ativa */}
        <div>
          {agent.current_step ? (
            <div
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '8px 10px',
                marginBottom: '8px',
              }}
            >
              <div style={{ fontSize: '10px', color: 'var(--text-soft)', textTransform: 'uppercase', marginBottom: '2px' }}>
                Etapa em andamento
              </div>
              <p
                data-testid={`agent-step-${agent.slug}`}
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
                {agent.current_step}
              </p>
            </div>
          ) : (
            <div style={{ fontSize: '12px', color: 'var(--text-soft)', fontStyle: 'italic', marginBottom: '8px' }}>
              Nenhuma etapa em execução no momento.
            </div>
          )}

          {/* Barra de Progresso */}
          {agent.status === 'busy' && (
            <div style={{ marginBottom: '8px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '11px',
                  marginBottom: '4px',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <span style={{ color: 'var(--text-soft)' }}>Progresso</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }} data-testid={`agent-progress-${agent.slug}`}>
                  {progressVal}%
                </span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: '5px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: '999px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${progressVal}%`,
                    height: '100%',
                    background: 'var(--accent-glow)',
                    borderRadius: '999px',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>
          )}

          {/* Veredito da Auditoria */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-soft)' }}>Conformidade:</span>
            {getAuditBadge(agent.audit_verdict)}
          </div>
        </div>

        {/* Rodapé: Conta Ativa e Batimento */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '8px',
            borderTop: '1px solid var(--border-color)',
            fontSize: '11px',
            color: 'var(--text-soft)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Cpu size={12} style={{ color: 'var(--text-soft)' }} />
            <span style={{ fontFamily: 'var(--font-mono)' }}>{agent.active_account || '—'}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={12} />
            <span>Batimento: {formatRelativeTime(agent.last_seen_at)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
