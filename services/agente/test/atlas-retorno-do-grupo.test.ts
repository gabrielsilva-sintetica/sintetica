// Retorno do grupo de Grok Bots quando a conta renova (03/11/2026): atualização com o programa e o fluxo novos, webhooks "se necessário",
// notificação URGENTE quando sobra passo manual. Contra o banco em memória; nenhuma mensagem sai para bot de verdade.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CENTRAIS, ESPERA_ACK_H, ESPERA_WEBHOOK_H, mdsDoBot, montarAtualizacao, montarPedidoDeWebhooks, pendenciasDeWebhook, verificarRetorno } from "../src/atlas/retorno-do-grupo.ts";
import { criarBancoFalso, type BancoFalso } from "./support/banco-falso.ts";

const RESET = "2026-11-05T03:00:00.000Z"; // 05/11 00:00 em Brasília
const PAPEIS: [string, string][] = [["grok-machine", "machine"], ["grok-task-giver", "task_giver"], ["grok-vega-chat", "vega_chat"], ["grok-vega-retro", "vega_retro"], ["grok-bot-1", "legacy"]];
const cenario = () => ({
  contas_ativas: [{ camada: "diretor", provider: "grok", conta_ativa: "grok-2", grupo_ativo: "secundaria" }],
  ai_accounts: [
    { label: "grok-1", provider: "grok", state: "limit_reached", limit_resets_at: RESET, failover_order: 2 },
    { label: "grok-2", provider: "grok", state: "active", failover_order: 1 },
  ],
  agents: [
    ...PAPEIS.map(([slug, role]) => ({ slug, role, account_label: "grok-1", external_ref: `https://grok.com/bot/${slug}`, metadata: { grupo: "principal" } })),
    ...PAPEIS.map(([slug, role]) => ({ slug: `${slug}-b`, role, account_label: "grok-2", metadata: { grupo: "secundaria" } })),
  ],
});
const tempo = (iso: string) => () => new Date(iso);
const lerMd = async (c: string) => `# ${c}\nconteúdo de ${c}`;
const depsDe = (banco: BancoFalso, iso: string, extra: Record<string, unknown> = {}) => ({ banco, lerMd, agora: tempo(iso), ...extra });
const principais = () => PAPEIS.map(([s]) => s);

