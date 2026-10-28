// Tarefas: busca na API, mapeamento do formato real para o da tela, eventos ao vivo e mover cartão.
// Rotas (BFF /api/... -> /v1/painel/...): GET tasks, GET tasks/{id}, POST tasks/{id}/move, GET runs, GET agents,
// GET packets, GET packets/{code}, POST commands/{id}/confirm|cancel, POST chat/actions/{id}/approve|reject.

import type { StreamEventPayload } from '../../lib/api-client';
import { buscarLinhas, buscarOpcional, execucaoAtiva, mapaDe, maisNovasPrimeiro } from '../../lib/api-dados';
import { apiRequest } from '../../lib/http';
import {
  type Linha,
  campo,
  ehLinha,
  escolher,
  linhas,
  listaDeTexto,
  numero,
  numeroOu,
  texto,
  textoOu,
} from '../../lib/valores';
import type { AcceptanceItem, Task, TaskPacket, TaskSource, TaskStatus } from './types';

export const STATUS_DE_TAREFA: readonly TaskStatus[] = [
  'backlog',
  'ready',
  'running',
  'blocked',
  'review',
  'done',
  'failed',
  'canceled',
];

export interface DadosBrutosDeTarefas {
  tasks: Linha[];
  runs: Linha[];
  agents: Linha[];
  packets: Linha[];
}

export interface ResultadoDeTarefas {
  tasks: Task[];
  /** código do packet -> resumo (a lista de packets traz status e datas; o corpo vem ao abrir a tarefa) */
  packets: Record<string, TaskPacket>;
  /** id do agente -> slug (para resolver o responsável quando o detalhe da tarefa chega) */
  slugsDosAgentes: Record<string, string>;
}

export async function buscarTarefas(signal?: AbortSignal): Promise<ResultadoDeTarefas> {
  const [tasks, runs, agents, packets] = await Promise.all([
    buscarLinhas('tasks', signal),
    buscarOpcional('runs', signal),
    buscarOpcional('agents', signal),
    buscarOpcional('packets', signal),
  ]);
  return mapearTarefas({ tasks, runs, agents, packets });
}

export function mapearTarefas({ tasks, runs, agents, packets }: DadosBrutosDeTarefas): ResultadoDeTarefas {
  const slugDoAgente = mapaDe(agents, 'id', 'slug');
  const codigoDoPacket = new Map<string, string>();
  const packetsPorCodigo: Record<string, TaskPacket> = {};
  for (const p of packets) {
    const taskId = texto(p.task_id);
    const code = texto(p.code);
    if (!code) continue;
    if (taskId && !codigoDoPacket.has(taskId)) codigoDoPacket.set(taskId, code);
    packetsPorCodigo[code] = mapearPacket(p, slugDoAgente);
  }

  const execucoesPorTarefa = new Map<string, Linha[]>();
  for (const r of maisNovasPrimeiro(runs)) {
    const taskId = texto(r.task_id);
    if (!taskId) continue;
    const l = execucoesPorTarefa.get(taskId) ?? [];
    l.push(r);
    execucoesPorTarefa.set(taskId, l);
  }

  const resultado = tasks.map((t): Task => {
    const id = textoOu(t.id, '');
    const runsDaTarefa = execucoesPorTarefa.get(id) ?? [];
    const ativa = runsDaTarefa.find(execucaoAtiva);
    const ultima = runsDaTarefa[0];
    const agentId = ultima ? texto(ultima.agent_id) : null;
    return {
      id,
      project_id: textoOu(t.project_id, ''),
      project_slug: textoOu(t.project_slug, '—'),
      demand_id: texto(t.demand_id),
      parent_id: texto(t.parent_id),
      title: textoOu(t.title, '(sem título)'),
      description_md: texto(t.description_md),
      status: escolher(t.status, STATUS_DE_TAREFA, 'backlog'),
      priority: numeroOu(t.priority, 3),
      assignee_agent_slug: agentId ? (slugDoAgente.get(agentId) ?? null) : null,
      branch: texto(t.branch),
      ref_commit: texto(t.ref_commit),
      acceptance: mapearAceite(t.acceptance),
      budget_hint: ehLinha(t.budget_hint) ? t.budget_hint : undefined,
      tags: listaDeTexto(t.tags),
      source: t.source === undefined ? null : (escolher(t.source, ['chat', 'manual', 'packet', 'system'] as const, 'manual') as TaskSource),
      progress: numeroOu(t.progress, 0),
      created_at: textoOu(t.created_at, ''),
      updated_at: textoOu(t.updated_at, ''),
      started_at: texto(t.started_at),
      completed_at: texto(t.completed_at),
      packet_code: codigoDoPacket.get(id) ?? null,
      active_run_id: ativa ? texto(ativa.id) : null,
      current_step: ativa ? texto(ativa.summary) : null,
    };
  });
  return { tasks: resultado, packets: packetsPorCodigo, slugsDosAgentes: Object.fromEntries(slugDoAgente) };
}

