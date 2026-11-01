// Memória por projeto (painel.memoria) e leitura delegada: menos tokens de entrada no Vega e no Distilla.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { criarMemoria, embeddings, type ItemDeMemoria, type MemoriaPort } from "../src/memoria.ts";
import { achar, criarCenario } from "./support/cenario.ts";
import { texto, usarFerramenta } from "./support/claude-falso.ts";

type Chamada = { url: string; corpo: unknown; cab: Record<string, string> };

function fetchFalso(respostas: Record<string, unknown>, chamadas: Chamada[]): typeof fetch {
  return (async (url: string, init?: RequestInit) => {
    const corpo = init?.body ? JSON.parse(String(init.body)) : null;
    chamadas.push({ url: String(url), corpo, cab: (init?.headers ?? {}) as Record<string, string> });
    const chave = Object.keys(respostas).find((k) => String(url).includes(k));
    const r = chave ? respostas[chave] : null;
    if (typeof r === "function") return new Response(JSON.stringify((r as (c: unknown) => unknown)(corpo)), { status: 200 });
    return new Response(JSON.stringify(r), { status: chave ? 200 : 404 });
  }) as typeof fetch;
}

describe("memória: cliente do Supabase e embeddings do Gemini", () => {
  it("busca manda a consulta com embedding (RETRIEVAL_QUERY) e o projeto, no schema painel", async () => {
    const chamadas: Chamada[] = [];
    const f = fetchFalso(
      {
        batchEmbedContents: (c: { requests: unknown[] }) => ({ embeddings: c.requests.map(() => ({ values: new Array(768).fill(0.1) })) }),
        "rpc/memoria_buscar": [{ chave: "a", caminho: "apps/x.tsx", pontos: 0.9 }],
      },
      chamadas,
    );
    const m = criarMemoria({ supabaseUrl: "https://sb.test", supabaseKey: "k", geminiApiKey: "g", fetchImpl: f });
    const r = await m.buscar({ consulta: "cartão do subagente", projeto: "painel-a2a", k: 3 });
    assert.deepEqual(r, [{ chave: "a", caminho: "apps/x.tsx", pontos: 0.9 }]);
    const emb = chamadas.find((c) => c.url.includes("batchEmbedContents"))!.corpo as { requests: { taskType: string; outputDimensionality: number }[] };
    assert.equal(emb.requests[0]!.taskType, "RETRIEVAL_QUERY");
    assert.equal(emb.requests[0]!.outputDimensionality, 768);
    const rpc = chamadas.find((c) => c.url.endsWith("/rest/v1/rpc/memoria_buscar"))!;
    assert.equal(rpc.cab["content-profile"], "painel");
    const p = (rpc.corpo as { p: { projeto: string; embedding: number[]; k: number } }).p;
    assert.equal(p.projeto, "painel-a2a");
    assert.equal(p.embedding.length, 768);
  });

  it("sem chave do Gemini (ou com falha), segue só com palavras; gravar manda o lote", async () => {
    assert.equal(await embeddings(["x"], "RETRIEVAL_DOCUMENT", undefined), null);
    const chamadas: Chamada[] = [];
    const f = fetchFalso({ "rpc/memoria_gravar": { gravados: 2 } }, chamadas);
    const m = criarMemoria({ supabaseUrl: "https://sb.test", supabaseKey: "k", fetchImpl: f });
    const r = await m.gravar([
      { fonte: "nota", chave: "a", texto: "um" },
      { fonte: "md", chave: "b", texto: "dois", projeto: "k2con" },
    ]);
    assert.deepEqual(r, { gravados: 2, com_embedding: 0 });
    const lote = (chamadas[0]!.corpo as { p: ItemDeMemoria[] }).p;
    assert.equal(lote.length, 2);
    assert.ok(!("embedding" in lote[0]!));
  });
});

describe("ferramentas: lembrar, memorizar e ler_por_delegacao no Vega", () => {
  it("lembrar usa a memória; ler_por_delegacao entrega os arquivos ao scout e devolve só a resposta", async () => {
    const buscas: unknown[] = [];
    const gravados: ItemDeMemoria[] = [];
    const memoria: MemoriaPort = {
      buscar: async (q) => (buscas.push(q), [{ chave: "nota:x", caminho: "apps/painel/features/chat/ChatLayout.tsx" }]),
      gravar: async (itens) => (gravados.push(...itens), { gravados: itens.length, com_embedding: itens.length }),
      indice: async () => [],
    };
    const c = await criarCenario((params, i) => {
      // o Vega também é Haiku desde 01/11: o scout se distingue por não levar ferramentas
      if (!(params as { tools?: unknown[] }).tools?.length) return { content: [texto("O layout tem 3 colunas; o painel de agentes fica à direita.")] };
      if (i === 0)
        return {
          content: [
            usarFerramenta("m1", "lembrar", { consulta: "layout do chat", projeto: "painel-a2a" }),
            usarFerramenta("m2", "ler_por_delegacao", { pergunta: "quantas colunas tem o chat?", arquivos: [{ caminho: "apps/painel/features/chat/README.md" }] }),
            usarFerramenta("m3", "memorizar", { projeto: "painel-a2a", titulo: "Layout do chat", texto: "3 colunas: conversas, mensagens, agentes" }),
          ],
        };
      return { content: [texto("ok")] };
    });
    c.dep.memoria = memoria;
    try {
      const ev = await c.turno("como é o chat?");
      const res = achar(ev, "tool_result");
      assert.ok(res.every((r) => r.data.ok), JSON.stringify(res.map((r) => r.data)));
      assert.equal((buscas[0] as { projeto: string }).projeto, "painel-a2a");
      assert.equal(gravados[0]!.fonte, "nota");
      // o scout (Haiku) recebeu o material; o manager recebeu só a resposta curta
      const haiku = c.claude.completes.find((x) => x.params.model === "claude-haiku-5-5" && !(x.params as { tools?: unknown[] }).tools?.length);
      assert.ok(haiku, "o scout não foi chamado");
      const segunda = c.claude.streams[1]!.params as { messages: { content: unknown }[] };
      const resultado = JSON.stringify(segunda.messages.at(-1)!.content);
      assert.ok(resultado.includes("3 colunas"));
      assert.ok(!resultado.includes("<material"));
    } finally {
      await c.fechar();
    }
  });

  it("sem memória ligada, lembrar avisa e o turno segue", async () => {
    const c = await criarCenario((_p, i) => (i === 0 ? { content: [usarFerramenta("m1", "lembrar", { consulta: "layout do chat" })] } : { content: [texto("ok")] }));
    try {
      const ev = await c.turno("x");
      const r = achar(ev, "tool_result")[0]!;
      assert.equal(r.data.ok, false);
      assert.ok(r.data.summary.includes("memória do painel não está ligada"), r.data.summary);
    } finally {
      await c.fechar();
    }
  });
});
