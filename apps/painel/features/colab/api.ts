// Colab: GET colab/jobs (lista), GET colab/jobs/{id} (detalhe com artefatos), GET projects e GET tasks (nomes).

import { buscarLinhas, buscarOpcional, mapaDe } from '../../lib/api-dados';
import { apiRequest } from '../../lib/http';
import { type Linha, ehLinha, escolher, lista, numero, texto, textoOu } from '../../lib/valores';
import type { ColabArtifact, ColabJob, ColabJobState, ColabSummary } from './types';

const ESTADOS: readonly ColabJobState[] = ['queued', 'running', 'succeeded', 'failed', 'canceled'];

export interface ResultadoDeColab {
  jobs: ColabJob[];
  summary: ColabSummary;
}

export async function buscarColab(signal?: AbortSignal): Promise<ResultadoDeColab> {
  const [jobs, projects, tasks] = await Promise.all([
    buscarLinhas('colab/jobs', signal),
    buscarOpcional('projects', signal),
    buscarOpcional('tasks', signal),
  ]);
  return mapearColab({ jobs, projects, tasks });
}

export function mapearColab(d: { jobs: Linha[]; projects: Linha[]; tasks: Linha[] }): ResultadoDeColab {
  const projetos = mapaDe(d.projects, 'id', 'name');
  const tarefas = mapaDe(d.tasks, 'id', 'title');
  const jobs = d.jobs.map((j): ColabJob => {
    const projectId = texto(j.project_id);
    const taskId = texto(j.task_id);
    return {
      id: textoOu(j.id, ''),
      project_id: projectId ?? undefined,
      project_name: projectId ? projetos.get(projectId) : undefined,
      task_id: taskId ?? undefined,
      task_title: taskId ? tarefas.get(taskId) : undefined,
      requested_by_agent: texto(j.requested_by_agent) ?? undefined,
      session_name: textoOu(j.session_name, '(sem nome)'),
      runtime: textoOu(j.runtime, 'cpu'),
      state: escolher(j.state, ESTADOS, 'queued'),
      repo_log_path: texto(j.repo_log_path) ?? undefined,
      artifacts: mapearArtefatos(j.artifacts),
      cu_used: numero(j.cu_used),
      started_at: texto(j.started_at) ?? undefined,
      ended_at: texto(j.ended_at) ?? undefined,
      created_at: textoOu(j.created_at, ''),
    };
  });
  return { jobs, summary: resumirColab(jobs) };
}

export function resumirColab(jobs: ColabJob[]): ColabSummary {
  return {
    total_cu_used: jobs.reduce((s, j) => s + (j.cu_used ?? 0), 0),
    active_jobs_count: jobs.filter((j) => j.state === 'running' || j.state === 'queued').length,
    succeeded_jobs_count: jobs.filter((j) => j.state === 'succeeded').length,
    failed_jobs_count: jobs.filter((j) => j.state === 'failed').length,
    cu_budget_monthly: null,
  };
}

/** Artefatos podem vir como objetos ({name, drive_url|url, size_bytes}) ou como texto (id/link do Drive). */
export function mapearArtefatos(v: unknown): ColabArtifact[] {
  return lista(v).flatMap((a, i): ColabArtifact[] => {
    if (typeof a === 'string' && a) {
      return [{ id: `art-${i + 1}`, name: a, drive_url: /^https?:\/\//.test(a) ? a : undefined }];
    }
    if (ehLinha(a)) {
      const url = texto(a.drive_url) ?? texto(a.url);
      return [
        {
          id: textoOu(a.id, `art-${i + 1}`),
          name: textoOu(a.name, textoOu(a.title, url ?? `artefato ${i + 1}`)),
          drive_url: url ?? undefined,
          size_bytes: numero(a.size_bytes) ?? undefined,
          mime_type: texto(a.mime_type) ?? undefined,
        },
      ];
    }
    return [];
  });
}

export async function buscarDetalheDoJob(id: string, signal?: AbortSignal): Promise<{ artifacts: ColabArtifact[] }> {
  const r = await apiRequest<unknown>(`colab/jobs/${encodeURIComponent(id)}`, { signal });
  return { artifacts: mapearArtefatos(ehLinha(r) ? r.artifacts : undefined) };
}
