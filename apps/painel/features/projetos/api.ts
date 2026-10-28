// Projetos e demandas: busca (GET projects, GET demands, GET tasks), mapeamento e agregados.
// A API não devolve saúde nem progresso do projeto: calculamos a partir das tarefas que ela devolve.

import type { StreamEventPayload } from '../../lib/api-client';
import { buscarLinhas, buscarOpcional } from '../../lib/api-dados';
import { type Linha, escolher, numeroOu, numero, ehLinha, texto, textoOu } from '../../lib/valores';
import type { Demand, DemandStatus, Project, ProjectHealth, ProjectKind, ProjectStatus } from './types';

export interface TarefaResumo {
  id: string;
  project_id: string;
  demand_id: string | null;
  status: string;
  progress: number;
}

export interface ResultadoDeProjetos {
  projects: Project[];
  demands: Demand[];
  tasks: TarefaResumo[];
}

export async function buscarProjetos(signal?: AbortSignal): Promise<ResultadoDeProjetos> {
  const [projects, demands, tasks] = await Promise.all([
    buscarLinhas('projects', signal),
    buscarLinhas('demands', signal),
    buscarOpcional('tasks', signal),
  ]);
  return mapearProjetos({ projects, demands, tasks });
}

export function mapearProjetos(d: { projects: Linha[]; demands: Linha[]; tasks: Linha[] }): ResultadoDeProjetos {
  return {
    projects: d.projects.map(
      (p): Project => ({
        id: textoOu(p.id, ''),
        slug: textoOu(p.slug, ''),
        name: textoOu(p.name, textoOu(p.slug, '(sem nome)')),
        kind: escolher<ProjectKind>(p.kind, ['internal', 'product', 'client'], 'internal'),
        status: escolher<ProjectStatus>(p.status, ['active', 'paused', 'archived'], 'active'),
        summary: texto(p.summary),
        repo_url: texto(p.repo_url),
        drive_folder_id: texto(p.drive_folder_id),
        created_at: textoOu(p.created_at, ''),
        updated_at: textoOu(p.updated_at, ''),
      }),
    ),
    demands: d.demands.map(
      (m): Demand => ({
        id: textoOu(m.id, ''),
        project_id: textoOu(m.project_id, ''),
        title: textoOu(m.title, '(sem título)'),
        concept: textoOu(m.concept, 'sem conceito'),
        description_md: texto(m.description_md),
        status: escolher<DemandStatus>(m.status, ['open', 'in_progress', 'blocked', 'done', 'canceled'], 'open'),
        priority: numeroOu(m.priority, 3),
        created_by: texto(m.created_by),
        created_at: textoOu(m.created_at, ''),
        updated_at: textoOu(m.updated_at, ''),
      }),
    ),
    tasks: d.tasks.map((t) => ({
      id: textoOu(t.id, ''),
      project_id: textoOu(t.project_id, ''),
      demand_id: texto(t.demand_id),
      status: textoOu(t.status, 'backlog'),
      progress: numeroOu(t.progress, 0),
    })),
  };
}

/** Saúde, progresso e contagens de cada projeto/demanda, calculados das tarefas reais. */
export function calcularAgregados(
  projects: Project[],
  demands: Demand[],
  tasks: TarefaResumo[],
): { projects: Project[]; demands: Demand[] } {
  const demandasPorProjeto = new Map<string, Demand[]>();
  for (const d of demands) {
    const l = demandasPorProjeto.get(d.project_id) ?? [];
    l.push(d);
    demandasPorProjeto.set(d.project_id, l);
  }
  const tarefasPorProjeto = new Map<string, TarefaResumo[]>();
  const tarefasPorDemanda = new Map<string, TarefaResumo[]>();
  for (const t of tasks) {
    const lp = tarefasPorProjeto.get(t.project_id) ?? [];
    lp.push(t);
    tarefasPorProjeto.set(t.project_id, lp);
    if (t.demand_id) {
      const ld = tarefasPorDemanda.get(t.demand_id) ?? [];
      ld.push(t);
      tarefasPorDemanda.set(t.demand_id, ld);
    }
  }

  return {
    demands: demands.map((d) => {
      const ts = tarefasPorDemanda.get(d.id) ?? [];
      return { ...d, total_tasks: ts.length, completed_tasks: ts.filter((t) => t.status === 'done').length };
    }),
    projects: projects.map((p) => {
      const ts = (tarefasPorProjeto.get(p.id) ?? []).filter((t) => t.status !== 'canceled');
      const dm = demandasPorProjeto.get(p.id) ?? [];
      const progresso = ts.length === 0 ? 0 : Math.round(ts.reduce((s, t) => s + (t.status === 'done' ? 100 : t.progress), 0) / ts.length);
      const bloqueadas = ts.filter((t) => t.status === 'blocked').length;
      const falhas = ts.filter((t) => t.status === 'failed').length;
      const saude: ProjectHealth = falhas > 0 ? 'critical' : bloqueadas > 0 ? 'warning' : 'healthy';
      return {
        ...p,
        health: saude,
        progress: progresso,
        total_demands: dm.length,
        completed_demands: dm.filter((x) => x.status === 'done').length,
        blocked_tasks_count: bloqueadas,
      };
    }),
  };
}

/** Evento `task` do fluxo atualiza a tarefa resumida. Devolve null quando o evento não muda nada; `desconhecida` pede nova busca. */
export function aplicarEventoNasTarefasResumo(
  tasks: TarefaResumo[],
  ev: StreamEventPayload,
): { tasks: TarefaResumo[]; desconhecida: boolean } | null {
  if (ev.type !== 'task' || !ehLinha(ev.data)) return null;
  const id = texto(ev.data.id);
  if (!id) return null;
  if (!tasks.some((t) => t.id === id)) return { tasks, desconhecida: true };
  return {
    desconhecida: false,
    tasks: tasks.map((t) =>
      t.id === id
        ? { ...t, status: texto(ev.data && (ev.data as Linha).status) ?? t.status, progress: numero((ev.data as Linha).progress) ?? t.progress }
        : t,
    ),
  };
}
