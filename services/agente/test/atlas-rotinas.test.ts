// Rotinas do Atlas sem modelo (contrato 03/11/2026): registro de tarefas, troca de contas e limpeza diária, contra um banco
// em memória. A simulação ponta a ponta contra o Supabase real depende da migration da sessão Supabase.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { anexarLinkDeWorker, criarRegistro, estadoDoRegistro, marcarFinalizada, marcarParada } from "../src/atlas/registro-de-tarefas.ts";
import { horaEmSaoPaulo, limpezaDiaria, reiniciarLimpeza } from "../src/atlas/rotinas.ts";
import { esquecerAvisos, planejarTrocas, verificarContas } from "../src/atlas/troca-de-contas.ts";
import { criarBancoFalso } from "./support/banco-falso.ts";

const BOTS = ["grok-machine", "grok-task-giver", "grok-vega-chat", "grok-vega-retro", "grok-bot-1"];
const cenario = () => ({
  contas_ativas: [{ camada: "diretor", provider: "grok", conta_ativa: "grok-2", grupo_ativo: "principal" }],
  ai_accounts: [
    { label: "grok-2", provider: "grok", state: "active", failover_order: 1 },
    { label: "grok-1", provider: "grok", state: "active", failover_order: 2 },
  ],
  agents: [
    ...BOTS.map((slug) => ({ slug, account_label: "grok-2", metadata: { grupo: "principal" } })),
    ...BOTS.map((slug) => ({ slug: `${slug}-b`, account_label: "grok-1", metadata: { grupo: "secundaria" } })),
  ],
});
const URL_WORKER = "https://chatgpt.com/c/abc";

describe("planejarTrocas", () => {
  it("só troca quando a conta ativa não está active, e vai para a próxima ativa do mesmo provedor com o grupo dela", () => {
    const c = cenario();
    assert.deepEqual(planejarTrocas(c.contas_ativas, c.ai_accounts, c.agents).planos, []);
    const contas = [{ ...c.ai_accounts[0]!, state: "limit_reached", limit_resets_at: "2026-11-05" }, c.ai_accounts[1]!];
    const { planos } = planejarTrocas(c.contas_ativas, contas, c.agents);
    assert.equal(planos.length, 1);
    assert.equal(planos[0]!.para, "grok-1");
    assert.equal(planos[0]!.grupo_para, "secundaria");
    assert.deepEqual(planos[0]!.bots_para, [...BOTS.map((s) => `${s}-b`)].sort());
  });
  it("sem conta ativa para ir, registra sem_destino em vez de trocar", () => {
    const c = cenario();
    const contas = c.ai_accounts.map((a) => ({ ...a, state: "limit_reached" }));
    const r = planejarTrocas(c.contas_ativas, contas, c.agents);
    assert.equal(r.planos.length, 0);
    assert.equal(r.sem_destino.length, 1);
  });
});

