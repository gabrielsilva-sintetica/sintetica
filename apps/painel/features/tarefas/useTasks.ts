'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { Task, TaskPacket, TaskStatus, TaskFilterPreset, TaskViewMode } from './types';
import {
  type ConfirmacaoDoServidor,
  type ResultadoDeTarefas,
  aplicarDetalhe,
  aplicarEventoNasTarefas,
  buscarDetalheDeTarefa,
  buscarPacket,
  buscarTarefas,
  moverTarefaNaApi,
  responderConfirmacao,
} from './api';
import { emDemonstracao } from '../../lib/demo';
import { mensagemDeErro, isAbort } from '../../lib/http';
import type { Linha } from '../../lib/valores';
import { useLiveStream } from '../../lib/use-live-stream';
import { useResource } from '../../lib/use-resource';
import { useEmDemonstracao } from '../../lib/use-demo';

export interface PendingMoveConfirmation {
  taskId: string;
  taskTitle: string;
  fromStatus: TaskStatus;
  targetStatus: TaskStatus;
  agentSlug?: string | null;
  message: string;
  /** o que o servidor pediu para confirmar (cartão vem da resposta de POST tasks/{id}/move) */
  confirmacao?: ConfirmacaoDoServidor;
}

const SEM_TAREFAS: Task[] = [];
const SEM_PACKETS: Record<string, TaskPacket> = {};

async function carregarDemo(): Promise<ResultadoDeTarefas> {
  if (!emDemonstracao()) throw new Error('A demonstração está desligada.');
  const { carregarDemoTarefas } = await import('./demonstracao');
  return carregarDemoTarefas();
}

