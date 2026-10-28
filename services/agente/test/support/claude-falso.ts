// Cliente falso da API do Claude para os testes de unidade: devolve respostas roteirizadas e guarda cada chamada.
import type Anthropic from "@anthropic-ai/sdk";
import type { z } from "zod";
import type { ClaudePort } from "../../src/claude.ts";

export type Bloco = Anthropic.ContentBlock;
export interface RespostaFalsa {
  content: Bloco[];
  stop_reason?: Anthropic.StopReason;
  usage?: Partial<Anthropic.Usage>;
}
export type Roteiro = (params: ParametrosGravados, indice: number) => RespostaFalsa | Promise<RespostaFalsa>;

export type ParametrosGravados = Anthropic.MessageStreamParams | Anthropic.MessageCreateParamsNonStreaming;
export interface Chamada {
  tipo: "stream" | "complete";
  params: ParametrosGravados;
  schema: z.ZodType | undefined;
}

export const texto = (t: string): Bloco => ({ type: "text", text: t, citations: null }) as Bloco;
export const usarFerramenta = (id: string, name: string, input: Record<string, unknown>): Bloco =>
  ({ type: "tool_use", id, name, input }) as Bloco;

let contador = 0;
export function mensagemFalsa(r: RespostaFalsa, model: string): Anthropic.Message {
  const temFerramenta = r.content.some((b) => b.type === "tool_use");
  return {
    id: `msg_falsa_${++contador}`,
    type: "message",
    role: "assistant",
    model,
    content: r.content,
    stop_reason: r.stop_reason ?? (temFerramenta ? "tool_use" : "end_turn"),
    stop_sequence: null,
    usage: { input_tokens: 100, output_tokens: 50, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, cache_creation: null, server_tool_use: null, service_tier: null, ...r.usage },
  } as unknown as Anthropic.Message;
}

export class ClaudeFalso implements ClaudePort {
  readonly chamadas: Chamada[] = [];
  readonly #roteiro: Roteiro;

  constructor(roteiro: Roteiro) {
    this.#roteiro = roteiro;
  }

  get streams(): Chamada[] {
    return this.chamadas.filter((c) => c.tipo === "stream");
  }
  get completes(): Chamada[] {
    return this.chamadas.filter((c) => c.tipo === "complete");
  }

  async stream(params: Anthropic.MessageStreamParams, handlers: { onText(t: string): void }, signal?: AbortSignal): Promise<Anthropic.Message> {
    this.chamadas.push({ tipo: "stream", params, schema: undefined });
    const r = await this.#roteiro(params, this.chamadas.length - 1);
    if (signal?.aborted) throw new Error("abortado");
    for (const b of r.content) if (b.type === "text") for (const parte of b.text.match(/.{1,12}/gs) ?? []) handlers.onText(parte);
    return mensagemFalsa(r, params.model);
  }

  async complete(
    params: Anthropic.MessageCreateParamsNonStreaming,
    schema?: z.ZodType,
  ): Promise<{ message: Anthropic.Message; parsed: unknown }> {
    this.chamadas.push({ tipo: "complete", params, schema });
    const r = await this.#roteiro(params, this.chamadas.length - 1);
    const message = mensagemFalsa(r, params.model);
    let parsed: unknown = null;
    if (schema) {
      const t = r.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
      try {
        const j = schema.safeParse(JSON.parse(t));
        parsed = j.success ? j.data : null;
      } catch {
        parsed = null;
      }
    }
    return { message, parsed };
  }
}

/** Mensagens `tool_result` da última mensagem de usuário de uma chamada gravada. */
export function resultadosEnviados(c: Chamada): Anthropic.ToolResultBlockParam[] {
  const msgs = c.params.messages;
  const ultima = msgs[msgs.length - 1];
  if (!ultima || typeof ultima.content === "string") return [];
  return ultima.content.filter((b): b is Anthropic.ToolResultBlockParam => b.type === "tool_result");
}

export function conteudoComoTexto(r: Anthropic.ToolResultBlockParam): string {
  return typeof r.content === "string" ? r.content : (r.content ?? []).map((b) => ("text" in b ? b.text : "")).join("");
}
