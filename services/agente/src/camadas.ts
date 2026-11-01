// Camadas de modelos (contrato 07, seção 2) e cálculo de custo. Derivado do protótipo a2a/api-claude/camadas.mjs.
// Regras dos modelos novos: sem temperature/top_p, sem tool_choice forçado, sem orçamento de pensamento (effort no lugar).
import type Anthropic from "@anthropic-ai/sdk";
import { PAPEIS } from "./papeis.ts";

/**
 * Camadas (pedido do Gabriel, 2026-11-01: "até o modelo Sonnet é demais para as tarefas cotidianas, para tudo que é
 * reenvio de tarefas, conexões do VEGA, 90% de tudo, pode deixar o Haiku ... todos eles com baixo nível de esforço (o
 * esforço mínimo possível)"): o Vega conversa no Haiku 5.5, e o Haiku também lê e redige; o Opus 5.5 fica para o que é
 * difícil de verdade (estrategista, chamado pelo Vega). O Distilla (estratégia de alto nível de front) roda no Sonnet 5.5 em
 * esforço alto ("Distilla no Sonnet também, Sonnet alto", 01/11). As outras camadas em esforço mínimo (`low`). `estrategista` e `distilla` gravam no banco como `manager` (o modelo e o `purpose` dizem qual foi).
 */
export type LayerName = "scout" | "worker" | "manager" | "estrategista" | "distilla";
/** Camadas que o banco aceita em `llm_usage.layer`. */
export type CamadaNoBanco = "scout" | "worker" | "manager";
export type Effort = "low" | "medium" | "high" | "xhigh" | "max";
export type Mode = "chat" | "plan";

export interface LayerSpec {
  readonly name: LayerName;
  readonly model: string;
  /** Esforço padrão da camada. */
  readonly effort: Effort;
  readonly maxTokens: number;
}

export const LAYERS: Readonly<Record<LayerName, LayerSpec>> = {
  scout: { name: "scout", model: "claude-haiku-5-5", effort: "low", maxTokens: 4000 },
  // Documentos, propostas, textos, leituras e envios: Haiku com folga para um documento inteiro.
  worker: { name: "worker", model: "claude-haiku-5-5", effort: "low", maxTokens: 16000 },
  // O Vega: Haiku em esforço mínimo (reenvio de tarefas, conexões, conversa do dia a dia). O pensamento conta no max_tokens.
  manager: { name: "manager", model: "claude-haiku-5-5", effort: "low", maxTokens: 32000 },
  estrategista: { name: "estrategista", model: "claude-opus-5-5", effort: "low", maxTokens: 16000 },
  // Distilla: Sonnet em esforço alto (pedido do Gabriel, 01/11: "Distilla no Sonnet também, Sonnet alto")
  distilla: { name: "distilla", model: "claude-sonnet-5-5", effort: "high", maxTokens: 16000 },
};

export function camadaNoBanco(c: LayerName): CamadaNoBanco {
  return c === "estrategista" || c === "distilla" ? "manager" : c;
}

/** Esforço do manager: mínimo em conversa e em plano (pedido do Gabriel, 2026-11-01); o que é difícil vai ao estrategista.
 *  A pessoa pode subir o esforço de uma mensagem pelas opções do chat. O esforço não mexe no cache da BASE (medido em 2026-10-30). */
export function esforcoDoManager(_mode: Mode): Effort {
  return "low";
}

// Preços em US$ por 1 milhão de tokens (referência de 2026-10-06; conferir no Console).
interface Precos {
  entrada: number;
  saida: number;
  escrita5m: number;
  escrita1h: number;
  leitura: number;
}
const PRECOS: Record<string, Precos> = {
  "claude-opus-5-5": { entrada: 4, saida: 20, escrita5m: 5, escrita1h: 8, leitura: 0.2 },
  "claude-sonnet-5-5": { entrada: 2, saida: 10, escrita5m: 2.5, escrita1h: 4, leitura: 0.2 },
  "claude-haiku-5-5": { entrada: 0.1, saida: 0.5, escrita5m: 0.125, escrita1h: 0.2, leitura: 0.01 },
};
// Haiku 5.5 cobra mais quando o prompt passa de 100 mil tokens.
const PRECOS_HAIKU_LONGO: Precos = { entrada: 0.5, saida: 2.5, escrita5m: 0.625, escrita1h: 1, leitura: 0.05 };
const LIMITE_PROMPT_LONGO = 100_000;

