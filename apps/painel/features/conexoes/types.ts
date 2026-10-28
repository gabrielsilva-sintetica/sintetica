// Tipos para o módulo de Conexões e MCPs no Painel A2A
// Baseado no Contrato 01 (tabela painel.connections) e Contrato 06

export type ConnectionKind = 'api' | 'mcp' | 'cli' | 'webhook';
export type ConnectionStatus = 'ok' | 'degraded' | 'down' | 'unknown';

export interface ConnectionCheckResult {
  status_code?: number;
  latency_ms?: number;
  message?: string;
  checked_by?: string;
  timestamp: string;
}

export interface ConnectionHistoryEntry {
  id: string;
  timestamp: string;
  status: ConnectionStatus;
  latency_ms: number;
  message?: string;
}

export interface ConnectionRecord {
  id: string;
  slug: string;
  kind: ConnectionKind;
  name: string;
  base_url?: string;
  doc_path: string;
  secret_name?: string;
  has_vault_secret: boolean; // NUNCA o valor do segredo! Apenas se existe no cofre
  status: ConnectionStatus;
  last_check_at?: string;
  last_check_result?: ConnectionCheckResult;
  notes?: string;
  history?: ConnectionHistoryEntry[];
}
