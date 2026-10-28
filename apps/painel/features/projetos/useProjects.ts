'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Project, Demand, ConceptFilter, ProjectHealth } from './types';
import { INITIAL_PROJECTS, INITIAL_DEMANDS } from './fixtures';
import { useLiveStream } from '../../lib/use-live-stream';

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [demands, setDemands] = useState<Demand[]>(INITIAL_DEMANDS);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedConcept, setSelectedConcept] = useState<ConceptFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Busca dados via BFF
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [resProjects, resDemands] = await Promise.all([
        fetch('/api/projects').catch(() => null),
        fetch('/api/demands').catch(() => null),
      ]);

      if (resProjects && resProjects.ok) {
        const data = await resProjects.json();
        if (Array.isArray(data) && data.length > 0) {
          setProjects(data);
        }
      }

      if (resDemands && resDemands.ok) {
        const data = await resDemands.json();
        if (Array.isArray(data) && data.length > 0) {
          setDemands(data);
        }
      }
    } catch {
      // Mantém fixtures iniciais se a API externa não estiver pronta
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Tempo real por useLiveStream
  useLiveStream({
    onEvent: (event) => {
      if (event.type === 'run' || event.type === 'task' || event.type === 'event') {
        const data = event.data as Record<string, unknown> | undefined;
        const projectSlug = data?.project as string | undefined;

        if (projectSlug) {
          setProjects((prev) =>
            prev.map((p) => {
              if (p.slug === projectSlug) {
                // Atualização otimista com dados do evento
                const isBlocked = event.status === 'danger' || event.summary?.toLowerCase().includes('bloque');
                const newHealth: ProjectHealth = isBlocked ? 'warning' : p.health || 'healthy';
                return {
                  ...p,
                  health: newHealth,
                  updated_at: new Date().toISOString(),
                };
              }
              return p;
            })
          );
        }
      }
    },
  });

  // Projetos filtrados por conceito e busca
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (project.summary && project.summary.toLowerCase().includes(searchQuery.toLowerCase())) ||
        project.slug.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (selectedConcept === 'all') return true;

      // Verifica se o projeto ou alguma de suas demandas pertence ao conceito selecionado
      const projectDemands = demands.filter((d) => d.project_id === project.id);
      return projectDemands.some((d) => d.concept === selectedConcept);
    });
  }, [projects, demands, selectedConcept, searchQuery]);

  const selectedProject = useMemo(() => {
    return projects.find((p) => p.id === selectedProjectId) || null;
  }, [projects, selectedProjectId]);

  const selectedProjectDemands = useMemo(() => {
    if (!selectedProjectId) return [];
    return demands.filter((d) => d.project_id === selectedProjectId);
  }, [demands, selectedProjectId]);

  return {
    projects: filteredProjects,
    allProjects: projects,
    demands,
    loading,
    error,
    selectedConcept,
    setSelectedConcept,
    searchQuery,
    setSearchQuery,
    selectedProjectId,
    setSelectedProjectId,
    selectedProject,
    selectedProjectDemands,
    reload: loadData,
  };
}
