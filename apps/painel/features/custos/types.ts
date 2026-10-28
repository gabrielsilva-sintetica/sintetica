// Tipos para o módulo de Custos e Uso de LLM no Painel A2A
// Baseado no Contrato 01 (tabela painel.llm_usage) e Contrato 06

export type ModelLayer = 'scout' | 'worker' | 'manager';

export interface DailyCostPoint {
  date: string;
  cost_usd: number;
  cost_brl: number;
  input_tokens: number;
  output_tokens: number;
  cache_write_tokens: number;
  cache_read_tokens: number;
  cache_percentage: number;
}

export interface LayerCostBreakdown {
  layer: ModelLayer;
  label: string;
  model: string;
  cost_usd: number;
  cost_brl: number;
  percentage: number;
  requests_count: number;
}

export interface ModelCostBreakdown {
  model: string;
  layer: ModelLayer;
  cost_usd: number;
  cost_brl: number;
  tokens_total: number;
  percentage: number;
}

export interface CostDashboardData {
  currency: 'BRL' | 'USD';
  usd_to_brl_rate: number;
  month_total_brl: number;
  month_budget_limit_brl: number;
  month_consumed_percentage: number;
  today_total_brl: number;
  today_conversation_ceiling_brl: number;
  overall_cache_read_percentage: number;
  estimated_cache_savings_brl: number;
  by_layer: LayerCostBreakdown[];
  by_model: ModelCostBreakdown[];
  daily_series: DailyCostPoint[];
}
