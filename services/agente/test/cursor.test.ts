// Repositório pelo Cloud Cursor (regra do Gabriel, 31/10): ordem das contas, troca de conta quando uma recusa, espera e leitura.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { branchDoPedido, contasDoCursor, criarAgente, esperar, lerAgente, pedirNaVps, promptDoAgente, PASSA_PARA_A_PROXIMA } from "../src/tools/cursor.ts";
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
    assert.match(corpo.prompt.text, /\nAntes de tudo, rode: git fetch origin main && git checkout --detach FETCH_HEAD/);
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
    for (const n of ["repo_pelo_cursor", "ver_agente_cursor", "achar_no_repo", "ver_pedido_na_vps"]) {
      assert.ok(obterFerramenta(n)?.executar, n);
      assert.ok(NUCLEO_DE_FERRAMENTAS.has(n), n);
    }
    assert.doesNotMatch(promptDoAgente("alterar", "x"), /SOMENTE LEITURA/);
    assert.match(promptDoAgente("alterar", "x", "feat/y", "cursor/z-1"), /git fetch origin feat\/y && git checkout -B cursor\/z-1 FETCH_HEAD/);
    assert.match(promptDoAgente("alterar", "x", "main", "cursor/z-1"), /se o PEDIDO nomear outra branch/);
    assert.equal(branchDoPedido("Leitura: Rotas do CRM", "ab12"), "cursor/leitura-rotas-do-crm-ab12");
  });

  it("usa primeiro um agente livre da VPS (follow-up), depois um da nuvem, nunca os ocupados nem os de outro repositório", async () => {
    const lista = { items: [
      { id: "bc-nuvem0001", status: "IDLE", env: { type: "cloud" }, repos: [{ url: "github.com/gabrielsilva-sintetica/sintetica" }] },
      { id: "bc-ocupado01", status: "RUNNING", env: { type: "machine", name: "vps-sintetica" }, repos: [{ url: "github.com/gabrielsilva-sintetica/sintetica" }] },
      { id: "bc-front0001", status: "IDLE", env: { type: "machine", name: "vps-frontend" }, repos: [{ url: "github-front/gabrielsilva-sintetica/aprendizado-frontend" }] },
      { id: "bc-livre0001", status: "IDLE", env: { type: "machine", name: "vps-sintetica" }, repos: [{ url: "github.com/gabrielsilva-sintetica/sintetica" }] },
    ] };
    const { f, chamadas } = fetchFalso((u, init) =>
      init.method === "GET" ? { status: 200, corpo: lista } : { status: 201, corpo: { run: { id: "run-7", status: "CREATING" } } },
    );
    const a = await pedirNaVps({ repo: "gabrielsilva-sintetica/sintetica", texto: "t" }, DUAS, f, 0);
    assert.equal(a?.agente, "bc-livre0001");
    assert.equal(a?.maquina, "vps-sintetica");
    assert.equal(a?.conta, "cursor-2");
    assert.match(chamadas.at(-1)!.url, /\/v1\/agents\/bc-livre0001\/runs$/);
    const front = await pedirNaVps({ repo: "gabrielsilva-sintetica/aprendizado-frontend", texto: "t" }, DUAS, f, 0);
    assert.equal(front?.agente, "bc-front0001");
    const soNuvem = fetchFalso((u, init) =>
      init.method === "GET" ? { status: 200, corpo: { items: [lista.items[0], lista.items[1]] } } : { status: 201, corpo: { run: { id: "run-8", status: "CREATING" } } },
    );
    const n = await pedirNaVps({ repo: "gabrielsilva-sintetica/sintetica", texto: "t" }, DUAS, soNuvem.f, 0);
    assert.equal(n?.agente, "bc-nuvem0001");
    assert.equal(n?.maquina, undefined);
    const nada = fetchFalso(() => ({ status: 200, corpo: { items: [] } }));
    assert.equal(await pedirNaVps({ repo: "a/b", texto: "t" }, DUAS, nada.f, 0), null);
  });
});

describe("registro das execuções do Cloud Cursor", () => {
  it("grava pela função cursor_execucao_gravar com run, onde, conta e branch; sem Supabase, não faz nada", async () => {
    const { registrarExecucao } = await import("../src/tools/cursor.ts");
    const { f, chamadas } = fetchFalso(() => ({ status: 200, corpo: { id: "x" } }));
    const a = { conta: "cursor-2" as const, agente: "bc-abc12345", run: "run-1", estado: "FINISHED", resultado: "ok", segundos: 9, branches: [{ branch: "cursor/x-1" }], onde: "vps", maquina: "vps-sintetica" };
    await registrarExecucao(a, { modo: "ler", origem: "painel" }, { A2A_SUPABASE_URL: "https://s.supabase.co/", A2A_SUPABASE_KEY: "k" }, f);
    assert.match(chamadas[0]!.url, /\/rest\/v1\/rpc\/cursor_execucao_gravar$/);
    const p = (chamadas[0]!.corpo as { p: Record<string, unknown> }).p;
    assert.deepEqual([p.run, p.onde, p.conta, p.branch, p.chars_resultado, p.modo], ["run-1", "vps", "cursor-2", "cursor/x-1", 2, "ler"]);
    const vazio = fetchFalso(() => ({ status: 200, corpo: {} }));
    await registrarExecucao(a, {}, {}, vazio.f);
    assert.equal(vazio.chamadas.length, 0);
  });
});

