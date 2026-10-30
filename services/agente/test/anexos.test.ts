// Anexos do chat do Vega: cada tipo de arquivo vira o bloco certo do Claude e as opções ligam as ferramentas do servidor.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { blocosDosAnexos, ferramentasDoServidor, tipoDoAnexo } from "../src/anexos.ts";

const falsoFetch = (corpos: Record<string, string>): typeof fetch =>
  (async (url: string | URL | Request) => {
    const u = String(url);
    if (!(u in corpos)) return new Response("não achei", { status: 404 });
    return new Response(corpos[u]);
  }) as typeof fetch;

describe("anexos do chat", () => {
  it("classifica imagem, PDF, texto e código, e o resto vai para o contêiner", () => {
    assert.equal(tipoDoAnexo({ nome: "foto.png", tipo: "image/png" }), "imagem");
    assert.equal(tipoDoAnexo({ nome: "contrato.pdf", tipo: "application/pdf" }), "pdf");
    assert.equal(tipoDoAnexo({ nome: "notas.md", tipo: "" }), "texto");
    assert.equal(tipoDoAnexo({ nome: "app.tsx", tipo: "application/octet-stream" }), "texto");
    assert.equal(tipoDoAnexo({ nome: "dados.json", tipo: "application/json" }), "texto");
    assert.equal(tipoDoAnexo({ nome: "planilha.xlsx", tipo: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "arquivo");
    assert.equal(tipoDoAnexo({ nome: "foto.heic", tipo: "image/heic" }), "arquivo");
  });

  it("monta os blocos: imagem e PDF por URL, texto como documento (sem citações), planilha no contêiner", async () => {
    const enviados: string[] = [];
    const r = await blocosDosAnexos(
      [
        { url: "https://s/foto.png", nome: "foto.png", tipo: "image/png", tamanho: 10 },
        { url: "https://s/c.pdf", nome: "c.pdf", tipo: "application/pdf", tamanho: 10 },
        { url: "https://s/n.md", nome: "n.md", tipo: "text/markdown", tamanho: 10 },
        { url: "https://s/p.xlsx", nome: "p.xlsx", tipo: "application/vnd.ms-excel", tamanho: 10 },
      ],
      { enviarArquivo: async (_d, nome) => (enviados.push(nome), "file_123") },
      falsoFetch({ "https://s/n.md": "# Olá", "https://s/p.xlsx": "binário" }),
    );
    const tipos = r.blocos.map((b) => b.type);
    assert.deepEqual(tipos, ["image", "document", "document", "text", "container_upload"]);
    const pdf = r.blocos[1] as { source: { type: string }; citations?: unknown };
    assert.equal(pdf.source.type, "url");
    assert.equal(pdf.citations, undefined, "citações invalidam o cache do system");
    const md = r.blocos[2] as { source: { type: string; data: string } };
    assert.equal(md.source.type, "text");
    assert.equal(md.source.data, "# Olá");
    assert.deepEqual(enviados, ["p.xlsx"]);
    assert.equal(r.precisaCodigo, true);
  });

  it("anexo que não baixa vira aviso, e sem a porta de arquivos o contêiner não é usado", async () => {
    const r = await blocosDosAnexos([{ url: "https://s/sumiu.txt", nome: "sumiu.txt", tipo: "text/plain", tamanho: 1 }], undefined, falsoFetch({}));
    assert.equal(r.blocos.length, 1);
    assert.match((r.blocos[0] as { text: string }).text, /anexo_indisponivel/);
    const s = await blocosDosAnexos([{ url: "https://s/a.zip", nome: "a.zip", tipo: "application/zip", tamanho: 1 }], undefined, falsoFetch({}));
    assert.equal(s.precisaCodigo, false);
  });

  it("opções: web com filtragem dinâmica sozinha; com código, código mais a web básica; nada sem opção", () => {
    assert.deepEqual(ferramentasDoServidor({}, false), []);
    assert.deepEqual(ferramentasDoServidor({ web: true }, false).map((t) => t.type), ["web_search_20260209", "web_fetch_20260209"]);
    assert.deepEqual(ferramentasDoServidor({ codigo: true }, false).map((t) => t.type), ["code_execution_20260521"]);
    assert.deepEqual(ferramentasDoServidor({ web: true }, true).map((t) => t.type), ["code_execution_20260521", "web_search_20250305", "web_fetch_20250910"]);
  });
});
