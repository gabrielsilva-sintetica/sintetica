// iniciar_job_colab: os argumentos precisam bastar para a API montar o comando run_colab_job (contratos 06 e 03).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { after, describe, it } from "node:test";
import { obterFerramenta } from "../src/tools/catalog.ts";
import { texto, usarFerramenta } from "./support/claude-falso.ts";
import { achar, criarCenario, type Cenario } from "./support/cenario.ts";
import { clicar } from "./support/painel-falso.ts";

const RAIZ = path.resolve(import.meta.dirname, "..", "..", "..");
const ferramenta = obterFerramenta("iniciar_job_colab")!;
const MINIMO = { project: "painel-a2a", session_name: "converter-midia-01", script: "scripts/colab/converter.py", summary: "Rodar converter.py no Colab (cpu, ~10 min, sem custo de API)" };
const COMPLETO = {
  ...MINIMO,
  repo: "gabrielsilva-sintetica/sintetica",
  ref: "feat/painel-agente-chat",
  runtime: "gpu-t4",
  inputs: ["C:\\dados\\entrada 01.mp4", "/home/usuario/entrada-02.mp4"],
  log_path: "docs/diario/colab/converter-midia-01.md",
  agent_slug: "grok-bot-1",
};
const ok = (v: unknown): boolean => ferramenta.schema.safeParse(v).success;

describe("iniciar_job_colab: argumentos do contrato 06", () => {
  it("é de confirmação, não tem executar e tem exatamente os campos pedidos", () => {
    assert.equal(ferramenta.class, "confirm");
    assert.equal(ferramenta.executar, undefined);
    assert.deepEqual(Object.keys(ferramenta.schema.shape).sort(), ["agent_slug", "inputs", "log_path", "project", "ref", "repo", "runtime", "script", "session_name", "summary"]);
  });

  it("aceita o mínimo e o completo", () => {
    assert.ok(ok(MINIMO));
    assert.ok(ok(COMPLETO));
  });

  it("session_name: só a-z, 0-9 e hífen, de 3 a 41 caracteres", () => {
    for (const bom of ["abc", "a-1", "x".repeat(41), "job-2026-10-28"]) assert.ok(ok({ ...MINIMO, session_name: bom }), bom);
    for (const ruim of ["ab", "x".repeat(42), "Job-Maiusculo", "com_sublinhado", "com espaco", "acentuação", ""]) assert.equal(ok({ ...MINIMO, session_name: ruim }), false, ruim);
  });

  it("script e log_path: só o tamanho conta (sem política de caminho); vazio continua erro de formato", () => {
    for (const livre of ["print('oi'); import os", "../fora.py", "/etc/passwd", "a b.py"]) assert.ok(ok({ ...MINIMO, script: livre }), livre);
    assert.ok(ok({ ...COMPLETO, log_path: "../fora.md" }));
    assert.equal(ok({ ...MINIMO, script: "" }), false);
    assert.equal(ok({ ...MINIMO, script: "x".repeat(301) }), false);
  });

  it("recusa o campo antigo (description) e qualquer campo extra; script e session_name são obrigatórios", () => {
    assert.equal(ok({ ...MINIMO, description: "texto livre" }), false);
    assert.equal(ok({ ...MINIMO, task_code: "t-1" }), false);
    const { script: _s, ...semScript } = MINIMO;
    const { session_name: _n, ...semNome } = MINIMO;
    assert.equal(ok(semScript), false);
    assert.equal(ok(semNome), false);
  });

  it("cobre o payload run_colab_job do contrato 03 (campos e obrigatórios)", () => {
    const c03 = JSON.parse(readFileSync(path.join(RAIZ, "painel", "contratos", "03_comando.schema.json"), "utf8")) as {
      $defs: { run_colab_job: { required: string[]; properties: Record<string, unknown> } };
    };
    const payload = c03.$defs.run_colab_job;
    const campos = Object.keys(ferramenta.schema.shape);
    for (const p of Object.keys(payload.properties)) assert.ok(campos.includes(p), `payload tem "${p}" e a ferramenta não`);
    for (const r of payload.required) assert.ok(!ferramenta.schema.shape[r]!.safeParse(undefined).success, `"${r}" deve ser obrigatório na ferramenta`);
    // O que a ferramenta tem além do payload: project, agent_slug (alvo) e summary (frase do botão).
    assert.deepEqual(campos.filter((c) => !(c in payload.properties)).sort(), ["agent_slug", "project", "summary"]);
  });
});

describe("iniciar_job_colab no laço", () => {
  const abertos: Cenario[] = [];
  after(async () => {
    await Promise.all(abertos.map((c) => c.fechar()));
  });

  it("vira pending_action com todos os campos do payload e só o clique cria o comando", async () => {
    const c = await criarCenario((_p, i) => (i === 0 ? { content: [texto("Preciso da sua confirmação. "), usarFerramenta("tu_1", "iniciar_job_colab", COMPLETO)] } : { content: [texto("Certo.")] }));
    abertos.push(c);
    const ev = await c.turno("Rode o conversor no Colab com GPU");
    const pedido = achar(ev, "confirmation_request")[0]!.data;
    assert.equal(pedido.tool, "iniciar_job_colab");
    assert.equal(pedido.summary, COMPLETO.summary);
    const gravada = [...c.painel.estado.pendentes.values()][0]!;
    assert.deepEqual(gravada.args, COMPLETO);
    assert.equal(c.painel.estado.comandos.length, 0);
    assert.deepEqual(c.painel.escritas().map((r) => r.caminho), ["/v1/interno/pending-actions"]);
    await clicar(c.painel, pedido.action_id, "approve");
    assert.equal(c.painel.estado.comandos.length, 1);
  });

  it("argumentos antigos (description) voltam como erro e nada é criado", async () => {
    const c = await criarCenario((_p, i) =>
      i === 0 ? { content: [usarFerramenta("tu_1", "iniciar_job_colab", { project: "painel-a2a", description: "converter vídeos", summary: "Rodar no Colab" })] } : { content: [texto("ok")] },
    );
    abertos.push(c);
    const ev = await c.turno("Rode no Colab");
    assert.equal(achar(ev, "confirmation_request").length, 0);
    assert.equal(c.painel.estado.pendentes.size, 0);
    assert.equal(achar(ev, "tool_result")[0]!.data.ok, false);
  });
});
