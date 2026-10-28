'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Task, TaskPacket, TaskStatus, TaskFilterPreset, TaskViewMode } from './types';
import { INITIAL_TASKS, INITIAL_PACKETS } from './fixtures';
import { useLiveStream } from '../../lib/use-live-stream';

export interface PendingMoveConfirmation {
  taskId: string;
  taskTitle: string;
  fromStatus: TaskStatus;
  targetStatus: TaskStatus;
  agentSlug?: string | null;
  message: string;
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [packets, setPackets] = useState<Record<string, TaskPacket>>(INITIAL_PACKETS);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filtros e Visualização
  const [viewMode, setViewMode] = useState<TaskViewMode>('kanban');
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [filterPreset, setFilterPreset] = useState<TaskFilterPreset>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Tarefa selecionada para o modal de detalhes
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // Confirmação de ação ao arrastar para coluna que dispara algo
  const [pendingConfirmation, setPendingConfirmation] = useState<PendingMoveConfirmation | null>(null);

  // Busca inicial via BFF
  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/tasks').catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setTasks(data);
        }
      }
    } catch {
      // Mantém fixtures se BFF não tiver a rota pronta
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Tempo real por useLiveStream (< 1s para eventos de progresso e estado)
  useLiveStream({
    onEvent: (event) => {
      // 1. Evento de progresso ou evento genérico
      if (event.type === 'event' || event.type === 'run' || event.type === 'task') {
        const payloadData = event.data as Record<string, unknown> | undefined;

        // Se o evento carrega dados de progress
        const progressData = payloadData?.progress as Record<string, unknown> | undefined;
        const taskIdFromEvent = (event.data as Record<string, unknown>)?.task_id as string | undefined;
        const runIdFromEvent = (event.data as Record<string, unknown>)?.run_id as string | undefined;

        setTasks((prevTasks) =>
          prevTasks.map((task) => {
            const matchesTask =
              (taskIdFromEvent && task.id === taskIdFromEvent) ||
              (runIdFromEvent && task.active_run_id === runIdFromEvent) ||
              (task.status === 'running' && event.source === task.assignee_agent_slug);

            if (matchesTask) {
              const updatedPercent =
                typeof progressData?.percent === 'number'
                  ? progressData.percent
                  : typeof payloadData?.percent === 'number'
                  ? (payloadData.percent as number)
                  : task.progress;

              const updatedStep =
                typeof progressData?.current_step === 'string'
                  ? progressData.current_step
                  : typeof payloadData?.current_step === 'string'
                  ? (payloadData.current_step as string)
                  : task.current_step;

              return {
                ...task,
                progress: updatedPercent,
                current_step: updatedStep,
                updated_at: new Date().toISOString(),
              };
            }
            return task;
          })
        );
      }
    },
  });

  // Movimento de tarefas
  const moveTask = useCallback(
    async (taskId: string, targetStatus: TaskStatus) => {
      const task = tasks.find((t) => t.id === taskId);
      if (!task || task.status === targetStatus) return;

      // Colunas que disparam ação crítica ou início de agente exigem confirmação do servidor
      const isActionTrigger =
        targetStatus === 'running' || targetStatus === 'canceled' || targetStatus === 'failed';

      if (isActionTrigger) {
        let msg = `Mover para '${targetStatus}' irá alterar o fluxo de execução.`;
        if (targetStatus === 'running') {
          msg = `Iniciar a tarefa '${task.title}' disparará a alocação e execução no agente ${
            task.assignee_agent_slug || 'padrão'
          }. Deseja confirmar?`;
        } else if (targetStatus === 'canceled') {
          msg = `Cancelar a tarefa '${task.title}' interromperá quaisquer execuções ativas. Deseja confirmar?`;
        }

        setPendingConfirmation({
          taskId: task.id,
          taskTitle: task.title,
          fromStatus: task.status,
          targetStatus,
          agentSlug: task.assignee_agent_slug,
          message: msg,
        });
        return;
      }

      // Colunas neutras (ex.: backlog -> ready, ou review -> done): move diretamente com reversão em caso de erro
      await executeMove(taskId, targetStatus);
    },
    [tasks]
  );

  const executeMove = useCallback(
    async (taskId: string, targetStatus: TaskStatus) => {
      const previousTasks = [...tasks];

      // Atualização otimista
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: targetStatus,
                updated_at: new Date().toISOString(),
                completed_at: targetStatus === 'done' ? new Date().toISOString() : t.completed_at,
              }
            : t
        )
      );

      try {
        const res = await fetch(`/api/tasks/${taskId}/move`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: targetStatus }),
        }).catch(() => null);

        if (res && !res.ok) {
          // Reversão otimista em caso de rejeição pelo servidor
          setTasks(previousTasks);
          setError('Não foi possível mover a tarefa no servidor. Revertendo alteração.');
        }
      } catch {
        // Se a rota remota falhar, mantemos localmente com aviso
      }
    },
    [tasks]
  );

  const confirmPendingMove = useCallback(async () => {
    if (!pendingConfirmation) return;
    const { taskId, targetStatus } = pendingConfirmation;
    setPendingConfirmation(null);
    await executeMove(taskId, targetStatus);
  }, [pendingConfirmation, executeMove]);

  const cancelPendingMove = useCallback(() => {
    setPendingConfirmation(null);
  }, []);

  // Tarefas filtradas
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Filtro de Busca
      if (
        searchQuery &&
        !task.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !task.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      ) {
        return false;
      }

      // Filtro de Projeto
      if (selectedProject !== 'all' && task.project_slug !== selectedProject) {
        return false;
      }

      // Filtro de Agente
      if (selectedAgent !== 'all' && task.assignee_agent_slug !== selectedAgent) {
        return false;
      }

      // Filtro de Tag
      if (selectedTag !== 'all' && !task.tags.includes(selectedTag)) {
        return false;
      }

      // Presets Salvos
      if (filterPreset === 'running' && task.status !== 'running') return false;
      if (filterPreset === 'blocked' && task.status !== 'blocked') return false;
      if (filterPreset === 'high_priority' && task.priority > 1) return false;
      if (filterPreset === 'mine' && task.assignee_agent_slug !== 'antigravity-ui') return false;

      return true;
    });
  }, [tasks, searchQuery, selectedProject, selectedAgent, selectedTag, filterPreset]);

  // Tags únicas presentes nas tarefas
  const availableTags = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach((t) => t.tags.forEach((tag) => set.add(tag)));
    return Array.from(set);
  }, [tasks]);

  const selectedTask = useMemo(() => {
    return tasks.find((t) => t.id === selectedTaskId) || null;
  }, [tasks, selectedTaskId]);

  const selectedTaskPacket = useMemo(() => {
    if (!selectedTask?.packet_code) return null;
    return packets[selectedTask.packet_code] || null;
  }, [selectedTask, packets]);

  return {
    tasks: filteredTasks,
    allTasks: tasks,
    packets,
    loading,
    error,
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
    reload: loadTasks,
  };
}
