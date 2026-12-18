// Servidor HTTP leve (node:http) com SSE. Uma rota de chat: POST /v1/chat/turn, chamada pela painel-api (que autentica o
// usuário e repassa o SSE ao navegador). Credencial: chave interna no Authorization + id da sessão do usuário.
import { createHash, timingSafeEqual } from "node:crypto";
import http from "node:http";
import { z } from "zod";
import { formatarSse, type Emit, type SseEvent } from "./events.ts";
import { acordarAtlas } from "./acordar-atlas.ts";
import { ConversaOcupadaError, executarTurno, type Dependencias } from "./loop.ts";
import { AGENTES_DO_CHAT } from "./gerenciado/agentes.ts";
import { redigir } from "./log.ts";
import { ConteudoInvalido, montarDocx } from "./tools/propostas.ts";

const LIMITE_CORPO_BYTES = 1_000_000;
const INTERVALO_PING_MS = 15_000;

export const esquemaDoTurno = z.strictObject({
  thread_id: z.string().min(1).max(100),
  message: z.discriminatedUnion("kind", [
    z.strictObject({
      kind: z.literal("user_text"),
      text: z.string().min(1).max(20_000),
      attachments: z
        .array(z.strictObject({ url: z.string().url().max(2000), nome: z.string().min(1).max(300), tipo: z.string().max(200), tamanho: z.number().int().min(0) }))
        .max(20)
        .optional(),
    }),
    z.strictObject({
      kind: z.literal("action_result"),
      action_id: z.string().min(1).max(100),
      decision: z.enum(["approved", "rejected", "expired", "failed"]),
      detail: z.string().max(2000).optional(),
    }),
  ]),
  mode: z.enum(["chat", "plan"]).default("chat"),
  history: z.array(z.strictObject({ role: z.enum(["user", "assistant"]), text: z.string().max(20_000) })).max(200).optional(),
  thread_spent_usd: z.number().min(0).optional(),
  options: z
    .strictObject({
      web: z.boolean().optional(),
      codigo: z.boolean().optional(),
      esforco: z.enum(["low", "medium", "high", "xhigh", "max"]).optional(),
      agente: z.enum(AGENTES_DO_CHAT).optional(),
    })
    .optional(),
});

function iguais(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

function erroJson(res: http.ServerResponse, status: number, code: string, message: string): void {
  if (res.headersSent) return;
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify({ error: { code, message, details: [], request_id: null } }));
}

async function lerCorpo(req: http.IncomingMessage): Promise<string> {
  const partes: Buffer[] = [];
  let total = 0;
  for await (const p of req) {
    const b = p as Buffer;
    total += b.length;
    if (total > LIMITE_CORPO_BYTES) throw new Error("corpo grande demais");
    partes.push(b);
  }
  return Buffer.concat(partes).toString("utf8");
}

/** Código puro, sem IA: o painel manda o conteúdo que a frota entregou e recebe o .docx montado no modelo da marca. */
async function montarDocxDaProposta(req: http.IncomingMessage, res: http.ServerResponse, chave: string): Promise<void> {
  const auth = req.headers.authorization ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token || !iguais(token, chave)) return erroJson(res, 401, "unauthorized", "Credencial inválida.");
  let json: { conteudo?: unknown; pacote?: Parameters<typeof montarDocx>[1] };
  try {
    json = JSON.parse(await lerCorpo(req)) as typeof json;
  } catch {
    return erroJson(res, 400, "validation_failed", "Corpo não é JSON válido (máximo 1 MB).");
  }
  try {
    const { docx, titulo } = await montarDocx(json.conteudo, json.pacote ?? {});
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ docx_base64: docx.toString("base64"), title: titulo }));
  } catch (e) {
    if (e instanceof ConteudoInvalido) return erroJson(res, 422, "validation_failed", e.message);
    throw e;
  }
}

