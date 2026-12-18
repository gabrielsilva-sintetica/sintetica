// Edwin: ferramentas no fim do catálogo, classes, esquema estrito e rotas da porta interna.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ferramentasParaApi, obterFerramenta } from "../src/tools/catalog.ts";
import type { ToolCtx } from "../src/tools/tipos.ts";

const ID = "6a790f08-8b41-44e4-9110-68cf9a914f09";

function ctxFalso() {
  const chamadas: { metodo: string; caminho: string; dados: unknown }[] = [];
  const painel = {
    async ler(caminho: string, dados?: unknown) {
      chamadas.push({ metodo: "ler", caminho, dados });
      return { status: "pronto" };
    },
    async escrever(caminho: string, dados: unknown) {
      chamadas.push({ metodo: "escrever", caminho, dados });
      return { inserted: 2 };
    },
  };
  return { ctx: { painel, threadId: "thr", toolUseId: "tu" } as unknown as ToolCtx, chamadas };
}
const ferr = (n: string) => {
  const f = obterFerramenta(n);
  assert.ok(f, n);
  return f;
};

describe("Edwin: ferramentas do agente de captura", () => {
  it("ficam no fim do catálogo, com as classes certas", () => {
    const todas = ferramentasParaApi().map((t) => t.name).filter((n) => !["pedir_a_vps", "repo_pelo_cursor", "ver_agente_cursor", "achar_no_repo", "ver_pedido_na_vps"].includes(n));
    // as 2 da área Proposta (C4) entram depois das do Edwin
    assert.deepEqual(todas.slice(-5, -2), ["edwin_ver_pedido", "edwin_gravar_blocos", "edwin_etapa"]);
    assert.equal(ferr("edwin_ver_pedido").class, "read");
    assert.equal(ferr("edwin_gravar_blocos").class, "internal_write");
    assert.equal(ferr("edwin_etapa").class, "internal_write");
  });

  it("esquema estrito: tipo de bloco conhecido, pedido em uuid", () => {
    const ok = { request: ID, blocks: [{ kind: "tarefa", title: "Fazer X", payload: { project: "iocus" } }] };
    assert.equal(ferr("edwin_gravar_blocos").schema.safeParse(ok).success, true);
    assert.equal(ferr("edwin_gravar_blocos").schema.safeParse({ ...ok, blocks: [{ kind: "vender", title: "x" }] }).success, false);
    assert.equal(ferr("edwin_gravar_blocos").schema.safeParse({ request: "abc", blocks: ok.blocks }).success, false);
    assert.equal(ferr("edwin_etapa").schema.safeParse({ block: ID, status: "feito", result: { link: "https://x" } }).success, true);
    assert.equal(ferr("edwin_ver_pedido").schema.safeParse({ id: ID, de: 0, ate: 30000 }).success, true);
    assert.equal(ferr("edwin_ver_pedido").schema.safeParse({ id: ID, de: -1 }).success, false);
  });

  it("chamam as rotas da porta interna", async () => {
    const { ctx, chamadas } = ctxFalso();
    await ferr("edwin_ver_pedido").executar!(ctx, { id: ID });
    await ferr("edwin_ver_pedido").executar!(ctx, { id: ID, de: 40000, ate: 60000 });
    await ferr("edwin_gravar_blocos").executar!(ctx, { request: ID, replace: true, blocks: [{ kind: "nota", title: "n" }] });
    await ferr("edwin_etapa").executar!(ctx, { request: ID, step: "planejado" });
    assert.deepEqual(chamadas[1]!.dados, { de: 40000, ate: 60000 });
    assert.deepEqual(chamadas.map((c) => `${c.metodo} ${c.caminho}`), [`ler edwin/${ID}`, `ler edwin/${ID}`, "escrever edwin/blocos", "escrever edwin/etapa"]);
  });
});
