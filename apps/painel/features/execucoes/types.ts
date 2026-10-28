// Tipos do domínio de Execuções e Eventos (Contrato 02_evento.schema.json)

export type EventType =
  | 'run_started'
  | 'progress'
  | 'run_ended'
  | 'error'
  | 'blocked'
  | 'account_limit_reached'
  | 'account_switched'
  | 'commit_made'
  | 'continuity_saved'
  | 'audit_finding'
  | 'packet_claimed'
  | 'packet_completed'
  | 'packet_failed'
  | 'cursor_run'
  | 'colab_job'
  | 'command_ack'
  | 'note';

export type EventSeverity = 'info' | 'warning' | 'error' | 'critical';

export interface ProgressData {
  state: 'working' | 'waiting' | 'blocked' | 'idle' | 'limit_reached' | 'error';
  tool: string;
  account?: string;
  branch?: string;
  worktree?: string;
  percent?: number | null;
  current_step: string;
  done?: string[];
  next?: string[];
  files_touched?: string[];
  tests?: {
    passed?: number;
    failed?: number;
    not_run?: boolean;
  };
  blockers?: string[];
  audit?: {
    verdict: 'ok' | 'attention' | 'fail';
    notes?: string[];
  };
  evidence?: string[];
}

export interface PainelEvent {
  id: string;
  seq: number;
  occurred_at: string;
  reporter: {
    agent: string;
    host?: string;
  };
  agent?: string;
  project?: string;
  task_id?: string;
  run_id?: string;
  type: EventType;
  severity: EventSeverity;
  summary: string;
  data: ProgressData | Record<string, any>;
}

export interface RunItem {
  id: string;
  agent_id?: string;
  agent_slug?: string;
  project_slug?: string;
  task_title?: string;
  tool: string;
  branch?: string;
  state: 'started' | 'working' | 'waiting' | 'blocked' | 'limit_reached' | 'error' | 'finished';
  summary?: string;
  progress?: number;
  current_step?: string;
  started_at: string;
  last_event_at?: string;
  ended_at?: string | null;
}