export function useTasks() {
  const recurso = useResource<ResultadoDeTarefas>({ load: buscarTarefas, demo: carregarDemo });
  const demoLigada = useEmDemonstracao();
  const { setData, refresh } = recurso;

  const tasks = recurso.data?.tasks ?? SEM_TAREFAS;
  const packetsBase = recurso.data?.packets ?? SEM_PACKETS;
  const slugsDosAgentes = recurso.data?.slugsDosAgentes;

  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;
  const emDemoRef = useRef(recurso.demo);
  emDemoRef.current = recurso.demo;

  // Filtros e visualização
  const [viewMode, setViewMode] = useState<TaskViewMode>('kanban');
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [filterPreset, setFilterPreset] = useState<TaskFilterPreset>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [pendingConfirmation, setPendingConfirmation] = useState<PendingMoveConfirmation | null>(null);
  const pendingRef = useRef<PendingMoveConfirmation | null>(null);
  pendingRef.current = pendingConfirmation;
  const [actionError, setActionError] = useState<string | null>(null);

  const patchTask = useCallback(
    (taskId: string, patch: Partial<Task>) => {
      setData((prev) =>
        prev ? { ...prev, tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)) } : prev,
      );
    },
    [setData],
  );

  // ---- tempo real: um evento altera só a tarefa que ele cita; tarefa nova ou queda do fluxo refaz a busca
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
      const efeito = aplicarEventoNasTarefas(tasksRef.current, event);
      if (efeito.tarefaDesconhecida) {
        atualizarEmBreve();
      } else if (efeito.tasks !== tasksRef.current) {
        setData((prev) => (prev ? { ...prev, tasks: aplicarEventoNasTarefas(prev.tasks, event).tasks } : prev));
      }
    },
    onResync: atualizarEmBreve,
  });

  // ---- detalhe sob demanda (critérios, tags, descrição) e corpo do packet
  const [detalhes, setDetalhes] = useState<Record<string, Linha>>({});
  const [packetsCarregados, setPacketsCarregados] = useState<Record<string, TaskPacket>>({});
  const tarefaSelecionada = useMemo(() => tasks.find((t) => t.id === selectedTaskId) ?? null, [tasks, selectedTaskId]);
  const codigoDoPacket = tarefaSelecionada?.packet_code ?? null;

  useEffect(() => {
    if (!selectedTaskId || recurso.demo) return;
    const controle = new AbortController();
    buscarDetalheDeTarefa(selectedTaskId, controle.signal)
      .then((d) => setDetalhes((prev) => ({ ...prev, [selectedTaskId]: d })))
      .catch((err) => {
        if (!isAbort(err)) setActionError(`Não foi possível carregar o detalhe da tarefa: ${mensagemDeErro(err)}`);
      });
    return () => controle.abort();
  }, [selectedTaskId, recurso.demo]);

  useEffect(() => {
    if (!codigoDoPacket || recurso.demo) return;
    const controle = new AbortController();
    buscarPacket(codigoDoPacket, controle.signal)
      .then((p) => {
        if (p) setPacketsCarregados((prev) => ({ ...prev, [codigoDoPacket]: p }));
      })
      .catch((err) => {
        if (!isAbort(err)) setActionError(`Não foi possível carregar o packet ${codigoDoPacket}: ${mensagemDeErro(err)}`);
      });
    return () => controle.abort();
  }, [codigoDoPacket, recurso.demo]);

  const packets = useMemo(() => ({ ...packetsBase, ...packetsCarregados }), [packetsBase, packetsCarregados]);

  // ---- mover cartão: quem decide se precisa confirmar é o servidor
  const moveTask = useCallback(
    async (taskId: string, targetStatus: TaskStatus) => {
      const task = tasksRef.current.find((t) => t.id === taskId);
      if (!task || task.status === targetStatus) return;
      const anterior = task.status;
      setActionError(null);

      // Demonstração: só mexe na tela (nada vai para a API).
      if (emDemoRef.current) {
        patchTask(taskId, { status: targetStatus, updated_at: new Date().toISOString() });
        return;
      }

      patchTask(taskId, { status: targetStatus }); // otimista
      try {
        const r = await moverTarefaNaApi(taskId, targetStatus);
        if (r.confirmacao) {
          patchTask(taskId, { status: anterior });
          setPendingConfirmation({
            taskId,
            taskTitle: task.title,
            fromStatus: anterior,
            targetStatus,
            agentSlug: task.assignee_agent_slug,
            message:
              r.confirmacao.mensagem ??
              `O servidor pede confirmação para mover "${task.title}" para "${targetStatus}".`,
            confirmacao: r.confirmacao,
          });
          return;
        }
        patchTask(taskId, {
          status: r.status ?? targetStatus,
          ...(r.priority !== null ? { priority: r.priority } : {}),
          ...(r.demand_id !== null ? { demand_id: r.demand_id } : {}),
          updated_at: new Date().toISOString(),
        });
      } catch (err) {
        patchTask(taskId, { status: anterior });
        setActionError(`Não foi possível mover a tarefa: ${mensagemDeErro(err)}`);
      }
    },
    [patchTask],
  );

  const confirmPendingMove = useCallback(async () => {
    const pendente = pendingRef.current;
    if (!pendente) return;
    setPendingConfirmation(null);
    if (!pendente.confirmacao) return;
    try {
      await responderConfirmacao(pendente.confirmacao, true);
      refresh();
    } catch (err) {
      setActionError(`Não foi possível confirmar a ação: ${mensagemDeErro(err)}`);
    }
  }, [refresh]);

  const cancelPendingMove = useCallback(async () => {
    const pendente = pendingRef.current;
    if (!pendente) return;
    setPendingConfirmation(null);
    if (!pendente.confirmacao) return;
    try {
      await responderConfirmacao(pendente.confirmacao, false);
    } catch (err) {
      setActionError(`Não foi possível recusar a ação: ${mensagemDeErro(err)}`);
    }
  }, []);

  const clearActionError = useCallback(() => setActionError(null), []);

  // ---- filtros
  const filteredTasks = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return tasks.filter((task) => {
      if (q && !task.title.toLowerCase().includes(q) && !task.tags.some((tag) => tag.toLowerCase().includes(q))) {
        return false;
      }
      if (selectedProject !== 'all' && task.project_slug !== selectedProject) return false;
      if (selectedAgent !== 'all' && task.assignee_agent_slug !== selectedAgent) return false;
      if (selectedTag !== 'all' && !task.tags.includes(selectedTag)) return false;
      if (filterPreset === 'running' && task.status !== 'running') return false;
      if (filterPreset === 'blocked' && task.status !== 'blocked') return false;
      if (filterPreset === 'high_priority' && task.priority > 1) return false;
      return true;
    });
  }, [tasks, searchQuery, selectedProject, selectedAgent, selectedTag, filterPreset]);

  const availableTags = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach((t) => t.tags.forEach((tag) => set.add(tag)));
    return Array.from(set);
  }, [tasks]);

  const selectedTask = useMemo(() => {
    if (!tarefaSelecionada) return null;
    const detalhe = detalhes[tarefaSelecionada.id];
    const slugs = new Map(Object.entries(slugsDosAgentes ?? {}));
    return detalhe ? aplicarDetalhe(tarefaSelecionada, detalhe, slugs) : tarefaSelecionada;
  }, [tarefaSelecionada, detalhes, slugsDosAgentes]);

  const selectedTaskPacket = useMemo(() => {
    if (!selectedTask?.packet_code) return null;
    return packets[selectedTask.packet_code] ?? null;
  }, [selectedTask, packets]);

  return {
    tasks: filteredTasks,
    allTasks: tasks,
    packets,
    loading: recurso.loading,
    error: recurso.error,
    demo: recurso.demo,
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
    reload: recurso.reload,
  };
}
