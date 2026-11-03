// Fila painel -> VPS (2026-10-30). Edwin, Distilla e o diagnóstico do Spider que pede repositório rodam como Claude Code na
// VPS (assinatura, sem token de API): estas funções só GRAVAM o pedido em `painel.vps_pedidos` pela porta interna
// (`/v1/interno/vps/pedir`); o executor (`services/executor-vps`) reivindica, roda `claude -p` e devolve a saída. O andamento
// e o resultado aparecem na tela /vps e em `GET /v1/painel/vps/pedidos`.
import { z } from "zod";
import { comAviso } from "../metodo.ts";
import type { ToolDef, ToolOutput } from "./tipos.ts";

export type AgenteDaVps = "edwin" | "distilla" | "spider" | "atlas" | "gpt";
export type RepoDaVps = "sintetica" | "aprendizado-frontend";

/** Grava o pedido na fila. `thread` liga o pedido à conversa de origem. */
export async function gravarPedidoNaVps(
  ctx: Parameters<NonNullable<ToolDef["executar"]>>[0],
  p: { agente: AgenteDaVps; titulo: string; prompt: string; repo?: RepoDaVps; ref?: Record<string, unknown> },
): Promise<{ id: string; estado: string }> {
  const r = (await ctx.painel.escrever(
    "vps/pedir",
    // comando bash não leva o aviso do método (viraria código); os outros tipos levam
    { agente: p.agente, titulo: p.titulo, prompt: p.ref?.["tipo"] === "comando" ? p.prompt : comAviso(p.prompt), repo: p.repo ?? "sintetica", thread_id: ctx.threadId, ref: p.ref ?? {} },
    `${ctx.threadId}:${ctx.toolUseId}`,
  )) as { id: string; estado: string };
  return r;
}

const esquema = z.strictObject({
  agente: z.enum(["edwin", "distilla", "spider", "atlas", "gpt"]).describe("quem pede na VPS: gpt (Oficina GPT: ChatGPT web da VPS; exige tipo imagem, documento, edicao ou codigo), edwin (planejar a partir de transcrição), distilla (front-end), spider (diagnóstico que pede o repositório) ou atlas (o Atlas, camada 1, usando as ferramentas da VPS pelo VEGA e pelo Edwin)"),
  titulo: z.string().min(3).max(160).describe("nome do pedido, que bate com o trabalho"),
  prompt: z.string().min(10).max(300_000).describe("o pedido completo e autossuficiente: o Claude Code da VPS não vê esta conversa"),
  repo: z.enum(["sintetica", "aprendizado-frontend"]).optional().describe("pasta em que roda (padrão: sintetica)"),
  tipo: z
    .enum(["leitura", "plano", "codigo", "front", "cursor-leitura", "cursor-plano", "cursor-codigo", "comando", "imagem", "documento", "edicao"])
    .optional()
    .describe(
      "roteia o pedido: leitura (Claude Code haiku, ler e redigir), plano, codigo (worktree e branch próprios), front (Antigravity/Gemini), cursor-leitura/cursor-plano/cursor-codigo (CLI do Cursor da VPS), comando (o prompt é um comando bash que roda na VPS sem IA: ffmpeg, rclone, docker, psql, scripts do repositório; a saída volta em ver_pedido_na_vps); sem tipo vale o do agente",
    ),
  projeto: z.string().regex(/^[a-z0-9][a-z0-9-]{0,60}$/).optional().describe("slug do projeto (ex.: k2con): o executor da VPS anexa por código os 2 MDs base do projeto (contexto/projetos/<slug>/contexto-da-empresa.md e contexto-do-projeto.md) ao seu prompt (processo/11). Escreva em `prompt` só os 2 a 4 parágrafos do que extrair: não cole nem leia os MDs"),
  retorno: z.enum(["arquivo", "texto", "indice"]).optional().describe("formato de retorno pedido ao Worker (com projeto): arquivo pronto, texto estruturado bem menor que a fonte, ou índice detalhado e contextual para fonte massiva (padrão: texto)"),
  fonte: z.string().max(2000).optional().describe("onde está a fonte a ler (link, caminho, anexo), com projeto"),
  frente: z.string().max(80).optional().describe("projeto e frente (ex.: painel-a2a:chat): pedidos da mesma frente continuam a mesma sessão do Claude Code, que reaproveita o próprio cache"),
});

