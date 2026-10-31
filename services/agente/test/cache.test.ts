// Cache de prompt: TTL por camada, marcador do histórico, blocos do Distilla e o renovador da BASE.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { comMarcadorDeCache, digitalDoPrefixo, RenovadorDeCache } from "../src/cache.ts";
import { ttlDaCamada } from "../src/camadas.ts";
import { blocosDoPedido } from "../src/distilla/laco.ts";
import { logSilencioso } from "../src/log.ts";
import { ClaudeFalso } from "./support/claude-falso.ts";

describe("cache: TTL e pontos de cache", () => {
  it("scout grava 5 min; manager e worker seguem o configurado", () => {
    assert.equal(ttlDaCamada("scout", "1h"), "5m");
    assert.equal(ttlDaCamada("worker", "1h"), "1h");
    assert.equal(ttlDaCamada("manager", "1h"), "1h");
  });

  it("o marcador vai no último bloco e não mexe no original", () => {
    const msgs = [{ role: "user" as const, content: [{ type: "text" as const, text: "a" }, { type: "text" as const, text: "b" }] }];
    const m = comMarcadorDeCache(msgs, "5m");
    assert.deepEqual((m[0]!.content as { cache_control?: unknown }[])[1]!.cache_control, { type: "ephemeral" });
    assert.equal((msgs[0]!.content[1] as { cache_control?: unknown }).cache_control, undefined);
  });

  it("Distilla: o 1º bloco (pedido + contexto) é igual nas rodadas e é ponto de cache; o 2º muda", () => {
    const p = { modo: "polimento" as const, missao: "polir", contexto: "C".repeat(5000), rodadas: 5 };
    const r1 = blocosDoPedido(p, 1, 5, []);
    const r3 = blocosDoPedido(p, 3, 5, []);
    assert.equal(r1[0]!.text, r3[0]!.text);
    assert.ok(r1[0]!.cache_control);
    assert.equal(r1[1]!.cache_control, undefined);
    assert.notEqual(r1[1]!.text, r3[1]!.text);
    assert.ok(r3[1]!.text.includes("Rodada 3 de 5"));
  });
});

describe("cache: renovador da BASE", () => {
  function montar() {
    let agora = 0;
    let proximo = 0;
    const fila = new Map<number, { fn: () => void; quando: number }>();
    const claude = new ClaudeFalso(() => ({ content: [], usage: { cache_read_input_tokens: 90_000 } }));
    const r = new RenovadorDeCache({
      claude,
      log: logSilencioso,
      agora: () => agora,
      agendar: (fn, ms) => {
        fila.set(++proximo, { fn, quando: agora + ms });
        return proximo as unknown as ReturnType<typeof setTimeout>;
      },
      cancelar: (t) => {
        fila.delete(t as unknown as number);
      },
    });
    const andar = async (ms: number) => {
      agora += ms;
      for (const [id, f] of [...fila]) {
        if (f.quando > agora) continue;
        fila.delete(id);
        f.fn();
      }
      await new Promise((ok) => setImmediate(ok));
    };
    return { r, claude, andar, fila };
  }
  const prefixo = { model: "claude-opus-5-5", system: [{ type: "text" as const, text: "BASE" }], tools: [] };

  it("renova sem saída no mesmo prefixo e para depois da janela sem uso", async () => {
    const { r, claude, andar } = montar();
    r.usar("vega-manager", prefixo);
    for (let i = 0; i < 9; i++) await andar(50 * 60 * 1000);
    // 6 h de janela: renova em 50, 100, ..., 350 min (7 vezes); em 400 min já passou da janela e deixa expirar.
    assert.equal(r.renovacoes, 7);
    const c = claude.completes[0]!.params as { model: string; max_tokens: number; system: unknown; messages: unknown[] };
    assert.equal(c.model, "claude-opus-5-5");
    assert.deepEqual(c.system, prefixo.system);
    assert.equal(c.max_tokens, 0);
  });

  it("depois de reiniciar, retoma só o mesmo prefixo e só com o cache ainda vivo", () => {
    const arquivoDeEstado = path.join(mkdtempSync(path.join(tmpdir(), "cache-")), "estado.json");
    let agora = 1_000_000;
    const agendados: number[] = [];
    const novo = () =>
      new RenovadorDeCache({
        claude: new ClaudeFalso(() => ({ content: [], usage: {} })),
        log: logSilencioso,
        agora: () => agora,
        agendar: (_fn, ms) => (agendados.push(ms), 1 as unknown as ReturnType<typeof setTimeout>),
        cancelar: () => {},
        arquivoDeEstado,
      });
    novo().usar("vega-manager", prefixo);
    agora += 20 * 60 * 1000; // deploy 20 min depois do uso
    agendados.length = 0;
    assert.equal(novo().retomar("vega-manager", prefixo), true);
    assert.equal(agendados[0], 30 * 60 * 1000, "renova quando completar 50 min do último toque");
    const outra = { ...prefixo, system: [{ type: "text" as const, text: "BASE NOVA" }] };
    assert.equal(novo().retomar("vega-manager", outra), false, "prefixo mudou: não renova à toa");
    agora += 60 * 60 * 1000; // cache já venceu
    assert.equal(novo().retomar("vega-manager", prefixo), false);
  });

  it("uso real adia a renovação (não renova à toa logo depois de uma chamada)", async () => {
    const { r, andar } = montar();
    r.usar("distilla", prefixo);
    await andar(40 * 60 * 1000);
    r.usar("distilla", prefixo);
    await andar(20 * 60 * 1000);
    assert.equal(r.renovacoes, 0);
    await andar(30 * 60 * 1000);
    assert.equal(r.renovacoes, 1);
    r.parar();
  });
});

describe("digital do prefixo", () => {
  it("ignora ferramenta adiada (ela não entra no prefixo do cache)", () => {
    const base = { model: "claude-sonnet-5-5", system: [{ type: "text" as const, text: "BASE" }] };
    const t = (name: string, defer = false) => ({ name, input_schema: { type: "object" as const }, ...(defer ? { defer_loading: true } : {}) });
    const a = digitalDoPrefixo({ ...base, tools: [t("ler")] });
    assert.equal(digitalDoPrefixo({ ...base, tools: [t("ler"), t("nova", true)] }), a);
    assert.notEqual(digitalDoPrefixo({ ...base, tools: [t("ler"), t("nova")] }), a);
  });
});
