// Tipos para o módulo de Conexões e MCPs no Painel A2A
// Baseado no Contrato 01 (tabela painel.connections) e Contrato 06 (GET /connections, POST /connections/{slug}/check)

export type ConnectionKind = 'api' | 'mcp' | 'cli' | 'webhook';
export type ConnectionStatus = 'ok' | 'degraded' | 'down' | 'unknown';

/** Resultado da última verificação, como a API devolve (jsonb). Campos conhecidos vêm tipados; o resto fica em `raw`. */
export interface ConnectionCheckResult {
  status_code?: number;
  latency_ms?: number;
  message?: string;
  checked_by?: string;
  timestamp?: string;
  raw: Record<string, unknown>;
}

export interface ConnectionRecord {
  id: string;
  slug: string;
  kind: ConnectionKind;
  name: string;
  base_url?: string;
  doc_path?: string;
  secret_name?: string;
  /** só preenchido quando a API informa se o segredo existe no cofre */
  has_vault_secret?: boolean;
  status: ConnectionStatus;
  last_check_at?: string;
  last_check_result?: ConnectionCheckResult;
  notes?: string;
  /** vencimento da chave (ISO ou só a data); ausente = sem expiração */
  expires_at?: string;
}
