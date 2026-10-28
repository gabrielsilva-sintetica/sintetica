// Tipos para o módulo de Continuidade no Painel A2A
// Baseado no Contrato 05 (05_continuidade.schema.json) e Contrato 04 (04_task_packet.schema.json)

export type ContinuityKind = 'session_md' | 'execution_md' | 'ritual' | 'log' | 'colab_log' | 'report';

export interface ContinuityStructured {
  summary: string;
  done?: string[];
  in_progress?: string[];
  not_done?: string[];
  next_act: string;
  decisions?: string[];
  risks?: string[];
  key_files?: string[];
  git_state?: string;
}

export interface ContinuityDoc {
  id: string;
  project_id?: string;
  /** só conhecido quando o projeto do documento pôde ser resolvido (detalhe + /projects) */
  project_slug?: string;
  repo: string;
  path: string;
  kind: ContinuityKind;
  commit_sha?: string;
  content_hash: string;
  saved_by?: string; // a API de documentos ainda não devolve quem salvou
  authored_by?: string;
  content_md?: string;
  structured: ContinuityStructured;
  created_at: string;
  version?: number;
  /** id do documento anterior do mesmo repo+path (outro content_hash) */
  previous_id?: string;
  previous_version_md?: string;
}

export interface TaskPacketAcceptanceItem {
  id: string;
  check: string;
  verify: 'command' | 'manual' | 'file_exists' | 'grep';
  command?: string;
  expected?: string;
}

export interface TaskPacketPayload {
  schema: 'a2a.packet.v1';
  code: string;
  project: string;
  title: string;
  assignee: {
    tool: 'claude_code' | 'antigravity' | 'gpt' | 'cursor_cloud' | 'colab';
    preferred_account?: string;
    reason?: string;
  };
  repo: string;
  branch: string;
  ref_commit: string;
  objective_md: string;
  read: string[];
  touch: string[];
  do_not_touch: string[];
  invariants: string[];
  acceptance: TaskPacketAcceptanceItem[];
  budget_hint: {
    layer: 'scout' | 'worker' | 'manager';
    max_minutes?: number;
    max_usd?: number;
  };
  delegation?: {
    may_delegate_to?: Array<'cursor_cloud' | 'colab'>;
    report_every_minutes?: number;
  };
  rituals?: {
    execution_md_path?: string;
    close_with_git_state?: boolean;
  };
  depends_on?: string[];
  body_human_md?: string;
}
