// C2: Clientes, CRM e rotinas. O Vega lê a Carteira e a esteira do CRM, grava contexto, pesquisa, negócios e
// atividades, e ajusta as próprias rotinas. Tudo pela porta interna (`/v1/interno/clients`, `/crm`, `/routines`), que
// chama as funções SQL da migration 20261028260000. Gravações são `internal_write`: só mexem em dados do painel.
import { z } from "zod";
import type { ToolDef, ToolOutput } from "./tipos.ts";

const slugCliente = z.string().regex(/^[a-z0-9][a-z0-9-]{0,62}$/, "slug do cliente em kebab-case (ex.: iocus, aurea-custodia)");
const md = (n: number) => z.string().max(n);
const dataIso = z.string().min(3).max(40).describe('data ISO 8601 (ex.: 2026-11-03T10:00:00-03:00) ou "now"');

function inputSchema(schema: z.ZodObject): Record<string, unknown> {
  const { $schema: _d, ...resto } = z.toJSONSchema(schema, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
  return resto;
}

function aparar(t: string, n = 140): string {
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

function itens(data: unknown, campo: "items" | "deals"): number {
  const l = (data as Record<string, unknown> | null)?.[campo];
  return Array.isArray(l) ? l.length : 0;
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

const porte = z.strictObject({ value: z.string().max(200), source: z.string().max(500).optional() });

const esquemaCliente = z.strictObject({
  slug: slugCliente.optional().describe("chave do cliente; para cliente novo pode faltar se vier `name`"),
  name: z.string().min(1).max(160).optional(),
  status: z.enum(["prospect", "active", "paused", "former"]).optional().describe("prospect = CRM; active = Carteira"),
  segment: z.string().max(160).optional(),
  website: z.string().max(300).optional(),
  summary: md(600).optional().describe("uma ou duas frases sobre a empresa e a relação com a Sintetica"),
  context_md: md(40_000).optional().describe("andamento consolidado: estado atual, o que andou, riscos, próximos passos"),
  scope_md: md(40_000).optional().describe("escopo de execução: o que a Sintetica faz ou vai fazer para o cliente"),
  research_md: md(60_000).optional().describe("pesquisa sobre a empresa, com fonte entre parênteses"),
  contacts: z
    .array(z.strictObject({ name: z.string().max(120), role: z.string().max(120).optional(), email: z.string().max(160).optional(), phone: z.string().max(60).optional(), notes: z.string().max(400).optional() }))
    .max(30)
    .optional(),
  drive_folder_id: z.string().regex(/^[A-Za-z0-9_-]{0,128}$/).optional().describe("pasta do cliente no Drive"),
  repos: z.array(z.string().min(3).max(120)).max(20).optional().describe('repositórios "dono/repo"'),
  projects: z.array(slugCliente).max(20).optional().describe("slugs de projetos do painel a ligar a este cliente"),
  tags: z.array(z.string().min(1).max(60)).max(20).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  synced: z.boolean().optional().describe("true = você acabou de revisar o cliente (grava vega_synced_at = agora)"),
  drive_synced_at: dataIso.optional().describe('até quando a pasta do Drive já foi lida; use "now" depois de ler'),
  legal_name: z.string().max(200).optional().describe("razão social"),
  cnpj: z.string().max(120).optional().describe('CNPJ como texto livre; com dúvida, os dois separados por " ou " e a dúvida em metadata.cnpj_duvida'),
  city: z.string().max(120).optional().describe("cidade (ex.: Nova Lima, Belo Horizonte)"),
  region: z.string().max(120).optional().describe("bairro ou região (ex.: Vila da Serra), para a rota de visitas"),
  size: z
    .strictObject({ employees: porte, units: porte, revenue: porte })
    .partial()
    .optional()
    .describe("porte: funcionários, unidades (lojas, quartos, membros) e faturamento público, cada um com a fonte"),
  competitors: z
    .array(z.strictObject({ name: z.string().max(160), url: z.string().max(500).optional() }))
    .max(30)
    .optional()
    .describe("concorrentes com link"),
  tools: z.array(z.string().min(1).max(80)).max(40).optional().describe("sistemas que a empresa já usa (Dito, Omnibees, RD Station...)"),
  sources: z
    .array(z.strictObject({ label: z.string().max(200).optional(), url: z.string().max(500) }))
    .max(40)
    .optional()
    .describe("fontes que você relê na rotina diária (site, notícias, cadastro público)"),
  researched_at: dataIso.optional().describe('data da última pesquisa; use "now" depois de reler as fontes'),
});

const esquemaNegocio = z.strictObject({
  id: z.string().uuid().optional().describe("atualiza pelo id; sem id, usa client + slug (ou title)"),
  client: slugCliente.optional(),
  slug: slugCliente.optional(),
  title: z.string().min(1).max(200).optional(),
  stage: z.enum(["inbound", "contacted", "follow_up", "proposal", "closed"]).optional().describe("Entrada, Em contato, Follow-up, Em proposta, Fechado"),
  outcome: z.enum(["open", "won", "lost"]).optional().describe("won/lost fecham o negócio; ganho promove o cliente a active"),
  temperature: z.enum(["cold", "warm", "hot"]).optional().describe("frio, morno, quente"),
  priority: z.number().int().min(1).max(5).optional().describe("1 = mais alta"),
  ticket_cents: z.number().int().min(0).nullable().optional().describe("ticket em centavos de real (R$ 15.000,00 = 1500000)"),
  ticket_kind: z.enum(["one_off", "monthly", "yearly"]).optional().describe("projeto fechado, mensal ou anual"),
  ticket_ref_min_cents: z.number().int().min(0).nullable().optional().describe("ticket de referência mínimo (estimativa), em centavos"),
  ticket_ref_max_cents: z.number().int().min(0).nullable().optional().describe("ticket de referência máximo (estimativa), em centavos"),
  decision_maker: z.string().max(200).optional().describe("quem decide (nome e cargo), separado dos contatos"),
  offer_md: md(20_000).optional().describe("o que a Sintetica oferece, por dor"),
  pains_md: md(20_000).optional().describe("dores do cliente"),
  next_step: z.string().max(300).optional(),
  next_step_at: dataIso.optional().describe("prazo do próximo passo (o da primeira tarefa comercial); o cartão mostra atraso"),
  owner: z.string().max(80).optional(),
  source: z.string().max(160).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  archived: z.boolean().optional(),
});

const esquemaAtividade = z.strictObject({
  id: z.string().uuid().optional().describe("atualiza pelo id"),
  client: slugCliente.optional().describe("obrigatório sem id"),
  key: z.string().min(1).max(200).optional().describe('chave estável: reenviar a mesma atualiza (ex.: "drive:<id>:<modifiedTime>")'),
  deal_id: z.string().uuid().optional(),
  kind: z.enum(["task", "note", "meeting", "call", "email", "research", "drive", "repo", "proposal", "vega"]).optional(),
  title: z.string().min(1).max(200).optional(),
  body_md: md(20_000).optional(),
  due_at: dataIso.optional().describe("prazo (tarefas)"),
  done: z.boolean().optional().describe("true marca como feita"),
  source_url: z.string().max(500).optional().describe("link do arquivo, commit ou página"),
  deleted: z.boolean().optional(),
});

const esquemaRotina = z.strictObject({
  slug: slugCliente,
  title: z.string().min(1).max(60).optional().describe("nome da conversa que a rotina abre: `Rotina: <o que faz>`"),
  description: z.string().min(1).max(300).optional().describe("descrição de execução (uma frase)"),
  prompt: z.string().min(1).max(20_000).optional().describe("o pedido que você vai receber quando a rotina rodar"),
  cadence: z.enum(["hourly", "daily", "weekly"]).optional(),
  at_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional().describe("HH:MM, horário de Brasília"),
  weekday: z.number().int().min(0).max(6).optional().describe("0 = domingo (só weekly)"),
  enabled: z.boolean().optional(),
});

export const CLIENTES: ToolDef[] = [
  ferramenta({
    name: "ver_clientes",
    class: "read",
    description:
      "Lista os clientes da Sintetica (Carteira = status active; CRM = prospect): resumo, cadastro (razão social, CNPJ, cidade, porte, concorrentes, ferramentas, fontes, data da pesquisa), pasta do Drive, repositórios, projetos ligados, contagem e progresso das tarefas, tarefas comerciais abertas, última atividade e o negócio principal do CRM. Filtra por cidade (`city`) e por ferramenta que a empresa usa (`tool`).",
    schema: z.strictObject({
      status: z.enum(["prospect", "active", "paused", "former"]).optional(),
      q: z.string().max(120).optional().describe("busca em nome, resumo, setor, razão social e CNPJ"),
      city: z.string().max(120).optional(),
      tool: z.string().max(80).optional(),
    }),
    descrever: (a) => `Vendo clientes${a.status ? ` (${a.status})` : ""}${a.city ? ` em ${a.city}` : ""}${a.tool ? ` que usam ${a.tool}` : ""}`,
    async executar(ctx, a) {
      const data = await ctx.painel.ler("clients", a);
      return { data, origem: "ver_clientes", resumo: `${itens(data, "items")} cliente(s)` };
    },
  }),
  ferramenta({
    name: "ver_cliente",
    class: "read",
    description:
      "Abre um cliente completo: contexto, escopo e pesquisa (MD), contatos, Drive (`drive_folder_id`, `drive_synced_at`), repositórios, negócios do CRM, atividades (tarefas, notas, leituras), tarefas e demandas dos projetos ligados, execuções e eventos recentes.",
    schema: z.strictObject({ slug: slugCliente }),
    descrever: (a) => `Abrindo o cliente ${a.slug}`,
    async executar(ctx, a) {
      const data = await ctx.painel.ler(`clients/${encodeURIComponent(a.slug)}`);
      return { data, origem: `ver_cliente:${a.slug}`, resumo: `cliente ${a.slug}` };
    },
  }),
  ferramenta({
    name: "ver_crm",
    class: "read",
    description:
      "Mostra a esteira do CRM: cada negócio com etapa (inbound=Entrada, contacted=Em contato, follow_up=Follow-up, proposal=Em proposta, closed=Fechado), resultado, temperatura (cold/warm/hot), prioridade, ticket combinado, ticket de referência (faixa estimada), quem decide, dores, oferta, próximo passo com prazo, tarefas abertas e o cartão do cliente (cidade e ferramentas); mais as contagens, a soma combinada e o potencial estimado por etapa; por negócio, `last_activity_at` (última atividade) e `overdue_tasks` (tarefas vencidas), o radar do CRM. Filtra por `city` e `tool`.",
    schema: z.strictObject({
      q: z.string().max(120).optional(),
      client: slugCliente.optional(),
      city: z.string().max(120).optional(),
      tool: z.string().max(80).optional(),
    }),
    descrever: () => "Vendo a esteira do CRM",
    async executar(ctx, a) {
      const data = await ctx.painel.ler("crm", a);
      return { data, origem: "ver_crm", resumo: `${itens(data, "deals")} negócio(s)` };
    },
  }),
  ferramenta({
    name: "gravar_cliente",
    class: "internal_write",
    description:
      "Cria ou atualiza um cliente (só os campos enviados mudam). Use para contexto, escopo e pesquisa em MD, contatos, pasta do Drive, repositórios, para ligar projetos do painel e para o cadastro (razão social, CNPJ, cidade, região, porte com fonte, concorrentes, ferramentas, fontes). Ao terminar uma revisão, mande `synced: true`; depois de ler o Drive, `drive_synced_at: \"now\"`; depois de reler as fontes, `researched_at: \"now\"`. Listas (`competitors`, `tools`, `sources`) substituem a lista inteira: mande a lista completa.",
    schema: esquemaCliente,
    descrever: (a) => `Gravando o cliente ${a.slug ?? a.name ?? ""}`,
    async executar(ctx, a) {
      const data = await ctx.painel.escrever("clients", a, `${ctx.threadId}:${ctx.toolUseId}`);
      return { data, origem: "gravar_cliente", resumo: `cliente ${(data as { slug?: string })?.slug ?? a.slug ?? ""} gravado` };
    },
  }),
  ferramenta({
    name: "gravar_negocio_crm",
    class: "internal_write",
    description:
      "Cria ou atualiza um negócio do CRM (por `id`, ou por `client` + `slug`/`title`). Etapa, temperatura, prioridade, ticket combinado (`ticket_cents`), ticket de referência estimado (`ticket_ref_min_cents`/`ticket_ref_max_cents`, nunca misturado ao combinado), quem decide (`decision_maker`), dores, oferta, próximo passo e o prazo dele (`next_step_at`). Fechar como ganho (`outcome: won` ou `stage: closed`) promove o cliente para a Carteira.",
    schema: esquemaNegocio,
    descrever: (a) => `Gravando negócio do CRM${a.title ? `: ${a.title}` : ""}`,
    async executar(ctx, a) {
      const data = await ctx.painel.escrever("crm/deals", a, `${ctx.threadId}:${ctx.toolUseId}`);
      return { data, origem: "gravar_negocio_crm", resumo: `negócio ${(data as { stage?: string })?.stage ?? ""}` };
    },
  }),
  ferramenta({
    name: "registrar_atividade_cliente",
    class: "internal_write",
    description:
      "Registra uma atividade de um cliente: tarefa comercial (kind task, com `due_at`), nota, reunião, ligação, e-mail, pesquisa, leitura do Drive (kind drive) ou do repositório (kind repo), proposta ou observação sua (kind vega). Com `key` estável a gravação é idempotente. Também marca tarefa como feita (`id` + `done: true`).",
    schema: esquemaAtividade,
    descrever: (a) => `Registrando atividade${a.title ? `: ${a.title}` : ""}`,
    async executar(ctx, a) {
      const data = await ctx.painel.escrever("clients/activities", a, `${ctx.threadId}:${ctx.toolUseId}`);
      return { data, origem: "registrar_atividade_cliente", resumo: `atividade ${(data as { action?: string })?.action ?? "gravada"}` };
    },
  }),
  ferramenta({
    name: "ajustar_rotina",
    class: "internal_write",
    description:
      "Cria ou ajusta uma rotina sua (o painel abre uma conversa com você no horário marcado, com o `prompt` como pedido): cadência (hourly, daily, weekly), horário de Brasília, dia da semana, ligar/desligar. Rotinas atuais: `clientes-diario` (Drive, repositórios e fontes dos clientes), `crm-semanal` (pesquisa do CRM), `crm-follow-up` (diária: rascunha follow-up dos negócios parados ou vencidos) e `crm-noticias` (sexta: notícias e ganchos de conversa). Para ver todas, use sem mudar nada além do `slug`.",
    schema: esquemaRotina,
    descrever: (a) => `Ajustando a rotina ${a.slug}`,
    async executar(ctx, a) {
      const data = await ctx.painel.escrever("routines", a, `${ctx.threadId}:${ctx.toolUseId}`);
      return { data, origem: `ajustar_rotina:${a.slug}`, resumo: `rotina ${a.slug}` };
    },
  }),
];
