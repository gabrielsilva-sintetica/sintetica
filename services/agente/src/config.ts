// Configuração por ambiente. Só nomes de variáveis aparecem em código e docs; valores vêm do ambiente.
import { z } from "zod";

export interface Config {
  anthropicApiKey: string;
  painelApiUrl: string;
  painelInternalKey: string;
  port: number;
  /** Teto de custo por conversa, em US$. */
  costCeilingUsd: number;
  /** Máximo de voltas de ferramenta por mensagem do usuário (contrato 07: 12). */
  maxToolRounds: number;
  /** Duração do cache de prompt: 5 minutos (padrão) ou 1 hora. */
  cacheTtl: "5m" | "1h";
  baseFile: string;
  reposPermitidos: readonly string[];
  logLevel: "debug" | "info" | "warn" | "error";
}

const esquemaEnv = z.object({
  ANTHROPIC_API_KEY: z.string().min(1, "ANTHROPIC_API_KEY ausente"),
  PAINEL_API_URL: z.url("PAINEL_API_URL deve ser uma URL"),
  PAINEL_INTERNAL_KEY: z.string().min(16, "PAINEL_INTERNAL_KEY ausente ou curta demais"),
  AGENTE_PORT: z.coerce.number().int().min(1).max(65535).default(8081),
  AGENTE_COST_CEILING_USD: z.coerce.number().positive().default(1),
  AGENTE_MAX_TOOL_ROUNDS: z.coerce.number().int().min(1).max(12).default(12),
  AGENTE_CACHE_TTL: z.enum(["5m", "1h"]).default("5m"),
  AGENTE_BASE_FILE: z.string().min(1).default("base/BASE.txt"),
  AGENTE_REPOS_PERMITIDOS: z.string().default("gabrielsilva-sintetica/sintetica,gabrielsilva-sintetica/aprendizado-frontend"),
  AGENTE_LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export function carregarConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const r = esquemaEnv.safeParse(env);
  if (!r.success) {
    // Mostra só o nome da variável e a regra violada, nunca o valor.
    const problemas = r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Configuração inválida: ${problemas}`);
  }
  const e = r.data;
  return {
    anthropicApiKey: e.ANTHROPIC_API_KEY,
    painelApiUrl: e.PAINEL_API_URL.replace(/\/+$/, ""),
    painelInternalKey: e.PAINEL_INTERNAL_KEY,
    port: e.AGENTE_PORT,
    costCeilingUsd: e.AGENTE_COST_CEILING_USD,
    maxToolRounds: e.AGENTE_MAX_TOOL_ROUNDS,
    cacheTtl: e.AGENTE_CACHE_TTL,
    baseFile: e.AGENTE_BASE_FILE,
    reposPermitidos: e.AGENTE_REPOS_PERMITIDOS.split(",").map((s) => s.trim()).filter(Boolean),
    logLevel: e.AGENTE_LOG_LEVEL,
  };
}
