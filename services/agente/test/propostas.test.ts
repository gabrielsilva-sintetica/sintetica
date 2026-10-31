// C4: ferramentas da área Proposta do CRM. Esquema, conteúdo → modelo (padrões do cadastro), o .docx gerado (fontes
// embutidas, número, rascunho) e as rotas da porta interna (ler a versão, entregar o documento, marcar erro).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { strFromU8, unzipSync } from "fflate";
import { obterFerramenta } from "../src/tools/catalog.ts";
import { ConteudoInvalido, montarDocx, paraOModelo } from "../src/tools/propostas.ts";
import { criarServidor } from "../src/server.ts";
import { criarCenario } from "./support/cenario.ts";
import { CHAVE_INTERNA_FALSA } from "./support/painel-falso.ts";
import type { AddressInfo } from "node:net";
import type { ToolCtx } from "../src/tools/tipos.ts";

type Chamada = { metodo: "ler" | "escrever"; caminho: string; dados: unknown; chave?: string };

const PACOTE = {
  current: { kind: "facilitada", number: "SIN-P-2026-004", version: 2 },
  client: { name: "DOIZ Life", legal_name: "Doiz Locações Ltda", cnpj: null },
  deal: { decision_maker: "Marina, sócia" },
};

function ctxFalso(pacote: unknown = PACOTE): { ctx: ToolCtx; chamadas: Chamada[] } {
  const chamadas: Chamada[] = [];
  const painel = {
    async ler(caminho: string, dados?: unknown) {
      chamadas.push({ metodo: "ler", caminho, dados });
      return pacote;
    },
    async escrever(caminho: string, dados: unknown, chave: string) {
      chamadas.push({ metodo: "escrever", caminho, dados, chave });
      return { number: "SIN-P-2026-004", version: 2, status: "ready", gdoc_url: "https://docs.google.com/document/d/x/edit" };
    },
  };
  return { ctx: { painel, threadId: "thr-1", toolUseId: "tu-1" } as unknown as ToolCtx, chamadas };
}

const ferr = (n: string) => {
  const f = obterFerramenta(n);
  assert.ok(f, n);
  return f;
};
const ID = "5d0b6c8e-1b2a-4c3d-9e8f-0a1b2c3d4e5f";
const CONTEUDO = {
  titulo: "Agente de WhatsApp com o catálogo",
  resumo: "Todo lead atendido em minutos.",
  problema: ["Na alta temporada o time não dá conta."],
  frentes: [{ nome: "Agente de atendimento", itens: ["Responde 24 horas", "Qualifica o pedido"] }],
  cronograma: [{ etapa: "Teste real", quando: "Semana 2", entrega: "Conversas com supervisão" }],
  precos: [{ item: "Mensalidade", cobre: "Operação e ajustes", valor: "~~R$ 1.000 a R$ 2.500/mês~~" }],
  condicoes: [{ rotulo: "Pagamento", texto: "Todo dia [[10]], com nota fiscal." }],
};

