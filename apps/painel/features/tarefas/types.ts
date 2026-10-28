// Tipos do domínio de Tarefas e Pacotes de Tarefa (Contratos 01, 02 e 04)

export type TaskStatus =
  | 'backlog'
  | 'ready'
  | 'running'
  | 'blocked'
  | 'review'
  | 'done'
  | 'failed'
  | 'canceled';

export type TaskSource = 'chat' | 'manual' | 'packet' | 'system';

export interface AcceptanceItem {
  id: string;
  text: string;
  done?: boolean;
}

export interface Task {
  id: string;
  project_id: string;
  project_slug: string;
  demand_id: string | null;
  parent_id: string | null;
  title: string;
  description_md: string | null;
  status: TaskStatus;
  priority: number; // 1 a 5 (1 = mais alta)
  assignee_agent_slug: string | null;
  branch: string | null;
  ref_commit: string | null;
  acceptance: AcceptanceItem[];
  budget_hint?: Record<string, unknown>;
  tags: string[];
  source: TaskSource | null; // a lista da API não traz a origem
  progress: number; // 0 a 100
  created_at: string;
  updated_at: string;
  started_at: string | null;
  completed_at: string | null;
  packet_code?: string | null;
  active_run_id?: string | null;
  current_step?: string | null;
}

export interface TaskPacket {
  id: string;
  code: string; // ex.: PKT-20261028-001
  task_id: string;
  status: 'draft' | 'dispatched' | 'claimed' | 'completed' | 'failed' | 'canceled';
  assignee_agent_slug: string | null;
  summary: string;
  body: Record<string, unknown>;
  evidence?: Record<string, unknown>;
  created_at: string;
  dispatched_at: string | null;
  completed_at: string | null;
}

export type TaskFilterPreset = 'all' | 'running' | 'blocked' | 'high_priority';
export type TaskViewMode = 'kanban' | 'list' | 'timeline';
