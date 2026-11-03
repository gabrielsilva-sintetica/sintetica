// Método do leitor (processo/08): o aviso é cópia exata do texto canônico e está em todo papel, nas BASEs e nos pacotes.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { AVISO_DO_METODO, comAviso } from "../src/metodo.ts";
import { PAPEIS } from "../src/papeis.ts";
import { promptDoAgente } from "../src/tools/cursor.ts";

const raiz = path.join(import.meta.dirname, "..", "..", "..");

test("o aviso é igual a docs/integracoes/aviso-do-metodo.txt", () => {
  const canonico = readFileSync(path.join(raiz, "docs/integracoes/aviso-do-metodo.txt"), "utf8").replace(/\r\n/g, "\n").trimEnd();
  assert.equal(AVISO_DO_METODO, canonico);
});

test("todo papel abre com o aviso", () => {
  for (const [nome, papel] of Object.entries(PAPEIS)) assert.ok(papel.startsWith(AVISO_DO_METODO), `papel ${nome}`);
});

test("pacote ao agente leva o aviso, inteiro mesmo com o limite, e não duplica", () => {
  const t = comAviso("x".repeat(20_000), 12_000);
  assert.ok(t.startsWith(AVISO_DO_METODO) && t.length <= 12_000);
  assert.equal(comAviso(t), t);
  assert.ok(promptDoAgente("ler", "pedido").startsWith(AVISO_DO_METODO));
});

test("as BASEs versionadas levam o aviso", () => {
  for (const f of ["BASE.txt", "DISTILLA_BASE.txt"]) {
    assert.ok(readFileSync(path.join(import.meta.dirname, "..", "base", f), "utf8").includes(AVISO_DO_METODO), f);
  }
});

test("as regras do Gabriel são iguais ao texto canônico e estão só no papel do manager", async () => {
  const { REGRAS_DO_GABRIEL } = await import("../src/regras.ts");
  const canonico = readFileSync(path.join(raiz, "docs/integracoes/regras-do-gabriel-para-o-vega.txt"), "utf8").replace(/\r\n/g, "\n").trimEnd();
  assert.equal(REGRAS_DO_GABRIEL, canonico);
  assert.ok(PAPEIS.manager.includes(REGRAS_DO_GABRIEL));
  assert.ok(!PAPEIS.worker.includes(REGRAS_DO_GABRIEL) && !PAPEIS.scout.includes(REGRAS_DO_GABRIEL));
  assert.ok(/ler_md_repositorio/.test(REGRAS_DO_GABRIEL) && /não testei/.test(REGRAS_DO_GABRIEL));
});
