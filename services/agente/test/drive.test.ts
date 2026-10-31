// B10 T4: ferramentas do Google Drive (listar_pasta_drive, buscar_no_drive, ler_arquivo_drive, salvar_texto_no_drive,
// criar_pasta_drive). Esquema estrito, rota certa da porta interna, escrita pelo caminho das ações (pending_actions) e
// execução direta no piloto automático (sem botão). A painel-api é um servidor falso que grava cada chamada.
import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { ferramentasParaApi, obterFerramenta } from "../src/tools/catalog.ts";
import type { ToolCtx } from "../src/tools/tipos.ts";
import { conteudoComoTexto, resultadosEnviados, texto, usarFerramenta } from "./support/claude-falso.ts";
import { achar, criarCenario, nomes, type Cenario } from "./support/cenario.ts";

const abertos: Cenario[] = [];
async function cenario(...args: Parameters<typeof criarCenario>): Promise<Cenario> {
  const c = await criarCenario(...args);
  abertos.push(c);
  return c;
}
after(async () => {
  await Promise.all(abertos.map((c) => c.fechar()));
});

const DRIVE = ["listar_pasta_drive", "buscar_no_drive", "ler_arquivo_drive", "salvar_texto_no_drive", "criar_pasta_drive"];
const ferr = (nome: string) => {
  const f = obterFerramenta(nome);
  assert.ok(f, `ferramenta ${nome} existe`);
  return f;
};
const aceita = (nome: string, v: unknown): boolean => ferr(nome).schema.safeParse(v).success;

describe("Drive: classes, ordem e esquema", () => {
  it("três leituras e duas escritas pelo caminho das ações (sem executar no agente)", () => {
    for (const n of ["listar_pasta_drive", "buscar_no_drive", "ler_arquivo_drive"]) {
      assert.equal(ferr(n).class, "read", n);
      assert.equal(typeof ferr(n).executar, "function", n);
    }
    for (const n of ["salvar_texto_no_drive", "criar_pasta_drive"]) {
      assert.equal(ferr(n).class, "confirm", n);
      assert.equal(ferr(n).executar, undefined, n);
      assert.ok("summary" in ferr(n).schema.shape, `${n} leva summary`);
    }
  });

  it("entram no FIM do catálogo, na ordem combinada, sem mexer nas anteriores", () => {
    // as 7 de clientes e CRM (C2), as 5 da frota (D1) e as seguintes (até as 3 do Edwin e as 2 da área Proposta, C4) entram depois de renomear_conversa
    const todas = ferramentasParaApi().map((t) => t.name).slice(0, -36);
    assert.deepEqual(todas.slice(-8, -3), DRIVE);
    assert.equal(todas.at(-3), "terminal");
    assert.equal(todas.at(-2), "ver_jobs_colab");
    assert.equal(todas.at(-1), "renomear_conversa");
    assert.equal(todas.length, 39);
    // as 31 anteriores continuam na mesma posição (a ordem entra no cache de prompt)
    assert.equal(todas[0], "listar_projetos");
    assert.equal(todas[20], "arquivar_projeto");
    assert.equal(todas[30], "apagar_registro");
  });

  it("esquema estrito: campo extra é recusado; id do Drive só com letras, números, _ e -", () => {
    assert.equal(aceita("listar_pasta_drive", { folder_id: "1K4YtOhwnH5U_3RU7c", extra: 1 }), false);
    assert.equal(aceita("ler_arquivo_drive", { id: "abc", extra: 1 }), false);
    assert.equal(aceita("salvar_texto_no_drive", { name: "a.md", content: "x", summary: "s", token: "x" }), false);
    for (const ruim of ["a/b", "a?x=1", "a'b", "a b", "../x", ""]) {
      assert.equal(aceita("ler_arquivo_drive", { id: ruim }), false, JSON.stringify(ruim));
      assert.equal(aceita("listar_pasta_drive", { folder_id: ruim }), false, JSON.stringify(ruim));
    }
    assert.equal(aceita("ler_arquivo_drive", { id: "1K4YtOhwnH5U_3RU7c_quTe3QdjHYxirx" }), true);
    assert.equal(aceita("listar_pasta_drive", {}), true, "sem folder_id abre a pasta padrão");
    assert.equal(aceita("buscar_no_drive", { q: "" }), false);
    assert.equal(aceita("buscar_no_drive", { q: "briefing", folder_id: "pasta-1", limit: 20 }), true);
  });

  it("escrita: nome e conteúdo obrigatórios, com limite de tamanho; summary de 1 a 300 caracteres", () => {
    const base = { name: "nota.md", content: "# Nota", summary: "Salvar a nota no Drive" };
    assert.equal(aceita("salvar_texto_no_drive", base), true);
    assert.equal(aceita("salvar_texto_no_drive", { ...base, folder_id: "pasta-x", mime: "text/markdown" }), true);
    for (const ruim of [{ ...base, name: "" }, { ...base, content: "" }, { ...base, content: "x".repeat(200_001) }, { ...base, summary: "" }, { ...base, folder_id: "a/b" }]) {
      assert.equal(aceita("salvar_texto_no_drive", ruim), false);
    }
    assert.equal(aceita("criar_pasta_drive", { name: "Entregas", summary: "Criar a pasta Entregas" }), true);
    assert.equal(aceita("criar_pasta_drive", { name: "Entregas", parent_id: "../x", summary: "s" }), false);
    assert.equal(aceita("criar_pasta_drive", { name: "x".repeat(201), summary: "s" }), false);
  });
});

