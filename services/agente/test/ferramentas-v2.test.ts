// B10: ferramentas novas (repositório vivo, coleções, conexões, pendências): esquema estrito, recusa ANTES de chamar a API
// e chamada à rota certa. Usa um painel falso que grava cada chamada.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { obterFerramenta } from "../src/tools/catalog.ts";
import { ErroDeFerramenta, type ToolCtx } from "../src/tools/tipos.ts";

type Chamada = { metodo: "ler" | "escrever"; caminho: string; dados: unknown; chave?: string };

function ctxFalso(repos = ["gabrielsilva-sintetica/sintetica"]): { ctx: ToolCtx; chamadas: Chamada[] } {
  const chamadas: Chamada[] = [];
  const painel = {
    async ler(caminho: string, dados?: unknown) {
      chamadas.push({ metodo: "ler", caminho, dados });
      return { entries: [{ path: "a" }], results: [], commits: [], items: [] };
    },
    async escrever(caminho: string, dados: unknown, chave: string) {
      chamadas.push({ metodo: "escrever", caminho, dados, chave });
      return { items: [{ key: "k" }] };
    },
  };
  const ctx = {
    painel,
    threadId: "thr-1",
    toolUseId: "tu-1",
    config: { reposPermitidos: repos },
    async delegar() {
      throw new Error("não usado");
    },
  } as unknown as ToolCtx;
  return { ctx, chamadas };
}

const ferr = (nome: string) => {
  const f = obterFerramenta(nome);
  assert.ok(f, `ferramenta ${nome} existe`);
  return f;
};
const aceita = (nome: string, v: unknown): boolean => ferr(nome).schema.safeParse(v).success;

describe("B10: classes e campos", () => {
  it("leituras são read, gravar_registros é internal_write e apagar_registro é confirm sem executar", () => {
    for (const n of ["listar_arvore_repo", "ler_arquivo_repo", "buscar_no_repo", "ver_commits_repo", "listar_colecoes", "consultar_colecao", "listar_conexoes", "ver_pendencias"]) {
      assert.equal(ferr(n).class, "read", n);
      assert.equal(typeof ferr(n).executar, "function", n);
    }
    assert.equal(ferr("gravar_registros").class, "internal_write");
    assert.equal(ferr("apagar_registro").class, "confirm");
    assert.equal(ferr("apagar_registro").executar, undefined);
    assert.ok("summary" in ferr("apagar_registro").schema.shape);
  });

  it("esquema estrito: campo extra é recusado em todas", () => {
    assert.equal(aceita("listar_conexoes", { x: 1 }), false);
    assert.equal(aceita("ver_pendencias", { x: 1 }), false);
    assert.equal(aceita("ler_arquivo_repo", { path: "CLAUDE.md", service_key: "x" }), false);
    assert.equal(aceita("gravar_registros", { collection: "c", records: [{ key: "k", data: {}, extra: 1 }] }), false);
  });
});

describe("B10: caminhos e termos", () => {
  it("caminho de arquivo: qualquer caminho vale (inclusive .env); só vazio e grande demais são erro de formato", () => {
    for (const livre of [".env", "apps/painel/.env.local", "../x", "/etc/passwd", "a b.ts", "CLAUDE.md", "apps/painel/app/(painel)/chat/page.tsx", "apps/painel/app/api/[...path]/route.ts"]) {
      assert.equal(aceita("ler_arquivo_repo", { path: livre }), true, livre);
    }
    for (const ruim of ["", "x".repeat(301)]) assert.equal(aceita("ler_arquivo_repo", { path: ruim }), false, JSON.stringify(ruim));
  });

  it("busca: qualificadores do GitHub e aspas passam; só vazio e acima de 256 caracteres são erro de formato", () => {
    for (const livre of ["repo:outro/privado", "path:services extension:rs", 'a"b', "AGENTE_URL"]) assert.equal(aceita("buscar_no_repo", { q: livre }), true, livre);
    for (const ruim of ["", "x".repeat(257)]) assert.equal(aceita("buscar_no_repo", { q: ruim }), false, JSON.stringify(ruim));
  });

  it("ref do git: sem '..'", () => {
    assert.equal(aceita("ler_arquivo_repo", { path: "a.md", ref: "../x" }), false);
    assert.equal(aceita("ler_arquivo_repo", { path: "a.md", ref: "feat/painel-agente-v2" }), true);
  });
});

