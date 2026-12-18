// O Atlas como servidor MCP (Streamable HTTP sem estado, só respostas JSON), escrito à mão para não trazer dependência
// nova ao agente: `initialize`, `ping`, `tools/list` e `tools/call`; notificações recebem 202. Bearer em ATLAS_MCP_TOKEN.
import { timingSafeEqual } from "node:crypto";
import type http from "node:http";
import { ConversaOcupadaError, type Dependencias } from "../loop.ts";
import type { Logger } from "../log.ts";
import { esquemaPedido, SCHEMA_DO_PEDIDO } from "./pedido.ts";
import { pedirAoAtlas, type AbrirConversa } from "./rodar.ts";
import { adicionarConta, PedidoDeConta, SCHEMA_DO_PEDIDO_DE_CONTA, type DepsDeConta } from "./contas.ts";

const VERSOES = ["2025-11-25", "2025-06-18", "2025-03-26"];

const FERRAMENTAS_MCP = [
  {
    name: "pedir_ao_atlas",
    description:
      "Pedido estruturado ao Atlas, a camada 1 da Sintetica: o agente do painel com todas as ferramentas nativas (repositório pelo Cursor e pelos MDs, banco, tarefas e demandas, clientes e CRM, frota do Grok, fila da VPS, Edwin, Drive, propostas). Responde {status: feito|enfileirado|precisa_confirmacao|erro, agente_escolhido, por_que, resultado, ponteiros, atlas: {conversa, custo_usd, passos}}.",
    inputSchema: SCHEMA_DO_PEDIDO,
  },
  {
    name: "ver_pedido_na_vps",
    description: "Estado e saída de um pedido da fila da VPS pelo id (o que o Atlas devolveu como enfileirado). Só código, sem modelo.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: "id do pedido (uuid)" } }, required: ["id"] },
  },
  {
    name: "adicionar_conta",
    description:
      "Adiciona (ou atualiza) uma conta pelo catálogo da seção Contas do painel, sem modelo: lê o segredo do cofre (painel.acessos; o Gabriel o colou no formulário), prova a conta com uma chamada real e barata, grava ai_accounts, cofre, conexão e contas_ativas e audita. `simulado: true` só lê e testa. Responde {ok, label, estado, passos, teste}. O segredo nunca entra no pedido nem na resposta.",
    inputSchema: SCHEMA_DO_PEDIDO_DE_CONTA,
  },
  {
    name: "testar_conta",
    description: "Prova de novo uma conta que já existe (pelo label, ex.: claude-api-vega) com a chamada real e barata do catálogo e atualiza o estado dela. Mesmo executor de adicionar_conta, só com {label}.",
    inputSchema: { type: "object", properties: { label: { type: "string" }, simulado: { type: "boolean" } }, required: ["label"], additionalProperties: false },
  },
];

type Rpc = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> };

export interface OpcoesDoMcp {
  dep: Dependencias;
  abrir: AbrirConversa;
  token: string;
  log: Logger;
  /** Banco e ambiente para a ferramenta de contas (sem modelo); sem isso as ferramentas de conta respondem erro. */
  contas?: DepsDeConta;
}

const certo = (cabecalho: string | undefined, token: string): boolean => {
  const t = (cabecalho ?? "").replace(/^Bearer\s+/i, "");
  return t.length === token.length && timingSafeEqual(Buffer.from(t), Buffer.from(token));
};

const texto = (j: unknown, isError = false) => ({ content: [{ type: "text", text: typeof j === "string" ? j : JSON.stringify(j) }], isError });

