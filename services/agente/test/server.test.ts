// Testes do servidor HTTP/SSE: autenticação, validação, formato dos eventos, conflito e vazamento de chave.
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import { criarServidor } from "../src/server.ts";
import { texto, usarFerramenta } from "./support/claude-falso.ts";
import { CHAVE_ANTHROPIC_FALSA, criarCenario, type Cenario } from "./support/cenario.ts";
import { CHAVE_INTERNA_FALSA } from "./support/painel-falso.ts";

interface EventoSse {
  id: string | undefined;
  event: string;
  data: Record<string, unknown>;
}

function lerSse(corpo: string): EventoSse[] {
  return corpo
    .split("\n\n")
    .map((bloco) => bloco.split("\n").filter((l) => !l.startsWith(":")))
    .filter((linhas) => linhas.length > 0 && linhas.some((l) => l.startsWith("event:")))
    .map((linhas) => ({
      id: linhas.find((l) => l.startsWith("id:"))?.slice(3).trim(),
      event: linhas.find((l) => l.startsWith("event:"))!.slice(6).trim(),
      data: JSON.parse(linhas.find((l) => l.startsWith("data:"))!.slice(5)) as Record<string, unknown>,
    }));
}

describe("servidor do agente", () => {
  let c: Cenario;
  let base: string;
  let fechar: () => Promise<void>;

  before(async () => {
    c = await criarCenario(() => ({ content: [texto("Olá do servidor.")] }));
    const srv = criarServidor(c.dep);
    await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
    base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
    fechar = () =>
      new Promise<void>((ok) => {
        srv.closeAllConnections();
        srv.close(() => ok());
      });
  });
  after(async () => {
    await fechar();
    await c.fechar();
  });

  const cabecalhos = (extra: Record<string, string> = {}): Record<string, string> => ({
    Authorization: `Bearer ${CHAVE_INTERNA_FALSA}`,
    "X-Painel-Session": "sessao-do-usuario",
    "Content-Type": "application/json",
    ...extra,
  });
  const turno = (corpo: unknown, h = cabecalhos()): Promise<Response> =>
    fetch(`${base}/v1/chat/turn`, { method: "POST", headers: h, body: JSON.stringify(corpo) });

  it("healthz e readyz respondem sem credencial", async () => {
    assert.equal((await fetch(`${base}/healthz`)).status, 200);
    const r = await fetch(`${base}/readyz`);
    assert.deepEqual([r.status, await r.json()], [200, { status: "ready" }]);
  });

  it("recusa chamada sem credencial, com chave errada ou sem sessão (envelope de erro do contrato)", async () => {
    const corpo = { thread_id: "s1", message: { kind: "user_text", text: "oi" } };
    const semAuth = await turno(corpo, { "Content-Type": "application/json", "X-Painel-Session": "s" });
    assert.equal(semAuth.status, 401);
    const j = (await semAuth.json()) as { error: { code: string; message: string; details: unknown[]; request_id: unknown } };
    assert.equal(j.error.code, "unauthorized");
    assert.ok(Array.isArray(j.error.details) && "request_id" in j.error);
    assert.equal((await turno(corpo, cabecalhos({ Authorization: "Bearer chave-errada-com-tamanho-ok" }))).status, 401);
    assert.equal((await turno(corpo, { Authorization: `Bearer ${CHAVE_INTERNA_FALSA}`, "Content-Type": "application/json" })).status, 401);
    assert.equal(c.claude.chamadas.length, 0, "nada chega ao modelo sem credencial");
  });

  it("valida o corpo e a rota", async () => {
    assert.equal((await turno({ thread_id: "s1", message: { kind: "user_text", text: "" } })).status, 400);
    assert.equal((await turno({ thread_id: "s1", message: { kind: "user_text", text: "oi" }, intruso: 1 })).status, 400);
    assert.equal((await turno({ thread_id: "s1", message: { kind: "action_result", action_id: "a", decision: "talvez" } })).status, 400);
    const naoJson = await fetch(`${base}/v1/chat/turn`, { method: "POST", headers: cabecalhos(), body: "{" });
    assert.equal(naoJson.status, 400);
    assert.equal((await fetch(`${base}/v1/outra`, { headers: cabecalhos() })).status, 404);
    const grande = await turno({ thread_id: "s1", message: { kind: "user_text", text: "a".repeat(1_100_000) } });
    assert.equal(grande.status, 413);
  });

  it("responde em SSE com eventos nomeados, ids crescentes e sem vazar chave", async () => {
    const r = await turno({ thread_id: "sse-1", message: { kind: "user_text", text: "Oi" } });
    assert.equal(r.status, 200);
    assert.match(r.headers.get("content-type") ?? "", /^text\/event-stream/);
    assert.match(r.headers.get("cache-control") ?? "", /no-cache/);
    const bruto = await r.text();
    const eventos = lerSse(bruto);
    assert.deepEqual(eventos.map((e) => e.event).filter((n, i, a) => a.indexOf(n) === i), ["layer", "text_delta", "usage", "done"]);
    const ids = eventos.map((e) => Number(e.id));
    assert.deepEqual(ids, ids.map((_, i) => i + 1));
    assert.equal(eventos.filter((e) => e.event === "text_delta").map((e) => e.data["text"]).join(""), "Olá do servidor.");
    assert.equal(eventos.at(-1)!.data["stop_reason"], "end_turn");
    for (const segredo of [CHAVE_ANTHROPIC_FALSA, CHAVE_INTERNA_FALSA]) assert.ok(!bruto.includes(segredo));
    // A sessão do usuário viaja até a porta interna.
    assert.ok(c.painel.estado.requisicoes.some((q) => q.sessao === "sessao-do-usuario"));
  });

  it("fluxo de confirmação de ponta a ponta: pedido, encerramento do turno e retomada", async () => {
    const c2 = await criarCenario((_p, i) =>
      i === 0
        ? { content: [usarFerramenta("tu_1", "arquivar_projeto", { project: "site-institucional", reason: "encerrado", summary: "Arquivar o projeto site-institucional" })] }
        : { content: [texto("Ok, nada foi arquivado.")] },
    );
    const srv = criarServidor(c2.dep);
    await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
    const url = `http://127.0.0.1:${(srv.address() as AddressInfo).port}/v1/chat/turn`;
    try {
      const post = (corpo: unknown) => fetch(url, { method: "POST", headers: cabecalhos(), body: JSON.stringify(corpo) });
      const ev1 = lerSse(await (await post({ thread_id: "conf-1", message: { kind: "user_text", text: "Arquive o site" } })).text());
      const pedido = ev1.find((e) => e.event === "confirmation_request")!;
      assert.equal(pedido.data["tool"], "arquivar_projeto");
      assert.equal(ev1.at(-1)!.data["stop_reason"], "awaiting_confirmation");
      assert.equal(c2.painel.estado.comandos.length, 0);
      const ev2 = lerSse(await (await post({ thread_id: "conf-1", message: { kind: "action_result", action_id: pedido.data["action_id"], decision: "rejected" } })).text());
      assert.equal(ev2.at(-1)!.data["stop_reason"], "end_turn");
      assert.equal(c2.painel.estado.comandos.length, 0);
    } finally {
      await new Promise<void>((ok) => {
        srv.closeAllConnections();
        srv.close(() => ok());
      });
      await c2.fechar();
    }
  });

  it("segunda mensagem na mesma conversa em andamento recebe 409", async () => {
    let liberar: (() => void) | undefined;
    const trava = new Promise<void>((ok) => (liberar = ok));
    const c3 = await criarCenario(async () => {
      await trava;
      return { content: [texto("depois da trava")] };
    });
    const srv = criarServidor(c3.dep);
    await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
    const url = `http://127.0.0.1:${(srv.address() as AddressInfo).port}/v1/chat/turn`;
    try {
      const corpo = JSON.stringify({ thread_id: "ocupada", message: { kind: "user_text", text: "A" } });
      const primeira = fetch(url, { method: "POST", headers: cabecalhos(), body: corpo });
      await new Promise((r) => setTimeout(r, 80));
      const segunda = await fetch(url, { method: "POST", headers: cabecalhos(), body: corpo });
      assert.equal(segunda.status, 409);
      liberar?.();
      assert.equal((await primeira).status, 200);
    } finally {
      liberar?.();
      await new Promise<void>((ok) => {
        srv.closeAllConnections();
        srv.close(() => ok());
      });
      await c3.fechar();
    }
  });
});
