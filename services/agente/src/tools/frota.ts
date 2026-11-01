// D1: frota do Grok. O Vega enxerga os Grok Bots (os 4 centrais da seção "Painel de Controle VEGA", os de tarefa e o
// antigo) e tudo o que cada um opera (chat do Claude, sessão do Antigravity, Cloud Agent do Cursor, VM, Gemini,
// ChatGPT, Grok e Claude no navegador, terminal), fala com qualquer um deles pelo bot que o hospeda e avisa o painel
// inteiro durante uma atualização. Tudo pela porta interna (`/v1/interno/fleet`, `/agent-messages`, `/agents/talk`,
// `/notices`), que chama as funções SQL da migration 20261029230000. Piloto automático: nada pede confirmação.
import { z } from "zod";
import { comAviso } from "../metodo.ts";
import type { ToolDef, ToolOutput } from "./tipos.ts";

const slugAgente = z.string().regex(/^[a-z0-9][a-z0-9._-]{0,159}$/, "slug do agente em minúsculas (como aparece em ver_frota)");
const slugProjeto = z.string().regex(/^[a-z0-9][a-z0-9-]{0,62}$/, "slug do projeto em kebab-case");
const intencao = z
  .enum(["message", "ask", "create_bot", "machine_job", "self_update", "notice"])
  .describe(
    "message = levar ao agente em foco; ask = pergunta ao VEGA Chat; create_bot = Task Giver cria o bot da tarefa; machine_job = Grok Machine prepara a máquina (programas, logins, chaves); self_update = VEGA Retro muda o Vega ou o painel; notice = aviso",
  );
const contexto = z
  .record(z.string(), z.unknown())
  .optional()
  .describe("dados que vão junto, estruturados: project, repos, branch, packet, conexões, contas, prazos, arquivos do Drive. Acessos pelo rótulo do cofre do painel (os bots leem login e senha com a2a acesso)");

/** Intenção padrão de cada bot central quando o Vega não diz outra. */
const INTENCAO_DO_PAPEL = { machine: "machine_job", task_giver: "create_bot", vega_chat: "ask", vega_retro: "self_update" } as const;

