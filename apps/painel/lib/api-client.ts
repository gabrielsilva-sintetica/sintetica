// Tipos de visão do centro de comando e do fluxo ao vivo.
// A busca de dados fica nos hooks de features/<tela>/ (via lib/http.ts); aqui só ficam os formatos.

export interface AgentRecord {
  slug: string;
  kind: 'claude_code' | 'antigravity' | 'grok_bot' | 'cursor' | 'colab';
  roleName: string;
  host: string;
  status: 'idle' | 'running' | 'offline' | 'error';
  lastSeenAt: string;
  activeRunId?: string;
  activeAccount?: string;
  progressPercent?: number;
}

export interface RunRecord {
  id: string;
  agentSlug: string;
  taskTitle: string;
  status: 'running' | 'completed' | 'failed' | 'paused';
  startedAt: string;
  progress: number;
  model: string;
  currentStep: string;
}

export interface PendingActionRecord {
  id: string;
  agentSlug: string;
  action: string;
  description: string;
  riskLevel: 'baixo' | 'médio' | 'crítico';
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface DailyUsageSummary {
  date: string;
  totalCostBrl: number;
  tokensTotal: number;
  tokensCached: number;
  costCeilingBrl: number;
  cacheSavingsBrl: number;
}

export interface StreamEventPayload {
  seq: number;
  type: 'event' | 'run' | 'task' | 'agent' | 'command' | 'pending_action' | 'client' | 'agent_message' | 'notice' | 'ping';
  source: string;
  summary: string;
  timestamp: string;
  status?: 'ok' | 'danger' | 'accent' | 'idle';
  data?: unknown;
}

import { apiRequest } from './http';

export const apiClient = {
  getAgents: () => apiRequest<AgentRecord[]>('agents'),
  getRuns: () => apiRequest<RunRecord[]>('runs'),
  getPendingActions: () => apiRequest<PendingActionRecord[]>('commands/pending'),
  getDailyUsage: () => apiRequest<DailyUsageSummary>('usage'),
  confirmAction: (id: string, isConfirm: boolean) =>
    apiRequest<{ ok: boolean }>(`commands/${id}/${isConfirm ? 'confirm' : 'cancel'}`, {
      method: 'POST',
      aceitarCorpoQueNaoEJson: true,
    }),
};