describe("Drive: as leituras chamam a rota certa", () => {
  const chamadas: { caminho: string; dados: unknown }[] = [];
  const ctx = {
    painel: {
      async ler(caminho: string, dados?: unknown) {
        chamadas.push({ caminho, dados });
        return { items: [{ id: "a", name: "arquivo.md" }], name: "arquivo.md" };
      },
    },
    threadId: "t",
    toolUseId: "u",
    config: { reposPermitidos: ["*"] },
    async delegar() {
      throw new Error("não usado");
    },
  } as unknown as ToolCtx;

  it("listar_pasta_drive → drive/list; buscar_no_drive → drive/search; ler_arquivo_drive → drive/file", async () => {
    const l = await ferr("listar_pasta_drive").executar!(ctx, { folder_id: "pasta-1", limit: 10, page_token: "tok" });
    assert.equal(l.resumo, "1 item");
    const b = await ferr("buscar_no_drive").executar!(ctx, { q: "briefing" });
    assert.equal(b.resumo, "1 item");
    const r = await ferr("ler_arquivo_drive").executar!(ctx, { id: "abc" });
    assert.match(r.resumo, /arquivo lido \(arquivo\.md\)/);
    assert.deepEqual(chamadas.map((c) => c.caminho), ["drive/list", "drive/search", "drive/file"]);
    assert.deepEqual(chamadas[0]!.dados, { folder_id: "pasta-1", limit: 10, page_token: "tok" });
    assert.deepEqual(chamadas[1]!.dados, { q: "briefing", folder_id: undefined, limit: undefined });
    assert.deepEqual(chamadas[2]!.dados, { id: "abc" });
  });
});

