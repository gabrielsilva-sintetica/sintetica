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

/** Resultado de `approve`/`reject` que a API devolve no evento `action` (status da `pending_action`). */
export type ConfirmationStatus = 'pending' | 'approved' | 'rejected' | 'expired' | 'failed';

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
  status: ConfirmationStatus;
  targetAgent?: AgentTarget;
  /** Frase do resultado da decisão (vem do servidor: comando criado, motivo da falha...). */
  detail?: string;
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
  /** Projeto da conversa (slug), quando a conversa é sobre um projeto: vira pasta na lista e contexto para o Vega. */
  project?: string;
  title: string;
  /** Descrição de execução (R12): o Vega preenche com renomear_conversa. */
  description?: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  /** Só existe depois que a conversa foi aberta (a lista da API não traz o gasto). */
  spentUsd?: number;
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

/** Estado do grafo de roteamento alimentado pelos eventos do turno. */
export interface Roteamento {
  ativo: AgentTarget | null;
  ultimo: AgentTarget | null;
  despachando: boolean;
}

/** O que o painel "Trabalho dos agentes" mostra: camada, ferramentas e roteamento do turno corrente. */
export interface Atividade {
  layer: AgentLayer;
  model: string;
  effort: string;
  delegated: boolean;
  pensando: boolean;
  tools: ToolCallItem[];
  roteamento: Roteamento;
}

export interface AvisoDoChat {
  tipo: 'info' | 'erro';
  texto: string;
  tentarDeNovo?: () => void;
}

export interface Carga {
  estado: 'carregando' | 'pronto' | 'erro';
  erro: string | null;
}
