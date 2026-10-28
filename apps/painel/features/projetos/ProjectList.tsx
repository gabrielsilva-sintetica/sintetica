'use client';

import React, { useMemo, useState } from 'react';
import { useProjects } from './useProjects';
import { ProjectCard } from './ProjectCard';
import { ProjectDetailModal } from './ProjectDetailModal';
import { Button, FilterBar, Skeleton, StatTile } from '@painel/ui';
import type { ActiveFilter } from '@painel/ui';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';
import { Search, RefreshCw } from 'lucide-react';
import estilos from './projetos.module.css';
import { ConceptFilter } from './types';

export const ProjectList: React.FC = () => {
  const {
    projects,
    allProjects,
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
    reload,
  } = useProjects();

  const [modalOpen, setModalOpen] = useState(false);

  const concepts: { key: ConceptFilter; label: string }[] = [
    { key: 'all', label: 'Todos os conceitos' },
    { key: 'front', label: 'Front-End' },
    { key: 'infra', label: 'Infraestrutura' },
    { key: 'agentes', label: 'Agentes' },
    { key: 'dados', label: 'Dados' },
    { key: 'conteudo', label: 'Conteúdo' },
  ];

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
    setModalOpen(true);
  };

  const nomeDoConceito = concepts.find((c) => c.key === selectedConcept)?.label ?? '';
  const filtrosAtivos: ActiveFilter[] = [
    ...(selectedConcept !== 'all' ? [{ key: 'conceito', label: 'Conceito', value: selectedConcept, displayValue: nomeDoConceito }] : []),
    ...(searchQuery.trim() ? [{ key: 'busca', label: 'Busca', value: searchQuery.trim() }] : []),
  ];
  const resumo = useMemo(() => {
    const total = allProjects.length;
    const saudaveis = allProjects.filter((p) => (p.health ?? 'healthy') === 'healthy').length;
    const emRisco = allProjects.filter((p) => p.health === 'warning' || p.health === 'critical').length;
    const media = total ? Math.round(allProjects.reduce((s, p) => s + (p.progress ?? 0), 0) / total) : 0;
    return { total, saudaveis, emRisco, media };
  }, [allProjects]);

  return (
    <div className={estilos.tela}>
      {/* Números da carteira de projetos */}
      {!loading && !error && allProjects.length > 0 ? (
        <section className={estilos.numeros} aria-label="Resumo dos projetos">
          <StatTile glow title="Projetos" value={resumo.total} subtitle="no painel" />
          <StatTile title="Saudáveis" value={resumo.saudaveis} subtitle="sem alerta de saúde" />
          <StatTile title="Em atenção" value={resumo.emRisco} subtitle="atenção ou crítico" />
          <StatTile title="Progresso médio" value={`${resumo.media}%`} subtitle="das demandas concluídas" />
        </section>
      ) : null}

      {/* Busca e conceito */}
      <FilterBar
        activeFilters={filtrosAtivos}
        onRemoveFilter={(chave) => (chave === 'conceito' ? setSelectedConcept('all') : setSearchQuery(''))}
        onClearAll={() => {
          setSelectedConcept('all');
          setSearchQuery('');
        }}
        totalResults={loading || error ? undefined : projects.length}
      >
        <label className="s-busca">
          <Search size={15} aria-hidden="true" />
          <input
            type="text"
            placeholder="Buscar por nome, slug ou resumo..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Buscar projetos"
          />
        </label>
        <div className={`s-segmento ${estilos.conceitos}`} role="toolbar" aria-label="Filtro por conceito">
          {concepts.map((c) => (
            <button key={c.key} type="button" onClick={() => setSelectedConcept(c.key)} aria-pressed={selectedConcept === c.key}>
              {c.label}
            </button>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={reload} disabled={loading} aria-label="Atualizar lista de projetos">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </Button>
      </FilterBar>

      {/* Estados: Carregando / Erro / Vazio / Grade de Cartões */}
      {loading ? (
        <div className={estilos.grade}>
          <Skeleton style={{ height: '220px', borderRadius: 'var(--radius-lg)' }} />
          <Skeleton style={{ height: '220px', borderRadius: 'var(--radius-lg)' }} />
          <Skeleton style={{ height: '220px', borderRadius: 'var(--radius-lg)' }} />
        </div>
      ) : error ? (
        <VazioDesenhado
          arte="state-error"
          titulo="Erro ao carregar projetos"
          texto={error}
          acao={
            <Button variant="outline" size="sm" onClick={reload}>
              Tentar de novo
            </Button>
          }
        />
      ) : allProjects.length === 0 ? (
        <VazioDesenhado
          arte="empty-tasks"
          titulo="Nenhum projeto cadastrado"
          texto="A API respondeu e não há projetos no painel ainda."
        />
      ) : projects.length === 0 ? (
        <VazioDesenhado
          arte="empty-tasks"
          titulo="Nenhum projeto encontrado"
          texto="Nenhum projeto coincide com os filtros ou termo de busca selecionados."
          acao={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedConcept('all');
                setSearchQuery('');
              }}
            >
              Limpar filtros
            </Button>
          }
        />
      ) : (
        <div className={estilos.grade}>
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onClick={() => handleSelectProject(project.id)}
            />
          ))}
        </div>
      )}

      {/* Modal de Detalhes do Projeto */}
      <ProjectDetailModal
        project={selectedProject}
        demands={selectedProjectDemands}
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedProjectId(null);
        }}
      />
    </div>
  );
};