export function criarServidor(dep: Dependencias): http.Server {
  const ativos = new Set<AbortController>();

  const servidor = http.createServer((req, res) => {
    void tratar(req, res).catch((e: unknown) => {
      dep.log.error("erro_nao_tratado", { tipo: e instanceof Error ? e.name : "desconhecido", msg: redigir(String(e instanceof Error ? e.message : e)).slice(0, 200) });
      erroJson(res, 500, "internal", "Falha interna do agente.");
      if (!res.writableEnded) res.end();
    });
  });

  async function tratar(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    const url = new URL(req.url ?? "/", "http://localhost");
    if (req.method === "GET" && url.pathname === "/healthz") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end('{"status":"ok"}');
      return;
    }
    if (req.method === "GET" && url.pathname === "/readyz") {
      const pronto = dep.base.length > 0;
      res.writeHead(pronto ? 200 : 503, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: pronto ? "ready" : "not_ready" }));
      return;
    }
    if (req.method === "POST" && url.pathname === "/v1/propostas/docx") {
      await montarDocxDaProposta(req, res, dep.config.painelInternalKey);
      return;
    }
    if (!(req.method === "POST" && url.pathname === "/v1/chat/turn")) {
      erroJson(res, 404, "not_found", "Rota não encontrada.");
      return;
    }

    const auth = req.headers.authorization ?? "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    if (!token || !iguais(token, dep.config.painelInternalKey)) {
      erroJson(res, 401, "unauthorized", "Credencial inválida.");
      return;
    }
    const sessao = req.headers["x-painel-session"];
    const sessionId = Array.isArray(sessao) ? sessao[0] : sessao;
    if (!sessionId || sessionId.length > 200) {
      erroJson(res, 401, "unauthorized", "Sessão do usuário ausente.");
      return;
    }

    let corpoBruto: string;
    try {
      corpoBruto = await lerCorpo(req);
    } catch {
      erroJson(res, 413, "validation_failed", "Corpo grande demais (máximo 1 MB).");
      return;
    }
    let json: unknown;
    try {
      json = JSON.parse(corpoBruto);
    } catch {
      erroJson(res, 400, "validation_failed", "Corpo não é JSON válido.");
      return;
    }
    const corpo = esquemaDoTurno.safeParse(json);
    if (!corpo.success) {
      erroJson(res, 400, "validation_failed", `Pedido inválido: ${corpo.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ").slice(0, 300)}`);
      return;
    }

    const ac = new AbortController();
    ativos.add(ac);
    res.on("close", () => {
      if (!res.writableEnded) ac.abort();
    });

    let seq = 0;
    let ping: NodeJS.Timeout | undefined;
    const abrir = (): void => {
      if (res.headersSent) return;
      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      });
      ping = setInterval(() => res.write(": ping\n\n"), INTERVALO_PING_MS);
    };
    const emit: Emit = (ev: SseEvent) => {
      if (ac.signal.aborted || res.writableEnded) return;
      abrir();
      res.write(formatarSse(ev, ++seq));
    };

    try {
      const c = corpo.data;
      acordarAtlas();
      await executarTurno(
        dep,
        { threadId: c.thread_id, sessionId, message: c.message, mode: c.mode, history: c.history, threadSpentUsd: c.thread_spent_usd, options: c.options },
        emit,
        ac.signal,
      );
      // Turno que não emitiu nada (ex.: abortado antes) ainda precisa fechar a resposta.
      abrir();
    } catch (e) {
      if (e instanceof ConversaOcupadaError && !res.headersSent) {
        erroJson(res, 409, "conflict", "Já existe uma resposta em andamento nesta conversa.");
      } else {
        dep.log.error("turno_falhou", { tipo: e instanceof Error ? e.name : "desconhecido" });
        emit({ event: "error", data: { code: "internal", message: "Falha interna do agente. Tente de novo." } });
        emit({ event: "done", data: { stop_reason: "error", turn_cost_usd: 0, thread_spent_usd: 0, tool_rounds: 0 } });
      }
    } finally {
      if (ping) clearInterval(ping);
      ativos.delete(ac);
      if (!res.writableEnded) res.end();
    }
  }

  servidor.on("close", () => {
    for (const ac of ativos) ac.abort();
  });
  return servidor;
}