describe("troca de contas ponta a ponta (banco em memória)", () => {
  const md = (slug: string) => `# memórias ${slug}\n- projeto painel-a2a em curso`;
  it("troca, manda aos bots do outro grupo, religa registros, audita e é idempotente; repete 3 vezes", async () => {
    for (let rodada = 1; rodada <= 3; rodada++) {
      const banco = criarBancoFalso(cenario());
      const lidos: string[] = [];
      const deps = { banco, lerMd: async (c: string) => (lidos.push(c), c.includes("task-giver") ? md(c) : null) };
      const reg = await criarRegistro(banco, { projeto: "painel-a2a", titulo: "Rodar a frente de teste", camada: "diretor", conta_label: "grok-2", grupo: "principal", md_continuidade: "docs/diario/execucoes/X--MD_EXECUCAO.md" });
      await anexarLinkDeWorker(banco, reg.id, { worker: "gpt", url: URL_WORKER, titulo: "chat da peça" });
      await anexarLinkDeWorker(banco, reg.id, { worker: "gpt", url: URL_WORKER, titulo: "chat da peça" }); // sem duplicar
      banco.tabelas["colab_jobs"]!.push({ id: "c1", session_name: "vm-gpu-1", state: "running" });
      const fin = await criarRegistro(banco, { projeto: "outro", titulo: "Já terminou", camada: "worker", conta_label: "grok-2" });
      await marcarFinalizada(banco, fin.id);

      // conta de teste marcada como indisponível
      banco.tabelas["ai_accounts"]![0]!["state"] = "limit_reached";
      const v = await verificarContas(deps);
      assert.equal(v.trocas.length, 1);
      const t = v.trocas[0]!;
      assert.equal(t.estado, "trocada");
      assert.equal(t.registros, 1, "só o aberto; o finalizado não entra");
      assert.equal(banco.tabelas["contas_ativas"]![0]!["conta_ativa"], "grok-1");
      assert.equal(banco.tabelas["contas_ativas"]![0]!["grupo_ativo"], "secundaria");
      assert.equal(t.colab_ativas, 1);
      // um pedido por bot do grupo novo, com o MD do gêmeo, o link do Worker e o aviso do Colab
      assert.deepEqual(banco.falarCom.map((f) => f.agent).sort(), BOTS.map((s) => `${s}-b`).sort());
      const tg = banco.falarCom.find((f) => f.agent === "grok-task-giver-b")!;
      assert.match(tg.text, /memórias continuidade\/grok\/grok-task-giver\.md/);
      assert.ok(tg.text.includes(URL_WORKER));
      assert.match(tg.text, /vm-gpu-1/);
      assert.ok(tg.text.length <= 12000);
      assert.match(banco.falarCom.find((f) => f.agent === "grok-machine-b")!.text, /sem MD de memórias/);
      assert.deepEqual(lidos.sort(), BOTS.map((s) => `continuidade/grok/${s}.md`).sort());
      // registro religado à conta nova
      const aberto = banco.tabelas["registro_tarefas"]!.find((r) => r["id"] === reg.id)!;
      assert.equal(aberto["conta_label"], "grok-1");
      assert.equal(aberto["grupo"], "secundaria");
      // auditoria: a troca (da função) e a criação de chats (do Atlas)
      const acoes = banco.tabelas["atlas_auditoria"]!.map((a) => a["acao"]);
      assert.ok(acoes.includes("troca_de_conta") && acoes.includes("criacao_de_chats"));
      // idempotente: segunda verificação não faz nada
      const antes = banco.falarCom.length;
      const v2 = await verificarContas(deps);
      assert.equal(v2.trocas.length, 0);
      assert.equal(banco.falarCom.length, antes);
      // desfaz: conta volta a active e a ativa volta ao principal, nada é trocado de novo
      banco.tabelas["ai_accounts"]![0]!["state"] = "active";
      Object.assign(banco.tabelas["contas_ativas"]![0]!, { conta_ativa: "grok-2", grupo_ativo: "principal" });
      assert.equal((await verificarContas(deps)).trocas.length, 0);
    }
  });
  it("Gerentes pela VPS: um pedido por registro de gerente, com o MD de continuidade", async () => {
    const banco = criarBancoFalso(cenario());
    await criarRegistro(banco, { projeto: "painel-a2a", titulo: "Branch do gerente", camada: "gerente", conta_label: "grok-2", repo: "gabrielsilva-sintetica/sintetica", branch: "feat/x", md_continuidade: "docs/diario/execucoes/Y--MD_EXECUCAO.md", ultimo_ponto: "terminei o passo 3" });
    banco.tabelas["ai_accounts"]![0]!["state"] = "disabled";
    const pedidos: { titulo: string; prompt: string; frente: string }[] = [];
    const v = await verificarContas({ banco, lerMd: async () => null, pedirVps: async (p) => (pedidos.push(p), { id: "pedido-1" }) }, { gerentesPor: "vps" });
    assert.deepEqual(v.trocas[0]!.pedidos_a_vps, ["pedido-1"]);
    assert.match(pedidos[0]!.prompt, /Y--MD_EXECUCAO\.md/);
    assert.match(pedidos[0]!.prompt, /terminei o passo 3/);
  });
  it("sem conta de destino: audita 'troca_impossivel' uma vez só", async () => {
    esquecerAvisos();
    const banco = criarBancoFalso(cenario());
    for (const a of banco.tabelas["ai_accounts"]!) a["state"] = "limit_reached";
    const deps = { banco, lerMd: async () => null };
    await verificarContas(deps);
    await verificarContas(deps);
    assert.equal(banco.tabelas["atlas_auditoria"]!.filter((a) => a["acao"] === "troca_impossivel").length, 1);
    assert.equal(banco.falarCom.length, 0);
  });
});

describe("registro de tarefas", () => {
  it("cria, para com o último ponto, finaliza e resume o estado", async () => {
    const banco = criarBancoFalso();
    esquecerAvisos();
    const a = await criarRegistro(banco, { projeto: "p", titulo: "Tarefa A", camada: "worker" });
    const b = await criarRegistro(banco, { projeto: "p", titulo: "Tarefa B", camada: "diretor" });
    await marcarParada(banco, b.id, "parei na etapa 2");
    await marcarFinalizada(banco, a.id);
    const e = await estadoDoRegistro(banco);
    assert.deepEqual(e.por_estado, { finalizada: 1, parada: 1 });
    assert.equal(e.abertas.length, 1);
    assert.equal(e.abertas[0]!.ultimo_ponto, "parei na etapa 2");
    assert.ok(banco.tabelas["registro_tarefas"]!.find((r) => r["id"] === a.id)!["finalizada_em"]);
    await assert.rejects(() => criarRegistro(banco, { projeto: "p", titulo: "x", camada: "worker" }), /too_small|String must|titulo/i);
  });
});

describe("limpeza diária", () => {
  const meiaNoite = () => new Date("2026-11-03T02:30:00Z"); // 23:30 em São Paulo
  it("fora do horário não roda; no horário apaga só finalizadas, confere a auditoria e não repete no mesmo dia", async () => {
    assert.equal(horaEmSaoPaulo(meiaNoite()), 23);
    reiniciarLimpeza();
    const banco = criarBancoFalso();
    const a = await criarRegistro(banco, { projeto: "p1", titulo: "Finalizada 1", camada: "worker" });
    const b = await criarRegistro(banco, { projeto: "p2", titulo: "Em andamento", camada: "worker" });
    await marcarFinalizada(banco, a.id);
    assert.equal((await limpezaDiaria(banco, () => new Date("2026-11-03T15:00:00Z"))).estado, "fora_do_horario");
    const r = await limpezaDiaria(banco, meiaNoite);
    assert.deepEqual([r.estado, r.excluidas, r.projetos, r.auditoria_confere], ["feita", 1, ["p1"], true]);
    assert.deepEqual(banco.tabelas["registro_tarefas"]!.map((x) => x["id"]), [b.id]);
    assert.equal((await limpezaDiaria(banco, meiaNoite)).estado, "ja_feita_hoje");
  });
});
