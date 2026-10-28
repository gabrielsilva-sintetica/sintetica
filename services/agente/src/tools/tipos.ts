// Tipos do catálogo de ferramentas (contrato 07, seção 4).
import type { z } from "zod";
import type { Config } from "../config.ts";
import type { ToolClass } from "../events.ts";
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
  delegar(camada: "scout" | "worker", mensagem: string, schema?: z.ZodType): Promise<ResultadoDeCamada>;
}

export interface ToolOutput {
  /** Dado devolvido ao modelo (vai serializado dentro do envelope de dado não confiável). */
  data: unknown;
  origem: string;
  /** Resumo curto para o evento tool_result (PT-BR, sem conteúdo bruto). */
  resumo: string;
  /** Texto extra a varrer em busca de instrução embutida (ex.: o material lido por uma camada delegada). */
  varrer?: string;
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
