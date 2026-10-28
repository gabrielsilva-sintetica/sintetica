// Tipos do domínio de Agentes e Contas de IA (Contratos 01, 02 e 06)

export type AgentKind =
  | 'grok_bot'
  | 'claude_code'
  | 'antigravity'
  | 'gpt'
  | 'cursor_cloud'
  | 'colab'
  | 'sim_studio'
  | 'panel_agent';

export type AgentStatus = 'online' | 'idle' | 'busy' | 'offline' | 'error';
export type AuditVerdict = 'ok' | 'attention' | 'fail';

export interface Agent {
  id: string;
  slug: string;
  kind: AgentKind;
  display_name: string;
  host: string | null;
  status: AgentStatus;
  last_seen_at: string | null;
  capabilities: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  // Campos dinâmicos agregados
  active_run_id?: string | null;
  active_account?: string | null;
  progress_percent?: number | null;
  current_step?: string | null;
  audit_verdict?: AuditVerdict;
  audit_notes?: string[];
}

export type AiProvider = 'claude' | 'antigravity' | 'gpt' | 'cursor' | 'grok' | 'colab';
export type AiAccountState = 'active' | 'limit_reached' | 'disabled';

export interface AiAccount {
  id: string;
  provider: AiProvider;
  label: string; // ex.: claude-max-1, nunca credencial
  tier: string | null;
  state: AiAccountState;
  limit_resets_at: string | null;
  failover_order: number;
  notes: string | null;
  updated_at: string;
}
