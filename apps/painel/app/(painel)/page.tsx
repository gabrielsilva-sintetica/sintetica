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
  PageHeader,
  StatTile,
  EmptyState,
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
      {/* 1. Cabeçalho Padronizado da Página com Hierarquia H1 */}
      <PageHeader
        title="Centro de comando A2A"
        description="Monitoramento em tempo real, execuções de agentes e fila de confirmações."
        badge={
          <Badge variant={sseStatus === 'connected' ? 'ok' : 'warm'} dot>
            {sseStatus === 'connected' ? 'Fluxo SSE Conectado' : 'Reconectando Fluxo...'}
          </Badge>
        }
      />

      {/* 2. Linha de Métricas / StatTiles com Sparkline Acessível e Tabular Nums */}
      <div className="s-kpi-grid">
        <StatTile
          title="Custo do Dia (IA)"
          value={`R$ ${usage.totalCostBrl.toFixed(2)}`}
          delta={{
            value: `-R$ ${usage.cacheSavingsBrl.toFixed(2)} cache`,
            trend: 'up',
          }}
          subtitle={`${(usage.tokensTotal / 1000).toFixed(0)}k tokens processados hoje`}
          badge={<Badge variant="accent">Teto: R$ {usage.costCeilingBrl.toFixed(2)}</Badge>}
          sparklineData={[42, 60, 75, 88, 110, 125, usage.totalCostBrl]}
          glass
          glow
        />

        <StatTile
          title="Agentes Conectados"
          value={`${agents.filter((a) => a.status !== 'offline').length} / ${agents.length}`}
          subtitle={`${agents.filter((a) => a.status === 'running').length} em execução ativa`}
          badge={<Pulse status="ok" />}
          sparklineData={[4, 5, 5, 6, 6, 6, agents.filter((a) => a.status !== 'offline').length]}
        />

        <StatTile
          title="Execuções Ativas"
          value={runs.filter((r) => r.status === 'running').length}
          subtitle="Onda B (Paralela) em progresso"
          badge={<Badge variant="accent">{runs.length} no total</Badge>}
          sparklineData={[1, 2, 2, 3, 2, 4, runs.length]}
        />

        <StatTile
          title="Fila de Decisão"
          value={pendingActions.length}
          subtitle="Ações críticas aguardando operador"
          badge={
            <Badge variant={pendingActions.length > 0 ? 'danger' : 'neutral'}>
              {pendingActions.length} pendentes
            </Badge>
          }
          sparklineData={[0, 1, 2, 1, 3, 2, pendingActions.length]}
        />
      </div>

      {/* 3. Grid Principal: 2 Colunas */}
      <div className="s-comando-grid">
        {/* Coluna Esquerda: Agentes, Execuções e Confirmações */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-xl)' }}>
          {/* Seção 1: Agentes Operacionais */}
          <section aria-labelledby="heading-agentes">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--pad-md)' }}>
              <h2 id="heading-agentes" style={{ fontSize: 'var(--step-0)', fontWeight: 600, color: 'var(--text-primary)' }}>
                Rede de Agentes e Batimentos
              </h2>
              <span style={{ fontSize: 'var(--step--2)', color: 'var(--text-muted)' }}>
                Rodízio automático ativo
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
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
                      <h3 style={{ fontSize: 'var(--step--1)', fontWeight: 600, color: '#fff', margin: 0 }}>
                        {agent.roleName}
                      </h3>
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
          </section>

          {/* Seção 2: Fila de Confirmações Pendentes */}
          <section aria-labelledby="heading-confirmacoes">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--pad-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 id="heading-confirmacoes" style={{ fontSize: 'var(--step-0)', fontWeight: 600, color: 'var(--text-primary)' }}>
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
              <EmptyState
                type="aguardando"
                title="Fila de decisão limpa"
                description="Nenhuma ação crítica aguardando aprovação do operador no momento."
              />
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
          </section>

          {/* Seção 3: Execuções em Andamento */}
          <section aria-labelledby="heading-execucoes">
            <h2 id="heading-execucoes" style={{ fontSize: 'var(--step-0)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--pad-md)' }}>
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
                      <h3 style={{ fontSize: 'var(--step--1)', fontWeight: 600, color: '#fff', margin: 0 }}>
                        {r.taskTitle}
                      </h3>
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
          </section>
        </div>

        {/* Coluna Direita: LiveFeed SSE */}
        <aside aria-label="Eventos em tempo real da rede multi-agêntica" style={{ height: '780px', position: 'sticky', top: '80px' }}>
          <LiveFeed events={events as FeedEvent[]} maxItems={30} />
        </aside>
      </div>
    </div>
  );
}