async function chamar(o: OpcoesDoMcp, nome: string, args: unknown, signal: AbortSignal): Promise<ReturnType<typeof texto>> {
  if (nome === "pedir_ao_atlas") {
    const p = esquemaPedido.safeParse(args);
    if (!p.success) return texto(`Pedido inválido: ${p.error.issues.map((i) => `${i.path.join(".") || "(raiz)"}: ${i.message}`).join("; ")}`, true);
    try {
      const r = await pedirAoAtlas(o.dep, o.abrir, p.data, signal);
      o.log.info("pedir_ao_atlas", { origem: p.data.origem ?? "vega", intencao: p.data.intencao, status: r.status, conversa: r.atlas.conversa, custo_usd: r.atlas.custo_usd, segundos: r.atlas.segundos, passos: r.atlas.passos.map((x) => `${x.ferramenta}:${x.ok ? "ok" : "erro"}`) });
      return texto(r, r.status === "erro");
    } catch (e) {
      if (e instanceof ConversaOcupadaError) return texto("A conversa do Atlas indicada ainda está atendendo outro pedido; mande sem conversa_do_atlas ou espere.", true);
      o.log.error("pedir_ao_atlas_falhou", { nome: e instanceof Error ? e.name : "desconhecido", motivo: e instanceof Error ? e.message.slice(0, 300) : "" });
      return texto(`O Atlas falhou: ${e instanceof Error ? e.message.slice(0, 300) : "erro interno"}`, true);
    }
  }
  if (nome === "adicionar_conta" || nome === "testar_conta") {
    if (!o.contas) return texto("O Atlas está sem banco para as contas neste processo", true);
    const p = PedidoDeConta.safeParse(args);
    if (!p.success) return texto(`Pedido inválido: ${p.error.issues.map((i) => `${i.path.join(".") || "(raiz)"}: ${i.message}`).join("; ")}`, true);
    if (nome === "testar_conta" && !p.data.label) return texto("testar_conta pede o label da conta", true);
    if (nome === "adicionar_conta" && !p.data.label && !(p.data.servico && p.data.nome)) return texto("adicionar_conta pede servico e nome (ou o label de uma conta que já existe)", true);
    const r = await adicionarConta(o.contas, { ...p.data, por: p.data.por ?? "atlas-mcp" });
    o.log.info(nome, { label: r.label, estado: r.estado, simulado: r.simulado, passos: r.passos.map((x) => `${x.passo}:${x.ok ? "ok" : "erro"}`) });
    return texto(r, !r.ok);
  }
  if (nome === "ver_pedido_na_vps") {
    const id = (args as { id?: unknown } | null)?.id;
    if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return texto("id do pedido inválido (uuid)", true);
    try {
      const r = (await o.dep.painelPara("atlas-mcp").ler(`vps/pedidos/${id}`)) as Record<string, unknown> & { pedido?: Record<string, unknown> };
      const p = (r.pedido ?? r) as Record<string, unknown>;
      const saida = String((p["estado"] === "erro" ? p["erro"] : p["saida"]) ?? "").slice(0, 6000);
      return texto({ id, agente: p["agente"], titulo: p["titulo"], estado: p["estado"], modelo: p["modelo"], segundos: typeof p["duracao_ms"] === "number" ? Math.round(p["duracao_ms"] / 1000) : undefined, resultado: saida });
    } catch (e) {
      return texto(`Não consegui ler o pedido: ${e instanceof Error ? e.message.slice(0, 200) : "erro"}`, true);
    }
  }
  return texto(`Ferramenta desconhecida: ${nome}`, true);
}

async function responder(o: OpcoesDoMcp, m: Rpc, signal: AbortSignal): Promise<unknown | undefined> {
  const id = m.id ?? null;
  if (m.id === undefined) return undefined; // notificação
  switch (m.method) {
    case "initialize": {
      const pedida = String(m.params?.["protocolVersion"] ?? "");
      return { jsonrpc: "2.0", id, result: { protocolVersion: VERSOES.includes(pedida) ? pedida : VERSOES[1], capabilities: { tools: {} }, serverInfo: { name: "atlas", version: "2.0.0" } } };
    }
    case "ping":
      return { jsonrpc: "2.0", id, result: {} };
    case "tools/list":
      return { jsonrpc: "2.0", id, result: { tools: FERRAMENTAS_MCP } };
    case "tools/call": {
      const nome = String(m.params?.["name"] ?? "");
      return { jsonrpc: "2.0", id, result: await chamar(o, nome, m.params?.["arguments"] ?? {}, signal) };
    }
    default:
      return { jsonrpc: "2.0", id, error: { code: -32601, message: `método desconhecido: ${m.method}` } };
  }
}

function lerCorpo(req: http.IncomingMessage): Promise<string> {
  return new Promise((ok, falha) => {
    let s = "";
    req.setEncoding("utf8");
    req.on("data", (d: string) => {
      s += d;
      if (s.length > 2_000_000) req.destroy(new Error("corpo grande demais"));
    });
    req.on("end", () => ok(s));
    req.on("error", falha);
  });
}

export async function atenderMcp(o: OpcoesDoMcp, req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
  const json = (status: number, corpo: unknown) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(corpo));
  };
  if (!certo(req.headers.authorization, o.token)) return json(401, { jsonrpc: "2.0", id: null, error: { code: -32001, message: "não autorizado" } });
  if (req.method !== "POST") {
    res.writeHead(405, { Allow: "POST" });
    return void res.end();
  }
  let corpo: unknown;
  try {
    corpo = JSON.parse(await lerCorpo(req));
  } catch {
    return json(400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON inválido" } });
  }
  const fim = new AbortController();
  res.on("close", () => {
    if (!res.writableFinished) fim.abort();
  });
  const lista = Array.isArray(corpo) ? (corpo as Rpc[]) : [corpo as Rpc];
  const respostas = (await Promise.all(lista.map((m) => responder(o, m, fim.signal)))).filter((r) => r !== undefined);
  if (!respostas.length) {
    res.writeHead(202);
    return void res.end();
  }
  json(200, Array.isArray(corpo) ? respostas : respostas[0]);
}
