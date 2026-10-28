'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Button,
  StatusDot,
  Pulse,
  ConfirmCard,
  LiveFeed,
  FeedEvent,
} from '@painel/ui';
import {
  apiClient,
  AgentRecord,
  RunRecord,
  PendingActionRecord,
  DailyUsageSummary,
} from '../../lib/api-client';
import {
  MOCK_AGENTS,
  MOCK_RUNS,
  MOCK_PENDING_ACTIONS,
  MOCK_DAILY_USAGE,
  MOCK_INITIAL_EVENTS,
} from '../../lib/mock-data';
import { useLiveStream } from '../../lib/use-live-stream';

export default function CentroDeComandoPage() {
  const [agents, setAgents] = useState<AgentRecord[]>(MOCK_AGENTS);
  const [runs, setRuns] = useState<RunRecord[]>(MOCK_RUNS);
  const [pendingActions, setPendingActions] = useState<PendingActionRecord[]>(MOCK_PENDING_ACTIONS);
  const [usage, setUsage] = useState<DailyUsageSummary>(MOCK_DAILY_USAGE);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Stream SSE de eventos ao vivo
  const { events, status: sseStatus } = useLiveStream({
    initialEvents: MOCK_INITIAL_EVENTS,
  });

  // Busca dados iniciais da API / BFF
  useEffect(() => {
    apiClient.getAgents().then(setAgents).catch(() => {});
    apiClient.getRuns().then(setRuns).catch(() => {});
    apiClient.getPendingActions().then(setPendingActions).catch(() => {});
    apiClient.getDailyUsage().then(setUsage).catch(() => {});
  }, []);

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    try {
      await apiClient.confirmAction(id, true);
      setPendingActions((prev) => prev.filter((a) => a.id !== id));
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string) => {
    setActionLoading(id);
    try {
      await apiClient.confirmAction(id, false);
      setPendingActions((prev) => prev.filter((a) => a.id !== id));
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-xl)' }}>
      {/* Cabeçalho da Visão Geral */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--pad-md)' }}>
        <div>
          <h1
            style={{
              fontSize: 'var(--step-2)',
              fontWeight: 700,
              fontFamily: 'var(--font-display)',
              letterSpacing: '-0.02em',
              color: '#fff',
            }}
          >
            Centro de Comando A2A
          </h1>
          <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)', marginTop: '4px' }}>
            Monitoramento em tempo real, execuções de agentes e fila de confirmações.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--pad-sm)' }}>
          <Badge variant={sseStatus === 'connected' ? 'ok' : 'warm'} dot>
            {sseStatus === 'connected' ? 'Fluxo SSE Conectado' : 'Reconectando Fluxo...'}
          </Badge>
          <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
            Atualizado agora
          </span>
        </div>
      </div>

      {/* Linha de Métricas / Cartões de Custo e Estado */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 'var(--pad-md)',
        }}
      >
        <Card glass glow>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)', fontWeight: 500 }}>
              Custo do Dia (IA)
            </span>
            <Badge variant="accent">
              Teto: R$ {usage.costCeilingBrl.toFixed(2)}
            </Badge>
          </div>
          <div style={{ marginTop: 'var(--pad-xs)', display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span
              style={{
                fontSize: 'var(--step-2)',
                fontWeight: 700,
                fontFamily: 'var(--font-display)',
                color: '#fff',
              }}
            >
              R$ {usage.totalCostBrl.toFixed(2)}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--ok)', fontFamily: 'var(--font-mono)' }}>
              -R$ {usage.cacheSavingsBrl.toFixed(2)} cache
            </span>
          </div>
          <div style={{ marginTop: 'var(--pad-xs)', fontSize: '11px', color: 'var(--text-muted)' }}>
            {(usage.tokensTotal / 1000).toFixed(0)}k tokens processados hoje
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)', fontWeight: 500 }}>
              Agentes Conectados
            </span>
            <Pulse status="ok" />
          </div>
          <div style={{ marginTop: 'var(--pad-xs)' }}>
            <span style={{ fontSize: 'var(--step-2)', fontWeight: 700, color: '#fff' }}>
              {agents.filter((a) => a.status !== 'offline').length} / {agents.length}
            </span>
          </div>
          <div style={{ marginTop: 'var(--pad-xs)', fontSize: '11px', color: 'var(--text-muted)' }}>
            {agents.filter((a) => a.status === 'running').length} em execução ativa
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)', fontWeight: 500 }}>
              Execuções Ativas
            </span>
            <Badge variant="accent">{runs.length}</Badge>
          </div>
          <div style={{ marginTop: 'var(--pad-xs)' }}>
            <span style={{ fontSize: 'var(--step-2)', fontWeight: 700, color: '#fff' }}>
              {runs.filter((r) => r.status === 'running').length}
            </span>
          </div>
          <div style={{ marginTop: 'var(--pad-xs)', fontSize: '11px', color: 'var(--text-muted)' }}>
            Onda A (Paralela) em progresso
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)', fontWeight: 500 }}>
              Fila de Decisão
            </span>
            <Badge variant={pendingActions.length > 0 ? 'danger' : 'neutral'}>
              {pendingActions.length} pendentes
            </Badge>
          </div>
          <div style={{ marginTop: 'var(--pad-xs)' }}>
            <span style={{ fontSize: 'var(--step-2)', fontWeight: 700, color: '#fff' }}>
              {pendingActions.length}
            </span>
          </div>
          <div style={{ marginTop: 'var(--pad-xs)', fontSize: '11px', color: 'var(--text-muted)' }}>
            Ações críticas aguardando operador
          </div>
        </Card>
      </div>

      {/* Grid Principal: 2 Colunas */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.8fr) minmax(320px, 1.2fr)',
          gap: 'var(--pad-lg)',
          alignItems: 'start',
        }}
        className="s-comando-grid"
      >
        {/* Coluna Esquerda: Agentes, Execuções e Confirmações */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-xl)' }}>
          {/* Seção 1: Agentes Operacionais */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--pad-md)' }}>
              <h2 style={{ fontSize: 'var(--step-0)', fontWeight: 600, color: 'var(--text-primary)' }}>
                Rede de Agentes e Batimentos
              </h2>
              <span style={{ fontSize: 'var(--step--2)', color: 'var(--text-muted)' }}>
                Rodízio automático ativo
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 'var(--pad-sm)',
              }}
            >
              {agents.map((agent) => (
                <div
                  key={agent.slug}
                  style={{
                    padding: 'var(--pad-sm) var(--pad-md)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <StatusDot
                        status={
                          agent.status === 'running'
                            ? 'accent'
                            : agent.status === 'idle'
                            ? 'ok'
                            : 'idle'
                        }
                        pulse={agent.status === 'running'}
                      />
                      <span style={{ fontSize: 'var(--step--1)', fontWeight: 600, color: '#fff' }}>
                        {agent.roleName}
                      </span>
                    </div>
                    <Badge variant={agent.status === 'running' ? 'accent' : 'neutral'}>
                      {agent.status === 'running' ? 'Executando' : 'Aguardando'}
                    </Badge>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-soft)' }}>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{agent.host}</span>
                    <span>
                      {agent.activeAccount ? agent.activeAccount : 'Conta padrão'}
                    </span>
                  </div>

                  {agent.progressPercent !== undefined ? (
                    <div style={{ marginTop: '4px' }}>
                      <div
                        style={{
                          height: '4px',
                          borderRadius: '2px',
                          background: 'var(--bg-raised)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${agent.progressPercent}%`,
                            background: 'var(--accent-glow)',
                            transition: 'width 0.4s ease',
                          }}
                        />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', marginTop: '2px', color: 'var(--text-muted)' }}>
                        <span>Progresso da tarefa</span>
                        <span>{agent.progressPercent}%</span>
                      </div>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          {/* Seção 2: Fila de Confirmações Pendentes */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--pad-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ fontSize: 'var(--step-0)', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Confirmações Críticas do Operador
                </h2>
                {pendingActions.length > 0 ? (
                  <Badge variant="danger">{pendingActions.length}</Badge>
                ) : null}
              </div>
              <span style={{ fontSize: 'var(--step--2)', color: 'var(--text-muted)' }}>
                Decisões de segurança e infraestrutura
              </span>
            </div>

            {pendingActions.length === 0 ? (
              <Card style={{ padding: 'var(--pad-lg)', textAlign: 'center', color: 'var(--text-soft)' }}>
                <p style={{ fontSize: 'var(--step--1)' }}>
                  ✓ Nenhuma ação crítica pendente de aprovação no momento.
                </p>
              </Card>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-sm)' }}>
                {pendingActions.map((act) => (
                  <ConfirmCard
                    key={act.id}
                    action={{
                      id: act.id,
                      agent: act.agentSlug,
                      action: act.action,
                      description: act.description,
                      createdAt: act.createdAt,
                      riskLevel: act.riskLevel,
                    }}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    loading={actionLoading === act.id}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Seção 3: Execuções em Andamento */}
          <div>
            <h2 style={{ fontSize: 'var(--step-0)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--pad-md)' }}>
              Tarefas em Execução
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-sm)' }}>
              {runs.map((r) => (
                <div
                  key={r.id}
                  style={{
                    padding: 'var(--pad-md)',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                    <div>
                      <h4 style={{ fontSize: 'var(--step--1)', fontWeight: 600, color: '#fff' }}>
                        {r.taskTitle}
                      </h4>
                      <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginTop: '2px' }}>
                        ID: {r.id} • Modelo: {r.model} • Agente: {r.agentSlug}
                      </div>
                    </div>
                    <Badge variant="accent">{r.progress}%</Badge>
                  </div>

                  <p style={{ fontSize: 'var(--step--2)', color: 'var(--text-soft)', marginBottom: '8px' }}>
                    {r.currentStep}
                  </p>

                  <div
                    style={{
                      height: '6px',
                      borderRadius: '3px',
                      background: 'var(--bg-raised)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: `${r.progress}%`,
                        background: 'linear-gradient(90deg, var(--accent-glow), var(--accent-hi))',
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Coluna Direita: LiveFeed SSE */}
        <div style={{ height: '780px', position: 'sticky', top: '80px' }}>
          <LiveFeed events={events as FeedEvent[]} maxItems={30} />
        </div>
      </div>

      <style jsx global>{`
        @media (max-width: 1024px) {
          .s-comando-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
