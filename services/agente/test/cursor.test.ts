// Repositório pelo Cloud Cursor (regra do Gabriel, 31/10): ordem das contas, troca de conta quando uma recusa, espera e leitura.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contasDoCursor, criarAgente, esperar, lerAgente, promptDoAgente, PASSA_PARA_A_PROXIMA } from "../src/tools/cursor.ts";
import { obterFerramenta } from "../src/tools/catalog.ts";
import { NUCLEO_DE_FERRAMENTAS } from "../src/tools/nucleo.ts";

type Resp = { status: number; corpo: unknown };
function fetchFalso(roteiro: (url: string, init: RequestInit) => Resp) {
  const chamadas: { url: string; auth: string; corpo: unknown }[] = [];
  const f = (async (url: string, init: RequestInit) => {
    const auth = (init.headers as Record<string, string>).Authorization ?? "";
    chamadas.push({ url, auth, corpo: init.body ? JSON.parse(String(init.body)) : undefined });
    const r = roteiro(url, init);
    return new Response(JSON.stringify(r.corpo), { status: r.status });
  }) as unknown as typeof fetch;
  return { f, chamadas };
}
const DUAS = [{ rotulo: "cursor-2" as const, chave: "k2" }, { rotulo: "cursor-1" as const, chave: "k1" }];

describe("repo pelo Cloud Cursor", () => {
  it("cursor-2 vem antes da cursor-1 e só entram as contas com chave", () => {
    assert.deepEqual(contasDoCursor({ CURSOR_API_KEY: "a", CURSOR_API_KEY_SINTETICA: "b" }).map((c) => c.rotulo), ["cursor-2", "cursor-1"]);
    assert.deepEqual(contasDoCursor({ CURSOR_API_KEY: "a" }).map((c) => c.rotulo), ["cursor-1"]);
    assert.equal(contasDoCursor({}).length, 0);
  });

  it("passa para a cursor-1 quando a cursor-2 recusa (privacidade 400) e cria sem PR", async () => {
    const { f, chamadas } = fetchFalso((_u, init) =>
      (init.headers as Record<string, string>).Authorization === "Bearer k2"
        ? { status: 400, corpo: { error: "Privacy Mode (Legacy)" } }
        : { status: 201, corpo: { agent: { id: "bc-abc12345", url: "https://cursor.com/agents/bc-abc12345" }, run: { id: "run-1", status: "RUNNING" } } },
    );
    const a = await criarAgente({ nome: "Leitura: teste", repo: "gabrielsilva-sintetica/sintetica", ref: "main", texto: promptDoAgente("ler", "o que tem em services?") }, DUAS, f);
    assert.equal(a.conta, "cursor-1");
    assert.equal(a.agente, "bc-abc12345");
    assert.equal(a.recusas.length, 1);
    const corpo = chamadas[1]!.corpo as { autoCreatePR: boolean; repos: { url: string }[]; prompt: { text: string } };
    assert.equal(corpo.autoCreatePR, false);
    assert.equal(corpo.repos[0]!.url, "https://github.com/gabrielsilva-sintetica/sintetica");
    assert.match(corpo.prompt.text, /^Antes de tudo, rode: git fetch origin main && git checkout --detach FETCH_HEAD/);
    assert.match(corpo.prompt.text, /SOMENTE LEITURA/);
  });

  it("erro que não é de conta (404) não tenta a outra", async () => {
    assert.equal(PASSA_PARA_A_PROXIMA(404), false);
    const { f, chamadas } = fetchFalso(() => ({ status: 404, corpo: { error: "repo" } }));
    await assert.rejects(criarAgente({ nome: "x", repo: "a/b", ref: "main", texto: "t" }, DUAS, f), /recusou/);
    assert.equal(chamadas.length, 1);
  });

  it("espera até FINISHED e devolve o resultado", async () => {
    let n = 0;
    const { f } = fetchFalso(() => ({ status: 200, corpo: { id: "run-1", status: ++n < 2 ? "RUNNING" : "FINISHED", result: "quatro pastas", durationMs: 16_500 } }));
    const fim = await esperar({ conta: "cursor-1", agente: "bc-abc12345", run: "run-1", estado: "RUNNING" }, 5, f, 1, DUAS);
    assert.equal(fim.estado, "FINISHED");
    assert.equal(fim.resultado, "quatro pastas");
    assert.equal(fim.segundos, 17);
  });

  it("ver sem run lê o último run do agente na conta que o tem", async () => {
    const { f } = fetchFalso((u, init) => {
      if ((init.headers as Record<string, string>).Authorization === "Bearer k2") return { status: 404, corpo: {} };
      return u.endsWith("/runs/run-9") ? { status: 200, corpo: { id: "run-9", status: "FINISHED", result: "ok" } } : { status: 200, corpo: { latestRunId: "run-9", url: "u" } };
    });
    const a = await lerAgente("bc-abc12345", undefined, undefined, DUAS, f);
    assert.equal(a.conta, "cursor-1");
    assert.equal(a.run, "run-9");
  });

  it("as duas ferramentas existem, no núcleo, e o modo alterar não lê como somente leitura", () => {
    for (const n of ["repo_pelo_cursor", "ver_agente_cursor"]) {
      assert.ok(obterFerramenta(n)?.executar, n);
      assert.ok(NUCLEO_DE_FERRAMENTAS.has(n), n);
    }
    assert.doesNotMatch(promptDoAgente("alterar", "x"), /SOMENTE LEITURA/);
    assert.match(promptDoAgente("alterar", "x", "feat/y"), /git fetch origin feat\/y && git reset --hard FETCH_HEAD/);
  });
});
