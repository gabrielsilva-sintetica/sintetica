// Cliente da porta `/v1/interno/*` da painel-api (contrato 06). Credencial: chave interna + id da sessão do usuário
// que originou a conversa. As rotas abaixo seguem o desenho do contrato 06 (mesmos nomes das rotas de /v1/painel);
// quando o OpenAPI da painel-api existir, este arquivo é o único a trocar por tipos gerados.
import { z } from "zod";

export class PainelApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId: string | null;
  constructor(status: number, code: string, message: string, requestId: string | null) {
    super(message);
    this.name = "PainelApiError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

export type Consulta = Record<string, string | number | boolean | undefined>;

export interface NovaPendingAction {
  thread_id: string;
  tool: string;
  args: unknown;
  /** Frase de confirmação do botão (uma linha, PT-BR). */
  summary: string;
  /** Chave de idempotência: `${thread_id}:${tool_use_id}`. */
  idempotency_key: string;
}

export interface PendingActionCriada {
  id: string;
  expires_at: string | null;
  /** Piloto automático: a API já decidiu e executou (`executed`) ou tentou e falhou (`failed`). Ausente ou `pending` = espera o botão. */
  status?: PendingStatus;
  auto_approved?: boolean;
  result?: unknown;
}

export type PendingStatus = "pending" | "approved" | "rejected" | "expired" | "executed" | "failed";

export interface PendingActionEstado {
  id: string;
  status: PendingStatus;
}

export interface LinhaDeUso {
  thread_id: string;
  layer: string;
  model: string;
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens: number;
  cache_read_input_tokens: number;
  cost_usd: number;
  /** Nomes das ferramentas que a resposta chamou (MET: sem isso não dá para medir o que o Vega faz por ferramenta). */
  tool_names?: string[];
  /** Id da mensagem devolvido pela API do Claude (serve de chave de idempotência). */
  request_id: string;
  /** chat, delegation, distilla, estrategista; atlas e `<agente>-gerenciado[:tempo|:ajuste]` nos agentes gerenciados. */
  purpose: string;
  /** Conta da API que cobrou a chamada: `vega` (conta nova) ou `distilla` (conta atual). */
  conta: "vega" | "distilla";
}

/** Porta usada pelas ferramentas e pelo laço. A implementação HTTP e o servidor falso respeitam o mesmo contrato. */
export interface PainelApi {
  /** GET /v1/interno/<caminho> */
  ler(caminho: string, consulta?: Consulta): Promise<unknown>;
  /** POST /v1/interno/<caminho> (escrita interna, idempotente) */
  escrever(caminho: string, corpo: unknown, idempotencyKey: string): Promise<unknown>;
  criarPendingAction(req: NovaPendingAction): Promise<PendingActionCriada>;
  lerPendingAction(id: string): Promise<PendingActionEstado>;
  registrarUso(linha: LinhaDeUso): Promise<void>;
}

export interface OpcoesHttp {
  baseUrl: string;
  internalKey: string;
  sessionId: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

const esquemaPendingCriada = z.object({
  id: z.string().min(1),
  expires_at: z.string().nullable().optional(),
  status: z.enum(["pending", "approved", "rejected", "expired", "executed", "failed"]).optional(),
  auto_approved: z.boolean().optional(),
  result: z.unknown().optional(),
});
const esquemaPendingEstado = z.object({
  id: z.string().min(1),
  status: z.enum(["pending", "approved", "rejected", "expired", "executed", "failed"]),
});
const esquemaErro = z.object({
  error: z.object({ code: z.string(), message: z.string(), request_id: z.string().optional() }),
});

export class PainelApiHttp implements PainelApi {
  readonly #o: Required<Omit<OpcoesHttp, "fetchImpl">> & { fetchImpl: typeof fetch };

  constructor(o: OpcoesHttp) {
    this.#o = { timeoutMs: 15_000, fetchImpl: fetch, ...o };
  }

  async #chamar(metodo: "GET" | "POST", caminho: string, consulta?: Consulta, corpo?: unknown, idem?: string): Promise<unknown> {
    const url = new URL(`${this.#o.baseUrl}/v1/interno/${caminho.replace(/^\/+/, "")}`);
    for (const [k, v] of Object.entries(consulta ?? {})) if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.#o.internalKey}`,
      "X-Painel-Session": this.#o.sessionId,
      Accept: "application/json",
    };
    if (corpo !== undefined) headers["Content-Type"] = "application/json";
    if (idem) headers["Idempotency-Key"] = idem;
    // Leitura e escrita idempotente podem repetir uma vez em falha de rede ou 5xx.
    for (let tentativa = 0; ; tentativa++) {
      try {
        const r = await this.#o.fetchImpl(url, {
          method: metodo,
          headers,
          ...(corpo !== undefined ? { body: JSON.stringify(corpo) } : {}),
          signal: AbortSignal.timeout(this.#o.timeoutMs),
        });
        const texto = await r.text();
        const json: unknown = texto ? safeJson(texto) : null;
        if (r.ok) return json;
        if (r.status >= 500 && tentativa === 0) continue;
        const e = esquemaErro.safeParse(json);
        if (e.success) throw new PainelApiError(r.status, e.data.error.code, e.data.error.message, e.data.error.request_id ?? null);
        throw new PainelApiError(r.status, "upstream_failed", `A painel-api respondeu ${r.status}.`, null);
      } catch (err) {
        if (err instanceof PainelApiError) throw err;
        if (tentativa === 0) continue;
        throw new PainelApiError(0, "upstream_failed", "Não consegui falar com a painel-api.", null);
      }
    }
  }

  ler(caminho: string, consulta?: Consulta): Promise<unknown> {
    return this.#chamar("GET", caminho, consulta);
  }

  escrever(caminho: string, corpo: unknown, idempotencyKey: string): Promise<unknown> {
    return this.#chamar("POST", caminho, undefined, corpo, idempotencyKey);
  }

  async criarPendingAction(req: NovaPendingAction): Promise<PendingActionCriada> {
    const { idempotency_key, ...corpo } = req;
    const r = esquemaPendingCriada.parse(await this.#chamar("POST", "pending-actions", undefined, corpo, idempotency_key));
    return {
      id: r.id,
      expires_at: r.expires_at ?? null,
      ...(r.status !== undefined ? { status: r.status } : {}),
      ...(r.auto_approved !== undefined ? { auto_approved: r.auto_approved } : {}),
      ...(r.result !== undefined ? { result: r.result } : {}),
    };
  }

  async lerPendingAction(id: string): Promise<PendingActionEstado> {
    return esquemaPendingEstado.parse(await this.#chamar("GET", `pending-actions/${encodeURIComponent(id)}`));
  }

  async registrarUso(linha: LinhaDeUso): Promise<void> {
    await this.#chamar("POST", "usage", undefined, linha, `usage:${linha.request_id}`);
  }
}

function safeJson(t: string): unknown {
  try {
    return JSON.parse(t);
  } catch {
    return t;
  }
}
