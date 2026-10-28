import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { SCHEMA_IDS } from "../src/index.ts";

const aqui = dirname(fileURLToPath(import.meta.url));
const FONTE = resolve(aqui, "..", "..", "..", "painel", "contratos");
const COPIA = resolve(aqui, "..", "schemas");

const listar = (pasta: string) => readdirSync(pasta).filter((nome) => nome.endsWith(".schema.json")).sort();

describe("schemas: cópia igual à fonte canônica (painel/contratos)", () => {
  it("as duas pastas têm exatamente os mesmos arquivos de schema", () => {
    assert.deepEqual(listar(COPIA), listar(FONTE), "rode `npm run sync-schemas` e confira o resultado");
  });

  for (const nome of listar(FONTE)) {
    it(`${nome} é idêntico byte a byte`, () => {
      const fonte = readFileSync(join(FONTE, nome));
      const copia = readFileSync(join(COPIA, nome));
      assert.ok(fonte.equals(copia), `${nome} difere da fonte: nunca edite a cópia, rode \`npm run sync-schemas\``);
    });
  }

  it("o $id de cada schema é o que o pacote usa para validar", () => {
    const ids = listar(FONTE).map((nome) => {
      const schema = JSON.parse(readFileSync(join(FONTE, nome), "utf8")) as { $id: string };
      return schema.$id;
    });
    assert.deepEqual([...ids].sort(), Object.values(SCHEMA_IDS).sort());
  });
});
