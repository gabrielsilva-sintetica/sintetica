'use client';

import React, { useState } from 'react';
import { useTasks } from './useTasks';
import { KanbanBoard } from './KanbanBoard';
import { TaskDenseList } from './TaskDenseList';
import { TaskTimeline } from './TaskTimeline';
import { TaskDetailModal } from './TaskDetailModal';
import { Button, FilterBar, Skeleton } from '@painel/ui';
import type { ActiveFilter } from '@painel/ui';
import { VegaGrade } from '@painel/vega';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';
import { LayoutGrid, List, Calendar, Search, RefreshCw } from 'lucide-react';
import { TaskFilterPreset, TaskViewMode } from './types';

export const TaskManager: React.FC = () => {
  const {
    tasks,
    allTasks,
    loading,
    error,
    actionError,
    clearActionError,
    viewMode,
    setViewMode,
    selectedProject,
    setSelectedProject,
    selectedAgent,
    setSelectedAgent,
    selectedTag,
    setSelectedTag,
    filterPreset,
    setFilterPreset,
    searchQuery,
    setSearchQuery,
    availableTags,
    selectedTaskId,
    setSelectedTaskId,
    selectedTask,
    selectedTaskPacket,
    pendingConfirmation,
    confirmPendingMove,
    cancelPendingMove,
    moveTask,
    reload,
  } = useTasks();

  const [detailOpen, setDetailOpen] = useState(false);

  // Projetos únicos para o dropdown
  const uniqueProjects = Array.from(new Set(allTasks.map((t) => t.project_slug)));
  // Agentes únicos
  const uniqueAgents = Array.from(
    new Set(allTasks.map((t) => t.assignee_agent_slug).filter(Boolean))
  ) as string[];

  const presets: { key: TaskFilterPreset; label: string }[] = [
    { key: 'all', label: 'Todas as tarefas' },
    { key: 'running', label: 'Em execução' },
    { key: 'blocked', label: 'Bloqueadas' },
    { key: 'high_priority', label: 'Alta prioridade (P1)' },
  ];

  const handleSelectTask = (task: (typeof tasks)[0]) => {
    setSelectedTaskId(task.id);
    setDetailOpen(true);
  };

  const nomeDoPreset = presets.find((p) => p.key === filterPreset)?.label ?? '';
  const filtrosAtivos: ActiveFilter[] = [
    ...(selectedProject !== 'all' ? [{ key: 'projeto', label: 'Projeto', value: selectedProject }] : []),
    ...(selectedAgent !== 'all' ? [{ key: 'agente', label: 'Agente', value: selectedAgent }] : []),
    ...(filterPreset !== 'all' ? [{ key: 'rapido', label: 'Filtro', value: filterPreset, displayValue: nomeDoPreset }] : []),
    ...(searchQuery.trim() ? [{ key: 'busca', label: 'Busca', value: searchQuery.trim() }] : []),
  ];
  const removerFiltro = (chave: string) => {
    if (chave === 'projeto') setSelectedProject('all');
    else if (chave === 'agente') setSelectedAgent('all');
    else if (chave === 'rapido') setFilterPreset('all');
    else setSearchQuery('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-md)' }}>
      {/* Busca, projeto, agente, modo de ver e filtros rápidos */}
      <FilterBar
        activeFilters={filtrosAtivos}
        onRemoveFilter={removerFiltro}
        onClearAll={() => filtrosAtivos.forEach((f) => removerFiltro(f.key))}
        totalResults={loading || error ? undefined : tasks.length}
      >
        <label className="s-busca">
          <Search size={15} aria-hidden="true" />
          <input
            type="text"
            placeholder="Buscar tarefa ou tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Buscar tarefas"
          />
        </label>

        <select
          className="s-seletor"
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          aria-label="Filtrar por projeto"
        >
          <option value="all">Todos os projetos</option>
          {uniqueProjects.map((slug) => (
            <option key={slug} value={slug}>
              {slug}
            </option>
          ))}
        </select>

        <select
          className="s-seletor"
          value={selectedAgent}
          onChange={(e) => setSelectedAgent(e.target.value)}
          aria-label="Filtrar por agente"
        >
          <option value="all">Todos os agentes</option>
          {uniqueAgents.map((slug) => (
            <option key={slug} value={slug}>
              {slug}
            </option>
          ))}
        </select>

        <div className="s-segmento" role="group" aria-label="Modo de visualização">
          <button type="button" onClick={() => setViewMode('kanban')} aria-pressed={viewMode === 'kanban'} aria-label="Visão Kanban">
            <LayoutGrid size={14} />
          </button>
          <button type="button" onClick={() => setViewMode('list')} aria-pressed={viewMode === 'list'} aria-label="Visão Lista Densa">
            <List size={14} />
          </button>
          <button type="button" onClick={() => setViewMode('timeline')} aria-pressed={viewMode === 'timeline'} aria-label="Visão Linha do Tempo">
            <Calendar size={14} />
          </button>
        </div>

        <div className="s-segmento" role="toolbar" aria-label="Filtros rápidos">
          {presets.map((preset) => (
            <button key={preset.key} type="button" onClick={() => setFilterPreset(preset.key)} aria-pressed={filterPreset === preset.key}>
              {preset.label}
            </button>
          ))}
        </div>

        <Button variant="outline" size="sm" onClick={reload} disabled={loading} aria-label="Recarregar tarefas">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </Button>
      </FilterBar>

      {actionError ? (
        <div role="alert" className="s-aviso s-aviso--erro">
          <span>{actionError}</span>
          <Button variant="ghost" size="sm" onClick={clearActionError}>
            Dispensar
          </Button>
        </div>
      ) : null}

      {/* Renderização do Modo Selecionado */}
      {loading ? (
        <Skeleton style={{ height: '480px', borderRadius: 'var(--radius-lg)' }} />
      ) : error ? (
        <VazioDesenhado
          arte="state-error"
          titulo="Erro ao carregar tarefas"
          texto={error}
          acao={
            <Button variant="outline" size="sm" onClick={reload}>
              Tentar de novo
            </Button>
          }
        />
      ) : allTasks.length === 0 ? (
        <div className="s-card" style={{ display: 'grid', placeItems: 'center', gap: '12px', textAlign: 'center' }} role="status">
          <VegaGrade />
          <p className="s-page-lead" style={{ margin: 0 }}>
            Fila vazia: a API respondeu e não há tarefas no painel ainda.
          </p>
        </div>
      ) : tasks.length === 0 ? (
        <VazioDesenhado
          arte="empty-tasks"
          titulo="Nenhuma tarefa encontrada"
          texto="Nenhuma tarefa corresponde aos filtros selecionados."
          acao={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFilterPreset('all');
                setSelectedProject('all');
                setSelectedAgent('all');
                setSearchQuery('');
              }}
            >
              Limpar filtros
            </Button>
          }
        />
      ) : viewMode === 'kanban' ? (
        <KanbanBoard
          tasks={tasks}
          onSelectTask={handleSelectTask}
          onMoveTask={moveTask}
          pendingConfirmation={pendingConfirmation}
          onConfirmPendingMove={confirmPendingMove}
          onCancelPendingMove={cancelPendingMove}
        />
      ) : viewMode === 'list' ? (
        <TaskDenseList
          tasks={tasks}
          onSelectTask={handleSelectTask}
          onMoveTask={moveTask}
        />
      ) : (
        <TaskTimeline
          tasks={tasks}
          onSelectTask={handleSelectTask}
        />
      )}

      {/* Modal de Detalhe de Tarefa com Acceptance e Packet */}
      <TaskDetailModal
        task={selectedTask}
        packet={selectedTaskPacket}
        open={detailOpen}
        onClose={() => {
          setDetailOpen(false);
          setSelectedTaskId(null);
        }}
      />
    </div>
  );
};