describe("C4: ferramentas da área Proposta", () => {
  it("ver_proposta é leitura; gerar_proposta é escrita interna; esquema estrito", () => {
    assert.equal(ferr("ver_proposta").class, "read");
    assert.equal(ferr("gerar_proposta").class, "internal_write");
    const s = ferr("gerar_proposta").schema;
    assert.equal(s.safeParse({ version_id: ID, conteudo: CONTEUDO }).success, true);
    assert.equal(s.safeParse({ version_id: "nao-e-uuid", erro: "x" }).success, false);
    assert.equal(s.safeParse({ version_id: ID, conteudo: { ...CONTEUDO, frentes: [] } }).success, false, "pelo menos uma execução");
    assert.equal(s.safeParse({ version_id: ID, conteudo: { ...CONTEUDO, extra: 1 } }).success, false);
  });

  it("conteúdo → modelo: proposta usa o cadastro na assinatura e omite o total quando não veio", () => {
    const { tipo, dados } = paraOModelo(CONTEUDO, PACOTE);
    assert.equal(tipo, "proposta");
    assert.equal(dados.numero, "SIN-P-2026-004");
    assert.equal(dados.rascunho, true);
    assert.equal(dados.total, null);
    assert.deepEqual(dados.assinaCliente, ["Doiz Locações Ltda", "CNPJ [[00.000.000/0000-00]]", "Marina, sócia"]);
    assert.deepEqual(dados.cronograma, [["Teste real", "Semana 2", "Conversas com supervisão"]]);
    assert.equal(dados.validade, "15 dias");
    assert.equal("aceite" in dados, false, "sem aceite: o modelo usa o padrão");
    const numerada = paraOModelo({ ...CONTEUDO, frentes: [{ nome: "1. Agente", itens: [] }, { nome: "2) Relatório", itens: [] }] }, PACOTE);
    assert.deepEqual((numerada.dados.frentes as { nome: string }[]).map((f) => f.nome), ["Agente", "Relatório"]);
  });

  it("conteúdo → modelo: contrato preenche a qualificação com o cadastro e as condições", () => {
    const { tipo, dados } = paraOModelo(
      { ...CONTEUDO, condicoes_contrato: { objeto: "operação de agente", mensalidade: "R$ 1.500,00 por mês", minimo_clausula: "Mínimo de 6 meses." } },
      { ...PACOTE, current: { kind: "contrato", number: "SIN-C-2026-002", version: 1 } },
    );
    assert.equal(tipo, "contrato");
    const ct = dados.contratante as Record<string, string>;
    assert.equal(ct.nome, "Doiz Locações Ltda");
    assert.equal(ct.rep, "Marina, sócia [[cargo e CPF]]");
    const r = dados.r as Record<string, string>;
    assert.equal(r.objeto, "operação de agente");
    assert.equal(r.minimoClausula, "Mínimo de 6 meses.");
    assert.equal("reajuste" in r, false);
  });

  it("gerar_proposta monta o .docx (fontes embutidas, número, rascunho) e entrega pela porta interna", async () => {
    const { ctx, chamadas } = ctxFalso();
    const r = await ferr("gerar_proposta").executar!(ctx, { version_id: ID, conteudo: CONTEUDO, resumo: "Uma frente; valor estimado." });
    assert.match(r.resumo, /SIN-P-2026-004 v2/);
    assert.deepEqual(chamadas.map((c) => `${c.metodo} ${c.caminho}`), [`ler crm/proposals/${ID}`, `escrever crm/proposals/${ID}/document`]);
    const corpo = chamadas[1]!.dados as { docx_base64: string; title: string; summary: string; content: unknown };
    assert.equal(corpo.title, CONTEUDO.titulo);
    assert.equal(corpo.summary, "Uma frente; valor estimado.");
    assert.deepEqual(corpo.content, CONTEUDO);
    assert.equal(chamadas[1]!.chave, "thr-1:tu-1");
    const zip = unzipSync(new Uint8Array(Buffer.from(corpo.docx_base64, "base64")));
    assert.ok(zip["word/fonts/font1.odttf"], "fonte embutida");
    assert.match(strFromU8(zip["word/settings.xml"]!), /embedTrueTypeFonts/);
    const doc = strFromU8(zip["word/document.xml"]!);
    assert.match(doc, /Agente de WhatsApp com o catálogo/);
    assert.match(doc, /Rascunho · não enviar/i);
    assert.match(strFromU8(zip["word/header1.xml"]!), /SIN-P-2026-004/);
  });

  it("gerar_proposta com erro marca a versão; sem conteúdo nem erro, recusa", async () => {
    const { ctx, chamadas } = ctxFalso();
    await ferr("gerar_proposta").executar!(ctx, { version_id: ID, erro: "Faltou o escopo." });
    assert.equal(chamadas[0]!.caminho, `crm/proposals/${ID}/fail`);
    assert.deepEqual(chamadas[0]!.dados, { error: "Faltou o escopo." });
    await assert.rejects(ferr("gerar_proposta").executar!(ctxFalso().ctx, { version_id: ID }), /conteudo/);
  });
});

describe("C4: montagem do .docx da frota (código, sem IA)", () => {
  it("montarDocx aceita chave a mais e texto comprido, e gera o documento com o número", async () => {
    const longo = "x".repeat(2000);
    const r = await montarDocx({ ...CONTEUDO, intruso: 1, resumo: longo, frentes: [{ nome: "Agente", itens: ["a"], extra: true }] }, PACOTE);
    const zip = unzipSync(new Uint8Array(r.docx));
    assert.equal(r.titulo, CONTEUDO.titulo);
    assert.ok(zip["word/fonts/font1.odttf"]);
    assert.match(strFromU8(zip["word/header1.xml"]!), /SIN-P-2026-004/);
  });

  it("montarDocx recusa o formato errado dizendo o que corrigir", async () => {
    await assert.rejects(montarDocx({ titulo: "x", frentes: "texto", precos: [] }, PACOTE), (e: unknown) => e instanceof ConteudoInvalido && /frentes/.test((e as Error).message));
    await assert.rejects(montarDocx({ frentes: [{ nome: "a", itens: [] }], precos: [] }, PACOTE), /titulo/);
  });

  it("a rota /v1/propostas/docx exige a chave, devolve o .docx e responde 422 com o que corrigir", async () => {
    const c = await criarCenario(() => ({ content: [] }));
    const srv = criarServidor(c.dep);
    await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
    const url = `http://127.0.0.1:${(srv.address() as AddressInfo).port}/v1/propostas/docx`;
    const chamar = (corpo: unknown, chave?: string) =>
      fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...(chave ? { Authorization: `Bearer ${chave}` } : {}) }, body: JSON.stringify(corpo) });
    try {
      assert.equal((await chamar({ conteudo: CONTEUDO, pacote: PACOTE })).status, 401);
      assert.equal((await chamar({ conteudo: CONTEUDO, pacote: PACOTE }, "chave-errada-1234567890")).status, 401);
      const ok = await chamar({ conteudo: CONTEUDO, pacote: PACOTE }, CHAVE_INTERNA_FALSA);
      assert.equal(ok.status, 200);
      const corpo = (await ok.json()) as { docx_base64: string; title: string };
      assert.equal(corpo.title, CONTEUDO.titulo);
      assert.equal(Buffer.from(corpo.docx_base64, "base64").subarray(0, 2).toString(), "PK");
      const ruim = await chamar({ conteudo: { titulo: "x" }, pacote: PACOTE }, CHAVE_INTERNA_FALSA);
      assert.equal(ruim.status, 422);
      assert.match(((await ruim.json()) as { error: { message: string } }).error.message, /frentes/);
    } finally {
      await new Promise<void>((ok) => {
        srv.closeAllConnections();
        srv.close(() => ok());
      });
      await c.fechar();
    }
  });
});