const inputSchema = (() => {
  const { $schema: _x, ...r } = z.toJSONSchema(esquema, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
  return r;
})();

const esquemaVer = z.strictObject({
  id: z.uuid().describe("id do pedido devolvido por pedir_a_vps"),
  esperar_s: z.number().int().min(0).max(120).optional().describe("espera até este número de segundos o pedido terminar (um comando volta em segundos); 0 ou ausente = só lê o estado agora"),
});
const inputSchemaVer = (() => {
  const { $schema: _x, ...r } = z.toJSONSchema(esquemaVer, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
  return r;
})();

type PedidoLido = Record<string, unknown> & { pedido?: Record<string, unknown> };

export const VPS: ToolDef[] = [
  {
    name: "pedir_a_vps",
    class: "internal_write",
    description:
      "Grava um pedido na fila da VPS, a máquina com todas as ferramentas (Claude Code e CLI do Cursor por assinatura, Antigravity, ffmpeg, rclone, docker, psql, scripts): o executor de lá roda o Edwin, o Distilla, o diagnóstico do Spider ou o pedido do Atlas e devolve a saída pelo painel (tela /vps). Tudo fica registrado (fila e llm_usage). Use para trabalho longo, de criação, ou para rodar um programa da VPS (tipo comando). Devolve o id do pedido; o resultado chega depois.",
    schema: esquema,
    inputSchema,
    descrever: (a) => `Pedido para a VPS (${(a as z.infer<typeof esquema>).agente}): ${(a as z.infer<typeof esquema>).titulo}`.slice(0, 140),
    async executar(ctx, a): Promise<ToolOutput> {
      const x = esquema.parse(a);
      const r = await gravarPedidoNaVps(ctx, { agente: x.agente, titulo: x.titulo, prompt: x.prompt, ...(x.repo ? { repo: x.repo } : {}), ref: { ...(x.tipo ? { tipo: x.tipo } : {}), ...(x.frente ? { frente: x.frente } : {}), ...(x.projeto ? { projeto: x.projeto, ...(x.retorno ? { retorno: x.retorno } : {}), ...(x.fonte ? { fonte: x.fonte } : {}) } : {}) } });
      return { data: { pedido: r.id, estado: r.estado, onde: "tela /vps do painel" }, origem: `pedir_a_vps:${x.agente}`, resumo: `pedido ${r.id.slice(0, 8)} na fila da VPS (${x.agente})` };
    },
  },
];

/** Ler um pedido da fila (02/11): no fim do catálogo, para não mexer na ordem das ferramentas anteriores. */
export const VER_PEDIDO_NA_VPS: ToolDef[] = [
  {
    name: "ver_pedido_na_vps",
    class: "read",
    description:
      "Lê um pedido da fila da VPS (gravado por pedir_a_vps): estado (fila, rodando, feito, erro), quem pediu, tipo, modelo, duração e a saída. Com esperar_s, espera o pedido terminar antes de devolver (bom para o tipo comando, que volta em segundos).",
    schema: esquemaVer,
    inputSchema: inputSchemaVer,
    descrever: (a) => `Pedido da VPS ${(a as z.infer<typeof esquemaVer>).id.slice(0, 8)}`,
    async executar(ctx, a): Promise<ToolOutput> {
      const x = esquemaVer.parse(a);
      const ate = Date.now() + (x.esperar_s ?? 0) * 1000;
      let p: Record<string, unknown> = {};
      for (;;) {
        const r = (await ctx.painel.ler(`vps/pedidos/${x.id}`)) as PedidoLido;
        p = (r.pedido ?? r) as Record<string, unknown>;
        if (p["estado"] === "feito" || p["estado"] === "erro" || Date.now() >= ate) break;
        await new Promise((ok) => setTimeout(ok, 2000));
      }
      const saida = String((p["estado"] === "erro" ? p["erro"] : p["saida"]) ?? "");
      return {
        data: { id: x.id, agente: p["agente"], titulo: p["titulo"], estado: p["estado"], tipo: p["tipo"], modelo: p["modelo"], duracao_ms: p["duracao_ms"], resultado: saida },
        origem: `ver_pedido_na_vps:${String(p["estado"] ?? "?")}`,
        resumo: `pedido ${x.id.slice(0, 8)} ${String(p["estado"] ?? "?")}${typeof p["duracao_ms"] === "number" ? ` em ${Math.round(p["duracao_ms"] / 1000)}s` : ""}`,
      };
    },
  },
];
