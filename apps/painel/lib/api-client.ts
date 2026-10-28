// Camada de dados do painel — Cliente tipado BFF
// NOTA: Os tipos abaixo estão marcados para: // substituir no merge com @painel/contracts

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
  type: 'event' | 'run' | 'task' | 'agent' | 'command' | 'pending_action' | 'ping';
  source: string;
  summary: string;
  timestamp: string;
  status?: 'ok' | 'danger' | 'accent' | 'idle';
  data?: unknown;
}

export class PainelApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = '/api') {
    this.baseUrl = baseUrl;
  }

  async getAgents(): Promise<AgentRecord[]> {
    const res = await fetch(`${this.baseUrl}/agents`);
    if (!res.ok) throw new Error('Falha ao obter agentes');
    return res.json();
  }

  async getRuns(): Promise<RunRecord[]> {
    const res = await fetch(`${this.baseUrl}/runs`);
    if (!res.ok) throw new Error('Falha ao obter execuções');
    return res.json();
  }

  async getPendingActions(): Promise<PendingActionRecord[]> {
    const res = await fetch(`${this.baseUrl}/commands/pending`);
    if (!res.ok) throw new Error('Falha ao obter ações pendentes');
    return res.json();
  }

  async confirmAction(id: string, approve: boolean, reason?: string): Promise<{ ok: boolean }> {
    const res = await fetch(`${this.baseUrl}/commands/${id}/${approve ? 'confirm' : 'cancel'}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    if (!res.ok) throw new Error('Falha ao atualizar ação pendente');
    return res.json();
  }

  async getDailyUsage(): Promise<DailyUsageSummary> {
    const res = await fetch(`${this.baseUrl}/usage`);
    if (!res.ok) throw new Error('Falha ao obter dados de uso e custos');
    return res.json();
  }
}

export const apiClient = new PainelApiClient();
