'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { type ResultadoDeExecucoes, aplicarEventoNasExecucoes, buscarExecucoes } from './api';
import { emDemonstracao } from '../../lib/demo';
import { useLiveStream } from '../../lib/use-live-stream';
import { useResource } from '../../lib/use-resource';
import { useEmDemonstracao } from '../../lib/use-demo';
import type { PainelEvent, RunItem } from './types';

async function carregarDemo(): Promise<ResultadoDeExecucoes> {
  if (!emDemonstracao()) throw new Error('A demonstração está desligada.');
  const { carregarDemoExecucoes } = await import('./demonstracao');
  return carregarDemoExecucoes();
}

const SEM_EVENTOS: PainelEvent[] = [];
const SEM_RUNS: RunItem[] = [];

export function useRunsAndEvents() {
  const recurso = useResource<ResultadoDeExecucoes>({ load: buscarExecucoes, demo: carregarDemo });
  const demoLigada = useEmDemonstracao();
  const { setData, refresh } = recurso;

  const events = recurso.data?.events ?? SEM_EVENTOS;
  const runs = recurso.data?.runs ?? SEM_RUNS;

  // Filtros
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  // Tempo real: evento novo entra uma vez só (por seq); queda do fluxo refaz a busca.
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const atualizarEmBreve = useCallback(() => {
    if (timerRef.current) return;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      refresh();
    }, 400);
  }, [refresh]);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const { status: statusDoFluxo } = useLiveStream({
    enabled: !demoLigada,
    onEvent: (streamEvent) => {
      setData((prev) => (prev ? aplicarEventoNasExecucoes(prev, streamEvent) : prev));
    },
    onResync: atualizarEmBreve,
  });

  // Seleciona sozinho o evento de progresso mais novo quando ainda não há escolha do operador.
  const seguirProgresso = selectedEventId === null;
  const filteredEvents = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return events.filter((evt) => {
      if (selectedProject !== 'all' && evt.project !== selectedProject) return false;
      if (selectedAgent !== 'all' && (evt.agent ?? evt.reporter.agent) !== selectedAgent) return false;
      if (selectedType !== 'all' && evt.type !== selectedType) return false;
      if (selectedSeverity !== 'all' && evt.severity !== selectedSeverity) return false;
      if (q && !evt.summary.toLowerCase().includes(q) && !evt.agent?.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [events, selectedProject, selectedAgent, selectedType, selectedSeverity, searchQuery]);

  const auditFindings = useMemo(
    () =>
      events.filter((evt) => {
        if (evt.type === 'audit_finding') return true;
        const audit = (evt.data as { audit?: { verdict?: string } } | undefined)?.audit;
        return !!audit && (audit.verdict === 'attention' || audit.verdict === 'fail');
      }),
    [events],
  );

  const selectedEvent = useMemo(() => {
    const escolhido = selectedEventId ? events.find((e) => e.id === selectedEventId) : null;
    if (escolhido) return escolhido;
    if (seguirProgresso) return events.find((e) => e.type === 'progress') ?? events[0] ?? null;
    return events[0] ?? null;
  }, [events, selectedEventId, seguirProgresso]);

  return {
    events: filteredEvents,
    allEvents: events,
    runs,
    auditFindings,
    loading: recurso.loading,
    error: recurso.error,
    demo: recurso.demo,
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
    reload: recurso.reload,
    statusDoFluxo,
  };
}