export function mapearAceite(v: unknown): AcceptanceItem[] {
  return linhas(v).map((a, i) => ({
    id: textoOu(a.id, `item-${i + 1}`),
    text: textoOu(a.check, textoOu(a.text, '')),
    done: typeof a.done === 'boolean' ? a.done : undefined,
  }));
}

export function mapearPacket(p: Linha, slugDoAgente: Map<string, string>): TaskPacket {
  const corpo = ehLinha(p.body) ? p.body : {};
  const agentId = texto(p.assignee_agent_id);
  return {
    id: textoOu(p.id, ''),
    code: textoOu(p.code, ''),
    task_id: textoOu(p.task_id, ''),
    status: escolher(p.status, ['draft', 'dispatched', 'claimed', 'completed', 'failed', 'canceled'] as const, 'draft'),
    assignee_agent_slug: agentId ? (slugDoAgente.get(agentId) ?? null) : texto(campo(campo(corpo, 'assignee'), 'tool')),
    summary: textoOu(corpo.title, textoOu(p.code, '')),
    body: corpo,
    evidence: ehLinha(p.evidence) ? p.evidence : undefined,
    created_at: textoOu(p.created_at, ''),
    dispatched_at: texto(p.dispatched_at),
    completed_at: texto(p.completed_at),
  };
}

/** Detalhe (GET tasks/{id}) por cima da linha da lista: critérios, tags, descrição, commit. */
export function aplicarDetalhe(tarefa: Task, d: Linha, slugDoAgente: Map<string, string>): Task {
  const agentId = texto(d.assignee_agent_id);
  return {
    ...tarefa,
    description_md: texto(d.description_md) ?? tarefa.description_md,
    parent_id: texto(d.parent_id) ?? tarefa.parent_id,
    branch: texto(d.branch) ?? tarefa.branch,
    ref_commit: texto(d.ref_commit) ?? tarefa.ref_commit,
    acceptance: d.acceptance === undefined ? tarefa.acceptance : mapearAceite(d.acceptance),
    tags: d.tags === undefined ? tarefa.tags : listaDeTexto(d.tags),
    budget_hint: ehLinha(d.budget_hint) ? d.budget_hint : tarefa.budget_hint,
    assignee_agent_slug: agentId ? (slugDoAgente.get(agentId) ?? tarefa.assignee_agent_slug) : tarefa.assignee_agent_slug,
    started_at: texto(d.started_at) ?? tarefa.started_at,
    completed_at: texto(d.completed_at) ?? tarefa.completed_at,
  };
}

export async function buscarDetalheDeTarefa(id: string, signal?: AbortSignal): Promise<Linha> {
  const r = await apiRequest<unknown>(`tasks/${encodeURIComponent(id)}`, { signal });
  return ehLinha(r) ? r : {};
}

export async function buscarPacket(code: string, signal?: AbortSignal): Promise<TaskPacket | null> {
  const [p, agentes] = await Promise.all([
    apiRequest<unknown>(`packets/${encodeURIComponent(code)}`, { signal }),
    buscarOpcional('agents', signal),
  ]);
  return ehLinha(p) ? mapearPacket(p, mapaDe(agentes, 'id', 'slug')) : null;
}

// ---------------------------------------------------------------- ao vivo

export interface EfeitoDoEvento {
  tasks: Task[];
  /** true quando o evento fala de uma tarefa que a tela não tem (nova): vale refazer a busca. */
  tarefaDesconhecida: boolean;
}

function dadosDoEvento(d: Linha): { percent: number | null; passo: string | null } {
  const interno = d.data;
  const progresso = campo(interno, 'progress');
  const percent = numero(campo(progresso, 'percent')) ?? numero(campo(interno, 'percent'));
  const passo = texto(campo(progresso, 'current_step')) ?? texto(campo(interno, 'current_step'));
  return { percent, passo };
}

