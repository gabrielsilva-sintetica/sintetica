// Tipos para o módulo de Custos e Uso de LLM no Painel A2A
// Baseado no Contrato 01 (tabela painel.llm_usage) e Contrato 06 (GET /usage?from=&to=&group=layer|model|day).
// Os valores vêm em USD, como a API grava; a tela não converte para outra moeda.

export type ModelLayer = 'scout' | 'worker' | 'manager';
export type UsageGroupBy = 'day' | 'layer' | 'model';

export interface UsageTotals {
  cost_usd: number;
  input_tokens: number;
  output_tokens: number;
  cache_write_tokens: number;
  cache_read_tokens: number;
  calls: number;
}

export interface UsageGroup extends UsageTotals {
  /** dia (AAAA-MM-DD), camada ou modelo, conforme o agrupamento */
  key: string;
}

/** Resposta de GET /usage?group=...; `groups` ausente = a API devolveu só o total. */
export interface UsageResponse {
  from: string | null;
  to: string | null;
  group: UsageGroupBy | null;
  total: UsageTotals;
  groups: UsageGroup[] | null;
}

export interface CostDashboardData {
  periodo: { from: string; to: string; dias: number };
  total: UsageTotals;
  /** consumo do dia de hoje (America/Sao_Paulo); zeros quando não houve chamada */
  hoje: UsageTotals;
  by_day: UsageGroup[];
  by_layer: UsageGroup[];
  by_model: UsageGroup[];
  /** quais agrupamentos a API entregou (false = a API só devolveu o total) */
  agrupamentos: Record<UsageGroupBy, boolean>;
}
