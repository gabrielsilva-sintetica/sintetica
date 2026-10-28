// Tipos da Feature de Chat do Painel A2A
// Conforme Contratos 04 (packet), 06 (rotas/SSE), 07 (camadas/roteamento) e docs/integracoes/agente.md

export type AgentLayer = 'scout' | 'worker' | 'manager';

export type AgentToolClass = 'read' | 'internal_write' | 'confirm';

export type AgentTarget = 'grok' | 'claude_code' | 'cursor' | 'antigravity' | 'colab';

export interface LayerEvent {
  layer: AgentLayer;
  model: string;
  effort: string;
  delegated?: boolean;
}

export interface ToolCallItem {
  toolUseId: string;
  name: string;
  toolClass: AgentToolClass;
  summary: string;
  status: 'running' | 'completed' | 'failed' | 'flagged';
  resultSummary?: string;
  durationMs?: number;
  startedAt: number;
  flagged?: boolean;
  args?: Record<string, unknown>;
}

export interface ConfirmationRequest {
  actionId: string;
  tool: string;
  summary: string;
  expiresAt: string;
  createdAt: string;
  costEstimateUsd?: number;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  targetAgent?: AgentTarget;
}

export interface UsageMetrics {
  layer: AgentLayer;
  model: string;
  inputTokens: number;
  outputTokens: number;
  cacheCreationInputTokens: number;
  cacheReadInputTokens: number;
  costUsd: number;
  threadSpentUsd: number;
  ceilingUsd: number;
  warn?: 'near_ceiling';
}

export interface AcceptanceItem {
  id: string;
  check: string;
  verify: 'command' | 'manual' | 'file_exists' | 'grep';
  command?: string;
  expected?: string;
  passed?: boolean;
}

export interface PacketPreview {
  schema: 'a2a.packet.v1';
  code: string;
  project: string;
  title: string;
  status: 'draft' | 'dispatched' | 'completed' | 'failed';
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
  acceptance: AcceptanceItem[];
  budget_hint: {
    layer: 'scout' | 'worker' | 'manager';
    max_minutes?: number;
    max_usd?: number;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  layer?: AgentLayer;
  status?: 'sending' | 'streaming' | 'done' | 'error';
  error?: string;
  toolCalls?: ToolCallItem[];
  confirmation?: ConfirmationRequest;
  packet?: PacketPreview;
}

export interface ChatThread {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  spentUsd: number;
  status: 'active' | 'awaiting_confirmation' | 'completed';
}

export interface RoutingNodeState {
  id: AgentTarget | 'painel';
  label: string;
  role: string;
  active: boolean;
  pulseCount: number;
  lastAction?: string;
}
