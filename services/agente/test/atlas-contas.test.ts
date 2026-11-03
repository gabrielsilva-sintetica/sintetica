// Adicionar conta pelo Atlas (seção Contas, 03/11/2026), sem modelo e sem rede: banco e fetch falsos. O que se prova:
// o segredo vem do cofre (ou do ambiente), é testado com a chamada certa de cada serviço, nunca aparece no resultado,
// na auditoria nem no registro, e o estado final segue o teste.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Banco } from "../src/atlas/banco.ts";
import { adicionarConta, decidirEstado, limpar, PedidoDeConta, provarConta } from "../src/atlas/contas.ts";
import { atenderMcp } from "../src/atlas/mcp.ts";

const CHAVE = "sk-ant-api03-SEGREDO-DE-TESTE-1234567890";
type Linha = Record<string, unknown>;

const CLAUDE_API = {
  servico: "claude-api", servico_nome: "Claude API (Anthropic)", tipo: "api_modelo", nome: "hermes", label: "claude-api-hermes", rotulo: "claude-api-hermes",
  env_var: "ANTHROPIC_API_KEY_HERMES", existe: true, estado_atual: "pending_login", base_url: "https://api.anthropic.com", segredo_obrigatorio: true,
  teste: { url: "https://api.anthropic.com/v1/models?limit=1", auth: "x-api-key", headers: { "anthropic-version": "2023-06-01" } },
};
const CHATGPT = { ...CLAUDE_API, servico: "chatgpt-web", servico_nome: "ChatGPT (navegador)", tipo: "worker_navegador", nome: "gabriel", label: "web-chatgpt-gabriel", rotulo: "web-chatgpt-gabriel", env_var: null, existe: false, estado_atual: null, teste: null };

function banco(nomes: Linha, cofre: { senha?: string; login?: string } | null, falhaNoRegistro = false) {
  const chamadas: { fn: string; p: Linha }[] = [];
  const b: Banco = {
    async rpc<T>(fn: string, corpo?: unknown): Promise<T> {
      const p = ((corpo as { p?: Linha }).p ?? {}) as Linha;
      chamadas.push({ fn, p });
      if (fn === "conta_nomes") return structuredClone(nomes) as T;
      if (fn === "acesso_ler") {
        if (!cofre) throw new Error("Supabase 404 em acesso_ler: acesso_nao_encontrado");
        return { itens: [cofre] } as T;
      }
      if (fn === "conta_registrar") {
        if (falhaNoRegistro) throw new Error(`Supabase 500 em conta_registrar: falhou com ${CHAVE}`);
        return { label: nomes["label"], estado: p["estado"], conexao: "claude-api-hermes", contas_ativas: "nao_se_aplica" } as T;
      }
      if (fn === "atlas_auditar") return { id: 1 } as T;
      throw new Error(`função inesperada ${fn}`);
    },
  };
  return { b, chamadas };
}
const fetchQue = (status: number, vistos: { url: string; h: Record<string, string> }[] = []): typeof fetch =>
  (async (url: string | URL | Request, init?: RequestInit) => {
    vistos.push({ url: String(url), h: init?.headers as Record<string, string> });
    return new Response("{}", { status });
  }) as typeof fetch;
const todoOTexto = (o: unknown) => JSON.stringify(o);

describe("decidirEstado", () => {
  const base = { temSegredo: true, segredoObrigatorio: true, semProvaAutomatica: false };
  it("teste passou = active; chave recusada = pending_login; limite = limit_reached", () => {
    assert.equal(decidirEstado({ ...base, atual: "pending_login", teste: { feito: true, ok: true, http: 200 } }), "active");
    assert.equal(decidirEstado({ ...base, atual: "active", teste: { feito: true, ok: false, http: 401 } }), "pending_login");
    assert.equal(decidirEstado({ ...base, atual: "active", teste: { feito: true, ok: false, http: 429 } }), "limit_reached");
  });
  it("rede fora do ar não derruba conta que estava ativa", () => {
    assert.equal(decidirEstado({ ...base, atual: "active", teste: { feito: true, ok: false } }), "active");
    assert.equal(decidirEstado({ ...base, atual: null, teste: { feito: true, ok: false } }), "pending_login");
  });
  it("sem prova automática: vaga nova espera o login; conta ativa continua", () => {
    assert.equal(decidirEstado({ ...base, atual: null, teste: { feito: false }, semProvaAutomatica: true }), "pending_login");
    assert.equal(decidirEstado({ ...base, atual: "active", teste: { feito: false }, semProvaAutomatica: true }), "active");
  });
});

describe("limpar", () => {
  it("apaga o segredo e o que parece chave", () => {
    assert.equal(limpar(`erro com ${CHAVE} no meio`, CHAVE), "erro com *** no meio");
    assert.equal(limpar("token ghp_abcdefghijklmnopqrstuvwxyz0123 vazou"), "token *** vazou");
  });
});