describe("B10: repositório (sem lista de permitidos)", () => {
  it("qualquer repositório vale: a chamada chega à API com o repositório pedido", async () => {
    const { ctx, chamadas } = ctxFalso(["*"]);
    for (const n of ["listar_arvore_repo", "ler_arquivo_repo", "ver_commits_repo"]) {
      await ferr(n).executar!(ctx, { repo: "cliente/outro", path: "README.md" });
    }
    await ferr("buscar_no_repo").executar!(ctx, { repo: "cliente/outro", q: "x" });
    assert.equal(chamadas.length, 4);
    assert.ok(chamadas.every((c) => (c.dados as { repo: string }).repo === "cliente/outro"));
  });

  it("uma lista configurada no agente só escolhe o padrão; não recusa (a painel-api decide)", async () => {
    const { ctx, chamadas } = ctxFalso(["gabrielsilva-sintetica/sintetica"]);
    await ferr("ler_arquivo_repo").executar!(ctx, { repo: "cliente/outro", path: "README.md" });
    assert.equal(chamadas.length, 1);
    assert.equal((chamadas[0]!.dados as { repo: string }).repo, "cliente/outro");
  });

  it("sem 'repo', usa o padrão", async () => {
    const { ctx, chamadas } = ctxFalso();
    await ferr("ler_arquivo_repo").executar!(ctx, { path: "CLAUDE.md" });
    assert.equal(chamadas.length, 1);
    assert.equal(chamadas[0]!.caminho, "repo/file");
    assert.deepEqual(chamadas[0]!.dados, { repo: "gabrielsilva-sintetica/sintetica", path: "CLAUDE.md", ref: undefined });
  });
});

describe("B10: chamadas às rotas certas", () => {
  it("árvore, busca e commits vão para /repo/*", async () => {
    const { ctx, chamadas } = ctxFalso();
    await ferr("listar_arvore_repo").executar!(ctx, { path: "services/agente", depth: 3 });
    await ferr("buscar_no_repo").executar!(ctx, { q: "AGENTE_URL", limit: 5 });
    await ferr("ver_commits_repo").executar!(ctx, { limit: 3 });
    assert.deepEqual(chamadas.map((c) => c.caminho), ["repo/tree", "repo/search", "repo/commits"]);
  });

  it("coleções: consultar usa POST com chave de idempotência; gravar também", async () => {
    const { ctx, chamadas } = ctxFalso();
    await ferr("consultar_colecao").executar!(ctx, { collection: "decisoes", key: "d1" });
    await ferr("gravar_registros").executar!(ctx, { collection: "decisoes", records: [{ key: "d1", data: { a: 1 } }], auto_create: true });
    assert.deepEqual(chamadas.map((c) => [c.metodo, c.caminho, c.chave]), [
      ["escrever", "collections/query", "thr-1:tu-1"],
      ["escrever", "collections/records", "thr-1:tu-1"],
    ]);
  });

  it("conexões e pendências são leituras sem argumentos", async () => {
    const { ctx, chamadas } = ctxFalso();
    await ferr("listar_conexoes").executar!(ctx, {});
    await ferr("ver_pendencias").executar!(ctx, {});
    assert.deepEqual(chamadas.map((c) => c.caminho), ["connections", "pending"]);
  });
});

describe("B10: gravar_registros", () => {
  it("exige key em cada registro, máximo de 50 e slug em kebab-case", () => {
    assert.equal(aceita("gravar_registros", { collection: "c", records: [{ data: { a: 1 } }] }), false, "sem key");
    assert.equal(aceita("gravar_registros", { collection: "c", records: [] }), false, "vazio");
    assert.equal(aceita("gravar_registros", { collection: "c", records: Array.from({ length: 51 }, (_, i) => ({ key: `k${i}`, data: {} })) }), false, ">50");
    assert.equal(aceita("gravar_registros", { collection: "Colecao_Maiuscula", records: [{ key: "k", data: {} }] }), false, "slug");
    assert.equal(aceita("gravar_registros", { collection: "decisoes", records: [{ key: "k", data: { titulo: "x" }, tags: ["painel"] }] }), true);
  });
});
