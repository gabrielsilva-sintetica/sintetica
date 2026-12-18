// C2: ferramentas de clientes, CRM e rotinas: classes, ordem no fim do catálogo, esquema estrito e rota certa.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ferramentasParaApi, obterFerramenta } from "../src/tools/catalog.ts";
import type { ToolCtx } from "../src/tools/tipos.ts";

const NOVAS = ["ver_clientes", "ver_cliente", "ver_crm", "gravar_cliente", "gravar_negocio_crm", "registrar_atividade_cliente", "ajustar_rotina"];
type Chamada = { metodo: "ler" | "escrever"; caminho: string; dados: unknown; chave?: string };

function ctxFalso(): { ctx: ToolCtx; chamadas: Chamada[] } {
  const chamadas: Chamada[] = [];
  const painel = {
    async ler(caminho: string, dados?: unknown) {
      chamadas.push({ metodo: "ler", caminho, dados });
      return { items: [{ slug: "iocus" }], deals: [] };
    },
    async escrever(caminho: string, dados: unknown, chave: string) {
      chamadas.push({ metodo: "escrever", caminho, dados, chave });
      return { slug: "iocus", stage: "proposal", action: "updated" };
    },
  };
  return { ctx: { painel, threadId: "thr-1", toolUseId: "tu-1", config: { reposPermitidos: ["*"] }, async delegar() { throw new Error("não usado"); } } as unknown as ToolCtx, chamadas };
}
const ferr = (n: string) => {
  const f = obterFerramenta(n);
  assert.ok(f, n);
  return f;
};
const aceita = (n: string, v: unknown) => ferr(n).schema.safeParse(v).success;

describe("C2: ferramentas de clientes e CRM", () => {
  it("entram no fim do catálogo, na ordem, e têm executar (nenhuma pede confirmação)", () => {
    const todas = ferramentasParaApi().map((t) => t.name).filter((n) => !["pedir_a_vps", "repo_pelo_cursor", "ver_agente_cursor", "achar_no_repo", "ver_pedido_na_vps"].includes(n));
    assert.deepEqual(todas.slice(-33, -26), NOVAS);
    assert.equal(todas.length, 72);
    for (const n of NOVAS) assert.equal(typeof ferr(n).executar, "function", n);
    for (const n of ["ver_clientes", "ver_cliente", "ver_crm"]) assert.equal(ferr(n).class, "read");
    for (const n of ["gravar_cliente", "gravar_negocio_crm", "registrar_atividade_cliente", "ajustar_rotina"]) assert.equal(ferr(n).class, "internal_write");
  });

  it("esquema estrito: etapa, temperatura e campo extra", () => {
    assert.equal(aceita("gravar_negocio_crm", { client: "azzas", title: "CRM", stage: "proposal", temperature: "cold" }), true);
    assert.equal(aceita("gravar_negocio_crm", { client: "azzas", stage: "fechado" }), false);
    assert.equal(aceita("gravar_negocio_crm", { client: "azzas", temperature: "fervendo" }), false);
    assert.equal(aceita("gravar_cliente", { slug: "iocus", segredo: 1 }), false);
    assert.equal(aceita("ver_cliente", { slug: "Áurea" }), false);
    assert.equal(aceita("ajustar_rotina", { slug: "clientes-diario", at_time: "25:00" }), false);
  });

  it("C2h: aceitam os campos do cadastro, o ticket de referência, quem decide e os filtros", async () => {
    const cadastro = {
      slug: "faenol",
      legal_name: "Fundação de Apoio",
      cnpj: "64.269.898/0001-80 ou 12.924.456/0001-27",
      city: "Nova Lima",
      region: "Centro",
      size: { employees: { value: "cerca de 40", source: "https://exemplo.gov.br" }, units: { value: "1 sede" } },
      competitors: [{ name: "Clube de Permuta", url: "https://clubedepermuta.com.br" }],
      tools: ["Dito", "RD Station"],
      sources: [{ label: "Cadastro público", url: "https://exemplo.gov.br" }],
      researched_at: "now",
      metadata: { cnpj_duvida: "Doc e cadastro público divergem" },
    };
    assert.equal(aceita("gravar_cliente", cadastro), true);
    assert.equal(aceita("gravar_cliente", { slug: "x", size: { lojas: { value: "3" } } }), false);
    assert.equal(
      aceita("gravar_negocio_crm", { client: "faenol", title: "Proposta", ticket_ref_min_cents: 200000, ticket_ref_max_cents: 450000, decision_maker: "Presidente", next_step_at: "2026-11-03T10:00:00-03:00" }),
      true,
    );
    assert.equal(aceita("gravar_negocio_crm", { client: "faenol", ticket_ref_min_cents: "dois mil" }), false);
    const { ctx, chamadas } = ctxFalso();
    await ferr("ver_clientes").executar!(ctx, { city: "Nova Lima", tool: "Dito" });
    await ferr("ver_crm").executar!(ctx, { tool: "Omnibees" });
    await ferr("gravar_cliente").executar!(ctx, cadastro);
    assert.deepEqual(chamadas[0]!.dados, { city: "Nova Lima", tool: "Dito" });
    assert.deepEqual(chamadas[1]!.dados, { tool: "Omnibees" });
    assert.equal((chamadas[2]!.dados as { cnpj: string }).cnpj, cadastro.cnpj);
    assert.match(ferr("ver_clientes").descrever({ city: "Nova Lima" }), /em Nova Lima/);
  });

  it("chamam as rotas certas da porta interna", async () => {
    const { ctx, chamadas } = ctxFalso();
    await ferr("ver_clientes").executar!(ctx, { status: "active" });
    await ferr("ver_cliente").executar!(ctx, { slug: "aurea-custodia" });
    await ferr("ver_crm").executar!(ctx, {});
    await ferr("gravar_cliente").executar!(ctx, { slug: "iocus", synced: true, drive_synced_at: "now" });
    await ferr("gravar_negocio_crm").executar!(ctx, { client: "azzas", title: "CRM e malas", temperature: "cold" });
    await ferr("registrar_atividade_cliente").executar!(ctx, { client: "iocus", kind: "drive", key: "drive:x:1", title: "Ata" });
    await ferr("ajustar_rotina").executar!(ctx, { slug: "clientes-diario", enabled: true });
    assert.deepEqual(
      chamadas.map((c) => `${c.metodo} ${c.caminho}`),
      ["ler clients", "ler clients/aurea-custodia", "ler crm", "escrever clients", "escrever crm/deals", "escrever clients/activities", "escrever routines"],
    );
    assert.equal(chamadas[3]!.chave, "thr-1:tu-1");
  });
});
