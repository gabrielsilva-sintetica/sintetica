// Edwin, o agente de captura (pedido do Gabriel, 2026-10-30). O Vega veste o Edwin na conversa "Edwin: plano <título>":
// lê o pedido (contexto, texto, anexos e a transcrição que o Diretor entregou), planeja e grava os blocos de ação que o
// Gabriel escolhe na página do Edwin. Nas conversas abertas por um bloco aprovado, grava o andamento do bloco. Tudo pela
// porta interna (`/v1/interno/edwin/*`), que chama as funções SQL da migration 20261030291000.
import { z } from "zod";
import type { ToolDef, ToolOutput } from "./tipos.ts";

const id = z.string().uuid();
const md = (n: number) => z.string().max(n);

function inputSchema(schema: z.ZodObject): Record<string, unknown> {
  const { $schema: _d, ...resto } = z.toJSONSchema(schema, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
  return resto;
}

function aparar(t: string, n = 140): string {
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

function ferramenta<S extends z.ZodObject>(spec: {
  name: string;
  class: "read" | "internal_write";
  description: string;
  schema: S;
  descrever(a: z.infer<S>): string;
  executar(ctx: Parameters<NonNullable<ToolDef["executar"]>>[0], a: z.infer<S>): Promise<ToolOutput>;
}): ToolDef {
  return {
    name: spec.name,
    class: spec.class,
    description: spec.description,
    schema: spec.schema,
    inputSchema: inputSchema(spec.schema),
    descrever: (a) => aparar(spec.descrever(a as z.infer<S>)),
    executar: (ctx, a) => spec.executar(ctx, spec.schema.parse(a)),
  };
}

export const TIPOS_DE_BLOCO = ["tarefa", "demanda", "crm", "cliente", "proposta", "drive", "chat", "diretor", "nota"] as const;

const bloco = z.strictObject({
  kind: z.enum(TIPOS_DE_BLOCO).describe(
    "tarefa, demanda, crm, cliente e nota o painel executa na hora; proposta, drive, chat e diretor viram conversa do Vega que delega aos Diretores",
  ),
  title: z.string().min(1).max(160).describe("uma ação, com título que bate com o trabalho"),
  body_md: md(12_000).optional().describe("o plano em passos, com o minuto da gravação de onde saiu"),
  payload: z.record(z.string(), z.unknown()).optional().describe(
    "dados para executar: tarefa {project, title, description_md, priority, demand}; demanda {project, title, concept, description_md, priority}; crm {client, deal: {...gravar_negocio_crm}, activity: {kind, title, body_md, due_at}}; cliente {client, ...gravar_cliente}; nota {client}; drive {pasta, documento, conteúdo}; diretor {role, pedido no modelo da frota}",
  ),
  target: z.string().max(80).optional().describe("quem executa: painel, vega ou o slug do Diretor"),
});

export const EDWIN: ToolDef[] = [
  ferramenta({
    name: "edwin_ver_pedido",
    class: "read",
    description:
      "Abre um pedido do Edwin: título, origem, contexto (clientes, projetos e demandas com resumo e pasta do Drive), texto do Gabriel, anexos, partes do áudio, Diretor, linha do tempo, transcrição e os blocos já propostos. A transcrição vem em trecho (`transcript_chars` traz o total): sem `de` e `ate` é o começo; passe `de` e `ate` (em caracteres, até 30 mil por vez) para ler o resto só quando precisar de um detalhe.",
    schema: z.strictObject({
      id,
      de: z.number().int().min(0).optional().describe("início do trecho da transcrição, em caracteres"),
      ate: z.number().int().min(1).optional().describe("fim do trecho (até 30 mil caracteres depois do início)"),
    }),
    descrever: (a) => `Abrindo o pedido do Edwin ${a.id.slice(0, 8)}${a.de !== undefined ? ` (trecho ${a.de}-${a.ate ?? "…"})` : ""}`,
    async executar(ctx, a) {
      const { id: pedido, ...trecho } = a;
      const data = await ctx.painel.ler(`edwin/${encodeURIComponent(pedido)}`, trecho);
      return { data, origem: `edwin_ver_pedido:${a.id}`, resumo: `pedido ${(data as { status?: string })?.status ?? ""}` };
    },
  }),
  ferramenta({
    name: "edwin_gravar_blocos",
    class: "internal_write",
    description:
      "Como Edwin, grava os blocos de ação de um pedido (o pedido passa a 'pronto' e aparece na página do Edwin para o Gabriel escolher). `replace: true` troca os blocos ainda propostos. Muitos blocos pequenos e completos; nada inventado.",
    schema: z.strictObject({
      request: id,
      replace: z.boolean().optional(),
      summary_md: md(6000).optional().describe("resumo do pedido em 5 a 8 linhas"),
      blocks: z.array(bloco).min(1).max(40),
    }),
    descrever: (a) => `Gravando ${a.blocks.length} bloco(s) do Edwin`,
    async executar(ctx, a) {
      const data = await ctx.painel.escrever("edwin/blocos", a, `${ctx.threadId}:${ctx.toolUseId}`);
      return { data, origem: `edwin_gravar_blocos:${a.request}`, resumo: `${(data as { inserted?: number })?.inserted ?? a.blocks.length} bloco(s)` };
    },
  }),
  ferramenta({
    name: "edwin_etapa",
    class: "internal_write",
    description:
      "Grava o andamento no Edwin: com `block`, o estado de um bloco aprovado (executando, feito com o link do resultado, erro); com `request`, uma etapa da linha do tempo do pedido.",
    schema: z.strictObject({
      block: id.optional(),
      status: z.enum(["executando", "feito", "erro", "descartado"]).optional(),
      result: z.record(z.string(), z.unknown()).optional().describe("ex.: {link, thread, tarefa}"),
      request: id.optional(),
      step: z.string().max(60).optional(),
      note: z.string().max(500).optional(),
    }),
    descrever: (a) => (a.block ? `Bloco do Edwin: ${a.status ?? "andamento"}` : `Etapa do Edwin: ${a.step ?? ""}`),
    async executar(ctx, a) {
      const data = await ctx.painel.escrever("edwin/etapa", a, `${ctx.threadId}:${ctx.toolUseId}`);
      return { data, origem: "edwin_etapa", resumo: a.block ? `bloco ${a.status ?? ""}` : `etapa ${a.step ?? ""}` };
    },
  }),
];
