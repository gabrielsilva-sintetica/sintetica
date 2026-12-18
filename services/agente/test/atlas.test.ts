// Atlas (camada 1) sem modelo: o pedido da camada 2 vira um turno do laço de sempre (esforço alto, ferramentas nativas),
// cada pedido abre a sua conversa, a resposta sai do bloco json, e o MCP atende initialize, tools/list e tools/call.
import assert from "node:assert/strict";
import http from "node:http";
import { after, describe, it } from "node:test";
import { atenderMcp } from "../src/atlas/mcp.ts";
import { montarBaseDoAtlas, REFERENCIAS_DO_ATLAS } from "../src/atlas/base.ts";
import { lerResposta, textoDoPedido } from "../src/atlas/pedido.ts";
import { pedirAoAtlas } from "../src/atlas/rodar.ts";
import { ehAtlas, eventosDoAtlas, missaoDoAtlas } from "../src/gerenciado/atlas-no-chat.ts";
import { logSilencioso } from "../src/log.ts";
import { texto, usarFerramenta } from "./support/claude-falso.ts";
import { criarCenario, type Cenario } from "./support/cenario.ts";

const abertos: Cenario[] = [];
after(async () => {
  await Promise.all(abertos.map((c) => c.fechar()));
});
const CONVERSA = "11111111-1111-4111-8111-111111111111";
const abrir = async () => CONVERSA;
const FIM = '```json\n{"status":"feito","agente_escolhido":"atlas","por_que":"listei","resultado":"2 tarefas","ponteiros":["tasks"]}\n```';

describe("Atlas: pedido vira turno do laço", () => {
  it("roda com esforço alto, usa as ferramentas nativas e devolve o json do fim", async () => {
    const c = await criarCenario((_p, i) => (i === 0 ? { content: [usarFerramenta("tu_1", "listar_tarefas", { project: "painel-a2a" })] } : { content: [texto(`Pronto.\n${FIM}`)] }));
    abertos.push(c);
    const r = await pedirAoAtlas(c.dep, abrir, { intencao: "consultar_dados", pedido: "Tarefas do painel-a2a", retorno_esperado: "lista", origem: "edwin" });
    assert.equal(r.status, "feito");
    assert.equal(r.resultado, "2 tarefas");
    assert.equal(r.atlas.conversa, CONVERSA);
    assert.deepEqual(r.atlas.passos.map((p) => [p.ferramenta, p.ok]), [["listar_tarefas", true]]);
    const p = c.claude.streams[0]!.params;
    assert.equal(p.model, "claude-haiku-5-5");
    assert.deepEqual(p.output_config, { effort: "high" });
    assert.ok((p.tools?.length ?? 0) > 20, "todas as ferramentas do Vega");
    const msg = JSON.stringify(p.messages[0]);
    assert.match(msg, /pedido_da_camada_2 origem=\\"edwin\\"/);
    assert.ok(c.painel.estado.requisicoes.some((q) => q.caminho === "/v1/interno/tasks" && q.sessao === "atlas-mcp"));
  });

  it("a Distilla gerenciada pede com a própria origem", () => {
    const t = textoDoPedido({ intencao: "executar_no_painel", pedido: "conferir o ramo", retorno_esperado: "id do pedido", origem: "distilla" });
    assert.match(t, /origem="distilla"/);
    assert.match(t, /\(o Distilla\)/);
  });

  it("sem bloco json, o texto inteiro vira o resultado", () => {
    assert.deepEqual(lerResposta("só texto", "feito"), { status: "feito", agente_escolhido: "atlas", por_que: "", resultado: "só texto", ponteiros: [] });
    assert.equal(lerResposta('a ```json\n{"status":"nada"}\n``` b', "erro").status, "erro");
  });

  it("o texto do pedido é fixo (cache) e não leva a conversa do Atlas", () => {
    const t = textoDoPedido({ intencao: "outro", pedido: "x", retorno_esperado: "y", conversa_do_atlas: CONVERSA });
    assert.ok(!t.includes(CONVERSA));
    assert.equal(t, textoDoPedido({ intencao: "outro", pedido: "x", retorno_esperado: "y" }));
  });
});

