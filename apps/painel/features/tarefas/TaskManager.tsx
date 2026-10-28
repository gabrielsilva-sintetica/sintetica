'use client';

import React, { useState } from 'react';
import { useTasks } from './useTasks';
import { KanbanBoard } from './KanbanBoard';
import { TaskDenseList } from './TaskDenseList';
import { TaskTimeline } from './TaskTimeline';
import { TaskDetailModal } from './TaskDetailModal';
import { Input, Button, Badge, Skeleton } from '@painel/ui';
import { VegaGrade } from '@painel/vega';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';
import { LayoutGrid, List, Calendar, Search, RefreshCw, Filter } from 'lucide-react';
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-md)' }}>
      {/* Barra de Filtros, Presets e Alternador de Visão */}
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
          {/* Campo de Busca */}
          <div style={{ flex: 1, minWidth: '240px', maxWidth: '420px' }}>
            <Input
              placeholder="Buscar tarefa ou tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Buscar tarefas"
            />
          </div>

          {/* Seletores de Filtro (Projeto e Agente) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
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
              {uniqueProjects.map((slug) => (
                <option key={slug} value={slug}>
                  {slug}
                </option>
              ))}
            </select>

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
              {uniqueAgents.map((slug) => (
                <option key={slug} value={slug}>
                  {slug}
                </option>
              ))}
            </select>

            {/* Alternador de Modo de Visualização */}
            <div
              style={{
                display: 'flex',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                padding: '2px',
              }}
              role="group"
              aria-label="Modo de visualização"
            >
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                aria-pressed={viewMode === 'kanban'}
                aria-label="Visão Kanban"
                style={{
                  background: viewMode === 'kanban' ? 'var(--accent-lo)' : 'transparent',
                  color: viewMode === 'kanban' ? '#fff' : 'var(--text-soft)',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '4px 8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <LayoutGrid size={14} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-pressed={viewMode === 'list'}
                aria-label="Visão Lista Densa"
                style={{
                  background: viewMode === 'list' ? 'var(--accent-lo)' : 'transparent',
                  color: viewMode === 'list' ? '#fff' : 'var(--text-soft)',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '4px 8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <List size={14} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('timeline')}
                aria-pressed={viewMode === 'timeline'}
                aria-label="Visão Linha do Tempo"
                style={{
                  background: viewMode === 'timeline' ? 'var(--accent-lo)' : 'transparent',
                  color: viewMode === 'timeline' ? '#fff' : 'var(--text-soft)',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '4px 8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Calendar size={14} />
              </button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={reload}
              disabled={loading}
              aria-label="Recarregar tarefas"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </Button>
          </div>
        </div>

        {/* Presets Salvos */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }} role="toolbar" aria-label="Filtros rápidos">
          <span style={{ fontSize: '12px', color: 'var(--text-soft)', marginRight: '4px' }}>
            Filtros rápidos:
          </span>
          {presets.map((preset) => {
            const isActive = filterPreset === preset.key;
            return (
              <button
                key={preset.key}
                type="button"
                onClick={() => setFilterPreset(preset.key)}
                style={{
                  background: isActive ? 'var(--accent-lo)' : 'rgba(255, 255, 255, 0.05)',
                  color: '#fff',
                  border: `1px solid ${isActive ? 'var(--accent-lo)' : 'var(--border-color)'}`,
                  borderRadius: '999px',
                  padding: '3px 10px',
                  fontSize: '11px',
                  cursor: 'pointer',
                  fontWeight: isActive ? 600 : 400,
                  transition: 'all 0.15s ease',
                }}
                aria-pressed={isActive}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {actionError ? (
        <div
          role="alert"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: 'var(--pad-sm) var(--pad-md)',
            border: '1px solid var(--danger)',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            fontSize: '13px',
          }}
        >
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