function inputSchema(schema: z.ZodObject): Record<string, unknown> {
  const { $schema: _d, ...resto } = z.toJSONSchema(schema, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
  return resto;
}

function aparar(t: string, n = 140): string {
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

function itens(data: unknown): number {
  const l = (data as Record<string, unknown> | null)?.items;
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

const esquemaFrota = z.strictObject({
  project: slugProjeto.optional().describe("só os bots e agentes deste projeto"),
  bot: slugAgente.optional().describe("só este bot e o que ele opera"),
  include_retired: z.boolean().optional().describe("inclui os aposentados"),
});

const esquemaConversa = z.strictObject({
  agent: slugAgente.optional().describe("conversa com este agente (chat, sessão, máquina ou bot)"),
  bot: slugAgente.optional().describe("tudo o que passou por este bot"),
  this_thread: z.boolean().optional().describe("true = só o que é desta conversa (padrão quando nada mais é dado)"),
  after_seq: z.number().int().min(0).optional().describe("só o que veio depois deste seq"),
  limit: z.number().int().min(1).max(200).optional(),
});

const esquemaFalar = z.strictObject({
  agent: slugAgente.describe("slug do agente de destino (ver_frota): o chat, a sessão, a máquina ou o próprio bot"),
  text: z.string().min(1).max(12_000).describe("a mensagem, completa e autossuficiente: o agente não vê esta conversa"),
  intent: intencao.optional(),
  context: contexto,
});

const esquemaCentral = z.strictObject({
  role: z
    .enum(["machine", "task_giver", "vega_chat", "vega_retro"])
    .describe("machine = Grok Machine; task_giver = Task Giver; vega_chat = VEGA Chat; vega_retro = VEGA Retro"),
  text: z.string().min(1).max(12_000).describe("o pedido completo, no modelo do bot (FROTA_DO_GROK.md, seção 4)"),
  intent: intencao.optional().describe("padrão do papel: machine_job, create_bot, ask ou self_update"),
  context: contexto,
});

const esquemaAviso = z.strictObject({
  kind: z.enum(["update_started", "update_done", "update_failed", "info"]),
  title: z.string().min(1).max(160).optional(),
  body: z.string().max(2000).optional(),
  requires_reload: z.boolean().optional().describe("padrão: true em update_done"),
  broadcast: z.boolean().optional().describe("avisa todos os Grok Bots ativos por comando (padrão: sim, menos em info)"),
});

export const FROTA: ToolDef[] = [
  ferramenta({
    name: "ver_frota",
    class: "read",
    description:
      "Mostra a frota do Grok: os Grok Bots (papel machine, task_giver, vega_chat, vega_retro, task_bot ou legacy; seção no Grok; quando foi visto) e tudo o que cada um opera (chats do Claude e do Antigravity, Cloud Agents do Cursor, VMs, Gemini/ChatGPT/Grok/Claude/DeepSeek no navegador, terminais), com projeto, onde roda, provedor, ref real (link ou id), conta, execução atual e última mensagem. Use antes de falar com um agente e para achar o slug certo.",
    schema: esquemaFrota,
    descrever: (a) => `Vendo a frota do Grok${a.project ? ` do projeto ${a.project}` : ""}${a.bot ? ` (bot ${a.bot})` : ""}`,
    async executar(ctx, a) {
      const data = await ctx.painel.ler("fleet", a);
      return { data, origem: "ver_frota", resumo: `${itens(data)} na frota` };
    },
  }),
  ferramenta({
    name: "ver_conversa_com_agente",
    class: "read",
    description:
      "Lê a conversa do painel com os agentes da frota (ida e volta, com o estado do comando): desta conversa, de um agente ou de um bot. As respostas dos bots caem aqui (`a2a responder`); leia antes de responder ao Gabriel numa conversa focada num agente.",
    schema: esquemaConversa,
    descrever: (a) => `Lendo a conversa com ${a.agent ?? a.bot ?? "os agentes desta conversa"}`,
    async executar(ctx, a) {
      const desta = a.this_thread ?? (!a.agent && !a.bot);
      const data = await ctx.painel.ler("agent-messages", {
        agent: a.agent,
        bot: a.bot,
        thread_id: desta ? ctx.threadId : undefined,
        after_seq: a.after_seq,
        limit: a.limit,
      });
      return { data, origem: "ver_conversa_com_agente", resumo: `${itens(data)} mensagem(ns)` };
    },
  }),
  ferramenta({
    name: "falar_com_agente",
    class: "internal_write",
    description:
      "Manda uma mensagem a qualquer agente da frota (chat do Claude, do Antigravity, Cloud Agent do Cursor, VM, Gemini/ChatGPT/Grok/Claude/DeepSeek no navegador, terminal, ou um Grok Bot). Vai como comando ao Grok Bot que hospeda o agente, com um pré-prompt que diz a quem levar e como responder; a resposta volta para esta conversa (ver_conversa_com_agente). Numa conversa focada num agente, tudo o que o Gabriel pede para ele passa por aqui.",
    schema: esquemaFalar,
    descrever: (a) => `Falando com ${a.agent}: ${a.text}`,
    async executar(ctx, a) {
      const data = await ctx.painel.escrever("agents/talk", { ...a, text: comAviso(a.text, 12_000), thread_id: ctx.threadId }, `${ctx.threadId}:${ctx.toolUseId}`);
      const d = data as Record<string, unknown>;
      return { data, origem: "falar_com_agente", resumo: `mensagem para ${String(d.focus_name ?? a.agent)} via ${String(d.bot_name ?? d.bot ?? "Grok")}` };
    },
  }),
  ferramenta({
    name: "pedir_ao_bot_central",
    class: "internal_write",
    description:
      "Pede algo a um dos 4 Grok Bots centrais da seção \"Painel de Controle VEGA\": VEGA Chat (vega_chat: perguntar sobre execuções, terminais e outros bots), Grok Machine (machine: instalar ou atualizar programa, extensão, MCP ou CLI; conferir ou religar login; gravar chave nova; preparar a máquina), Task Giver (task_giver: criar o Grok Bot de uma tarefa com Supabase, conexões e contexto) e VEGA Retro (vega_retro: mudar o Vega, o painel, o Grok ou a configuração dos agentes). Siga a ordem e os modelos de pedido do FROTA_DO_GROK.md. O bot novo que o Task Giver criar se liga a esta conversa sozinho.",
    schema: esquemaCentral,
    descrever: (a) => `Pedindo ao ${({ machine: "Grok Machine", task_giver: "Task Giver", vega_chat: "VEGA Chat", vega_retro: "VEGA Retro" } as const)[a.role]}: ${a.text}`,
    async executar(ctx, a) {
      const corpo = { role: a.role, text: comAviso(a.text, 12_000), intent: a.intent ?? INTENCAO_DO_PAPEL[a.role], context: a.context, thread_id: ctx.threadId };
      const data = await ctx.painel.escrever("agents/talk", corpo, `${ctx.threadId}:${ctx.toolUseId}`);
      const d = data as Record<string, unknown>;
      return { data, origem: "pedir_ao_bot_central", resumo: `pedido ao ${String(d.bot_name ?? a.role)}` };
    },
  }),
  ferramenta({
    name: "avisar_painel",
    class: "internal_write",
    description:
      "Aviso para o painel inteiro e para todos os Grok Bots ativos: update_started (atualização do painel ou do Vega em andamento: todos salvam o que estão fazendo e seguram os envios), update_done (o deploy virou: o painel pede para recarregar e os bots voltam a mandar), update_failed, ou info. Normalmente quem avisa é o VEGA Retro; use quando você mesmo publicar.",
    schema: esquemaAviso,
    descrever: (a) => `Avisando o painel: ${a.title ?? a.kind}`,
    async executar(ctx, a) {
      const data = await ctx.painel.escrever("notices", a, `${ctx.threadId}:${ctx.toolUseId}`);
      return { data, origem: "avisar_painel", resumo: `aviso ${a.kind}` };
    },
  }),
  ferramenta({
    name: "ver_metricas_de_velocidade",
    class: "read",
    description:
      "Velocidade real da operação, calculada no banco (minutos, mediana p50 e p90): tempo de entrega das tarefas (lead time = criada → entregue; cycle time = iniciada → entregue) e por dia, duração das execuções por ferramenta (Claude Code, Cursor, Colab…), espera e trabalho dos packets, entrega das demandas e o resumo por projeto. Use para estimar prazo de um pedido novo e para avisar quando algo está mais lento que a mediana. null = sem amostra (não invente).",
    schema: z.strictObject({ days: z.number().int().min(1).max(90).optional().describe("janela em dias (padrão 7)") }),
    descrever: (a) => `Vendo a velocidade dos últimos ${a.days ?? 7} dias`,
    async executar(ctx, a) {
      const data = await ctx.painel.ler("metrics/speed", a);
      return { data, origem: "ver_metricas_de_velocidade", resumo: `velocidade de ${a.days ?? 7} dias` };
    },
  }),
  ferramenta({
    name: "ver_maquinas_e_workers",
    class: "read",
    description:
      "Máquinas que executam código (máquina do Grok, Cloud Agents do Cursor e chats do Origin, VMs do Colab, CLI local) com provedor, estado, máquina, GPU, repositório, branch e última execução; sessões do Colab; e workers (chats em guias de navegador: Claude, ChatGPT, Gemini, Grok, DeepSeek) com navegador, host, guia e bot pai. Use para escolher onde rodar um trabalho e para responder o que está ligado agora.",
    schema: z.strictObject({
      kind: z.enum(["vms", "workers"]).optional().describe("só máquinas ou só workers (padrão: tudo)"),
      project: slugProjeto.optional(),
      include_retired: z.boolean().optional().describe("inclui os aposentados"),
    }),
    descrever: (a) => `Vendo ${a.kind === "workers" ? "os workers" : a.kind === "vms" ? "as máquinas" : "máquinas e workers"}${a.project ? ` do projeto ${a.project}` : ""}`,
    async executar(ctx, a) {
      const data = (await ctx.painel.ler("compute", a)) as Record<string, unknown>;
      const n = (k: string) => (Array.isArray(data?.[k]) ? (data[k] as unknown[]).length : 0);
      return { data, origem: "ver_maquinas_e_workers", resumo: `${n("vms")} máquinas, ${n("workers")} workers` };
    },
  }),
];

/** Manual de Bordo (2026-10-30): no fim do catálogo, para não mexer na ordem das anteriores (cache de prompt). */
export const MANUAL: ToolDef[] = [
  ferramenta({
    name: "ver_manual_de_bordo",
    class: "read",
    description:
      "Manual de Bordo: a inteligência de uso de cada camada da frota — Sol (Vega), Diretores (Grok Bots), Gerentes (Claude Code, Antigravity, GPT de desktop, Cursor CLI), Indústrias (as VMs: Cursor Cloud, Colab, máquina do Grok) e Workers (DeepSeek, Gemini, ChatGPT, Grok, Claude e Origin no navegador), mais os Especialistas fora da hierarquia (Distilla, Veluna, Zombee, Prompt-Lens, ligados direto ao Vega) — com para que serve, quando não usar, conta, custo, como chamar, limites e se está homologado ou é candidato. Use antes de dividir uma tarefa e escolher quem faz cada parte.",
    schema: z.strictObject({
      camada: z.enum(["sol", "diretor", "gerente", "agente", "fabrica", "worker"]).optional().describe("só esta camada"),
      status: z.enum(["homologado", "candidato", "fora"]).optional(),
    }),
    descrever: (a) => `Lendo o Manual de Bordo${a.camada ? ` (${a.camada})` : ""}`,
    async executar(ctx, a) {
      const data = (await ctx.painel.ler("manual-de-bordo", a)) as Record<string, unknown>;
      const n = Array.isArray(data?.itens) ? (data.itens as unknown[]).length : 0;
      return { data, origem: "ver_manual_de_bordo", resumo: `${n} itens do Manual de Bordo` };
    },
  }),
];