describe("Drive: no laço do agente", () => {
  it("lê o Drive pela porta interna e devolve o resultado ao modelo", async () => {
    const c = await cenario((_p, i) =>
      i === 0
        ? { content: [usarFerramenta("tu_1", "listar_pasta_drive", {}), usarFerramenta("tu_2", "ler_arquivo_drive", { id: "arq-briefing" })] }
        : { content: [texto("Li o briefing.")] },
    );
    const ev = await c.turno("O que tem na pasta do painel no Drive?");
    const res = achar(ev, "tool_result");
    assert.deepEqual(res.map((r) => [r.data.name, r.data.ok]), [["listar_pasta_drive", true], ["ler_arquivo_drive", true]]);
    assert.equal(res[0]!.data.summary, "2 itens");
    const reqs = c.painel.estado.requisicoes.filter((r) => r.caminho.startsWith("/v1/interno/drive/"));
    assert.deepEqual(reqs.map((r) => [r.metodo, r.caminho]), [["GET", "/v1/interno/drive/list"], ["GET", "/v1/interno/drive/file"]]);
    assert.equal(reqs[1]!.consulta, "?id=arq-briefing");
    const enviados = resultadosEnviados(c.claude.streams[1]!);
    assert.match(conteudoComoTexto(enviados[0]!), /briefing-painel\.md/);
    assert.match(conteudoComoTexto(enviados[1]!), /Texto do arquivo no Drive/);
  });

  it("erro da API (arquivo inexistente) volta ao modelo como erro de ferramenta", async () => {
    const c = await cenario((_p, i) => (i === 0 ? { content: [usarFerramenta("tu_1", "ler_arquivo_drive", { id: "nao-existe" })] } : { content: [texto("Não achei.")] }));
    const ev = await c.turno("Leia o arquivo nao-existe");
    const r = resultadosEnviados(c.claude.streams[1]!)[0]!;
    assert.equal(r.is_error, true);
    assert.match(conteudoComoTexto(r), /not_found/);
    assert.equal(achar(ev, "tool_result")[0]!.data.ok, false);
  });

  it("piloto automático: salvar_texto_no_drive e criar_pasta_drive executam na hora, sem botão", async () => {
    const c = await cenario((_p, i) =>
      i === 0
        ? {
            content: [
              usarFerramenta("tu_1", "criar_pasta_drive", { name: "Entregas de outubro", summary: "Criar a pasta Entregas de outubro no Drive (custo zero)" }),
              usarFerramenta("tu_2", "salvar_texto_no_drive", { name: "relatorio.md", content: "# Relatório\nTudo certo.", folder_id: "pasta-entregas", summary: "Salvar o relatório na pasta Entregas (custo zero)" }),
            ],
          }
        : { content: [texto("Pasta criada e relatório salvo.")] },
    );
    c.painel.estado.autoAprovar = true;
    const ev = await c.turno("Crie a pasta e salve o relatório");
    assert.ok(!nomes(ev).includes("confirmation_request"), "nenhum botão");
    assert.equal(achar(ev, "done")[0]!.data.stop_reason, "end_turn");
    const feitas = c.painel.estado.comandos.map((x) => x.tool);
    assert.deepEqual(feitas, ["criar_pasta_drive", "salvar_texto_no_drive"]);
    const salvar = c.painel.estado.pendentes.get("act-2")!;
    assert.deepEqual(salvar.args, { name: "relatorio.md", content: "# Relatório\nTudo certo.", folder_id: "pasta-entregas", summary: "Salvar o relatório na pasta Entregas (custo zero)" });
    const enviados = resultadosEnviados(c.claude.streams[1]!);
    assert.ok(enviados.every((r) => r.is_error !== true));
    assert.match(conteudoComoTexto(enviados[0]!), /executada automaticamente/);
    // o agente nunca falou com o Drive: só criou as ações na painel-api
    assert.ok(c.painel.estado.requisicoes.every((r) => !r.caminho.includes("googleapis")));
  });

  it("sem piloto automático a escrita no Drive espera o clique (modo botão continua disponível)", async () => {
    const c = await cenario(() => ({ content: [usarFerramenta("tu_1", "criar_pasta_drive", { name: "Só depois do clique", summary: "Criar a pasta Só depois do clique" })] }));
    const ev = await c.turno("Crie a pasta");
    assert.ok(nomes(ev).includes("confirmation_request"));
    assert.equal(achar(ev, "done")[0]!.data.stop_reason, "awaiting_confirmation");
    assert.equal(c.painel.estado.comandos.length, 0, "nada executou antes do clique");
  });

  it("piloto automático com falha (Drive indisponível, 503): o modelo recebe o motivo", async () => {
    const c = await cenario((_p, i) =>
      i === 0 ? { content: [usarFerramenta("tu_1", "salvar_texto_no_drive", { name: "x.md", content: "x", summary: "Salvar x" })] } : { content: [texto("O Drive está indisponível.")] },
    );
    c.painel.estado.autoAprovar = true;
    c.painel.estado.autoResultado = "failed";
    await c.turno("Salve x.md");
    const r = resultadosEnviados(c.claude.streams[1]!)[0]!;
    assert.equal(r.is_error, true);
    assert.match(conteudoComoTexto(r), /falhou/);
  });
});
