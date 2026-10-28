// Nome e descrição da conversa que batem com o trabalho (regra R12): o Vega renomeia a própria conversa quando o assunto fica claro ou muda.
import { z } from "zod";
import type { ToolDef, ToolOutput } from "./tipos.ts";

const esquema = z.strictObject({
  title: z.string().min(1).max(60).describe("Nome curto no formato `<Frente>: <o que faz>`, até 60 caracteres, em português"),
  description: z.string().min(1).max(300).describe("Descrição de execução: uma frase com o escopo e o resultado esperado"),
});

export const CONVERSA: ToolDef[] = [
  {
    name: "renomear_conversa",
    class: "internal_write",
    description:
      "Renomeia esta conversa e escreve a descrição de execução, para o nome bater com o que está sendo feito (regra R12). Chame quando o assunto ficar claro e sempre que ele mudar. Nome: `<Frente>: <o que faz>` (até 60 caracteres); descrição: uma frase com escopo e resultado esperado.",
    schema: esquema,
    inputSchema: (() => {
      const { $schema: _d, ...resto } = z.toJSONSchema(esquema, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
      return resto;
    })(),
    descrever: (a) => `Renomeando a conversa: ${(a as z.infer<typeof esquema>).title}`,
    async executar(ctx, args): Promise<ToolOutput> {
      const a = esquema.parse(args);
      const data = await ctx.painel.escrever("threads/rename", { thread_id: ctx.threadId, title: a.title, description: a.description }, `${ctx.threadId}:${ctx.toolUseId}`);
      return { data, origem: "renomear_conversa", resumo: `conversa: ${a.title}` };
    },
  },
];