/** Aplica um evento do fluxo (task, run ou event) na lista. Sem duplicar: só altera a tarefa que o evento cita. */
export function aplicarEventoNasTarefas(tasks: Task[], ev: StreamEventPayload): EfeitoDoEvento {
  const d = ehLinha(ev.data) ? ev.data : null;
  if (!d) return { tasks, tarefaDesconhecida: false };

  if (ev.type === 'task') {
    const id = texto(d.id);
    if (!id) return { tasks, tarefaDesconhecida: false };
    if (!tasks.some((t) => t.id === id)) return { tasks, tarefaDesconhecida: true };
    return {
      tarefaDesconhecida: false,
      tasks: tasks.map((t) =>
        t.id !== id
          ? t
          : {
              ...t,
              title: texto(d.title) ?? t.title,
              status: escolher(d.status, STATUS_DE_TAREFA, t.status),
              priority: numero(d.priority) ?? t.priority,
              progress: numero(d.progress) ?? t.progress,
              updated_at: texto(d.updated_at) ?? t.updated_at,
            },
      ),
    };
  }

  if (ev.type === 'run') {
    const taskId = texto(d.task_id);
    if (!taskId || !tasks.some((t) => t.id === taskId)) return { tasks, tarefaDesconhecida: false };
    const ativa = execucaoAtiva({ state: d.state, ended_at: d.ended_at });
    return {
      tarefaDesconhecida: false,
      tasks: tasks.map((t) =>
        t.id !== taskId
          ? t
          : {
              ...t,
              active_run_id: ativa ? texto(d.id) : t.active_run_id === texto(d.id) ? null : t.active_run_id,
              current_step: ativa ? (texto(d.summary) ?? t.current_step) : t.active_run_id === texto(d.id) ? null : t.current_step,
            },
      ),
    };
  }

  if (ev.type === 'event') {
    const taskId = texto(d.task_id);
    if (!taskId || !tasks.some((t) => t.id === taskId)) return { tasks, tarefaDesconhecida: false };
    const { percent, passo } = dadosDoEvento(d);
    if (percent === null && passo === null) return { tasks, tarefaDesconhecida: false };
    return {
      tarefaDesconhecida: false,
      tasks: tasks.map((t) =>
        t.id !== taskId
          ? t
          : {
              ...t,
              progress: percent ?? t.progress,
              current_step: passo ?? t.current_step,
              updated_at: texto(d.occurred_at) ?? t.updated_at,
            },
      ),
    };
  }

  return { tasks, tarefaDesconhecida: false };
}

// ---------------------------------------------------------------- mover

export interface ConfirmacaoDoServidor {
  /** 'command' = POST commands/{id}/confirm|cancel; 'pending_action' = POST chat/actions/{id}/approve|reject */
  tipo: 'command' | 'pending_action';
  id: string;
  mensagem: string | null;
}

export interface RespostaDeMover {
  id: string;
  status: TaskStatus | null;
  demand_id: string | null;
  priority: number | null;
  confirmacao: ConfirmacaoDoServidor | null;
}

/**
 * Lê a resposta de POST tasks/{id}/move. Há confirmação pendente quando o servidor devolve:
 *  - `pending_action: {id, summary?}` (ação do agente esperando clique), ou
 *  - `confirmation: {id, kind?: 'command'|'pending_action', message?}`, ou
 *  - `requires_confirmation: true` / `status: "awaiting_confirmation"` junto de `command_id`.
 * Qualquer outra resposta 2xx significa "aplicado".
 */
export function lerRespostaDeMover(r: unknown): RespostaDeMover {
  const d = ehLinha(r) ? r : {};
  let confirmacao: ConfirmacaoDoServidor | null = null;

  const pa = d.pending_action;
  const conf = d.confirmation;
  if (ehLinha(pa) && texto(pa.id)) {
    confirmacao = { tipo: 'pending_action', id: texto(pa.id)!, mensagem: texto(pa.summary) ?? texto(pa.message) };
  } else if (ehLinha(conf) && texto(conf.id)) {
    confirmacao = {
      tipo: conf.kind === 'pending_action' ? 'pending_action' : 'command',
      id: texto(conf.id)!,
      mensagem: texto(conf.message) ?? texto(conf.summary),
    };
  } else if ((d.requires_confirmation === true || d.status === 'awaiting_confirmation') && texto(d.command_id)) {
    confirmacao = { tipo: 'command', id: texto(d.command_id)!, mensagem: texto(d.message) ?? texto(d.summary) };
  }

  const status = texto(d.status);
  return {
    id: textoOu(d.id, ''),
    status: status && (STATUS_DE_TAREFA as readonly string[]).includes(status) ? (status as TaskStatus) : null,
    demand_id: texto(d.demand_id),
    priority: numero(d.priority),
    confirmacao,
  };
}

export async function moverTarefaNaApi(id: string, status: TaskStatus): Promise<RespostaDeMover> {
  const r = await apiRequest<unknown>(`tasks/${encodeURIComponent(id)}/move`, { method: 'POST', json: { status } });
  return lerRespostaDeMover(r);
}

export async function responderConfirmacao(c: ConfirmacaoDoServidor, aprovar: boolean): Promise<void> {
  const id = encodeURIComponent(c.id);
  const caminho =
    c.tipo === 'command'
      ? `commands/${id}/${aprovar ? 'confirm' : 'cancel'}`
      : `chat/actions/${id}/${aprovar ? 'approve' : 'reject'}`;
  await apiRequest(caminho, { method: 'POST', json: {}, aceitarCorpoQueNaoEJson: true });
}
