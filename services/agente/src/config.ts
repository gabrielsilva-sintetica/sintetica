// Configuração por ambiente. Só nomes de variáveis aparecem em código e docs; valores vêm do ambiente.
import { z } from "zod";

export interface Config {
  /** Conta atual da API (Distilla; e o Vega enquanto não houver a conta nova). */
  anthropicApiKey: string;
  /** Conta nova da API, só do Vega (`ANTHROPIC_API_KEY_VEGA`). Sem ela, o Vega usa a conta atual. */
  anthropicApiKeyVega?: string | undefined;
  painelApiUrl: string;
  painelInternalKey: string;
  port: number;
  /** Teto de custo por conversa, em US$. */
  costCeilingUsd: number;
  /** Teto de uma sessão de agente gerenciado (VEGA/Edwin gerenciados), em US$; vira o orçamento da sessão na Claude Platform. */
  tetoGerenciadoUsd: number;
  /** Token do GitHub com escrita no repositório da Sintetica, para montar o repositório na sessão da Distilla gerenciada. */
  githubTokenDistilla?: string | undefined;
  /** Máximo de voltas de ferramenta por mensagem do usuário (padrão 40; no máximo 60). */
  maxToolRounds: number;
  /** Duração do cache de prompt: 1 hora (padrão, com o renovador) ou 5 minutos. */
  cacheTtl: "5m" | "1h";
  baseFile: string;
  reposPermitidos: readonly string[];
  logLevel: "debug" | "info" | "warn" | "error";
  /** Memória por projeto (painel.memoria no Supabase) e embeddings do Gemini. Sem elas, as ferramentas de memória avisam. */
  supabaseUrl?: string | undefined;
  supabaseKey?: string | undefined;
  geminiApiKey?: string | undefined;
}

const esquemaEnv = z.object({
  ANTHROPIC_API_KEY: z.string().min(1, "ANTHROPIC_API_KEY ausente"),
  ANTHROPIC_API_KEY_VEGA: z.string().optional(),
  AGENTE_EXIGE_CONTA_VEGA: z.string().optional(),
  PAINEL_API_URL: z.url("PAINEL_API_URL deve ser uma URL"),
  PAINEL_INTERNAL_KEY: z.string().min(16, "PAINEL_INTERNAL_KEY ausente ou curta demais"),
  AGENTE_PORT: z.coerce.number().int().min(1).max(65535).default(8081),
  AGENTE_COST_CEILING_USD: z.coerce.number().positive().default(20),
  AGENTE_GERENCIADO_TETO_USD: z.coerce.number().positive().default(1),
  AGENTE_MAX_TOOL_ROUNDS: z.coerce.number().int().min(1).max(60).default(40),
  // 1 h por padrão (31/10): o agente da VPS subiu sem a variável, ficou em 5 min e sem renovador, e a BASE (~230 mil
  // tokens) expirava 5 minutos depois de cada conversa.
  AGENTE_CACHE_TTL: z.enum(["5m", "1h"]).default("1h"),
  AGENTE_BASE_FILE: z.string().min(1).default("base/BASE.txt"),
  AGENTE_REPOS_PERMITIDOS: z.string().default("*"),
  AGENTE_LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  A2A_SUPABASE_URL: z.string().optional(),
  A2A_SUPABASE_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  DISTILLA_GITHUB_TOKEN: z.string().optional(),
});

export function carregarConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const r = esquemaEnv.safeParse(env);
  if (!r.success) {
    // Mostra só o nome da variável e a regra violada, nunca o valor.
    const problemas = r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Configuração inválida: ${problemas}`);
  }
  const e = r.data;
  // Trava opcional (`AGENTE_EXIGE_CONTA_VEGA=1`): o Vega só roda na conta nova, e a Distilla na outra.
  if (["1", "true", "sim", "on"].includes((e.AGENTE_EXIGE_CONTA_VEGA ?? "").trim().toLowerCase())) {
    const vega = e.ANTHROPIC_API_KEY_VEGA?.trim();
    if (!vega) throw new Error("AGENTE_EXIGE_CONTA_VEGA=1 mas ANTHROPIC_API_KEY_VEGA está ausente");
    if (vega === e.ANTHROPIC_API_KEY.trim()) throw new Error("AGENTE_EXIGE_CONTA_VEGA=1 mas ANTHROPIC_API_KEY_VEGA é igual à chave da Distilla (ANTHROPIC_API_KEY)");
  }
  return {
    anthropicApiKey: e.ANTHROPIC_API_KEY,
    anthropicApiKeyVega: e.ANTHROPIC_API_KEY_VEGA?.trim() || undefined,
    painelApiUrl: e.PAINEL_API_URL.replace(/\/+$/, ""),
    painelInternalKey: e.PAINEL_INTERNAL_KEY,
    port: e.AGENTE_PORT,
    costCeilingUsd: e.AGENTE_COST_CEILING_USD,
    tetoGerenciadoUsd: e.AGENTE_GERENCIADO_TETO_USD,
    githubTokenDistilla: e.DISTILLA_GITHUB_TOKEN?.trim() || undefined,
    maxToolRounds: e.AGENTE_MAX_TOOL_ROUNDS,
    cacheTtl: e.AGENTE_CACHE_TTL,
    baseFile: e.AGENTE_BASE_FILE,
    reposPermitidos: e.AGENTE_REPOS_PERMITIDOS.split(",").map((s) => s.trim()).filter(Boolean),
    logLevel: e.AGENTE_LOG_LEVEL,
    supabaseUrl: e.A2A_SUPABASE_URL?.replace(/\/+$/, "") || undefined,
    supabaseKey: e.A2A_SUPABASE_KEY || undefined,
    geminiApiKey: e.GEMINI_API_KEY || undefined,
  };
}
