import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { SAIDA, gerarTudo } from "../scripts/gen-types.mjs";

describe("tipos TypeScript gerados (src/generated)", () => {
  it("estão em dia com os schemas: gerar de novo não muda nada", async () => {
    const esperado = await gerarTudo();
    const noDisco = readdirSync(SAIDA).filter((nome) => nome.endsWith(".ts")).sort();
    assert.deepEqual(noDisco, Object.keys(esperado).sort(), "arquivo gerado a mais ou a menos: rode `npm run gen-types`");
    for (const [nome, conteudo] of Object.entries(esperado)) {
      const atual = readFileSync(join(SAIDA, nome), "utf8").replace(/\r\n/g, "\n");
      assert.equal(atual, conteudo, `${nome} desatualizado: rode \`npm run gen-types\``);
    }
  });
});
