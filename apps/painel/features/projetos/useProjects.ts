'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { ConceptFilter } from './types';
import {
  type ResultadoDeProjetos,
  aplicarEventoNasTarefasResumo,
  buscarProjetos,
  calcularAgregados,
} from './api';
import { emDemonstracao } from '../../lib/demo';
import { useLiveStream } from '../../lib/use-live-stream';
import { useResource } from '../../lib/use-resource';
import { useEmDemonstracao } from '../../lib/use-demo';

async function carregarDemo(): Promise<ResultadoDeProjetos> {
  if (!emDemonstracao()) throw new Error('A demonstração está desligada.');
  const { carregarDemoProjetos } = await import('./demonstracao');
  return carregarDemoProjetos();
}

export function useProjects() {
  const recurso = useResource<ResultadoDeProjetos>({ load: buscarProjetos, demo: carregarDemo });
  const demoLigada = useEmDemonstracao();
  const { setData, refresh } = recurso;

  const [selectedConcept, setSelectedConcept] = useState<ConceptFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const bruto = recurso.data;
  const tasksRef = useRef(bruto?.tasks);
  tasksRef.current = bruto?.tasks;

  // Tempo real: evento de tarefa recalcula saúde e progresso; tarefa nova ou fluxo que caiu refaz a busca.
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

  useLiveStream({
    enabled: !demoLigada,
    onEvent: (event) => {
      if (!tasksRef.current) return;
      const efeito = aplicarEventoNasTarefasResumo(tasksRef.current, event);
      if (!efeito) return;
      if (efeito.desconhecida) {
        atualizarEmBreve();
        return;
      }
      setData((prev) => {
        if (!prev) return prev;
        const novo = aplicarEventoNasTarefasResumo(prev.tasks, event);
        return novo && !novo.desconhecida ? { ...prev, tasks: novo.tasks } : prev;
      });
    },
    onResync: atualizarEmBreve,
  });

  const { projects, demands } = useMemo(() => {
    if (!bruto) return { projects: [], demands: [] };
    // Na demonstração os exemplos já trazem saúde e progresso; com a API, calcula-se das tarefas reais.
    return recurso.demo ? { projects: bruto.projects, demands: bruto.demands } : calcularAgregados(bruto.projects, bruto.demands, bruto.tasks);
  }, [bruto, recurso.demo]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesSearch =
        q === '' ||
        project.name.toLowerCase().includes(q) ||
        (project.summary && project.summary.toLowerCase().includes(q)) ||
        project.slug.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (selectedConcept === 'all') return true;
      return demands.some((d) => d.project_id === project.id && d.concept === selectedConcept);
    });
  }, [projects, demands, selectedConcept, searchQuery]);

  const selectedProject = useMemo(() => projects.find((p) => p.id === selectedProjectId) ?? null, [projects, selectedProjectId]);

  const selectedProjectDemands = useMemo(() => {
    if (!selectedProjectId) return [];
    return demands.filter((d) => d.project_id === selectedProjectId);
  }, [demands, selectedProjectId]);

  return {
    projects: filteredProjects,
    allProjects: projects,
    demands,
    loading: recurso.loading,
    error: recurso.error,
    demo: recurso.demo,
    selectedConcept,
    setSelectedConcept,
    searchQuery,
    setSearchQuery,
    selectedProjectId,
    setSelectedProjectId,
    selectedProject,
    selectedProjectDemands,
    reload: recurso.reload,
  };
}
