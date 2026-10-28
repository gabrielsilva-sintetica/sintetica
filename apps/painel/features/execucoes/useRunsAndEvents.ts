'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { PainelEvent, RunItem, EventType, EventSeverity } from './types';
import { INITIAL_EVENTS, INITIAL_RUNS } from './fixtures';
import { useLiveStream } from '../../lib/use-live-stream';

export function useRunsAndEvents() {
  const [events, setEvents] = useState<PainelEvent[]>(INITIAL_EVENTS);
  const [runs, setRuns] = useState<RunItem[]>(INITIAL_RUNS);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filtros
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Evento selecionado para exibição detalhada
  const [selectedEventId, setSelectedEventId] = useState<string | null>(INITIAL_EVENTS[0].id);

  // Busca inicial via BFF
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [resRuns, resEvents] = await Promise.all([
        fetch('/api/runs').catch(() => null),
        fetch('/api/events').catch(() => null),
      ]);

      if (resRuns && resRuns.ok) {
        const data = await resRuns.json();
        if (Array.isArray(data) && data.length > 0) {
          setRuns(data);
        }
      }

      if (resEvents && resEvents.ok) {
        const data = await resEvents.json();
        if (Array.isArray(data) && data.length > 0) {
          setEvents(data);
        }
      }
    } catch {
      // Mantém fixtures iniciais se a API remota não estiver pronta
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Tempo real por useLiveStream
  useLiveStream({
    onEvent: (streamEvent) => {
      // Normaliza payload do stream para PainelEvent
      const payloadData = (streamEvent.data as Record<string, any>) || {};

      const newEvent: PainelEvent = {
        id: `evt-${streamEvent.seq}`,
        seq: streamEvent.seq,
        occurred_at: streamEvent.timestamp || new Date().toISOString(),
        reporter: {
          agent: payloadData?.reporter?.agent || streamEvent.source || 'painel-api',
          host: payloadData?.reporter?.host,
        },
        agent: payloadData?.agent || streamEvent.source,
        project: payloadData?.project || 'painel-a2a',
        task_id: payloadData?.task_id,
        run_id: payloadData?.run_id,
        type: (payloadData?.type as EventType) || (streamEvent.type as EventType) || 'progress',
        severity: (payloadData?.severity as EventSeverity) || (streamEvent.status === 'danger' ? 'error' : 'info'),
        summary: streamEvent.summary,
        data: payloadData,
      };

      setEvents((prev) => [newEvent, ...prev].slice(0, 100));

      // Se for a primeira seleção ou se for progress, seleciona automaticamente
      if (newEvent.type === 'progress') {
        setSelectedEventId(newEvent.id);
      }
    },
  });

  // Filtros aplicados aos eventos
  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      if (selectedProject !== 'all' && evt.project !== selectedProject) return false;
      if (selectedAgent !== 'all' && evt.agent !== selectedAgent) return false;
      if (selectedType !== 'all' && evt.type !== selectedType) return false;
      if (selectedSeverity !== 'all' && evt.severity !== selectedSeverity) return false;

      if (
        searchQuery &&
        !evt.summary.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !evt.agent?.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }

      return true;
    });
  }, [events, selectedProject, selectedAgent, selectedType, selectedSeverity, searchQuery]);

  // Achados de auditoria (eventos com audit_finding ou data.audit relevante)
  const auditFindings = useMemo(() => {
    return events.filter((evt) => {
      if (evt.type === 'audit_finding') return true;
      const audit = (evt.data as any)?.audit;
      return audit && (audit.verdict === 'attention' || audit.verdict === 'fail');
    });
  }, [events]);

  const selectedEvent = useMemo(() => {
    return events.find((e) => e.id === selectedEventId) || events[0] || null;
  }, [events, selectedEventId]);

  return {
    events: filteredEvents,
    allEvents: events,
    runs,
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
    reload: loadData,
  };
}