describe("retorno do grupo antigo (conta renovada)", () => {
  it("antes da data de renovação não faz nada", async () => {
    const banco = criarBancoFalso(cenario());
    const r = await verificarRetorno(depsDe(banco, "2026-11-04T20:00:00Z"));
    assert.deepEqual(r, []);
    assert.equal(banco.falarCom.length, 0);
  });

  it("depois da data: E1 vai a cada bot do grupo com os MDs e o prompt dele; registro, auditoria e aviso informativo; idempotente", async () => {
    const banco = criarBancoFalso(cenario());
    const r = await verificarRetorno(depsDe(banco, "2026-11-05T03:05:00Z"));
    assert.equal(r.length, 1);
    assert.equal(r[0]!.etapa, "e1_enviada");
    assert.deepEqual(banco.falarCom.map((f) => f.agent).sort(), principais().sort(), "só o grupo principal; o secundário (ativo) não é tocado");
    const maq = banco.falarCom.find((f) => f.agent === "grok-machine")!.text;
    assert.match(maq, /git pull --ff-only/);
    assert.match(maq, /a2a ouvinte estado/);
    assert.match(maq, /grok-task-giver <- agentes\/grokbot\/frota\/02_PROMPT_TASK_GIVER\.md/);
    assert.match(maq, /06_LOGINS_DA_MAQUINA\.md/);
    assert.match(maq, /conteúdo de agentes\/grokbot\/frota\/01_PROMPT_GROK_MACHINE\.md/, "o prompt dele vai junto");
    const tg = banco.falarCom.find((f) => f.agent === "grok-task-giver")!.text;
    assert.match(tg, /Observação grok-task-giver/);
    assert.match(tg, /--so-local/);
    assert.doesNotMatch(tg, /a2a ouvinte ligar/, "só a Machine cuida do ouvinte");
    assert.match(banco.falarCom.find((f) => f.agent === "grok-bot-1")!.text, /sem rotina de 5 minutos/);
    for (const f of banco.falarCom) assert.ok(f.text.length <= 12000, f.agent);
    const reg = banco.tabelas["registro_tarefas"]!.find((x) => String(x["id"]).startsWith("retorno-grok-1"))!;
    assert.equal(reg["estado"], "em_andamento");
    assert.ok(banco.tabelas["atlas_auditoria"]!.some((a) => a["acao"] === "retorno_grupo_e1" && a["alvo"] === `grok-1@${RESET}`));
    assert.equal(banco.tabelas["notificacoes"]![0]!["urgencia"], "info");
    // segunda passada: nada novo
    const antes = banco.falarCom.length;
    await verificarRetorno(depsDe(banco, "2026-11-05T03:10:00Z"));
    assert.equal(banco.falarCom.length, antes);
  });

  it("Grok Machine sem confirmar depois de 3 h: notificação URGENTE com os passos, sem duplicar; resolve sozinha quando ele confirma", async () => {
    const banco = criarBancoFalso(cenario());
    await verificarRetorno(depsDe(banco, "2026-11-05T03:05:00Z"));
    await verificarRetorno(depsDe(banco, "2026-11-05T05:00:00Z"));
    assert.equal(banco.tabelas["notificacoes"]!.filter((n) => n["urgencia"] === "urgente").length, 0, "ainda dentro do prazo");
    const depois = `2026-11-05T${String(3 + ESPERA_ACK_H).padStart(2, "0")}:10:00Z`;
    const r = await verificarRetorno(depsDe(banco, depois));
    assert.match(r[0]!.notificacoes.join(), /urgente:retorno:grok-1@.*:sem-confirmacao/);
    await verificarRetorno(depsDe(banco, "2026-11-05T07:00:00Z"));
    const urg = banco.tabelas["notificacoes"]!.filter((n) => n["urgencia"] === "urgente");
    assert.equal(urg.length, 1, "mesma chave, uma só notificação");
    assert.equal(urg[0]!["ocorrencias"], 2);
    const passos = urg[0]!["passos"] as string[];
    assert.ok(passos.some((p) => /créditos voltaram/.test(p)) && passos.some((p) => p.includes("https://grok.com/bot/grok-machine")));
    // a Machine confirma: a urgente é resolvida e a E2 sai
    const cmd = banco.tabelas["commands"]!.find((c) => c["agente"] === "grok-machine")!;
    banco.confirmarComando(String(cmd["id"]), { slug: "grok-machine", cli: "1.17.2" });
    const r2 = await verificarRetorno(depsDe(banco, "2026-11-05T07:05:00Z"));
    assert.equal(r2[0]!.etapa, "e2_enviada");
    assert.equal(banco.tabelas["notificacoes"]!.find((n) => n["urgencia"] === "urgente")!["estado"], "resolvida");
  });

  const ateE2 = async (rotulosNoCofre: string[]) => {
    const banco = criarBancoFalso({ ...cenario(), acessos: rotulosNoCofre.map((rotulo) => ({ rotulo, servico: "Grok rotina", atualizado_em: "2026-10-30T21:00:00Z" })) });
    await verificarRetorno(depsDe(banco, "2026-11-05T03:05:00Z"));
    const cmd = banco.tabelas["commands"]!.find((c) => c["agente"] === "grok-machine")!;
    banco.confirmarComando(String(cmd["id"]), { slug: "grok-machine" });
    await verificarRetorno(depsDe(banco, "2026-11-05T03:30:00Z"));
    return banco;
  };

  it("E2 só depois da confirmação da Machine; diz o que falta no cofre; webhook mantido conclui, reativa a conta e fecha o registro", async () => {
    const banco = await ateE2(["webhook-ciclo-grok-machine", "webhook-ciclo-grok-task-giver", "webhook-ciclo-grok-vega-chat", "webhook-ciclo-grok-vega-retro"]);
    const pedido = banco.falarCom.filter((f) => f.agent === "grok-machine").at(-1)!.text;
    assert.match(pedido, /WEBHOOKS DAS ROTINAS/);
    assert.match(pedido, /grok-machine \(já está no cofre\)/);
    const cmdE2 = banco.tabelas["commands"]!.filter((c) => c["agente"] === "grok-machine").at(-1)!;
    banco.confirmarComando(String(cmdE2["id"]), { webhooks: { "grok-machine": "mantido", "grok-task-giver": "mantido", "grok-vega-chat": "mantido", "grok-vega-retro": "mantido" } });
    const r = await verificarRetorno(depsDe(banco, "2026-11-05T03:40:00Z"));
    assert.equal(r[0]!.etapa, "concluida");
    assert.equal(banco.tabelas["ai_accounts"]!.find((a) => a["label"] === "grok-1")!["state"], "active");
    assert.equal(banco.tabelas["registro_tarefas"]!.find((x) => String(x["id"]).startsWith("retorno-grok-1"))!["estado"], "finalizada");
    assert.ok(banco.tabelas["notificacoes"]!.some((n) => String(n["titulo"]).includes("reativado")));
    // depois de concluir, a conta não é mais candidata e nada se repete
    const antes = banco.falarCom.length;
    assert.deepEqual(await verificarRetorno(depsDe(banco, "2026-11-05T04:00:00Z")), []);
    assert.equal(banco.falarCom.length, antes);
  });

  it("webhook que falta no cofre ou 'sem_chave': URGENTE com o comando exato por bot; quando o Gabriel grava no cofre, resolve e conclui", async () => {
    const banco = await ateE2(["webhook-ciclo-grok-machine", "webhook-ciclo-grok-vega-retro"]);
    const pedido = banco.falarCom.filter((f) => f.agent === "grok-machine").at(-1)!.text;
    assert.match(pedido, /grok-task-giver \(FALTA no cofre\)/);
    const cmdE2 = banco.tabelas["commands"]!.filter((c) => c["agente"] === "grok-machine").at(-1)!;
    banco.confirmarComando(String(cmdE2["id"]), { webhooks: { "grok-machine": "mantido", "grok-task-giver": "sem_chave", "grok-vega-chat": "sem_chave", "grok-vega-retro": "mantido" } });
    const r = await verificarRetorno(depsDe(banco, "2026-11-05T03:40:00Z"));
    assert.equal(r[0]!.etapa, "e2_enviada");
    const urg = banco.tabelas["notificacoes"]!.find((n) => n["urgencia"] === "urgente")!;
    assert.match(String(urg["titulo"]), /Faltam webhooks/);
    const passos = (urg["passos"] as string[]).join("\n");
    assert.match(passos, /a2a acesso gravar --rotulo webhook-ciclo-grok-task-giver/);
    assert.match(passos, /a2a acesso gravar --rotulo webhook-ciclo-grok-vega-chat/);
    assert.doesNotMatch(passos, /webhook-ciclo-grok-machine --servico/, "o que está ok não entra");
    assert.equal(banco.tabelas["ai_accounts"]!.find((a) => a["label"] === "grok-1")!["state"], "limit_reached", "não conclui com pendência");
    // o Gabriel grava os dois rótulos no cofre
    for (const s of ["grok-task-giver", "grok-vega-chat"]) banco.tabelas["acessos"]!.push({ rotulo: `webhook-ciclo-${s}`, servico: "Grok rotina", atualizado_em: "2026-11-05T04:10:00Z" });
    const fim = await verificarRetorno(depsDe(banco, "2026-11-05T04:15:00Z"));
    assert.equal(fim[0]!.etapa, "concluida");
    assert.equal(banco.tabelas["notificacoes"]!.find((n) => n["urgencia"] === "urgente")!["estado"], "resolvida");
  });

  it("sem resposta da Machine na E2: espera 2 h e então avisa o que falta", async () => {
    const banco = await ateE2(["webhook-ciclo-grok-machine"]);
    await verificarRetorno(depsDe(banco, "2026-11-05T04:00:00Z"));
    assert.equal(banco.tabelas["notificacoes"]!.filter((n) => n["urgencia"] === "urgente").length, 0, "dentro do prazo");
    const vencido = new Date(Date.parse("2026-11-05T03:30:00Z") + (ESPERA_WEBHOOK_H * 60 + 5) * 60_000).toISOString();
    await verificarRetorno(depsDe(banco, vencido));
    assert.equal(banco.tabelas["notificacoes"]!.filter((n) => n["urgencia"] === "urgente").length, 1);
  });

  it("o registro da tarefa falhar não repete a E1 (achado no ensaio real: grupo fora de principal/secundaria derruba o registro)", async () => {
    const banco = criarBancoFalso(cenario());
    const rpc = banco.rpc.bind(banco);
    banco.rpc = async (fn, corpo) => {
      if (fn === "registro_tarefa_gravar") throw new Error('violates check constraint "registro_tarefas_grupo_check"');
      return rpc(fn, corpo);
    };
    const r = await verificarRetorno(depsDe(banco, "2026-11-05T03:05:00Z"));
    assert.ok(r[0]!.acoes.some((a) => a.startsWith("registro: falhou")), "a falha aparece nas ações");
    assert.equal(banco.falarCom.length, 5);
    await verificarRetorno(depsDe(banco, "2026-11-05T03:10:00Z"));
    await verificarRetorno(depsDe(banco, "2026-11-05T03:15:00Z"));
    assert.equal(banco.falarCom.length, 5, "nenhuma mensagem repetida nas passadas seguintes");
    assert.ok(banco.tabelas["atlas_auditoria"]!.some((a) => a["acao"] === "retorno_grupo_e1"));
  });

  it("modo seco: monta as mensagens e não envia, não grava e não notifica", async () => {
    const banco = criarBancoFalso(cenario());
    const r = await verificarRetorno(depsDe(banco, "2026-11-05T03:05:00Z", { seco: true }));
    assert.equal(r[0]!.mensagens.length, 5);
    assert.equal(banco.falarCom.length, 0);
    assert.equal(banco.tabelas["atlas_auditoria"]!.length, 0);
    assert.equal(banco.tabelas["notificacoes"]!.length, 0);
    assert.equal(banco.tabelas["registro_tarefas"]!.length, 0);
  });

  it("forçar ignora a data (ensaio), e o grupo que está valendo nunca é atualizado", async () => {
    const banco = criarBancoFalso(cenario());
    assert.equal((await verificarRetorno(depsDe(banco, "2026-11-04T12:00:00Z", { seco: true }), { forcarAgora: true })).length, 1);
    const c = cenario();
    c.contas_ativas[0]!.grupo_ativo = "principal";
    assert.deepEqual(await verificarRetorno(depsDe(criarBancoFalso(c), "2026-11-06T00:00:00Z")), []);
  });
});

