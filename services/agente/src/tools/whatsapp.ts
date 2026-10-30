// C3: WhatsApp dos sócios no comercial. O Vega lê as conversas (importadas do celular ou ao vivo pela Periskope e pelos
// agentes do Zombee), busca o que foi dito e monta o resumo comercial de um cliente ou projeto: métricas (última
// interação, quem falou por último, quem espera resposta, ritmo por semana, tempo de resposta), o negócio do CRM, os
// resumos das conversas e as últimas mensagens. Tudo leitura, pela porta interna (`/v1/interno/whatsapp/*`), que chama
// as funções SQL da migration 20261030220000. Mensagens voltam em linhas curtas para gastar poucos tokens.
import { z } from "zod";
import type { ToolDef, ToolOutput } from "./tipos.ts";

const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,62}$/, "slug em kebab-case (ex.: k2con)");

function inputSchema(schema: z.ZodObject): Record<string, unknown> {
  const { $schema: _d, ...resto } = z.toJSONSchema(schema, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
  return resto;
}

function aparar(t: string, n = 140): string {
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

function ferramenta<S extends z.ZodObject>(spec: {
  name: string;
  description: string;
  schema: S;
  descrever(a: z.infer<S>): string;
  executar(ctx: Parameters<NonNullable<ToolDef["executar"]>>[0], a: z.infer<S>): Promise<ToolOutput>;
}): ToolDef {
  return {
    name: spec.name,
    class: "read",
    description: spec.description,
    schema: spec.schema,
    inputSchema: inputSchema(spec.schema),
    descrever: (a) => aparar(spec.descrever(a as z.infer<S>)),
    executar: (ctx, a) => spec.executar(ctx, spec.schema.parse(a)),
  };
}

type Msg = { sent_at?: string; author?: string | null; from_us?: boolean; kind?: string; body?: string | null; media?: { type?: string } | null };

/** "30/10 14:05 [nós] Bruno: texto" no horário de Brasília. */
export function linhaDaMensagem(m: Msg): string {
  const d = m.sent_at ? new Date(m.sent_at) : null;
  const quando = d
    ? d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }).replace(",", "")
    : "?";
  const corpo = m.body ? m.body.replace(/\s*\n\s*/g, " / ") : `(${m.media?.type ?? m.kind ?? "?"})`;
  return `${quando} ${m.from_us ? "[nós] " : ""}${m.author ?? "?"}: ${aparar(corpo, 600)}`;
}

const destino = {
  client: slug.optional().describe("slug do cliente (conversas diretas e as dos projetos dele)"),
  project: slug.optional().describe("slug do projeto"),
};

export const WHATSAPP: ToolDef[] = [
  ferramenta({
    name: "ver_conversas_whatsapp",
    description:
      "Lista as conversas de WhatsApp dos sócios (importadas ou ao vivo) de um cliente ou projeto, ou todas: título, de qual sócio, contato, cliente/projeto ligado, quantas mensagens, período, quem falou por último, a última mensagem e o resumo. Use antes de ler uma conversa.",
    schema: z.strictObject({ ...destino, owner: z.string().max(40).optional().describe("sócio dono do celular (gabriel, bruno)"), q: z.string().max(120).optional().describe("parte do nome do contato ou da conversa") }),
    descrever: (a) => `Vendo conversas de WhatsApp${a.client ? ` de ${a.client}` : a.project ? ` de ${a.project}` : ""}`,
    async executar(ctx, a) {
      const data = (await ctx.painel.ler("whatsapp/chats", { ...a, limit: 50 })) as { items?: unknown[]; total?: number };
      return { data, origem: "ver_conversas_whatsapp", resumo: `${data?.total ?? data?.items?.length ?? 0} conversa(s)` };
    },
  }),
  ferramenta({
    name: "ler_conversa_whatsapp",
    description:
      "Lê as mensagens de uma conversa de WhatsApp (as mais recentes antes de `before`, em ordem cronológica), em linhas curtas \"dd/mm/aa hh:mm [nós] Autor: texto\" ([nós] = Gabriel ou Bruno). `q` filtra por palavras. Para ir mais para trás, chame de novo com `before` = data da primeira linha devolvida (campo `primeira`).",
    schema: z.strictObject({
      chat_id: z.string().uuid(),
      before: z.string().max(40).optional().describe("data ISO: só mensagens anteriores"),
      limit: z.number().int().min(1).max(400).optional().describe("padrão 120"),
      q: z.string().max(120).optional(),
    }),
    descrever: () => "Lendo uma conversa de WhatsApp",
    async executar(ctx, a) {
      const { chat_id, ...resto } = a;
      const r = (await ctx.painel.ler(`whatsapp/chats/${encodeURIComponent(chat_id)}`, { limit: 120, ...resto })) as {
        chat?: Record<string, unknown>;
        messages?: Msg[];
        has_more?: boolean;
      };
      const msgs = r?.messages ?? [];
      const data = {
        chat: r?.chat,
        linhas: msgs.map(linhaDaMensagem),
        primeira: msgs[0]?.sent_at ?? null,
        has_more: r?.has_more ?? false,
      };
      return { data, origem: `ler_conversa_whatsapp:${chat_id}`, resumo: `${msgs.length} mensagem(ns)` };
    },
  }),
  ferramenta({
    name: "buscar_no_whatsapp",
    description:
      "Busca por palavras em português (radical: \"proposta\" acha \"propostas\") nas mensagens de WhatsApp, de um cliente, de um projeto ou de todas as conversas. Devolve a linha da mensagem e a conversa (id, título, cliente, projeto). Bom para \"quando falamos de preço com X?\" ou \"o que combinamos sobre prazo?\".",
    schema: z.strictObject({ q: z.string().min(2).max(200), ...destino, limit: z.number().int().min(1).max(60).optional() }),
    descrever: (a) => `Buscando "${a.q}" no WhatsApp`,
    async executar(ctx, a) {
      const r = (await ctx.painel.ler("whatsapp/search", { ...a, limit: a.limit ?? 20 })) as {
        items?: { message: Msg; chat: { id: string; title: string; client?: string | null; project?: string | null } }[];
      };
      const itens = (r?.items ?? []).map((i) => ({ linha: linhaDaMensagem(i.message), conversa: i.chat }));
      return { data: { itens }, origem: "buscar_no_whatsapp", resumo: `${itens.length} achado(s)` };
    },
  }),
  ferramenta({
    name: "resumo_comercial",
    description:
      "Pacote do comercial de um cliente ou projeto numa chamada: métricas do WhatsApp (última interação, quem falou por último, desde quando o cliente espera resposta, mensagens e dias ativos por semana, 8 semanas, tempo de resposta mediano nosso e deles), o negócio do CRM (etapa, temperatura, próximo passo), tarefas abertas, os resumos de cada conversa e as últimas mensagens em linhas curtas. Use para responder \"como está o comercial com X?\" e para conversar por voz sobre as interações.",
    schema: z.strictObject({ ...destino, recent: z.number().int().min(0).max(120).optional().describe("quantas mensagens recentes trazer (padrão 30)") }),
    descrever: (a) => `Resumo comercial de ${a.client ?? a.project ?? "?"}`,
    async executar(ctx, a) {
      if (!a.client && !a.project) throw new Error("informe client ou project");
      const data = await ctx.painel.ler("whatsapp/commercial", { ...a, recent: a.recent ?? 30 });
      return { data, origem: `resumo_comercial:${a.client ?? a.project}`, resumo: "métricas, CRM e conversas" };
    },
  }),
];
