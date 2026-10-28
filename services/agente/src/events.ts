// Eventos SSE do chat (contratos 06 e 07). Nomes e campos em inglês snake_case; textos em PT-BR.
// Nenhum evento carrega segredo, cabeçalho ou conteúdo bruto de ferramenta: só resumos.
import type { LayerName } from "./camadas.ts";

export type ToolClass = "read" | "internal_write" | "confirm";

export type SseEvent =
  | { event: "text_delta"; data: { text: string } }
  | { event: "tool_call"; data: { tool_use_id: string; name: string; class: ToolClass; summary: string } }
  | { event: "tool_result"; data: { tool_use_id: string; name: string; ok: boolean; summary: string; flagged?: boolean } }
  | { event: "confirmation_request"; data: { action_id: string; tool: string; summary: string; expires_at: string | null } }
  | { event: "layer"; data: { layer: LayerName; model: string; effort: string; delegated: boolean } }
  | { event: "usage"; data: UsoEvento }
  | { event: "done"; data: DoneEvento }
  | { event: "error"; data: { code: ErroCodigo; message: string } };

export interface UsoEvento {
  layer: LayerName;
  model: string;
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens: number;
  cache_read_input_tokens: number;
  cost_usd: number;
  thread_spent_usd: number;
  ceiling_usd: number;
  warn?: "near_ceiling";
}

export type DoneMotivo =
  | "end_turn"
  | "awaiting_confirmation"
  | "tool_limit"
  | "cost_ceiling"
  | "max_tokens"
  | "refusal"
  | "error";

export interface DoneEvento {
  stop_reason: DoneMotivo;
  turn_cost_usd: number;
  thread_spent_usd: number;
  tool_rounds: number;
}

export type ErroCodigo =
  | "cost_ceiling"
  | "rate_limited"
  | "upstream_auth"
  | "upstream_failed"
  | "refusal"
  | "max_tokens"
  | "unknown_action"
  | "thread_busy"
  | "validation_failed"
  | "internal";

export type Emit = (ev: SseEvent) => void;

/** Serializa um evento no formato SSE (`event:` + `data:` em JSON, linha em branco no fim). */
export function formatarSse(ev: SseEvent, id?: number): string {
  const idLinha = id === undefined ? "" : `id: ${id}\n`;
  return `${idLinha}event: ${ev.event}\ndata: ${JSON.stringify(ev.data)}\n\n`;
}
