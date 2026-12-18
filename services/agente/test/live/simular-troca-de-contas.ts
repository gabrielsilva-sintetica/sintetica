// Simulação ponta a ponta da troca de contas contra o Supabase REAL, sem modelo e sem trocar conta de verdade:
// usa a camada de teste `teste`/`grok` (que só esta simulação lê), intercepta `talk_to_agent` (nenhum Grok Bot recebe nada)
// e registra o que seria enviado. Roda N rodadas; cada uma cria o registro, marca a conta como indisponível, troca, confere
// `contas_ativas`, `atlas_auditoria` e os pedidos, e desfaz. Limpeza dos restos: ver o fim deste arquivo (psql).
//   node --env-file=<painel-prod.env> test/live/simular-troca-de-contas.ts [rodadas]
import assert from "node:assert/strict";
import { bancoPeloSupabase, chamar, type Banco } from "../../src/atlas/banco.ts";
import { anexarLinkDeWorker, criarRegistro, listarRegistros, marcarFinalizada } from "../../src/atlas/registro-de-tarefas.ts";
import { limpezaDiaria, reiniciarLimpeza } from "../../src/atlas/rotinas.ts";
import { esquecerAvisos, verificarContas } from "../../src/atlas/troca-de-contas.ts";

const url = process.env["A2A_SUPABASE_URL"];
const key = process.env["A2A_SUPABASE_KEY"];
if (!url || !key) throw new Error("A2A_SUPABASE_URL e A2A_SUPABASE_KEY");
const real = bancoPeloSupabase(url.replace(/\/+$/, ""), key);
const pedidos: { agent: string; texto: string }[] = [];
const banco: Banco = {
  rpc: async <T>(fn: string, corpo?: unknown) => {
    if (fn === "talk_to_agent") {
      const p = (corpo as { p: { agent: string; text: string } }).p;
      pedidos.push({ agent: p.agent, texto: p.text });
      return { command_id: "interceptado" } as T;
    }
    return real.rpc<T>(fn, corpo);
  },
};

const rodadas = Number(process.argv[2] ?? 3);
const ESTADO_DAS_CONTAS = async () => JSON.stringify(await real.rpc("list_accounts", {}));
const contasAntes = await ESTADO_DAS_CONTAS();
const reais = JSON.stringify((await chamar<{ camada: string; provider: string; conta_ativa: string }[]>(real, "conta_ativa_ler")).filter((c) => c.camada !== "teste"));
assert.equal((await listarRegistros(real, { conta_label: "grok-1" })).length, 0, "há registros reais na conta grok-1: a simulação não toca neles");
const frota = (await chamar<{ items: { slug: string; account_label?: string; metadata?: { grupo?: string } }[] }>(real, "list_fleet")).items.filter((a) => a.metadata?.grupo);
const principal = frota.find((a) => a.metadata?.grupo === "principal")?.account_label;
const secundaria = frota.find((a) => a.metadata?.grupo === "secundaria")?.account_label;
console.log(`frota com grupo: ${frota.length} agentes; principal=${principal} secundaria=${secundaria}`);
assert.ok(principal && secundaria, "faltam agentes com metadata.grupo na frota");

for (let i = 1; i <= rodadas; i++) {
  pedidos.length = 0;
  esquecerAvisos();
  reiniciarLimpeza();
  // camada de teste na conta principal
  await chamar(real, "trocar_conta", { camada: "teste", provider: "grok", conta_ativa: principal, grupo_ativo: "principal", motivo: `simulação ${i}: ponto de partida`, por: "simulacao", marcar_antiga: false });
  const reg = await criarRegistro(banco, { id: `sim-atlas-${i}-a`, projeto: "sim-atlas", titulo: `Tarefa simulada ${i}`, camada: "diretor", conta_label: principal, grupo: "principal", ultimo_ponto: "ponto simulado" });
  await anexarLinkDeWorker(banco, reg.id, { worker: "gpt", url: "https://chatgpt.com/c/simulado", titulo: "chat simulado" });
  const fim = await criarRegistro(banco, { id: `sim-atlas-${i}-b`, projeto: "sim-atlas", titulo: `Já finalizada ${i}`, camada: "worker", conta_label: principal });
  await marcarFinalizada(banco, fim.id);

  const v = await verificarContas({ banco, lerMd: async (c) => `# simulado ${c}` }, { apenasCamadas: ["teste"] });
  // a conta principal da simulação precisa estar indisponível de verdade (é o estado real do grok-1 hoje)
  if (!v.trocas.length) {
    console.log(`rodada ${i}: sem troca (conta ${principal} está ativa no painel); nada a conferir`);
    continue;
  }
  const t = v.trocas[0]!;
  const ativa = (await chamar<{ conta_ativa: string; grupo_ativo: string }[]>(real, "conta_ativa_ler", { camada: "teste", provider: "grok" }))[0]!;
  assert.equal(ativa.conta_ativa, secundaria);
  assert.equal(ativa.grupo_ativo, "secundaria");
  assert.equal(t.registros, 1, "só o registro aberto");
  assert.deepEqual(pedidos.map((p) => p.agent).sort(), frota.filter((a) => a.metadata?.grupo === "secundaria").map((a) => a.slug).sort());
  assert.ok(pedidos.every((p) => p.texto.length <= 12000));
  assert.ok(pedidos.some((p) => p.texto.includes("chatgpt.com/c/simulado")), "link do Worker nos pedidos");
  const apos = (await listarRegistros(real, { projeto: "sim-atlas" })).find((r) => r.id === reg.id)!;
  assert.deepEqual([apos.conta_label, apos.grupo], [secundaria, "secundaria"]);
  const v2 = await verificarContas({ banco, lerMd: async () => null }, { apenasCamadas: ["teste"] });
  assert.equal(v2.trocas.length, 0, "idempotente");
  const l = await limpezaDiaria(banco, () => new Date(), true);
  assert.equal(l.auditoria_confere, true);
  console.log(`rodada ${i}: trocou ${principal} -> ${secundaria}; ${pedidos.length} pedidos aos bots do grupo secundário; ${t.registros} registro religado; limpeza apagou ${l.excluidas} (${l.projetos.join(",")}); idempotente ok`);
  // desfaz: o registro aberto também sai (marca finalizada e limpa)
  await marcarFinalizada(banco, reg.id);
  await limpezaDiaria(banco, () => new Date(), true);
}
// restaura o que a simulação poderia ter tocado (as contas reais não são alteradas: marcar_antiga só marca a antiga da camada `teste`)
const contasDepois = await ESTADO_DAS_CONTAS();
const reaisDepois = JSON.stringify((await chamar<{ camada: string; provider: string; conta_ativa: string }[]>(real, "conta_ativa_ler")).filter((c) => c.camada !== "teste"));
console.log("contas_ativas reais iguais:", reais === reaisDepois, "| ai_accounts iguais:", contasAntes === contasDepois);
console.log("restos para apagar com psql: delete from painel.contas_ativas where camada='teste'; delete from painel.atlas_auditoria where detalhes::text like '%simula%' or alvo like '%sim-atlas%' or projetos @> '{sim-atlas}';");
