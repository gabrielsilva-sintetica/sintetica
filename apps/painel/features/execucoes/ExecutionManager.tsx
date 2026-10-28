'use client';

import React, { useState } from 'react';
import { useRunsAndEvents } from './useRunsAndEvents';
import { LiveEventStream } from './LiveEventStream';
import { ProgressDetailCard } from './ProgressDetailCard';
import { AuditFindingsList } from './AuditFindingsList';
import {
  Button,
  FilterBar,
  Skeleton,
  LiveBadge,
  Marquee,
  Tabs,
  TabsList,
  TabTrigger,
  TabContent,
  type ActiveFilter,
  type LiveStatus,
} from '@painel/ui';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';
import { RefreshCw, Search, ShieldAlert } from 'lucide-react';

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

  const nomeDaSeveridade = severities.find((s) => s.key === selectedSeverity)?.label ?? '';
  const filtrosAtivos: ActiveFilter[] = [
    ...(selectedProject !== 'all' ? [{ key: 'projeto', label: 'Projeto', value: selectedProject }] : []),
    ...(selectedAgent !== 'all' ? [{ key: 'agente', label: 'Agente', value: selectedAgent }] : []),
    ...(selectedType !== 'all' ? [{ key: 'tipo', label: 'Tipo', value: selectedType }] : []),
    ...(selectedSeverity !== 'all' ? [{ key: 'severidade', label: 'Severidade', value: selectedSeverity, displayValue: nomeDaSeveridade }] : []),
    ...(searchQuery.trim() ? [{ key: 'busca', label: 'Busca', value: searchQuery.trim() }] : []),
  ];
  const removerFiltro = (chave: string) => {
    if (chave === 'projeto') setSelectedProject('all');
    else if (chave === 'agente') setSelectedAgent('all');
    else if (chave === 'tipo') setSelectedType('all');
    else if (chave === 'severidade') setSelectedSeverity('all');
    else setSearchQuery('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-md)' }}>
      {/* Filtros: busca, projeto, agente, tipo e severidade */}
      <FilterBar
        activeFilters={filtrosAtivos}
        onRemoveFilter={removerFiltro}
        onClearAll={() => filtrosAtivos.forEach((f) => removerFiltro(f.key))}
        totalResults={loading || error ? undefined : events.length}
      >
        <label className="s-busca">
          <Search size={15} aria-hidden="true" />
          <input
            type="text"
            placeholder="Buscar no resumo do evento..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Buscar eventos"
          />
        </label>
        <select className="s-seletor" value={selectedProject} onChange={(e) => setSelectedProject(e.target.value)} aria-label="Filtrar por projeto">
          <option value="all">Todos os projetos</option>
          {uniqueProjects.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select className="s-seletor" value={selectedAgent} onChange={(e) => setSelectedAgent(e.target.value)} aria-label="Filtrar por agente">
          <option value="all">Todos os agentes</option>
          {uniqueAgents.map((ag) => (
            <option key={ag} value={ag}>
              {ag}
            </option>
          ))}
        </select>
        <select className="s-seletor" value={selectedType} onChange={(e) => setSelectedType(e.target.value)} aria-label="Filtrar por tipo de evento">
          <option value="all">Todos os tipos</option>
          {uniqueTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <div className="s-segmento" role="toolbar" aria-label="Filtro de severidade">
          {severities.map((s) => (
            <button key={s.key} type="button" onClick={() => setSelectedSeverity(s.key)} aria-pressed={selectedSeverity === s.key}>
              {s.label}
            </button>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={reload} disabled={loading} aria-label="Recarregar eventos">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </Button>
      </FilterBar>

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
          {/* Painel Esquerdo: fluxo ao vivo e auditoria em abas */}
          <Tabs value={activeTab} defaultValue="stream" onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
              <TabsList aria-label="Visualização de eventos e auditoria">
                <TabTrigger value="stream">Fluxo ao Vivo ({events.length})</TabTrigger>
                <TabTrigger value="audit">
                  <ShieldAlert size={12} aria-hidden="true" />
                  Auditoria ({auditFindings.length})
                </TabTrigger>
              </TabsList>
              <LiveBadge status={estadoAoVivo} />
            </div>
            <TabContent value="stream">
              <LiveEventStream
                events={events}
                selectedEventId={selectedEventId ?? selectedEvent?.id ?? null}
                onSelectEvent={setSelectedEventId}
              />
            </TabContent>
            <TabContent value="audit">
              <AuditFindingsList findings={auditFindings} onSelectFinding={setSelectedEventId} />
            </TabContent>
          </Tabs>

          {/* Painel Direito: Detalhe do Progress Selecionado */}
          <div>
            <ProgressDetailCard event={selectedEvent} />
          </div>
        </div>
      )}
    </div>
  );
};
