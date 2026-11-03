// D1: ferramentas da frota do Grok: no fim do catálogo, classes, esquema estrito, rota certa e a conversa que vai junto.
import assert from "node:assert/strict";
import { comAviso } from "../src/metodo.ts";
import { describe, it } from "node:test";
import { ferramentasParaApi, obterFerramenta } from "../src/tools/catalog.ts";
import type { ToolCtx } from "../src/tools/tipos.ts";

const NOVAS = ["ver_frota", "ver_conversa_com_agente", "falar_com_agente", "pedir_ao_bot_central", "avisar_painel"];
type Chamada = { metodo: "ler" | "escrever"; caminho: string; dados: unknown; chave?: string };

function ctxFalso(): { ctx: ToolCtx; chamadas: Chamada[] } {
  const chamadas: Chamada[] = [];
  const painel = {
    async ler(caminho: string, dados?: unknown) {
      chamadas.push({ metodo: "ler", caminho, dados });
      return { items: [{ slug: "grok-machine" }] };
    },
    async escrever(caminho: string, dados: unknown, chave: string) {
      chamadas.push({ metodo: "escrever", caminho, dados, chave });
      return { command_id: "c1", bot: "grok-task-giver", bot_name: "Task Giver", focus_name: "Task Giver" };
    },
  };
  return { ctx: { painel, threadId: "thr-1", toolUseId: "tu-1", config: { reposPermitidos: ["*"] }, async delegar() { throw new Error("não usado"); } } as unknown as ToolCtx, chamadas };
}
const ferr = (n: string) => {
  const f = obterFerramenta(n);
  assert.ok(f, n);
  return f;
};
const aceita = (n: string, v: unknown) => ferr(n).schema.safeParse(v).success;

describe("D1: ferramentas da frota do Grok", () => {
  it("entram no fim do catálogo, na ordem, e nenhuma pede confirmação", () => {
    const todas = ferramentasParaApi().map((t) => t.name).filter((n) => !["pedir_a_vps", "repo_pelo_cursor", "ver_agente_cursor", "achar_no_repo", "ver_pedido_na_vps"].includes(n));
    assert.deepEqual(todas.slice(-26, -21), NOVAS);
    assert.deepEqual(todas.slice(-21, -19), ["ver_metricas_de_velocidade", "ver_maquinas_e_workers"]);
    assert.deepEqual(todas.slice(-19, -17), ["invocar_distilla", "atribuir_distilla"]);
    assert.deepEqual(todas.slice(-17, -13), ["lembrar", "memorizar", "ver_indice_da_memoria", "ler_por_delegacao"]);
    assert.deepEqual(todas.slice(-13, -9), ["ver_conversas_whatsapp", "ler_conversa_whatsapp", "buscar_no_whatsapp", "resumo_comercial"]);
    assert.equal(todas.at(-9), "ver_manual_de_bordo");
    assert.deepEqual(todas.slice(-8, -5), ["delegar_redacao", "consultar_opus", "pedir_briefing_ao_diretor"]);
    assert.deepEqual(todas.slice(-5, -2), ["edwin_ver_pedido", "edwin_gravar_blocos", "edwin_etapa"]);
    assert.deepEqual(todas.slice(-2), ["ver_proposta", "gerar_proposta"]);
    for (const n of NOVAS) assert.equal(typeof ferr(n).executar, "function", n);
    assert.equal(ferr("ver_frota").class, "read");
    assert.equal(ferr("falar_com_agente").class, "internal_write");
  });

  it("esquema estrito: papel, intenção e campo extra", () => {
    assert.equal(aceita("pedir_ao_bot_central", { role: "task_giver", text: "crie o bot" }), true);
    assert.equal(aceita("pedir_ao_bot_central", { role: "faxineiro", text: "x" }), false);
    assert.equal(aceita("falar_com_agente", { agent: "k2con-api--claude-code--x", text: "oi", intent: "fofoca" }), false);
    assert.equal(aceita("falar_com_agente", { agent: "Grok Machine", text: "oi" }), false);
    assert.equal(aceita("avisar_painel", { kind: "update_done", segredo: 1 }), false);
  });

  it("chamam as rotas certas e levam esta conversa", async () => {
    const { ctx, chamadas } = ctxFalso();
    await ferr("ver_frota").executar!(ctx, { project: "k2con" });
    await ferr("ver_conversa_com_agente").executar!(ctx, {});
    await ferr("ver_conversa_com_agente").executar!(ctx, { agent: "grok-machine" });
    await ferr("falar_com_agente").executar!(ctx, { agent: "k2con-api--claude-code--x", text: "Rode os testes" });
    await ferr("pedir_ao_bot_central").executar!(ctx, { role: "machine", text: "Atualize o gh", context: { project: "painel-a2a" } });
    await ferr("avisar_painel").executar!(ctx, { kind: "update_started" });
    assert.deepEqual(
      chamadas.map((c) => `${c.metodo} ${c.caminho}`),
      ["ler fleet", "ler agent-messages", "ler agent-messages", "escrever agents/talk", "escrever agents/talk", "escrever notices"],
    );
    assert.equal((chamadas[1]!.dados as Record<string, unknown>).thread_id, "thr-1");
    assert.equal((chamadas[2]!.dados as Record<string, unknown>).thread_id, undefined);
    assert.deepEqual(chamadas[3]!.dados, { agent: "k2con-api--claude-code--x", text: comAviso("Rode os testes"), thread_id: "thr-1" });
    assert.deepEqual(chamadas[4]!.dados, { role: "machine", text: comAviso("Atualize o gh"), intent: "machine_job", context: { project: "painel-a2a" }, thread_id: "thr-1" });
    assert.equal(chamadas[3]!.chave, "thr-1:tu-1");
  });
  it("métricas e máquinas: leitura, rota certa e janela de 1 a 90 dias", async () => {
    const { ctx, chamadas } = ctxFalso();
    assert.equal(ferr("ver_metricas_de_velocidade").class, "read");
    assert.equal(ferr("ver_maquinas_e_workers").class, "read");
    assert.ok(aceita("ver_metricas_de_velocidade", { days: 30 }));
    assert.ok(!aceita("ver_metricas_de_velocidade", { days: 0 }));
    assert.ok(!aceita("ver_maquinas_e_workers", { kind: "planetas" }));
    await ferr("ver_metricas_de_velocidade").executar!(ctx, { days: 14 });
    await ferr("ver_maquinas_e_workers").executar!(ctx, { kind: "vms", project: "painel-a2a" });
    assert.deepEqual(chamadas.map((c) => [c.caminho, c.dados]), [["metrics/speed", { days: 14 }], ["compute", { kind: "vms", project: "painel-a2a" }]]);
  });
});