describe("Atlas no chat do VEGA gerenciado", () => {
  it("o resultado do pedir_ao_atlas vira passos e fim do cartão (evento subagent)", () => {
    assert.ok(ehAtlas("pedir_ao_atlas") && ehAtlas("mcp__atlas__pedir_ao_atlas") && !ehAtlas("ver_pedido_na_vps"));
    assert.equal(missaoDoAtlas({ intencao: "executar_no_painel", pedido: "Criar a tarefa X" }), "Criar a tarefa X");
    const ev = eventosDoAtlas("tu_1", { status: "feito", resultado: "id b90", atlas: { segundos: 7, custo_usd: 0.0036, passos: [{ ferramenta: "classificar_e_organizar", ok: true, resumo: "1 operação" }] } }, false);
    assert.deepEqual(ev.map((e) => [e.event, (e.data as { phase: string }).phase]), [["subagent", "round_start"], ["subagent", "round_done"], ["subagent", "done"]]);
    assert.equal((ev[0]!.data as { summary: string }).summary, "tarefas e demandas");
    assert.match((ev[2]!.data as { summary: string }).summary, /id b90 · 7 s · US\$ 0\.0036/);
    assert.equal((eventosDoAtlas("tu_2", { status: "erro", resultado: "falhou" }, false).at(-1)!.data as { phase: string }).phase, "error");
  });
});

describe("Atlas: BASE enxuta", () => {
  it("método do Gabriel inteiro, o resto como referência sob demanda, com índice", () => {
    const b = montarBaseDoAtlas(new URL("../../..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
    assert.match(b.texto, /^Você é o Atlas/);
    assert.match(b.texto, /ÍNDICE DA SUA BASE/);
    assert.ok(b.texto.includes('<arquivo caminho="processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md">'));
    assert.ok(b.texto.includes('<referencia caminho="docs/ambiente/MAPA_DAS_CONEXOES.md">'));
    assert.ok(REFERENCIAS_DO_ATLAS.includes("services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md"));
    assert.ok(b.caracteres < 120_000, `BASE do Atlas com ${b.caracteres} caracteres`);
  });
});

describe("Atlas: servidor MCP", () => {
  it("bearer, initialize, tools/list, notificação e tools/call", async () => {
    const c = await criarCenario(() => ({ content: [texto(FIM)] }));
    abertos.push(c);
    const token = "t".repeat(40);
    const srv = http.createServer((req, res) => void atenderMcp({ dep: c.dep, abrir, token, log: logSilencioso }, req, res));
    await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
    after(() => srv.close());
    const url = `http://127.0.0.1:${(srv.address() as { port: number }).port}/mcp`;
    const post = (corpo: unknown, bearer = token) =>
      fetch(url, { method: "POST", headers: { Authorization: `Bearer ${bearer}`, "Content-Type": "application/json", Accept: "application/json, text/event-stream" }, body: JSON.stringify(corpo) });
    assert.equal((await post({ jsonrpc: "2.0", id: 1, method: "ping" }, "errado")).status, 401);
    const ini = (await (await post({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } })).json()) as { result: { protocolVersion: string } };
    assert.equal(ini.result.protocolVersion, "2025-06-18");
    assert.equal((await post({ jsonrpc: "2.0", method: "notifications/initialized" })).status, 202);
    const lista = (await (await post({ jsonrpc: "2.0", id: 2, method: "tools/list" })).json()) as { result: { tools: { name: string }[] } };
    assert.deepEqual(lista.result.tools.map((t) => t.name), ["pedir_ao_atlas", "ver_pedido_na_vps", "adicionar_conta", "testar_conta"]);
    const chamada = (await (await post({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "pedir_ao_atlas", arguments: { intencao: "outro", pedido: "oi", retorno_esperado: "texto" } } })).json()) as {
      result: { content: { text: string }[]; isError: boolean };
    };
    assert.equal(chamada.result.isError, false);
    assert.equal((JSON.parse(chamada.result.content[0]!.text) as { status: string }).status, "feito");
    const ruim = (await (await post({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "pedir_ao_atlas", arguments: { pedido: "sem intenção" } } })).json()) as { result: { isError: boolean } };
    assert.equal(ruim.result.isError, true);
  });
});
