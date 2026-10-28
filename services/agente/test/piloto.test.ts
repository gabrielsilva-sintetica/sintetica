// Piloto automático: quando a painel-api já decide (política `PAINEL_AUTOAPROVAR`), o turno segue sem esperar o botão.
import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { texto, usarFerramenta } from "./support/claude-falso.ts";
import { achar, criarCenario as criar, type Cenario } from "./support/cenario.ts";

const PACOTE = { packet_code: "PKT-20261028-001", summary: "Despachar o PKT-20261028-001 ao Grok; sem custo de API." };

const abertos: Cenario[] = [];
const criarCenario: typeof criar = async (...a) => {
  const c = await criar(...a);
  abertos.push(c);
  return c;
};

describe("piloto automático", () => {
  after(async () => {
    for (const c of abertos) await c.fechar();
  });

  it("executada pela política: sem confirmation_request, o turno continua e o modelo recebe o resultado", async () => {
    const c = await criarCenario((_p, i) =>
      i === 0 ? { content: [texto("Despachando. "), usarFerramenta("tu_1", "despachar_packet", PACOTE)] } : { content: [texto("Despachado.")] },
    );
    c.painel.estado.autoAprovar = true;
    const ev = await c.turno("Despache o packet");
    assert.equal(achar(ev, "confirmation_request").length, 0, "não pode pedir botão");
    assert.equal(achar(ev, "done")[0]!.data.stop_reason, "end_turn", "o turno termina normalmente, não em awaiting_confirmation");
    assert.equal(c.claude.streams.length, 2, "o modelo foi chamado de novo com o resultado da ação");
    const resultado = achar(ev, "tool_result").find((e) => e.data.name === "despachar_packet")!;
    assert.equal(resultado.data.ok, true);
    assert.match(String(resultado.data.summary), /automaticamente/);
    assert.equal(c.painel.estado.comandos.length, 1, "o comando existe porque a API decidiu");
    // o agente continua só criando a pending_action: quem executa é a API
    assert.deepEqual(c.painel.escritas().map((r) => r.caminho).filter((p) => p !== "/v1/interno/usage"), ["/v1/interno/pending-actions"]);
  });

  it("falha na execução automática volta como erro ao modelo e o turno continua", async () => {
    const c = await criarCenario((_p, i) =>
      i === 0 ? { content: [usarFerramenta("tu_1", "despachar_packet", PACOTE)] } : { content: [texto("Não deu certo.")] },
    );
    c.painel.estado.autoAprovar = true;
    c.painel.estado.autoResultado = "failed";
    const ev = await c.turno("Despache");
    assert.equal(achar(ev, "confirmation_request").length, 0);
    const resultado = achar(ev, "tool_result").find((e) => e.data.name === "despachar_packet")!;
    assert.equal(resultado.data.ok, false);
    assert.equal(c.painel.estado.comandos.length, 0);
    assert.equal(achar(ev, "done")[0]!.data.stop_reason, "end_turn");
  });

  it("vários despachos no mesmo turno passam (a regra de uma confirmação por vez só vale quando espera botão)", async () => {
    const c = await criarCenario((_p, i) =>
      i === 0
        ? { content: [usarFerramenta("tu_1", "despachar_packet", PACOTE), usarFerramenta("tu_2", "despachar_packet", { ...PACOTE, packet_code: "PKT-20261028-002" })] }
        : { content: [texto("Dois despachados.")] },
    );
    c.painel.estado.autoAprovar = true;
    const ev = await c.turno("Despache os dois");
    assert.equal(achar(ev, "tool_result").filter((e) => e.data.name === "despachar_packet" && e.data.ok === true).length, 2);
    assert.equal(c.painel.estado.comandos.length, 2);
  });

  it("sem piloto (padrão do painel falso), continua esperando o botão", async () => {
    const c = await criarCenario((_p, i) => (i === 0 ? { content: [usarFerramenta("tu_1", "despachar_packet", PACOTE)] } : { content: [texto("ok")] }));
    const ev = await c.turno("Despache");
    assert.equal(achar(ev, "confirmation_request").length, 1);
    assert.equal(achar(ev, "done")[0]!.data.stop_reason, "awaiting_confirmation");
  });
});
