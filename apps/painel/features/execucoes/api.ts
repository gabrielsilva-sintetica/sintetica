// Execuções e eventos: GET runs, GET events (por cursor after_seq), enriquecidos com agentes, projetos e tarefas.
// O fluxo ao vivo (SSE) acrescenta eventos e atualiza execuções sem repetir o que já está na lista.

import type { StreamEventPayload } from '../../lib/api-client';
import { buscarLinhas, buscarOpcional, execucaoAtiva, mapaDe } from '../../lib/api-dados';
import { type Linha, ehLinha, escolher, numero, texto, textoOu } from '../../lib/valores';
import type { EventSeverity, PainelEvent, RunItem } from './types';

export const LIMITE_DE_EVENTOS = 300;
const PAGINA = 200;
const MAXIMO_DE_PAGINAS = 10;

export interface ContextoDeNomes {
  /** id da execução -> slug do agente e do projeto */
  execucoes: Record<string, { agentSlug: string | null; projectSlug: string | null }>;
  agentes: Record<string, string>; // id -> slug
  projetos: Record<string, string>; // id -> slug
  tarefas: Record<string, { titulo: string; projectId: string | null; progress: number }>;
}

export interface ResultadoDeExecucoes {
  events: PainelEvent[]; // mais novo primeiro
  runs: RunItem[];
  nomes: ContextoDeNomes;
}

const SEVERIDADES: readonly EventSeverity[] = ['info', 'warning', 'error', 'critical'];
const ESTADOS: readonly RunItem['state'][] = ['started', 'working', 'waiting', 'blocked', 'limit_reached', 'error', 'finished'];

/** A API entrega eventos do mais antigo para o mais novo a partir de um cursor; pegamos as últimas páginas. */
export async function buscarEventosRecentes(signal?: AbortSignal): Promise<Linha[]> {
  let cursor = 0;
  let todos: Linha[] = [];
  for (let pagina = 0; pagina < MAXIMO_DE_PAGINAS; pagina++) {
    const lote = await buscarLinhas(`events?after_seq=${cursor}&limit=${PAGINA}`, signal);
    todos = todos.concat(lote);
    if (todos.length > LIMITE_DE_EVENTOS * 2) todos = todos.slice(-LIMITE_DE_EVENTOS);
    if (lote.length < PAGINA) break;
    const ultimo = numero(lote[lote.length - 1].seq);
    if (ultimo === null) break;
    cursor = ultimo;
  }
  return todos.slice(-LIMITE_DE_EVENTOS);
}

export async function buscarExecucoes(signal?: AbortSignal): Promise<ResultadoDeExecucoes> {
  const [runs, events, agents, projects, tasks] = await Promise.all([
    buscarLinhas('runs', signal),
    buscarEventosRecentes(signal),
    buscarOpcional('agents', signal),
    buscarOpcional('projects', signal),
    buscarOpcional('tasks', signal),
  ]);
  return mapearExecucoes({ runs, events, agents, projects, tasks });
}

export function mapearExecucoes(d: { runs: Linha[]; events: Linha[]; agents: Linha[]; projects: Linha[]; tasks: Linha[] }): ResultadoDeExecucoes {
  const agentes = Object.fromEntries(mapaDe(d.agents, 'id', 'slug'));
  const projetos = Object.fromEntries(mapaDe(d.projects, 'id', 'slug'));
  const tarefas: ContextoDeNomes['tarefas'] = {};
  for (const t of d.tasks) {
    const id = texto(t.id);
    if (id) tarefas[id] = { titulo: textoOu(t.title, ''), projectId: texto(t.project_id), progress: numero(t.progress) ?? 0 };
  }
  const nomes: ContextoDeNomes = { execucoes: {}, agentes, projetos, tarefas };

  const runs = d.runs.map((r) => {
    const item = mapearRun(r, nomes);
    nomes.execucoes[item.id] = { agentSlug: item.agent_slug ?? null, projectSlug: item.project_slug ?? null };
    return item;
  });

  const events = d.events.map((e) => mapearEvento(e, nomes)).reverse();
  return { events, runs, nomes };
}

