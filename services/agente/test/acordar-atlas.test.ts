import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { acordarAtlas, esquecerUltimaChamada } from "../src/acordar-atlas.ts";

describe("acordar o Atlas", () => {
  beforeEach(esquecerUltimaChamada);
  const registro = () => {
    const vistos: string[] = [];
    const f = (async (u: string) => (vistos.push(u), new Response("{}"))) as unknown as typeof fetch;
    return { vistos, f };
  };
  it("chama /healthz uma vez por minuto, sem esperar", () => {
    const { vistos, f } = registro();
    let t = 1_000_000;
    acordarAtlas({}, f, () => t);
    acordarAtlas({}, f, () => t + 10_000);
    assert.deepEqual(vistos, ["https://sintetica-atlas.fly.dev/healthz"]);
    t += 61_000;
    acordarAtlas({ ATLAS_URL: "http://atlas.teste/" }, f, () => t);
    assert.deepEqual(vistos[1], "http://atlas.teste/healthz");
  });
  it("ATLAS_URL vazio desliga e erro de rede não vira exceção", async () => {
    const { vistos, f } = registro();
    acordarAtlas({ ATLAS_URL: "" }, f);
    assert.equal(vistos.length, 0);
    acordarAtlas({}, (async () => { throw new Error("rede"); }) as unknown as typeof fetch);
    await new Promise((r) => setTimeout(r, 10));
  });
});
