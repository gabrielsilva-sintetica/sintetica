// Espelho em zod do contrato 04 (a2a.packet.v1). O teste `packet-contrato.test.ts` compara este espelho com o
// JSON Schema real, então qualquer divergência do contrato derruba a suíte. Aqui o agente ainda NÃO conhece o
// `schema` nem o `code`: o código PKT-… é atribuído pela painel-api quando grava o rascunho.
import { z } from "zod";

const verificacao = z.enum(["command", "manual", "file_exists", "grep"]);

export const itemDeAceite = z
  .strictObject({
    id: z.string().min(1),
    check: z.string().min(1).max(300),
    verify: verificacao,
    command: z.string().optional(),
    expected: z.string().optional(),
  })
  .superRefine((item, ctx) => {
    // "Aceite verificável" (contrato 07): quem confere precisa saber o que rodar ou o que esperar.
    if (item.verify !== "manual" && !item.command?.trim()) {
      ctx.addIssue({ code: "custom", path: ["command"], message: `verify=${item.verify} exige "command" (para file_exists, o caminho do arquivo)` });
    }
    if (item.verify === "manual" && !item.expected?.trim()) {
      ctx.addIssue({ code: "custom", path: ["expected"], message: 'verify=manual exige "expected" (o resultado esperado)' });
    }
  });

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
  read: z.array(z.string()).min(1).describe("lista EXATA do que ler antes de agir"),
  touch: z.array(z.string()).min(1),
  do_not_touch: z.array(z.string()),
  invariants: z.array(z.string().max(300)),
  acceptance: z.array(itemDeAceite).min(1),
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

/** Valida o rascunho contra o contrato 04. Sem aceite verificável, recusa. */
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
