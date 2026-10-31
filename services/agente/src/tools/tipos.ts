// Tipos do catálogo de ferramentas (contrato 07, seção 4).
import type { z } from "zod";
import type { Config } from "../config.ts";
import type { ToolClass } from "../events.ts";
import type { MemoriaPort } from "../memoria.ts";
import type { PainelApi } from "../painel/client.ts";

/** Erro previsto de ferramenta: a mensagem (PT-BR) volta ao modelo como `tool_result` com erro. */
export class ErroDeFerramenta extends Error {}

export interface ResultadoDeCamada {
  texto: string;
  parsed: unknown;
}

export interface ToolCtx {
  painel: PainelApi;
  threadId: string;
  toolUseId: string;
  config: Pick<Config, "reposPermitidos">;
  /** Chama a camada scout/worker (custo e eventos de uso ficam por conta do laço). */
  delegar(camada: "scout" | "worker" | "estrategista", mensagem: string, schema?: z.ZodType): Promise<ResultadoDeCamada>;
  /** Memória por projeto (painel.memoria). Ausente sem Supabase configurado. */
  memoria?: MemoriaPort | undefined;
  /** Só dentro do Distilla: lê um arquivo do conhecimento de front-end (agentes/distilla). */
  lerConhecimento?(arquivo: string): string | null;
  /** Chama o Distilla (subagente de front-end) com o contexto do Vega. Ausente quando a BASE do Distilla não foi carregada. */
  invocarDistilla?(pedido: PedidoAoDistilla): Promise<RespostaDoDistilla>;
}

export interface PedidoAoDistilla {
  modo: "plano" | "polimento" | "consulta";
  missao: string;
  contexto: string;
  projeto?: string | undefined;
  repo?: string | undefined;
  caminhos?: string[] | undefined;
  rodadas?: number | undefined;
  /** Briefing estruturado que o Diretor Grok trouxe dos gerentes do repositório (o Distilla não lê o repositório). */
  briefing?: string | undefined;
  /** Slug do Diretor Grok (o Grok Bot do projeto) que recebe o plano e distribui nas frentes. */
  diretor?: string | undefined;
}

export interface RespostaDoDistilla {
  modo: PedidoAoDistilla["modo"];
  rodadas: unknown[];
  resumo: string;
  custo_usd: number;
  registro: string | null;
  /** Para quem o plano foi mandado (o Diretor) e se chegou. */
  enviado_ao_diretor?: { diretor: string; ok: boolean; detalhe?: string } | undefined;
}

export interface ToolOutput {
  /** Dado devolvido ao modelo (vai serializado como texto normal ao modelo). */
  data: unknown;
  origem: string;
  /** Resumo curto para o evento tool_result (PT-BR, sem conteúdo bruto). */
  resumo: string;
}

export interface ToolDef {
  readonly name: string;
  readonly class: ToolClass;
  readonly description: string;
  readonly schema: z.ZodObject;
  /** `input_schema` enviado à API (gerado do zod, em ordem determinística). */
  readonly inputSchema: Record<string, unknown>;
  /** Linha PT-BR para o evento tool_call. */
  descrever(args: unknown): string;
  /** Presente nas ferramentas `read` e `internal_write`. As `confirm` nunca têm `executar`. */
  executar?(ctx: ToolCtx, args: unknown): Promise<ToolOutput>;
}
