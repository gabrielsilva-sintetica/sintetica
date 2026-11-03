// Agentes gerenciados no chat (02/11): fluxo do turno sem modelo (L7). Cliente falso da Claude Platform com os eventos
// que a sonda real de 02/11 mostrou (event_start/event_delta, agent.message, span.model_request_end, session.usage,
// session.status_idle), resultado do Atlas MCP e painel falso que grava o uso.
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import type Anthropic from "@anthropic-ai/sdk";
import type { SseEvent } from "../src/events.ts";
import { carregarAgentesGerenciados } from "../src/gerenciado/agentes.ts";
import { ArmazemDeSessoes } from "../src/gerenciado/sessoes.ts";
import { quemDoTime, recursosDaSessao, rodarTurnoGerenciado, type DependenciasGerenciadas } from "../src/gerenciado/turno.ts";
import { criarLogger } from "../src/log.ts";
import type { LinhaDeUso, PainelApi } from "../src/painel/client.ts";

type Ev = Record<string, unknown>;

function clienteFalso(roteiro: (enviado: Ev[]) => Ev[], fios: Ev[] = []) {
  const criadas: Ev[] = [];
  const enviados: Ev[] = [];
  let fila: Ev[] = [];
  let acordar: (() => void) | null = null;
  const cliente = {
    beta: {
      sessions: {
        async create(p: Ev) {
          criadas.push(p);
          return { id: `sesn_falsa_${criadas.length}` };
        },
        async retrieve() {
          return { status: "idle", usage: { active_seconds: 2, list_cost: { amount: "0" } } };
        },
        threads: {
          async *list() {
            yield* fios;
          },
        },
        events: {
          async stream() {
            return {
              async *[Symbol.asyncIterator]() {
                for (;;) {
                  while (fila.length) yield fila.shift();
                  await new Promise<void>((r) => (acordar = r));
                }
              },
            };
          },
          async send(_id: string, corpo: { events: Ev[] }) {
            enviados.push(...corpo.events);
            fila = fila.concat(roteiro(corpo.events));
            acordar?.();
          },
        },
      },
    },
  };
  return { cliente: cliente as unknown as Anthropic, criadas, enviados };
}

function painelFalso() {
  const usos: LinhaDeUso[] = [];
  const escritas: { caminho: string; corpo: unknown }[] = [];
  const painel = {
    async registrarUso(l: LinhaDeUso) {
      usos.push(l);
    },
    async escrever(caminho: string, corpo: unknown) {
      escritas.push({ caminho, corpo });
      return { status: "ok" };
    },
  } as unknown as PainelApi;
  return { painel, usos, escritas };
}

const fimDoTurno = (custoCentavos = "0"): Ev[] => [
  { type: "span.model_request_end", id: `sevt_fim_${Math.random()}`, model_usage: { input_tokens: 4, output_tokens: 128, cache_creation_input_tokens: 5066, cache_read_input_tokens: 0 } },
  { type: "session.usage", usage: { active_seconds: 1.4, list_cost: { amount: custoCentavos } } },
  { type: "session.status_idle", stop_reason: { type: "end_turn" } },
];

function deps(cliente: Anthropic): DependenciasGerenciadas {
  return { cliente, agentes: carregarAgentesGerenciados("/nao/existe.json"), sessoes: new ArmazemDeSessoes(), tetoDaSessaoUsd: 1 };
}

const pedido = (threadId: string, extra: Partial<Parameters<typeof rodarTurnoGerenciado>[3]> = {}) => ({
  threadId,
  agente: carregarAgentesGerenciados("/nao/existe.json").get("vega-gerenciado")!,
  texto: "Oi Vega",
  mode: "chat" as const,
  gastoUsd: 0,
  tetoUsd: 20,
  ...extra,
});

