// Terminal do agente: executa bash de verdade, devolve saída, código de saída e respeita prazo.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { executarNoTerminal, TERMINAL } from "../src/tools/terminal.ts";

describe("ferramenta terminal", () => {
  it("roda um comando e devolve stdout e código 0", async () => {
    const r = await executarNoTerminal("echo ola-vega && echo erro 1>&2");
    assert.equal(r.exit_code, 0);
    assert.match(String(r.stdout), /ola-vega/);
    assert.match(String(r.stderr), /erro/);
  });
  it("devolve o código de saída de um comando que falha", async () => {
    const r = await executarNoTerminal("exit 7");
    assert.equal(r.exit_code, 7);
  });
  it("derruba o comando que passa do prazo", async () => {
    const r = await executarNoTerminal("sleep 5", undefined, 1);
    assert.equal(r.exit_code, -1);
    assert.equal(r.timeout, true);
  });
  it("enxerga variáveis do ambiente e arquivos da pasta de trabalho", async () => {
    process.env.TESTE_TERMINAL = "valor-do-ambiente";
    const r = await executarNoTerminal("echo $TESTE_TERMINAL > t.txt && cat t.txt");
    assert.match(String(r.stdout), /valor-do-ambiente/);
  });
  it("está registrada como ferramenta de escrita interna com esquema", () => {
    assert.equal(TERMINAL[0]?.name, "terminal");
    assert.equal(TERMINAL[0]?.class, "internal_write");
    assert.ok(TERMINAL[0]?.inputSchema);
  });
});