describe("provarConta", () => {
  it("usa o cabeçalho de cada serviço", async () => {
    const vistos: { url: string; h: Record<string, string> }[] = [];
    await provarConta({ url: "https://a/x", auth: "x-api-key", headers: { "anthropic-version": "2023-06-01" } }, "K", fetchQue(200, vistos));
    await provarConta({ url: "https://b/x", auth: "bearer" }, "K", fetchQue(200, vistos));
    await provarConta({ url: "https://c/x", auth: "x-goog-api-key" }, "K", fetchQue(200, vistos));
    assert.equal(vistos[0]!.h["x-api-key"], "K");
    assert.equal(vistos[0]!.h["anthropic-version"], "2023-06-01");
    assert.equal(vistos[1]!.h["Authorization"], "Bearer K");
    assert.equal(vistos[2]!.h["x-goog-api-key"], "K");
  });
  it("erro de rede não vaza a chave", async () => {
    const f = (async () => {
      throw new Error(`connect falhou para ${CHAVE}`);
    }) as unknown as typeof fetch;
    const r = await provarConta({ url: "https://a/x", auth: "bearer" }, CHAVE, f);
    assert.equal(r.ok, false);
    assert.ok(!(r.motivo ?? "").includes(CHAVE));
  });
});

describe("adicionarConta", () => {
  it("chave no cofre, teste passa: registra como active e audita, sem o segredo em lugar nenhum", async () => {
    const { b, chamadas } = banco(CLAUDE_API, { senha: CHAVE });
    const vistos: { url: string; h: Record<string, string> }[] = [];
    const r = await adicionarConta({ banco: b, f: fetchQue(200, vistos) }, { servico: "claude-api", nome: "hermes", campos: { conta: "HermesAI", credito_usd: "500" }, por: "gabriel" });
    assert.equal(r.ok, true);
    assert.equal(r.estado, "active");
    assert.deepEqual(r.passos.map((x) => `${x.passo}:${x.ok}`), ["catalogo:true", "cofre:true", "teste:true", "registro:true", "auditoria:true"]);
    assert.equal(vistos[0]!.h["x-api-key"], CHAVE);
    const reg = chamadas.find((c) => c.fn === "conta_registrar")!.p;
    assert.equal(reg["estado"], "active");
    assert.equal((reg["campos"] as Linha)["credito_usd"], "500");
    assert.equal(chamadas.some((c) => c.fn === "atlas_auditar"), true);
    for (const c of chamadas.filter((x) => x.fn !== "acesso_ler")) assert.ok(!todoOTexto(c).includes(CHAVE), `segredo em ${c.fn}`);
    assert.ok(!todoOTexto(r).includes(CHAVE));
  });

  it("chave recusada (401): vaga volta a pending_login e o motivo aparece", async () => {
    const { b, chamadas } = banco({ ...CLAUDE_API, estado_atual: "active" }, { senha: CHAVE });
    const r = await adicionarConta({ banco: b, f: fetchQue(401) }, { servico: "claude-api", nome: "hermes" });
    assert.equal(r.ok, true);
    assert.equal(r.estado, "pending_login");
    assert.equal(r.teste?.http, 401);
    assert.equal(r.passos.find((x) => x.passo === "teste")?.ok, false);
    assert.equal(chamadas.find((c) => c.fn === "conta_registrar")!.p["estado"], "pending_login");
  });

  it("sem chave no cofre nem no ambiente: não testa, fica pending_login (a vaga existe)", async () => {
    const { b } = banco(CLAUDE_API, null);
    const r = await adicionarConta({ banco: b, env: {}, f: fetchQue(500) }, { servico: "claude-api", nome: "hermes" });
    assert.equal(r.estado, "pending_login");
    assert.equal(r.teste?.feito, false);
    assert.match(r.passos.find((x) => x.passo === "cofre")!.detalhe, /cole pelo formulário/);
  });

  it("conta que já está no ambiente do Atlas: usa a variável só para testar, em modo simulado não grava nada", async () => {
    const { b, chamadas } = banco({ ...CLAUDE_API, label: "claude-api-vega", rotulo: "anthropic-api-nova-chave-vega", env_var: "ANTHROPIC_API_KEY_VEGA", estado_atual: "active" }, { login: "x" });
    const vistos: { url: string; h: Record<string, string> }[] = [];
    const r = await adicionarConta({ banco: b, env: { ANTHROPIC_API_KEY_VEGA: CHAVE }, f: fetchQue(200, vistos) }, { label: "claude-api-vega", simulado: true });
    assert.equal(r.simulado, true);
    assert.equal(r.estado, "active");
    assert.equal(r.teste?.fonte, "ambiente:ANTHROPIC_API_KEY_VEGA");
    assert.equal(vistos[0]!.h["x-api-key"], CHAVE);
    assert.deepEqual(chamadas.map((c) => c.fn), ["conta_nomes", "acesso_ler"]);
    assert.equal(chamadas[0]!.p["label"], "claude-api-vega");
    assert.ok(!todoOTexto(r).includes(CHAVE));
  });

  it("serviço de login no navegador: sem prova automática, vaga pending_login com login vindo do cofre", async () => {
    const { b, chamadas } = banco(CHATGPT, { senha: "senha-do-navegador", login: "g@x.com" });
    const vistos: unknown[] = [];
    const r = await adicionarConta({ banco: b, f: (async () => vistos.push(1)) as unknown as typeof fetch }, { servico: "chatgpt-web", nome: "gabriel" });
    assert.equal(r.estado, "pending_login");
    assert.equal(vistos.length, 0, "não chama rede quando não há teste");
    const reg = chamadas.find((c) => c.fn === "conta_registrar")!.p;
    assert.equal((reg["campos"] as Linha)["login"], "g@x.com");
    assert.ok(!todoOTexto(r).includes("senha-do-navegador"));
    assert.ok(!todoOTexto(chamadas.filter((c) => c.fn !== "acesso_ler")).includes("senha-do-navegador"));
  });

  it("falha do registro não vaza a chave que veio na mensagem do banco", async () => {
    const { b } = banco(CLAUDE_API, { senha: CHAVE }, true);
    const r = await adicionarConta({ banco: b, f: fetchQue(200) }, { servico: "claude-api", nome: "hermes" });
    assert.equal(r.ok, false);
    assert.ok(!todoOTexto(r).includes(CHAVE));
  });

  it("serviço fora do catálogo: para no primeiro passo com a mensagem do banco", async () => {
    const b: Banco = {
      async rpc() {
        throw new Error('Supabase 400 em conta_nomes: servico_desconhecido: "x" não está no catálogo');
      },
    };
    const r = await adicionarConta({ banco: b }, { servico: "x", nome: "y" });
    assert.equal(r.ok, false);
    assert.equal(r.passos[0]!.passo, "catalogo");
    assert.match(r.passos[0]!.detalhe, /servico_desconhecido/);
  });

  it("o pedido não aceita o segredo nem campo desconhecido", () => {
    assert.throws(() => PedidoDeConta.parse({ servico: "claude-api", nome: "x", segredo: CHAVE }));
  });
});