export function mapearRun(r: Linha, nomes: ContextoDeNomes): RunItem {
  const agentId = texto(r.agent_id);
  const projectId = texto(r.project_id);
  const taskId = texto(r.task_id);
  const tarefa = taskId ? nomes.tarefas[taskId] : undefined;
  const projectSlug = projectId ? nomes.projetos[projectId] : tarefa?.projectId ? nomes.projetos[tarefa.projectId] : undefined;
  return {
    id: textoOu(r.id, ''),
    agent_id: agentId ?? undefined,
    agent_slug: agentId ? nomes.agentes[agentId] : undefined,
    project_slug: projectSlug,
    task_title: tarefa?.titulo || undefined,
    tool: textoOu(r.tool, ''),
    branch: texto(r.branch) ?? undefined,
    state: escolher(r.state, ESTADOS, 'started'),
    summary: texto(r.summary) ?? undefined,
    progress: tarefa?.progress,
    current_step: texto(r.summary) ?? undefined,
    started_at: textoOu(r.started_at, ''),
    last_event_at: texto(r.last_event_at) ?? undefined,
    ended_at: texto(r.ended_at),
  };
}

export function mapearEvento(e: Linha, nomes: ContextoDeNomes): PainelEvent {
  const runId = texto(e.run_id);
  const taskId = texto(e.task_id);
  const daExecucao = runId ? nomes.execucoes[runId] : undefined;
  const tarefa = taskId ? nomes.tarefas[taskId] : undefined;
  const agente = daExecucao?.agentSlug ?? undefined;
  const projeto =
    daExecucao?.projectSlug ?? (tarefa?.projectId ? nomes.projetos[tarefa.projectId] : undefined) ?? (texto(e.project_id) ? nomes.projetos[texto(e.project_id)!] : undefined);
  const seq = numero(e.seq) ?? 0;
  return {
    id: textoOu(e.id, `evt-${seq}`),
    seq,
    occurred_at: textoOu(e.occurred_at, ''),
    reporter: { agent: agente ?? 'desconhecido' },
    agent: agente,
    project: projeto,
    task_id: taskId ?? undefined,
    run_id: runId ?? undefined,
    type: textoOu(e.type, 'note') as PainelEvent['type'],
    severity: escolher(e.severity, SEVERIDADES, 'info'),
    summary: textoOu(e.summary, ''),
    data: ehLinha(e.data) ? e.data : {},
  };
}

/** Acrescenta evento novo do fluxo (sem repetir seq) e atualiza a execução citada. */
export function aplicarEventoNasExecucoes(estado: ResultadoDeExecucoes, ev: StreamEventPayload): ResultadoDeExecucoes {
  const d = ehLinha(ev.data) ? ev.data : null;
  if (!d) return estado;

  if (ev.type === 'event') {
    const seq = numero(d.seq);
    if (seq !== null && estado.events.some((e) => e.seq === seq)) return estado;
    const novo = mapearEvento(d, estado.nomes);
    return { ...estado, events: [novo, ...estado.events].slice(0, LIMITE_DE_EVENTOS) };
  }

  if (ev.type === 'run') {
    const id = texto(d.id);
    if (!id) return estado;
    const existente = estado.runs.find((r) => r.id === id);
    const item = mapearRun({ ...d, started_at: existente?.started_at ?? d.started_at ?? d.last_event_at }, estado.nomes);
    const encerrada = !execucaoAtiva({ state: d.state, ended_at: d.ended_at });
    const mesclado: RunItem = existente
      ? {
          ...existente,
          state: item.state,
          summary: item.summary ?? existente.summary,
          current_step: item.current_step ?? existente.current_step,
          last_event_at: item.last_event_at ?? existente.last_event_at,
          ended_at: encerrada ? (existente.ended_at ?? item.last_event_at ?? null) : null,
        }
      : { ...item, ended_at: encerrada ? (item.last_event_at ?? null) : null };
    return {
      ...estado,
      runs: existente ? estado.runs.map((r) => (r.id === id ? mesclado : r)) : [mesclado, ...estado.runs],
      nomes: {
        ...estado.nomes,
        execucoes: { ...estado.nomes.execucoes, [id]: { agentSlug: mesclado.agent_slug ?? null, projectSlug: mesclado.project_slug ?? null } },
      },
    };
  }

  return estado;
}
