// Espelho em zod do contrato 04 (a2a.packet.v1). O teste de `fundacao.test.ts` compara este espelho com o
// JSON Schema real, então qualquer divergência do contrato derruba a suíte. Aqui o agente ainda NÃO conhece o
// `schema` nem o `code`: o código PKT-… é atribuído pela painel-api quando grava o rascunho.
import { z } from "zod";

/** Aceite é só DADO (decisão do Gabriel, 2026-10-28): texto livre ou lista de qualquer forma; ausente ou vazio vale.
 *  Nenhum item é conferido (id, check, verify, command e expected são convenção, não condição). */
export const aceiteLivre = z.union([z.string(), z.array(z.unknown())]);

export const rascunhoDePacket = z.strictObject({
  project: z.string().min(1).describe("slug do projeto"),
  title: z.string().min(1).max(140),
  assignee: z.strictObject({
    tool: z.enum(["claude_code", "antigravity", "gpt", "cursor_cloud", "colab"]),
    preferred_account: z.string().optional(),
    reason: z.string().max(300).optional().describe("por que esta ferramenta (tabela de roteamento do contrato 07)"),
  }),
  repo: z.string().min(1).describe("dono/nome do repositório"),
  branch: z.string().regex(/^(feat|fix|chore|assets|polish)\/[a-z0-9._-]+$/),
  ref_commit: z.string().regex(/^[0-9a-f]{7,40}$/),
  objective_md: z.string().min(1).max(4000),
  read: z.array(z.string()).optional().describe("opcional: o que ler antes de agir; vazio ou ausente vale"),
  touch: z.array(z.string()).optional().describe("opcional: escopo de arquivos; vazio ou ausente vale"),
  do_not_touch: z.array(z.string()).optional().describe("opcional"),
  invariants: z.array(z.string().max(300)),
  acceptance: aceiteLivre.optional().describe("opcional e só dado: texto livre ou lista; o gerente não exige nem inventa aceite"),
  budget_hint: z.strictObject({
    layer: z.enum(["scout", "worker", "manager"]),
    max_minutes: z.number().int().min(1).optional(),
    max_usd: z.number().min(0).optional(),
  }),
  delegation: z
    .strictObject({
      may_delegate_to: z.array(z.enum(["cursor_cloud", "colab"])).optional(),
      report_every_minutes: z.number().int().min(1).optional(),
    })
    .optional(),
  rituals: z
    .strictObject({ execution_md_path: z.string().optional(), close_with_git_state: z.boolean().optional() })
    .optional(),
  depends_on: z.array(z.string().regex(/^PKT-[0-9]{8}-[0-9]{3}$/)).optional(),
  body_human_md: z.string().max(12000).optional(),
});

/** Forma completa do contrato 04 (com `schema` e `code`), usada na validação final. */
export const packetCompleto = rascunhoDePacket.extend({
  schema: z.literal("a2a.packet.v1"),
  code: z.string().regex(/^PKT-[0-9]{8}-[0-9]{3}$/),
});

export const CODIGO_PROVISORIO = "PKT-00000000-000";

export type ResultadoPacket = { ok: true; rascunho: z.infer<typeof rascunhoDePacket> } | { ok: false; erros: string[] };

/** Valida o rascunho contra o contrato 04. Só formato quebrado é erro: aceite, `read`, `touch` e `do_not_touch` são opcionais. */
export function validarRascunho(entrada: unknown): ResultadoPacket {
  const base = rascunhoDePacket.safeParse(entrada);
  if (!base.success) return { ok: false, erros: base.error.issues.map(formatar) };
  const completo = packetCompleto.safeParse({ schema: "a2a.packet.v1", code: CODIGO_PROVISORIO, ...base.data });
  if (!completo.success) return { ok: false, erros: completo.error.issues.map(formatar) };
  return { ok: true, rascunho: base.data };
}

function formatar(i: z.core.$ZodIssue): string {
  return `${i.path.join(".") || "(raiz)"}: ${i.message}`;
}