describe("MCP: adicionar_conta e testar_conta", () => {
  const chamarMcp = async (nome: string, args: unknown, contas?: Parameters<typeof atenderMcp>[0]["contas"]) => {
    const corpo = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: nome, arguments: args } });
    const req = { headers: { authorization: `Bearer ${"t".repeat(40)}` }, method: "POST", setEncoding() {}, on(ev: string, cb: (d?: unknown) => void) { if (ev === "data") cb(corpo); if (ev === "end") cb(); return this; } };
    let saida = "";
    const res = { writeHead() {}, end(s?: string) { saida = s ?? ""; }, on() {}, writableFinished: true };
    const log = { info() {}, error() {}, warn() {}, debug() {} };
    await atenderMcp({ dep: {} as never, abrir: (() => undefined) as never, token: "t".repeat(40), log: log as never, ...(contas ? { contas } : {}) }, req as never, res as never);
    return JSON.parse(saida) as { result: { content: { text: string }[]; isError: boolean } };
  };

  it("lista as duas ferramentas novas", async () => {
    const corpo = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" });
    const req = { headers: { authorization: `Bearer ${"t".repeat(40)}` }, method: "POST", setEncoding() {}, on(ev: string, cb: (d?: unknown) => void) { if (ev === "data") cb(corpo); if (ev === "end") cb(); return this; } };
    let saida = "";
    const res = { writeHead() {}, end(s?: string) { saida = s ?? ""; }, on() {}, writableFinished: true };
    await atenderMcp({ dep: {} as never, abrir: (() => undefined) as never, token: "t".repeat(40), log: { info() {}, error() {} } as never }, req as never, res as never);
    const nomes = (JSON.parse(saida) as { result: { tools: { name: string }[] } }).result.tools.map((t) => t.name);
    assert.ok(nomes.includes("adicionar_conta") && nomes.includes("testar_conta"));
  });

  it("testar_conta chama o mesmo executor e devolve os passos", async () => {
    const { b } = banco({ ...CLAUDE_API, estado_atual: "active" }, { senha: CHAVE });
    const r = await chamarMcp("testar_conta", { label: "claude-api-hermes", simulado: true }, { banco: b, f: fetchQue(200) });
    const corpo = JSON.parse(r.result.content[0]!.text) as { ok: boolean; estado: string };
    assert.equal(r.result.isError, false);
    assert.equal(corpo.ok, true);
    assert.equal(corpo.estado, "active");
    assert.ok(!r.result.content[0]!.text.includes(CHAVE));
  });

  it("pedido sem serviço e nome é recusado; sem banco responde erro claro", async () => {
    const { b } = banco(CLAUDE_API, null);
    const r1 = await chamarMcp("adicionar_conta", {}, { banco: b });
    assert.equal(r1.result.isError, true);
    const r2 = await chamarMcp("adicionar_conta", { servico: "claude-api", nome: "x" });
    assert.equal(r2.result.isError, true);
    assert.match(r2.result.content[0]!.text, /sem banco/);
  });
});