describe("índice dos repositórios", () => {
  it("achar_no_repo consulta repo_achar e o núcleo troca árvore e busca do GitHub pelo índice", async () => {
    const { acharNoRepo } = await import("../src/tools/indice.ts");
    const { f, chamadas } = fetchFalso(() => ({ status: 200, corpo: { q: "spider_teia", resultados: [{ caminho: "x.sql" }] } }));
    const r = (await acharNoRepo({ q: "spider_teia" }, { A2A_SUPABASE_URL: "https://s.supabase.co", A2A_SUPABASE_KEY: "k" }, f)) as { resultados: unknown[] };
    assert.equal(r.resultados.length, 1);
    assert.match(chamadas[0]!.url, /\/rest\/v1\/rpc\/repo_achar$/);
    assert.deepEqual((chamadas[0]!.corpo as { p: { q: string; limite: number } }).p, { q: "spider_teia", limite: 12 });
    assert.ok(NUCLEO_DE_FERRAMENTAS.has("achar_no_repo"));
    assert.ok(!NUCLEO_DE_FERRAMENTAS.has("listar_arvore_repo") && !NUCLEO_DE_FERRAMENTAS.has("buscar_no_repo"));
    assert.ok(obterFerramenta("listar_arvore_repo") && obterFerramenta("buscar_no_repo"), "continuam no catálogo, adiadas");
  });
});

describe("Haiku lê, Sonnet executa (orientação modelos-por-tarefa)", () => {
  it("entrega curta passa direto; longa vai ao scout (Haiku) com o foco; falha do Haiku devolve a entrega inteira", async () => {
    const { condensarPeloHaiku, LIMITE_PARA_CONDENSAR } = await import("../src/tools/condensar.ts");
    const pedidos: { camada: string; msg: string }[] = [];
    const ctx = { delegar: async (camada: "scout" | "worker" | "estrategista", msg: string) => { pedidos.push({ camada, msg }); return { texto: "só o essencial", parsed: null }; } };
    const curto = await condensarPeloHaiku(ctx, "foco", "abc");
    assert.equal(curto.condensado, false);
    assert.equal(pedidos.length, 0);
    const longo = "x".repeat(LIMITE_PARA_CONDENSAR + 10);
    const c = await condensarPeloHaiku(ctx, "onde fica a BASE", longo);
    assert.equal(c.condensado, true);
    assert.equal(c.texto, "só o essencial");
    assert.equal(pedidos[0]!.camada, "scout");
    assert.match(pedidos[0]!.msg, /Foco de quem vai usar: onde fica a BASE/);
    const quebrado = { delegar: async () => { throw new Error("haiku fora"); } };
    const f = await condensarPeloHaiku(quebrado, "foco", longo);
    assert.equal(f.condensado, false);
    assert.equal(f.texto, longo);
  });
});

describe("repo_pelo_cursor pela CLI (fila da VPS), nunca pela API", () => {
  it("grava o pedido cursor-leitura na fila, espera o resultado e devolve o conteúdo do repositório", async () => {
    const gravados: { caminho: string; corpo: Record<string, unknown> }[] = [];
    let leituras = 0;
    const ctx = {
      threadId: "t1", toolUseId: "u1",
      painel: {
        escrever: async (caminho: string, corpo: Record<string, unknown>) => { gravados.push({ caminho, corpo }); return { id: "ped-1", estado: "fila" }; },
        ler: async () => (++leituras < 2 ? { pedido: { id: "ped-1", estado: "rodando" } } : { pedido: { id: "ped-1", estado: "feito", saida: "Pastas: a2a/, services/", duracao_ms: 8000, modelo: "composer-2.5-fast (cursor-2)" } }),
      },
    } as unknown as Parameters<NonNullable<NonNullable<ReturnType<typeof obterFerramenta>>["executar"]>>[0];
    const ferramenta = obterFerramenta("repo_pelo_cursor")!;
    const out = await ferramenta.executar!(ctx, { pedido: "Liste as pastas da raiz do repositório.", nome: "Leitura: raiz", esperar_segundos: 30 });
    assert.equal(gravados[0]!.caminho, "vps/pedir");
    assert.deepEqual(gravados[0]!.corpo.ref, { tipo: "cursor-leitura" });
    assert.equal(gravados[0]!.corpo.repo, "sintetica");
    const d = out.data as { estado: string; resultado: string; onde: string };
    assert.equal(d.estado, "feito");
    assert.match(d.resultado, /services/);
    assert.match(d.onde, /CLI do Cursor/);
  });
});
