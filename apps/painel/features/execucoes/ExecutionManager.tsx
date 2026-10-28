'use client';

import React, { useState } from 'react';
import { useRunsAndEvents } from './useRunsAndEvents';
import { LiveEventStream } from './LiveEventStream';
import { ProgressDetailCard } from './ProgressDetailCard';
import { AuditFindingsList } from './AuditFindingsList';
import { Input, Button, Badge, Skeleton, LiveBadge, Marquee, type LiveStatus } from '@painel/ui';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';
import { Activity, RefreshCw, Filter, ShieldAlert } from 'lucide-react';
import { EventSeverity } from './types';

export const ExecutionManager: React.FC = () => {
  const {
    events,
    allEvents,
    auditFindings,
    loading,
    error,
    selectedProject,
    setSelectedProject,
    selectedAgent,
    setSelectedAgent,
    selectedType,
    setSelectedType,
    selectedSeverity,
    setSelectedSeverity,
    searchQuery,
    setSearchQuery,
    selectedEventId,
    setSelectedEventId,
    selectedEvent,
    reload,
    statusDoFluxo,
  } = useRunsAndEvents();

  const estadoAoVivo: LiveStatus =
    statusDoFluxo === 'connected' ? 'connected' : statusDoFluxo === 'error' ? 'error' : statusDoFluxo === 'idle' ? 'offline' : 'reconnecting';
  const ultimosEventos = allEvents.slice(0, 12).map((e) => `${e.agent || e.reporter.agent} · ${e.summary}`);

  const [activeTab, setActiveTab] = useState<'stream' | 'audit'>('stream');

  const uniqueProjects = Array.from(new Set(allEvents.map((e) => e.project).filter(Boolean))) as string[];
  const uniqueAgents = Array.from(new Set(allEvents.map((e) => e.agent || e.reporter.agent).filter(Boolean))) as string[];
  const uniqueTypes = Array.from(new Set(allEvents.map((e) => e.type)));

  const severities: { key: string; label: string }[] = [
    { key: 'all', label: 'Todas' },
    { key: 'info', label: 'Info' },
    { key: 'warning', label: 'Aviso' },
    { key: 'error', label: 'Erro' },
    { key: 'critical', label: 'Crítico' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-md)' }}>
      {/* Barra Superior de Filtros */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--pad-sm)',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--pad-md)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '220px', maxWidth: '380px' }}>
            <Input
              placeholder="Buscar no resumo do evento..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Buscar eventos"
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {/* Filtro de Projeto */}
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              aria-label="Filtrar por projeto"
              style={{
                background: 'var(--bg-card)',
                color: 'var(--text-soft)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                padding: '6px 10px',
                fontSize: '12px',
                fontFamily: 'var(--font-mono)',
              }}
            >
              <option value="all">Todos os projetos</option>
              {uniqueProjects.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            {/* Filtro de Agente */}
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              aria-label="Filtrar por agente"
              style={{
                background: 'var(--bg-card)',
                color: 'var(--text-soft)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                padding: '6px 10px',
                fontSize: '12px',
                fontFamily: 'var(--font-mono)',
              }}
            >
              <option value="all">Todos os agentes</option>
              {uniqueAgents.map((ag) => (
                <option key={ag} value={ag}>
                  {ag}
                </option>
              ))}
            </select>

            {/* Filtro de Tipo de Evento */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              aria-label="Filtrar por tipo de evento"
              style={{
                background: 'var(--bg-card)',
                color: 'var(--text-soft)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                padding: '6px 10px',
                fontSize: '12px',
                fontFamily: 'var(--font-mono)',
              }}
            >
              <option value="all">Todos os tipos</option>
              {uniqueTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <Button
              variant="outline"
              size="sm"
              onClick={reload}
              disabled={loading}
              aria-label="Recarregar eventos"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </Button>
          </div>
        </div>

        {/* Severidade e Alternador de Abas */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          {/* Chips de Severidade */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }} role="toolbar" aria-label="Filtro de severidade">
            <span style={{ fontSize: '12px', color: 'var(--text-soft)', marginRight: '4px' }}>
              Severidade:
            </span>
            {severities.map((s) => {
              const isActive = selectedSeverity === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setSelectedSeverity(s.key)}
                  style={{
                    background: isActive ? 'var(--accent-lo)' : 'rgba(255, 255, 255, 0.05)',
                    color: isActive ? '#fff' : 'var(--text-soft)',
                    border: `1px solid ${isActive ? 'var(--accent-lo)' : 'var(--border-color)'}`,
                    borderRadius: '999px',
                    padding: '2px 8px',
                    fontSize: '11px',
                    cursor: 'pointer',
                    fontWeight: isActive ? 600 : 400,
                  }}
                  aria-pressed={isActive}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          {/* Abas: Stream vs Auditoria */}
          <div
            style={{
              display: 'flex',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '2px',
            }}
            role="tablist"
            aria-label="Visualização de eventos e auditoria"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'stream'}
              onClick={() => setActiveTab('stream')}
              style={{
                background: activeTab === 'stream' ? 'var(--accent-lo)' : 'transparent',
                color: activeTab === 'stream' ? '#fff' : 'var(--text-soft)',
                border: 'none',
                borderRadius: '4px',
                padding: '4px 10px',
                fontSize: '12px',
                cursor: 'pointer',
                fontWeight: activeTab === 'stream' ? 600 : 400,
              }}
            >
              Fluxo ao Vivo ({events.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'audit'}
              onClick={() => setActiveTab('audit')}
              style={{
                background: activeTab === 'audit' ? 'var(--accent-lo)' : 'transparent',
                color: activeTab === 'audit' ? '#fff' : 'var(--text-soft)',
                border: 'none',
                borderRadius: '4px',
                padding: '4px 10px',
                fontSize: '12px',
                cursor: 'pointer',
                fontWeight: activeTab === 'audit' ? 600 : 400,
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <ShieldAlert size={12} />
              Auditoria ({auditFindings.length})
            </button>
          </div>
        </div>
      </div>

      {/* Letreiro com os últimos eventos (componente Marquee do kit) */}
      {!loading && !error && ultimosEventos.length > 0 ? (
        <div
          aria-hidden="true"
          style={{
            borderTop: '1px solid var(--border-color)',
            borderBottom: '1px solid var(--border-color)',
            maskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
            WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
          }}
        >
          <Marquee rows={[{ items: ultimosEventos }]} />
        </div>
      ) : null}

      {/* Conteúdo principal: estados de carregamento, erro, vazio e dados */}
      {loading ? (
        <Skeleton style={{ height: '420px', borderRadius: 'var(--radius-lg)' }} />
      ) : error ? (
        <VazioDesenhado
          arte="state-error"
          titulo="Erro ao carregar execuções e eventos"
          texto={error}
          acao={
            <Button variant="outline" size="sm" onClick={reload}>
              Tentar de novo
            </Button>
          }
        />
      ) : allEvents.length === 0 ? (
        <VazioDesenhado
          arte="empty-events"
          titulo="Nenhum evento registrado"
          texto="A API respondeu e ainda não há eventos de agentes."
        />
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: 'var(--pad-md)',
            alignItems: 'start',
          }}
        >
          {/* Painel Esquerdo: Lista de Eventos ou Achados de Auditoria */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <span className="s-stat-tile__rotulo">Fluxo de eventos</span>
              <LiveBadge status={estadoAoVivo} />
            </div>
            {activeTab === 'stream' ? (
              <LiveEventStream
                events={events}
                selectedEventId={selectedEventId ?? selectedEvent?.id ?? null}
                onSelectEvent={setSelectedEventId}
              />
            ) : (
              <AuditFindingsList
                findings={auditFindings}
                onSelectFinding={setSelectedEventId}
              />
            )}
          </div>

          {/* Painel Direito: Detalhe do Progress Selecionado */}
          <div>
            <ProgressDetailCard event={selectedEvent} />
          </div>
        </div>
      )}
    </div>
  );
};