export function precosDoModelo(model: string, tokensDePrompt: number): Precos {
  if (model === "claude-haiku-5-5" && tokensDePrompt > LIMITE_PROMPT_LONGO) return PRECOS_HAIKU_LONGO;
  const p = PRECOS[model];
  if (!p) throw new Error(`Modelo sem tabela de preço: ${model}`);
  return p;
}

export interface UsoNormalizado {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens: number;
  cache_read_input_tokens: number;
}

export function normalizarUso(u: Anthropic.Usage): UsoNormalizado {
  return {
    input_tokens: u.input_tokens ?? 0,
    output_tokens: u.output_tokens ?? 0,
    cache_creation_input_tokens: u.cache_creation_input_tokens ?? 0,
    cache_read_input_tokens: u.cache_read_input_tokens ?? 0,
  };
}

/** Custo em US$ de uma chamada. Usa a divisão por duração do cache quando a API informa; senão assume a duração configurada. */
export function custoUsd(model: string, usage: Anthropic.Usage, ttlPadrao: "5m" | "1h" = "5m"): number {
  const n = normalizarUso(usage);
  const prompt = n.input_tokens + n.cache_creation_input_tokens + n.cache_read_input_tokens;
  const p = precosDoModelo(model, prompt);
  const detalhe = usage.cache_creation;
  const escrita5m = detalhe ? detalhe.ephemeral_5m_input_tokens : ttlPadrao === "5m" ? n.cache_creation_input_tokens : 0;
  const escrita1h = detalhe ? detalhe.ephemeral_1h_input_tokens : ttlPadrao === "1h" ? n.cache_creation_input_tokens : 0;
  const total =
    n.input_tokens * p.entrada +
    escrita5m * p.escrita5m +
    escrita1h * p.escrita1h +
    n.cache_read_input_tokens * p.leitura +
    n.output_tokens * p.saida;
  return total / 1_000_000;
}

function controleDeCache(ttl: "5m" | "1h"): Anthropic.CacheControlEphemeral {
  return ttl === "1h" ? { type: "ephemeral", ttl: "1h" } : { type: "ephemeral" };
}

/**
 * TTL do cache por camada. O scout (Haiku) quase nunca relê a BASE que grava (amortização 0,3x no Console em
 * 2026-10-30): grava com 5 min, que custa 1,25x em vez de 2x. Manager e worker relêem muito: ficam no TTL configurado.
 */
export function ttlDaCamada(camada: LayerName, padrao: "5m" | "1h"): "5m" | "1h" {
  return camada === "scout" ? "5m" : padrao;
}

/** Mesmo marcador do `base-build.ts` (a BASE em camadas de cache). */
export const CORTE_DE_CACHE = "\n<<<CORTE_DE_CACHE>>>\n";

/**
 * `system` = BASE + PAPEL da camada. BASE inteira: [BASE (ponto), PAPEL (ponto)]. BASE em camadas (estável, média,
 * volátil): [estável (ponto), média (ponto), volátil, PAPEL (ponto)]: 3 pontos aqui + 1 do histórico = o máximo de 4.
 * Nada que varia entra aqui.
 */
export function blocosDeSistema(base: string, camada: Exclude<LayerName, "distilla">, ttl: "5m" | "1h"): Anthropic.TextBlockParam[] {
  return blocosComPapel(base, PAPEIS[camada], ttl);
}

/** Corta a BASE nas camadas e põe o papel no fim (usado também pelo Distilla). */
export function blocosComPapel(base: string, papel: string, ttl: "5m" | "1h"): Anthropic.TextBlockParam[] {
  const cc = controleDeCache(ttl);
  const camadas = base.split(CORTE_DE_CACHE);
  const ultima = camadas.length - 1;
  return [
    ...camadas.map((text, i): Anthropic.TextBlockParam => (camadas.length === 1 || i < ultima ? { type: "text", text, cache_control: cc } : { type: "text", text })),
    { type: "text", text: papel, cache_control: cc },
  ];
}

export { controleDeCache };
