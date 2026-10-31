// Porta para a API do Claude. O laço só conhece esta interface; o adaptador real usa o SDK oficial
// e os testes usam um cliente falso. A chave vem do ambiente e nunca sai deste arquivo.
import Anthropic, { toFile } from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";

export interface ClaudePort {
  /** Conversa do manager: transmite o texto e devolve a mensagem final (com blocos de pensamento e ferramenta intactos). */
  stream(
    params: Anthropic.MessageStreamParams,
    handlers: { onText(texto: string): void },
    signal?: AbortSignal,
  ): Promise<Anthropic.Message>;
  /** Chamada curta (scout/worker). Com `schema`, a saída é estruturada e validada. */
  complete(
    params: Anthropic.MessageCreateParamsNonStreaming,
    schema?: z.ZodType,
    signal?: AbortSignal,
  ): Promise<{ message: Anthropic.Message; parsed: unknown }>;
  /** Sobe um anexo na Files API (para o contêiner da execução de código) e devolve o `file_id`. Some nos testes. */
  enviarArquivo?(dados: Uint8Array, nome: string, tipo: string): Promise<string>;
}

export function criarClaude(apiKey: string): ClaudePort {
  const client = new Anthropic({ apiKey, maxRetries: 2 });
  return {
    async stream(params, handlers, signal) {
      const s = client.messages.stream(params, signal ? { signal } : undefined);
      s.on("text", (t) => handlers.onText(t));
      return s.finalMessage();
    },
    async complete(params, schema, signal) {
      const opts = signal ? { signal } : undefined;
      if (schema) {
        const message = await client.messages.parse(
          { ...params, output_config: { ...params.output_config, format: zodOutputFormat(schema) } },
          opts,
        );
        return { message, parsed: message.parsed_output };
      }
      const message = await client.messages.create(params, opts);
      return { message, parsed: null };
    },
    async enviarArquivo(dados, nome, tipo) {
      // expira em 7 dias: o anexo vale para a conversa, não fica guardado para sempre na conta
      const f = await client.files.upload({ file: await toFile(Buffer.from(dados), nome, { type: tipo }), expires_in_seconds: 7 * 24 * 3600 });
      return f.id;
    },
  };
}

export { Anthropic };

/** Traduz erros do SDK para um código e uma mensagem em PT-BR, sem vazar detalhe interno. */
export function classificarErro(e: unknown): { code: "rate_limited" | "upstream_auth" | "upstream_failed" | "validation_failed" | "internal"; message: string } {
  if (e instanceof Anthropic.RateLimitError) return { code: "rate_limited", message: "O provedor de IA limitou as chamadas por agora. Tente de novo em instantes." };
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) {
    return { code: "upstream_auth", message: "Falha de credencial junto ao provedor de IA. Avise quem administra o painel." };
  }
  if (e instanceof Anthropic.BadRequestError) {
    // Limite de gasto do workspace (Console da Anthropic) vem como 400: dizer o motivo e quando volta, não "recusou".
    const volta = /usage limits?.*?regain access on ([0-9-]+ at [0-9:]+ UTC)/i.exec(e.message);
    if (volta || /usage limit|credit balance/i.test(e.message)) {
      return {
        code: "rate_limited",
        message: `A conta da API do Claude chegou ao limite de uso definido no Console da Anthropic${volta ? `; o acesso volta em ${volta[1]}` : ""}. Para seguir antes disso, o limite precisa ser ajustado no Console (Limits do workspace).`,
      };
    }
    return { code: "validation_failed", message: "O provedor de IA recusou a requisição. Avise quem administra o painel." };
  }
  if (e instanceof Anthropic.APIError) return { code: "upstream_failed", message: "O provedor de IA está indisponível ou falhou. Tente de novo em instantes." };
  if (e instanceof Anthropic.APIUserAbortError) return { code: "internal", message: "A resposta foi interrompida." };
  return { code: "internal", message: "Falha interna do agente. Tente de novo; se repetir, avise quem administra o painel." };
}
