'use client';

import React, { useState } from 'react';
import { useProjects } from './useProjects';
import { ProjectCard } from './ProjectCard';
import { ProjectDetailModal } from './ProjectDetailModal';
import { Input, Button, Badge, Skeleton } from '@painel/ui';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';
import { Search, RefreshCw, Layers, FolderKanban } from 'lucide-react';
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-md)' }}>
      {/* Barra de Filtros e Busca */}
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
          <div style={{ flex: 1, minWidth: '260px', maxWidth: '480px' }}>
            <Input
              placeholder="Buscar por nome, slug ou resumo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Buscar projetos"
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Button
              variant="outline"
              size="sm"
              onClick={reload}
              disabled={loading}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              aria-label="Atualizar lista de projetos"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Atualizar
            </Button>
          </div>
        </div>

        {/* Chips de Conceito */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }} role="toolbar" aria-label="Filtro por conceito">
          <span style={{ fontSize: '12px', color: 'var(--text-soft)', marginRight: '6px' }}>
            Conceito:
          </span>
          {concepts.map((c) => {
            const isActive = selectedConcept === c.key;
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => setSelectedConcept(c.key)}
                style={{
                  background: isActive ? 'var(--accent-lo)' : 'rgba(255, 255, 255, 0.05)',
                  color: '#fff',
                  border: `1px solid ${isActive ? 'var(--accent-lo)' : 'var(--border-color)'}`,
                  borderRadius: '999px',
                  padding: '4px 12px',
                  fontSize: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  fontWeight: isActive ? 600 : 400,
                }}
                aria-pressed={isActive}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Estados: Carregando / Erro / Vazio / Grade de Cartões */}
      {loading ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 'var(--pad-md)',
          }}
        >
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
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 'var(--pad-md)',
          }}
        >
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
