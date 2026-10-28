// Colab via Grok (decisão do Gabriel, 2026-10-28): o Colab nunca é conectado direto. O Grok lê as execuções e reporta com
// `a2a colab job upsert`; o agente consulta `colab_jobs` (ver_jobs_colab) e, para rodar algo, pede ao Grok por comando.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PAPEIS } from "../src/papeis.ts";
import { obterFerramenta } from "../src/tools/catalog.ts";
import type { ToolCtx } from "../src/tools/tipos.ts";

describe("ver_jobs_colab", () => {
  const ferr = obterFerramenta("ver_jobs_colab");
  it("é uma leitura estrita, sem confirmação", () => {
    assert.ok(ferr);
    assert.equal(ferr.class, "read");
    assert.equal(typeof ferr.executar, "function");
    assert.equal(ferr.schema.safeParse({ state: "running,queued", project: "painel-a2a", limit: 10 }).success, true);
    assert.equal(ferr.schema.safeParse({ intruso: 1 }).success, false);
    assert.equal(ferr.schema.safeParse({}).success, true);
  });
  it("chama GET colab-jobs com os filtros", async () => {
    const chamadas: { caminho: string; dados: unknown }[] = [];
    const ctx = {
      painel: {
        async ler(caminho: string, dados?: unknown) {
          chamadas.push({ caminho, dados });
          return { items: [{ session_name: "treino-1", state: "running" }], next_cursor: null };
        },
      },
      threadId: "t",
      toolUseId: "u",
      config: { reposPermitidos: ["*"] },
    } as unknown as ToolCtx;
    const r = await ferr!.executar!(ctx, { state: "failed", session_name: "treino-1" });
    assert.equal(r.resumo, "1 item");
    assert.deepEqual(chamadas, [{ caminho: "colab-jobs", dados: { state: "failed", session_name: "treino-1" } }]);
  });
  it("a descrição diz que o Colab é operado pelo Grok", () => {
    assert.match(ferr!.description, /nunca é conectado direto/);
    assert.match(ferr!.description, /Grok/);
  });
});

describe("papel do gerente: Colab é do Grok", () => {
  it("diz que o Grok opera o Colab, que ele consulta colab_jobs e pede ao Grok por comando", () => {
    const m = PAPEIS.manager;
    assert.ok(m.includes("Colab é operado pelo Grok"));
    assert.ok(m.includes("ver_jobs_colab") && m.includes("colab_jobs"));
    assert.ok(m.includes("a2a colab job upsert"));
    assert.ok(m.includes("despachar_packet") && m.includes("enviar_comando_agente"));
    assert.ok(m.includes("iniciar_job_colab") && m.includes("caminho normal"));
  });
});
