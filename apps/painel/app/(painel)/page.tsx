'use client';

import React from 'react';
import {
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
  Skeleton,
} from '@painel/ui';
import { useCommandCenter } from '../../features/comando/useCommandCenter';
import { CartaoDeChavesVencendo } from '../../features/conexoes/ListaDeAlertasDeChaves';
import { VegaNoComando } from '../../features/vega/VegaNoComando';
import cena from '../../features/vega/cena.module.css';

function usd(v: number): string {
  return `US$ ${v.toFixed(2)}`;
}

export default function CentroDeComandoPage() {
  const { dados, eventos, statusDoFluxo, loading, error, reload, decidindo, erroDeAcao, aprovar, recusar } = useCommandCenter();

  const fluxoConectado = statusDoFluxo === 'connected';
  const rotuloDoFluxo =
    statusDoFluxo === 'connected'
      ? 'Fluxo ao vivo conectado'
      : statusDoFluxo === 'idle'
        ? 'Fluxo ao vivo desligado'
        : statusDoFluxo === 'error'
          ? 'Fluxo ao vivo sem conexão'
          : 'Conectando ao fluxo ao vivo…';

  const cabecalho = (
    <PageHeader
      title="Centro de comando A2A"
      description="Monitoramento em tempo real, execuções de agentes e fila de confirmações."
      badge={
        <Badge variant={fluxoConectado ? 'ok' : statusDoFluxo === 'idle' ? 'neutral' : 'warm'} dot>
          {rotuloDoFluxo}
        </Badge>
      }
    />
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-xl)' }}>
        {cabecalho}
        <Skeleton style={{ height: '420px', borderRadius: 'var(--radius-lg)' }} />
      </div>
    );
  }

  if (error || !dados) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-xl)' }}>
        {cabecalho}
        <EmptyState
          title="Erro ao carregar o centro de comando"
          description={error ?? 'Resposta vazia da API.'}
          actionLabel="Tentar de novo"
          onAction={reload}
        />
      </div>
    );
  }

  const { agentes, execucoes, pendentes, uso } = dados;
  const agentesConectados = agentes.filter((a) => a.status !== 'offline');
  const agentesEmExecucao = agentes.filter((a) => a.status === 'running');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-xl)' }}>
      {cabecalho}

      <CartaoDeChavesVencendo />

      {erroDeAcao ? (
        <div
          role="alert"
          style={{
            padding: 'var(--pad-sm) var(--pad-md)',
            border: '1px solid var(--danger)',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            fontSize: '13px',
          }}
        >
          {erroDeAcao}
        </div>
      ) : null}

      {/* O Vega (núcleo com as pontas reais) ao lado das métricas */}
      <div className={cena.topo}>
        <VegaNoComando agentes={agentes} />
        <div className={cena.metricas}>
          <StatTile
            title="Custo do dia (IA)"
            value={usd(uso.hojeUsd)}
            subtitle={`${(uso.tokensHoje / 1000).toFixed(0)}k tokens hoje (${(uso.tokensCacheHoje / 1000).toFixed(0)}k do cache)`}
            sparklineData={uso.serieUsd.length >= 2 ? uso.serieUsd : undefined}
            glass
            glow
          />

          <StatTile
            title="Agentes conectados"
            value={`${agentesConectados.length} / ${agentes.length}`}
            subtitle={`${agentesEmExecucao.length} em execução`}
            badge={<Pulse status={agentesConectados.length > 0 ? 'ok' : 'idle'} />}
          />

          <StatTile
            title="Execuções ativas"
            value={execucoes.length}
            subtitle={execucoes.length === 0 ? 'Nenhuma execução viva' : 'Sessões de agentes em andamento'}
            badge={<Badge variant="accent">{execucoes.length} ativas</Badge>}
          />

          <StatTile
            title="Fila de decisão"
            value={pendentes.length}
            subtitle="Ações aguardando o operador"
            badge={
              <Badge variant={pendentes.length > 0 ? 'danger' : 'neutral'}>{pendentes.length} pendentes</Badge>
            }
          />
        </div>
      </div>

      {/* Grid principal: 2 colunas */}
      <div className="s-comando-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-xl)' }}>
          {/* Agentes */}
          <section aria-labelledby="heading-agentes">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--pad-md)' }}>
              <h2 id="heading-agentes" style={{ fontSize: 'var(--step-0)', fontWeight: 600, color: 'var(--text-primary)' }}>
                Rede de agentes e batimentos
              </h2>
              <Button variant="outline" size="sm" onClick={reload} aria-label="Atualizar centro de comando">
                Atualizar
              </Button>
            </div>

            {agentes.length === 0 ? (
              <EmptyState type="aguardando" title="Nenhum agente registrado" description="A API respondeu e ainda não há agentes na rede." />
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
                  gap: 'var(--pad-sm)',
                }}
              >
                {agentes.map((agent) => (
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
                          status={agent.status === 'running' ? 'accent' : agent.status === 'idle' ? 'ok' : agent.status === 'error' ? 'danger' : 'idle'}
                          pulse={agent.status === 'running'}
                        />
                        <h3 style={{ fontSize: 'var(--step--1)', fontWeight: 600, color: '#fff', margin: 0 }}>{agent.nome}</h3>
                      </div>
                      <Badge variant={agent.status === 'running' ? 'accent' : agent.status === 'error' ? 'danger' : 'neutral'}>
                        {agent.status === 'running' ? 'Executando' : agent.status === 'error' ? 'Com erro' : agent.status === 'offline' ? 'Offline' : 'Aguardando'}
                      </Badge>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-soft)' }}>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>{agent.host ?? 'host não informado'}</span>
                      {agent.conta ? <span>{agent.conta}</span> : null}
                    </div>

                    {agent.progresso !== null ? (
                      <div style={{ marginTop: '4px' }}>
                        <div style={{ height: '4px', borderRadius: '2px', background: 'var(--bg-raised)', overflow: 'hidden' }}>
                          <div
                            style={{
                              height: '100%',
                              width: `${agent.progresso}%`,
                              background: 'var(--accent-glow)',
                              transition: 'width 0.4s ease',
                            }}
                          />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', marginTop: '2px', color: 'var(--text-muted)' }}>
                          <span>Progresso da tarefa</span>
                          <span>{agent.progresso}%</span>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Confirmações pendentes */}
          <section aria-labelledby="heading-confirmacoes">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--pad-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 id="heading-confirmacoes" style={{ fontSize: 'var(--step-0)', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Confirmações do operador
                </h2>
                {pendentes.length > 0 ? <Badge variant="danger">{pendentes.length}</Badge> : null}
              </div>
              <span style={{ fontSize: 'var(--step--2)', color: 'var(--text-muted)' }}>Comandos que esperam o seu aval</span>
            </div>

            {pendentes.length === 0 ? (
              <EmptyState
                type="aguardando"
                title="Fila de decisão limpa"
                description="Nenhum comando aguardando aprovação do operador no momento."
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-sm)' }}>
                {pendentes.map((act) => (
                  <ConfirmCard
                    key={act.id}
                    action={{
                      id: act.id,
                      agent: act.agente,
                      action: act.acao,
                      description: act.descricao,
                      createdAt: act.criadoEm,
                    }}
                    onApprove={aprovar}
                    onReject={recusar}
                    loading={decidindo === act.id}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Execuções */}
          <section aria-labelledby="heading-execucoes">
            <h2 id="heading-execucoes" style={{ fontSize: 'var(--step-0)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--pad-md)' }}>
              Tarefas em execução
            </h2>
            {execucoes.length === 0 ? (
              <EmptyState type="aguardando" title="Nenhuma execução ativa" description="A API respondeu e nenhum agente está executando agora." />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-sm)' }}>
                {execucoes.map((r) => (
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
                        <h3 style={{ fontSize: 'var(--step--1)', fontWeight: 600, color: '#fff', margin: 0 }}>{r.titulo}</h3>
                        <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginTop: '2px' }}>
                          Execução {r.id.slice(0, 8)} • Ferramenta: {r.ferramenta} • Agente: {r.agente ?? 'desconhecido'}
                        </div>
                      </div>
                      {r.progresso !== null ? <Badge variant="accent">{r.progresso}%</Badge> : <Badge variant="neutral">{r.estado}</Badge>}
                    </div>

                    {r.passo ? <p style={{ fontSize: 'var(--step--2)', color: 'var(--text-soft)', marginBottom: '8px' }}>{r.passo}</p> : null}

                    {r.progresso !== null ? (
                      <div style={{ height: '6px', borderRadius: '3px', background: 'var(--bg-raised)', overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            width: `${r.progresso}%`,
                            background: 'linear-gradient(90deg, var(--accent-glow), var(--accent-hi))',
                            transition: 'width 0.4s ease',
                          }}
                        />
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Coluna direita: fluxo ao vivo */}
        <aside aria-label="Eventos em tempo real da rede multi-agêntica" style={{ height: '780px', position: 'sticky', top: '80px' }}>
          <LiveFeed events={eventos as FeedEvent[]} maxItems={30} />
        </aside>
      </div>
    </div>
  );
}