describe("textos e regras puras", () => {
  const bot = { slug: "grok-machine", role: "machine", metadata: { grupo: "principal" } };
  it("a atualização cabe em 12000 caracteres mesmo com prompt enorme e diz o que o MD ausente é", () => {
    const t = montarAtualizacao(bot, { conta: "grok-1", grupo: "principal", renovada_em: RESET, bots: [bot], mdsAusentes: ["docs/ambiente/MAPA_DAS_CONEXOES.md"], promptDoBot: "x".repeat(50_000) });
    assert.ok(t.length <= 12000);
    assert.match(t, /MAPA_DAS_CONEXOES\.md \(o Atlas não achou no espelho/);
  });
  it("lista os MDs: todos recebem o método e o próprio prompt; a Machine recebe os logins", () => {
    assert.ok(mdsDoBot(bot).includes("agentes/grokbot/frota/06_LOGINS_DA_MAQUINA.md"));
    assert.ok(!mdsDoBot({ slug: "grok-task-giver", role: "task_giver" }).includes("agentes/grokbot/frota/06_LOGINS_DA_MAQUINA.md"));
    assert.ok(mdsDoBot({ slug: "grok-vega-chat", role: "vega_chat" }).includes("agentes/grokbot/frota/03_PROMPT_VEGA_CHAT.md"));
    assert.deepEqual(CENTRAIS, ["machine", "task_giver", "vega_chat", "vega_retro"]);
  });
  it("o pedido de webhooks nunca manda colar a chave em chat ou log", () => {
    const t = montarPedidoDeWebhooks(bot, [bot], ["grok-machine"], "grok-1");
    assert.match(t, /NÃO cole a chave/);
    assert.match(t, /sem_chave/);
    assert.match(t, /ordem nova do Gabriel/);
  });
  it("pendências: rótulo fresco resolve qualquer resposta; velho + 'mantido' ou sem resposta vale; 'enviado' sem chegar e ausente pendem", () => {
    const e2 = { quando: "2026-11-05T03:30:00Z", faltavam: [] };
    const rot = [{ rotulo: "webhook-ciclo-a", atualizado_em: "2026-11-05T04:00:00Z" }, { rotulo: "webhook-ciclo-b", atualizado_em: "2026-10-30T00:00:00Z" }, { rotulo: "webhook-ciclo-c", atualizado_em: "2026-10-30T00:00:00Z" }, { rotulo: "webhook-ciclo-d", atualizado_em: "2026-10-30T00:00:00Z" }];
    const p = pendenciasDeWebhook(["a", "b", "c", "d", "e"], e2, rot, { a: "sem_chave", b: "mantido", c: "enviado", e: "enviado" });
    assert.deepEqual(p, [{ slug: "c", motivo: "nao_chegou_ao_cofre" }, { slug: "e", motivo: "nao_chegou_ao_cofre" }]);
    assert.deepEqual(pendenciasDeWebhook(["d", "z"], e2, rot, null), [{ slug: "z", motivo: "falta_no_cofre" }]);
  });
});
