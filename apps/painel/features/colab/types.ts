// Tipos para o módulo Google Colab no painel de operação
// Baseado no Contrato 01 (tabela painel.colab_jobs) e Contrato 06

export type ColabJobState = 'queued' | 'running' | 'succeeded' | 'failed' | 'canceled';
export type ColabRuntime = 'cpu' | 'gpu-t4' | 'gpu-a100' | 'gpu-v100' | string;

export interface ColabArtifact {
  id: string;
  name: string;
  drive_url?: string;
  size_bytes?: number;
  mime_type?: string;
}

export interface ColabJob {
  id: string;
  project_id?: string;
  project_name?: string; // resolvido por /projects; ausente se o projeto não vier
  task_id?: string;
  task_title?: string;
  requested_by_agent?: string; // a API de jobs ainda não devolve o solicitante
  session_name: string;
  runtime: ColabRuntime;
  state: ColabJobState;
  repo_log_path?: string;
  artifacts: ColabArtifact[];
  cu_used: number | null;
  started_at?: string;
  ended_at?: string;
  created_at: string;
  log_snippet?: string;
}

export interface ColabSummary {
  total_cu_used: number;
  active_jobs_count: number;
  succeeded_jobs_count: number;
  failed_jobs_count: number;
  /** a API não tem teto de CUs: fica null até existir uma configuração */
  cu_budget_monthly: number | null;
}
