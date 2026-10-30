// C3: ferramentas de WhatsApp e comercial: todas leitura, esquema estrito, rota certa e mensagens em linhas curtas.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { obterFerramenta } from "../src/tools/catalog.ts";
import { linhaDaMensagem } from "../src/tools/whatsapp.ts";
import type { ToolCtx } from "../src/tools/tipos.ts";

const NOVAS = ["ver_conversas_whatsapp", "ler_conversa_whatsapp", "buscar_no_whatsapp", "resumo_comercial"];
const ferr = (n: string) => {
  const f = obterFerramenta(n);
  assert.ok(f, n);
  return f;
};

function ctxFalso(resposta: unknown): { ctx: ToolCtx; chamadas: { caminho: string; dados: unknown }[] } {
  const chamadas: { caminho: string; dados: unknown }[] = [];
  const painel = {
    async ler(caminho: string, dados?: unknown) {
      chamadas.push({ caminho, dados });
      return resposta;
    },
  };
  return { ctx: { painel, threadId: "t", toolUseId: "u", config: { reposPermitidos: ["*"] } } as unknown as ToolCtx, chamadas };
}

describe("C3: ferramentas de WhatsApp", () => {
  it("são leitura e têm esquema estrito", () => {
    for (const n of NOVAS) assert.equal(ferr(n).class, "read", n);
    assert.equal(ferr("ler_conversa_whatsapp").schema.safeParse({ chat_id: "x" }).success, false);
    assert.equal(ferr("buscar_no_whatsapp").schema.safeParse({ q: "proposta", extra: 1 }).success, false);
    assert.equal(ferr("resumo_comercial").schema.safeParse({ client: "K2con" }).success, false);
  });

  it("chamam a porta interna e devolvem linhas curtas", async () => {
    const msgs = [
      { sent_at: "2026-10-30T13:05:00Z", author: "Bruno Sabino", from_us: true, kind: "text", body: "Mando a\nproposta" },
      { sent_at: "2026-10-30T14:00:00Z", author: "Fulano", from_us: false, kind: "media", body: null, media: { type: "audio" } },
    ];
    const { ctx, chamadas } = ctxFalso({ chat: { id: "c" }, messages: msgs, has_more: true, items: [] });
    const r = await ferr("ler_conversa_whatsapp").executar!(ctx, { chat_id: "6f1c2a3e-1b2c-4d5e-8f90-123456789abc" });
    const d = r.data as { linhas: string[]; primeira: string; has_more: boolean };
    assert.deepEqual(d.linhas, ["30/10/26 10:05 [nós] Bruno Sabino: Mando a / proposta", "30/10/26 11:00 Fulano: (audio)"]);
    assert.equal(d.primeira, "2026-10-30T13:05:00Z");
    await ferr("ver_conversas_whatsapp").executar!(ctx, { client: "k2con" });
    await ferr("buscar_no_whatsapp").executar!(ctx, { q: "preço", project: "k2con-site" });
    await ferr("resumo_comercial").executar!(ctx, { client: "k2con" });
    assert.deepEqual(chamadas.map((c) => c.caminho), [
      "whatsapp/chats/6f1c2a3e-1b2c-4d5e-8f90-123456789abc", "whatsapp/chats", "whatsapp/search", "whatsapp/commercial",
    ]);
    assert.deepEqual(chamadas[3]!.dados, { client: "k2con", recent: 30 });
    await assert.rejects(() => ferr("resumo_comercial").executar!(ctx, {}));
  });

  it("linha sem data nem texto não quebra", () => {
    assert.equal(linhaDaMensagem({ kind: "deleted" }), "? ?: (deleted)");
  });
});