describe("VEGA gerenciado no chat", () => {
  it("abre a sessão com orçamento, transmite o texto e grava o uso na conta vega", async () => {
    const f = clienteFalso((evs) =>
      evs[0]?.["type"] === "user.message"
        ? [
            { type: "event_start", event: { id: "m1", type: "agent.message" } },
            { type: "event_delta", event_id: "m1", delta: { content: { type: "text", text: "Ok, " } } },
            { type: "agent.message", id: "m1", content: [{ type: "text", text: "Ok, estou no painel." }] },
            ...fimDoTurno(),
          ]
        : [],
    );
    const p = painelFalso();
    const ev: SseEvent[] = [];
    await rodarTurnoGerenciado(deps(f.cliente), p.painel, criarLogger("error"), pedido("t1"), (e) => ev.push(e));
    assert.equal(f.criadas.length, 1);
    assert.deepEqual(f.criadas[0]?.["budget"], { type: "limit", max_list_cost: { amount: "100", currency: "USD" } });
    assert.equal(ev.filter((e) => e.event === "text_delta").map((e) => (e.data as { text: string }).text).join(""), "Ok, estou no painel.");
    assert.ok(p.usos.length >= 1);
    assert.ok(p.usos.every((u) => u.conta === "vega" && u.thread_id === "t1"));
    assert.equal(p.usos[0]?.purpose, "vega-gerenciado");
    const done = ev.find((e) => e.event === "done")?.data as { stop_reason: string; turn_cost_usd: number };
    assert.equal(done.stop_reason, "end_turn");
    assert.ok(done.turn_cost_usd > 0);
  });

  it("retoma a mesma sessão na segunda mensagem da conversa", async () => {
    const f = clienteFalso((evs) => (evs[0]?.["type"] === "user.message" ? [{ type: "agent.message", id: `m${Math.random()}`, content: [{ type: "text", text: "ok" }] }, ...fimDoTurno()] : []));
    const d = deps(f.cliente);
    const p = painelFalso();
    await rodarTurnoGerenciado(d, p.painel, criarLogger("error"), pedido("t2"), () => undefined);
    await rodarTurnoGerenciado(d, p.painel, criarLogger("error"), pedido("t2", { texto: "e agora?" }), () => undefined);
    assert.equal(f.criadas.length, 1);
    assert.equal(f.enviados.filter((e) => e["type"] === "user.message").length, 2);
  });

  it("ferramenta customizada não roda no painel: devolve erro para a sessão seguir (o Atlas é MCP)", async () => {
    const f = clienteFalso((evs) => {
      const t = evs[0]?.["type"];
      if (t === "user.message") return [{ type: "agent.custom_tool_use", id: "ct1", name: "pedir_a_camada_1", input: { pedido: "quantos usuários?" } }, { type: "session.status_idle", stop_reason: { type: "requires_action" } }];
      if (t === "user.custom_tool_result") return [{ type: "agent.message", id: "m2", content: [{ type: "text", text: "Vou pelo MCP." }] }, ...fimDoTurno()];
      return [];
    });
    const p = painelFalso();
    const ev: SseEvent[] = [];
    await rodarTurnoGerenciado(deps(f.cliente), p.painel, criarLogger("error"), pedido("t3"), (e) => ev.push(e));
    const resultado = f.enviados.find((e) => e["type"] === "user.custom_tool_result");
    assert.equal(resultado?.["custom_tool_use_id"], "ct1");
    assert.equal(resultado?.["is_error"], true);
    assert.deepEqual(ev.filter((e) => e.event === "tool_call" || e.event === "tool_result").map((e) => e.event), ["tool_call", "tool_result"]);
    assert.ok(!p.usos.some((u) => u.purpose === "atlas"));
    assert.equal((ev.find((e) => e.event === "done")?.data as { stop_reason: string }).stop_reason, "end_turn");
  });

  it("sem estado.json valem os padrões do MCP (VEGA v7, Edwin v2, Spider v1, Distilla v1, ambiente do MCP e cofre)", () => {
    const a = carregarAgentesGerenciados("/nao/existe.json");
    assert.equal(a.get("vega-gerenciado")?.versao, 7);
    assert.equal(a.get("distilla-gerenciada")?.agentId, "agent_01V89zGggBXEEjXyki2dmMTb");
    // com a Distilla no time, o VEGA roda no ambiente da frente de front (o time divide o contêiner da sessão)
    assert.equal(a.get("vega-gerenciado")?.environmentId, "env_016GrZAM3SMPC851SD1N7sk6");
    assert.equal(a.get("edwin-gerenciado")?.environmentId, "env_015e2axzJnFkGfPCe5aXg4M8");
    assert.deepEqual(a.get("vega-gerenciado")?.vaultIds, ["vlt_011Cgf5wDQq1LgvMZ1Gc8zhh"]);
    assert.equal(a.get("edwin-gerenciado")?.agentId, "agent_019L6wSkvfvH79dvtJ2psdHL");
    assert.equal(a.get("spider-gerenciado")?.modelo, "claude-sonnet-5-5");
    assert.equal(a.get("spider-gerenciado")?.versao, 1);
  });

  it("Spider gerenciado pelo estado: versão com conselheiro (sozinho), memória dele, ambiente e cofre do MCP", () => {
    const pasta = mkdtempSync(path.join(os.tmpdir(), "gerenciados-"));
    const arquivo = path.join(pasta, "estado.json");
    writeFileSync(arquivo, JSON.stringify({ ambiente_mcp: "env_mcp", cofre_atlas: "vlt_1", agente: "agent_v", versao: 6, spider: "agent_s", spider_versao: 1, spider_versao_time: 2, memoria_spider: "mem_s" }));
    const s = carregarAgentesGerenciados(arquivo).get("spider-gerenciado")!;
    assert.deepEqual([s.agentId, s.versao, s.memoryStoreId, s.environmentId, s.vaultIds], ["agent_s", 1, "mem_s", "env_mcp", ["vlt_1"]]);
  });

  it("respeita o teto: conversa sem saldo não abre sessão; orçamento é o menor entre sessão e o que resta", async () => {
    const f = clienteFalso(() => fimDoTurno());
    const p = painelFalso();
    const ev: SseEvent[] = [];
    await rodarTurnoGerenciado(deps(f.cliente), p.painel, criarLogger("error"), pedido("t4", { gastoUsd: 20, tetoUsd: 20 }), (e) => ev.push(e));
    assert.equal(f.criadas.length, 0);
    assert.equal((ev.find((e) => e.event === "done")?.data as { stop_reason: string }).stop_reason, "cost_ceiling");
    await rodarTurnoGerenciado(deps(f.cliente), p.painel, criarLogger("error"), pedido("t5", { gastoUsd: 19.7, tetoUsd: 20 }), () => undefined);
    assert.deepEqual(f.criadas[0]?.["budget"], { type: "limit", max_list_cost: { amount: "30", currency: "USD" } });
  });

  it("com o Atlas como MCP: ambiente do MCP, cofre na sessão, Edwin pelo id do estado, custo do Atlas só no resumo", async () => {
    const pasta = mkdtempSync(path.join(os.tmpdir(), "gerenciados-"));
    const arquivo = path.join(pasta, "estado.json");
    writeFileSync(arquivo, JSON.stringify({ ambiente: "env_velho", ambiente_mcp: "env_mcp", cofre_atlas: "vlt_1", agente: "agent_v", versao: 4, edwin: "agent_e", edwin_versao: 1, memoria_edwin: "mem_e" }));
    const agentes = carregarAgentesGerenciados(arquivo);
    const edwin = agentes.get("edwin-gerenciado")!;
    assert.equal(edwin.agentId, "agent_e");
    assert.equal(edwin.memoryStoreId, "mem_e");
    assert.equal(agentes.get("vega-gerenciado")?.environmentId, "env_mcp");
    const f = clienteFalso((evs) =>
      evs[0]?.["type"] === "user.message"
        ? [
            { type: "session.thread_status_running", session_thread_id: "sthr_principal" },
            { type: "agent.mcp_tool_use", id: "mt1", name: "pedir_ao_atlas", input: { pedido: "criar tarefa" } },
            { type: "agent.mcp_tool_result", mcp_tool_use_id: "mt1", content: [{ type: "text", text: JSON.stringify({ status: "feito", atlas: { conversa: "c-atlas-1", custo_usd: 0.0007, segundos: 3, passos: [{ ferramenta: "organize" }] } }) }] },
            { type: "agent.message", id: "m9", content: [{ type: "text", text: "Feito." }] },
            ...fimDoTurno(),
          ]
        : [],
    );
    const p = painelFalso();
    const ev: SseEvent[] = [];
    await rodarTurnoGerenciado({ ...deps(f.cliente), agentes }, p.painel, criarLogger("error"), { ...pedido("t7"), agente: edwin }, (e) => ev.push(e));
    assert.equal(f.criadas[0]?.["environment_id"], "env_mcp");
    assert.deepEqual(f.criadas[0]?.["vault_ids"], ["vlt_1"]);
    assert.deepEqual(f.criadas[0]?.["agent"], { type: "agent", id: "agent_e", version: 1 });
    assert.ok(!p.usos.some((u) => u.purpose === "atlas"), "o Atlas grava o próprio uso; o painel não grava de novo");
    assert.deepEqual(p.escritas, [{ caminho: "threads/c-atlas-1/dono", corpo: { como_a_conversa: "t7" } }]);
    assert.match(JSON.stringify(ev.find((e) => e.event === "tool_result")?.data), /Atlas: feito/);
  });

  it("Distilla gerenciada: Sonnet alto, ambiente de front, repositório montado com o token; o VEGA leva o repositório e a memória dela", async () => {
    const pasta = mkdtempSync(path.join(os.tmpdir(), "gerenciados-"));
    const arquivo = path.join(pasta, "estado.json");
    writeFileSync(
      arquivo,
      JSON.stringify({ ambiente_mcp: "env_mcp", ambiente_front: "env_front", cofre_atlas: "vlt_1", agente: "agent_v", versao: 6, memoria: "mem_v", edwin: "agent_e", distilla: "agent_d", distilla_versao: 1, memoria_distilla: "mem_d", vega_com_distilla: true }),
    );
    const agentes = carregarAgentesGerenciados(arquivo);
    const distilla = agentes.get("distilla-gerenciada")!;
    assert.equal(distilla.modelo, "claude-sonnet-5-5");
    assert.equal(distilla.esforco, "high");
    assert.equal(distilla.environmentId, "env_front");
    assert.equal(agentes.get("edwin-gerenciado")?.environmentId, "env_mcp");
    const vega = agentes.get("vega-gerenciado")!;
    assert.equal(vega.environmentId, "env_front");
    const recursosDoVega = recursosDaSessao(vega, "tok");
    assert.deepEqual(recursosDoVega.map((r) => (r.type === "memory_store" ? r.memory_store_id : r.mount_path)), ["mem_v", "mem_d", "/workspace/sintetica"]);
    assert.ok(recursosDoVega.every((r) => r.type !== "memory_store" || r.access === "read_only"));
    assert.equal(recursosDaSessao(distilla, undefined).length, 1, "sem token, só a memória");

    const f = clienteFalso(() => fimDoTurno());
    const ev: SseEvent[] = [];
    await rodarTurnoGerenciado({ ...deps(f.cliente), agentes, githubToken: "tok" }, painelFalso().painel, criarLogger("error"), { ...pedido("t8"), agente: distilla }, (e) => ev.push(e));
    const repo = (f.criadas[0]?.["resources"] as Ev[]).find((r) => r["type"] === "github_repository");
    assert.deepEqual(repo, { type: "github_repository", url: "https://github.com/gabrielsilva-sintetica/sintetica", authorization_token: "tok", mount_path: "/workspace/sintetica", checkout: { type: "branch", name: "main" } });
    assert.equal((ev.find((e) => e.event === "layer")?.data as { effort: string }).effort, "high");
    // no time do VEGA, a chamada do fio da Distilla sai com o modelo e o nome dela
    assert.deepEqual(quemDoTime("Distilla", vega), { modelo: "claude-sonnet-5-5", purpose: "distilla-gerenciada" });
    assert.deepEqual(quemDoTime("advisor", vega), { modelo: "claude-opus-5-5", purpose: "vega-gerenciado:conselheiro" });
    assert.deepEqual(quemDoTime(undefined, vega), { modelo: "claude-haiku-5-5", purpose: "vega-gerenciado" });
  });

  it("no time do VEGA, o custo de tabela do fio da Distilla vira a linha dela e só o resto fica no ajuste", async () => {
    const pasta = mkdtempSync(path.join(os.tmpdir(), "gerenciados-"));
    const arquivo = path.join(pasta, "estado.json");
    writeFileSync(arquivo, JSON.stringify({ ambiente_mcp: "env_mcp", ambiente_front: "env_front", agente: "agent_v", versao: 7, distilla: "agent_d", vega_com_distilla: true }));
    const agentes = carregarAgentesGerenciados(arquivo);
    const fios = [
      { id: "sthr_principal", parent_thread_id: null, agent: { name: "VEGA" }, usage: { list_cost: { amount: "1" } } },
      { id: "sthr_d", parent_thread_id: "sthr_principal", agent: { name: "Distilla" }, usage: { list_cost: { amount: "6" } } },
    ];
    const f = clienteFalso(
      (evs) => (evs[0]?.["type"] === "user.message" ? [{ type: "session.thread_created", id: "ev1", session_thread_id: "sthr_d", agent_name: "Distilla" }, { type: "session.thread_status_idle", session_thread_id: "sthr_d" }, ...fimDoTurno("7")] : []),
      fios,
    );
    const p = painelFalso();
    await rodarTurnoGerenciado({ ...deps(f.cliente), agentes }, p.painel, criarLogger("error"), { ...pedido("t9"), agente: agentes.get("vega-gerenciado")! }, () => undefined);
    const daDistilla = p.usos.filter((u) => u.purpose === "distilla-gerenciada");
    assert.equal(daDistilla.length, 1);
    assert.equal(daDistilla[0]?.model, "claude-sonnet-5-5");
    assert.ok(Math.abs((daDistilla[0]?.cost_usd ?? 0) - 0.06) < 1e-9);
    assert.ok(!p.usos.some((u) => u.purpose === "vega-gerenciado:ajuste"), "o resto ficou abaixo de um centavo");
  });

  it("orçamento atingido na Platform vira cost_ceiling", async () => {
    const f = clienteFalso((evs) => (evs[0]?.["type"] === "user.message" ? [{ type: "session.status_idle", stop_reason: { type: "budget_reached" } }] : []));
    const ev: SseEvent[] = [];
    await rodarTurnoGerenciado(deps(f.cliente), painelFalso().painel, criarLogger("error"), pedido("t6"), (e) => ev.push(e));
    assert.equal((ev.find((e) => e.event === "done")?.data as { stop_reason: string }).stop_reason, "cost_ceiling");
  });
});
