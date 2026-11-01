// Laço do Distilla, o subagente de front-end do Vega. Roda dentro da ferramenta `invocar_distilla`, na mesma API do
// Claude do Vega, no Sonnet 5.5 em esforço alto (pedido do Gabriel, 01/11), com BASE própria (cacheável). Fluxo (pedido do Gabriel, 2026-10-30):
// o Diretor Grok manda os gerentes do repositório absorverem o que ele precisa e devolverem um briefing estruturado;
// o Distilla só cria e planeja (não executa; o que lê do repositório vem pelo Cloud Cursor, repo_pelo_cursor); o plano, sempre em várias frentes, volta sozinho ao
// Diretor, que distribui nos chats dos gerentes, workers e VMs. Cada rodada começa limpa: o pedido, o briefing e o
// resumo das rodadas anteriores. A rodada termina em `entregar_rodada`.
import type Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { blocosComPapel, controleDeCache, LAYERS } from "../camadas.ts";
import { comMarcadorDeCache, type RenovadorDeCache } from "../cache.ts";
import { classificarErro, type ClaudePort } from "../claude.ts";
import type { SubagenteEvento } from "../events.ts";
import type { Logger } from "../log.ts";
import { textoDoResultado } from "../resultado.ts";
import { condensarPeloHaiku } from "../tools/condensar.ts";
import { obterFerramenta } from "../tools/catalog.ts";
import { ErroDeFerramenta, type PedidoAoDistilla, type RespostaDoDistilla, type ToolCtx } from "../tools/tipos.ts";
import type { Conhecimento } from "./base.ts";
import { buscar, ler } from "./conhecimento.ts";

import { AVISO_DO_METODO, comAviso } from "../metodo.ts";
import { COLECAO_DE_EXECUCOES } from "./nomes.ts";

/** As cinco lentes do polimento (DISTILLA.md §4), na ordem. */
export const LENTES = [
  "Estrutura e hierarquia",
  "Responsividade e toque",
  "Componentes e peças",
  "Movimento, som e estados",
  "Acabamento",
] as const;

const MODELO = LAYERS.distilla.model;
const ESFORCO = LAYERS.distilla.effort;
const MAX_TOKENS = LAYERS.distilla.maxTokens;
/** Ele quase não usa ferramenta (o briefing chega pronto): poucas voltas por rodada. */
const VOLTAS_POR_RODADA = 6;

const PAPEL =
  AVISO_DO_METODO + "\n\n" +
  "PAPEL: Distilla, subagente de front-end. Quem te chama é o Vega; você nunca fala com a pessoa. " +
  "Você faz o trabalho pesado criativo e de planejamento; não executa nada. O que precisa do repositório chegou no <briefing_do_diretor>, absorvido pelos gerentes que estão nele. Se faltar algo do repositório do projeto ou do repositório de front-end (gabrielsilva-sintetica/aprendizado-frontend), leia pelo Cloud Cursor (regra do Gabriel, 31/10): repo_pelo_cursor no modo ler, com um pedido curto e autossuficiente; o resto vai em `perguntas_ao_diretor`. " +
  "Trabalhe pelo método do DISTILLA.md: parta do briefing, consulte o seu conhecimento (buscar_conhecimento → ler_conhecimento, e o índice no fim da BASE) para sustentar cada decisão, " +
  "e termine a rodada chamando entregar_rodada UMA vez, com trabalho concreto: mudanças com caminho, peças com o prompt no mini prompt-lens pronto e os testes que comprovam. " +
  "A execução é da frota: divida SEMPRE em várias `frentes` paralelas (no mínimo duas; várias branches, vários gerentes, workers e VMs), cada uma com a branch, o gerente, os workers, a VM quando houver, as pastas, onde buscar no índice do repositório de front-end, o que gerar nos workers e o pedido pronto. O Diretor distribui as frentes. " +
  "Cite a fonte de cada achado (caminho do conhecimento ou do repositório) ou marque [INFERÊNCIA]. Nunca proponha trava de segurança, filtro, confirmação ou exclusão de dado. Seja direto; texto fora da entrega é curto. " +
  "ECONOMIA: lembrar traz execuções anteriores do projeto; ver_frota e ver_maquinas_e_workers mostram quem pode receber as frentes. Lição que vai servir de novo: memorizar.";

// ---------------------------------------------------------------- a entrega de cada rodada
const Gerador = z.enum(["gpt", "antigravity", "grok", "codigo"]);
const Destino = z.enum(["gpt", "antigravity", "grok", "claude_code", "cursor", "vega"]);

export const EntregaDaRodada = z.strictObject({
  foco: z.string().min(1).max(300).describe("a lente desta rodada e o que ela olhou"),
  resposta: z.string().max(6000).optional().describe("modo consulta: a resposta curta, com a fonte"),
  achados: z
    .array(z.strictObject({ problema: z.string().max(400), evidencia: z.string().max(400), fonte: z.string().max(200) }))
    .max(20)
    .describe("o que está abaixo do nível, com evidência e fonte"),
  mudancas: z
    .array(z.strictObject({ onde: z.string().max(200).describe("arquivo, componente ou tela"), o_que: z.string().max(600), por_que: z.string().max(300) }))
    .max(25),
  componentes_novos: z
    .array(
      z.strictObject({
        nome: z.string().max(120),
        gerador: Gerador,
        prompt: z.string().max(3000).describe("mini prompt-lens (8 blocos) para gpt/antigravity/grok; para codigo, a especificação"),
        onde_entra: z.string().max(200),
      }),
    )
    .max(12),
  despachos: z
    .array(
      z.strictObject({
        para: Destino,
        ordem: z.enum(["sequencia", "paralelo"]),
        depende_de: z.string().max(200).optional(),
        pedido: z.string().max(6000).describe("o texto pronto para mandar (para o Antigravity, no formato do DISTILLA.md §7)"),
      }),
    )
    .max(10),
  frentes: z
    .array(
      z.strictObject({
        nome: z.string().max(120),
        branch: z.string().max(120).describe("branch própria da frente"),
        gerente: z.string().max(120).describe("quem conduz: chat do Claude, Cursor, Antigravity (slug da frota quando souber)"),
        workers: z.array(z.string().max(160)).max(10).describe("workers e o que cada um gera (GPT, Grok, Gemini, DeepSeek...)"),
        vm: z.string().max(160).optional().describe("VM ou máquina, quando a frente precisa"),
        pastas: z.array(z.string().max(200)).max(20),
        buscar_no_indice: z.array(z.string().max(200)).max(15).describe("onde buscar no índice do repositório de front-end (caminhos do conhecimento)"),
        pedido: z.string().max(6000).describe("o pedido pronto para o gerente da frente"),
        depende_de: z.string().max(200).optional(),
      }),
    )
    .max(12)
    .describe("as frentes de execução, paralelas: no mínimo duas fora do modo consulta"),
  perguntas_ao_diretor: z.array(z.string().max(300)).max(10).optional().describe("o que faltou no briefing"),
  testes: z.array(z.string().max(300)).max(12).describe("o que comprova a rodada: larguras, axe, e2e, medidas"),
  proxima_rodada: z.string().max(400).optional(),
});
export type EntregaDaRodada = z.infer<typeof EntregaDaRodada>;

// ---------------------------------------------------------------- ferramentas do Distilla
interface FerramentaPropria {
  name: string;
  description: string;
  schema: z.ZodObject;
}

const PROPRIAS: FerramentaPropria[] = [
  {
    name: "buscar_conhecimento",
    description:
      "Busca no seu repositório de front-end (agentes/distilla: guias de tópicos, malha de design, kits, estudos de sites, repositórios e vídeos, memórias de aplicação). Devolve os trechos mais relevantes com arquivo e seção. Use antes de decidir; depois abra com ler_conhecimento.",
    schema: z.strictObject({
      pergunta: z.string().min(2).max(300),
      pasta: z.string().max(80).optional().describe("limita a um prefixo, ex.: topicos/, design/conceitos/, toolkits/"),
      limite: z.number().int().min(1).max(15).optional(),
    }),
  },
  {
    name: "ler_conhecimento",
    description: "Lê um arquivo do seu repositório de front-end (caminho relativo a agentes/distilla), inteiro ou só a seção cujo título contém `secao`.",
    schema: z.strictObject({
      arquivo: z.string().min(3).max(200),
      secao: z.string().max(120).optional(),
      foco: z.string().max(300).optional().describe("o que você procura nesta leitura: com foco, texto longo chega resumido pelo Haiku; sem foco, inteiro"),
    }),
  },
  {
    name: "entregar_rodada",
    description: "Entrega o resultado desta rodada ao Vega e encerra a rodada. Chame uma vez, no fim.",
    schema: EntregaDaRodada,
  },
];

/** Seção do conhecimento acima disto (caracteres), com foco, chega resumida pelo Haiku. */
const LIMITE_LEITURA_DO_DISTILLA = 4_000;

/** Ferramentas do Vega que o Distilla também usa: memória, frota e o repositório pelo Cloud Cursor (regra do Gabriel, 31/10:
 *  a leitura do repositório de front-end vai a um Cloud Agent do Cursor, que devolve só o resultado). */
export const EMPRESTADAS = [
  "lembrar", "ver_indice_da_memoria", "memorizar", "listar_projetos", "ver_frota", "ver_maquinas_e_workers", "repo_pelo_cursor", "ver_agente_cursor", "achar_no_repo",
] as const;

function esquemaParaApi(schema: z.ZodObject): Anthropic.Tool.InputSchema {
  const { $schema: _x, ...resto } = z.toJSONSchema(schema, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
  return resto as Anthropic.Tool.InputSchema;
}

/** Lista determinística (mesma ordem e mesmos bytes: o cache de prompt cobre as ferramentas). */
export function ferramentasDoDistilla(): Anthropic.Tool[] {
  const emprestadas = EMPRESTADAS.flatMap((n) => {
    const d = obterFerramenta(n);
    return d ? [{ name: d.name, description: d.description, input_schema: d.inputSchema as Anthropic.Tool.InputSchema }] : [];
  });
  return [...PROPRIAS.map((f) => ({ name: f.name, description: f.description, input_schema: esquemaParaApi(f.schema) })), ...emprestadas];
}

// Calculada no primeiro uso (o catálogo importa este módulo de forma indireta; no carregamento ele ainda não existe).
let FERRAMENTAS: Anthropic.Tool[] | null = null;

// ---------------------------------------------------------------- o laço
export interface AmbienteDoDistilla {
  claude: ClaudePort;
  base: string;
  conhecimento: Conhecimento;
  cacheTtl: "5m" | "1h";
  log: Logger;
  /** Contexto da ferramenta do Vega que chamou (painel, conversa, repositórios). */
  ctx: ToolCtx;
  emitir(ev: Omit<SubagenteEvento, "tool_use_id" | "agent" | "name">): void;
  /** Conta o custo da chamada na conversa (mesmo teto do Vega) e grava o uso. */
  registrarCusto(msg: Anthropic.Message): Promise<number>;
  podeGastar(): boolean;
  signal?: AbortSignal | undefined;
  /** Mantém a BASE do Distilla em cache enquanto houver uso. */
  renovador?: RenovadorDeCache | undefined;
}

/** O fim das voltas vive segundos: TTL de 5 min (grava a 1,25x, não 2x). O contexto do Vega atravessa as 5 rodadas
 *  (uma rodada passa de 5 min): fica com o TTL da BASE. Ordem exigida pela API: TTL maior antes do menor. */
const TTL_DAS_VOLTAS = "5m" as const;

/** [estável (ponto), volátil, PAPEL (ponto)]: 2 pontos aqui + o do pedido + o das voltas = 4. */
/** O prefixo em cache do Distilla (modelo, system e ferramentas): o mesmo na chamada, na renovação e na retomada. */
export function prefixoDoDistilla(base: string, ttl: "5m" | "1h"): { model: string; system: Anthropic.TextBlockParam[]; tools: Anthropic.Tool[] } {
  return { model: MODELO, system: blocosDeSistema(base, ttl), tools: (FERRAMENTAS ??= ferramentasDoDistilla()) };
}

function blocosDeSistema(base: string, ttl: "5m" | "1h"): Anthropic.TextBlockParam[] {
  return blocosComPapel(base, PAPEL, ttl);
}

function uma(t: string, n = 160): string {
  const s = t.replace(/\s+/g, " ").trim();
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}

function resumoDaRodada(e: EntregaDaRodada): string {
  const partes = [
    e.achados.length ? `${e.achados.length} achado(s)` : "",
    e.mudancas.length ? `${e.mudancas.length} mudança(s)` : "",
    e.componentes_novos.length ? `${e.componentes_novos.length} peça(s) nova(s)` : "",
    e.despachos.length ? `${e.despachos.length} despacho(s)` : "",
  ].filter(Boolean);
  return uma(`${e.foco}${partes.length ? ` — ${partes.join(", ")}` : ""}`, 220);
}

/**
 * O pedido em dois blocos. O 1º (pedido + contexto do Vega) é igual nas 5 rodadas e vira ponto de cache: as rodadas
 * 2–5 leem o contexto do cache. O 2º (rodadas anteriores + instrução da rodada) muda a cada rodada.
 */
export function blocosDoPedido(
  p: PedidoAoDistilla,
  rodada: number,
  total: number,
  anteriores: EntregaDaRodada[],
  ttlDoContexto: "5m" | "1h" = "1h",
): Anthropic.TextBlockParam[] {
  const lente = p.modo === "polimento" ? LENTES[(rodada - 1) % LENTES.length] : null;
  const alvo = [
    p.projeto ? `projeto="${p.projeto}"` : "",
    p.repo ? `repo="${p.repo}"` : "",
    p.caminhos?.length ? `caminhos="${p.caminhos.join(", ")}"` : "",
  ]
    .filter(Boolean)
    .join(" ");
  const instrucao =
    p.modo === "polimento"
      ? `Rodada ${rodada} de ${total} do polimento. Lente desta rodada: ${lente} (DISTILLA.md §4). Parta do que as rodadas anteriores já entregaram e ache o que ainda está abaixo do nível nesta lente.`
      : p.modo === "plano"
        ? "Modo plano: o plano de front-end desta criação (direção visual, componentes, ordem dos geradores com os prompts prontos, prompt do Antigravity, aceite)."
        : "Modo consulta: responda no campo `resposta` de entregar_rodada, curto e com a fonte.";
  const fixo = [
    `<pedido_do_vega modo="${p.modo}"${alvo ? ` ${alvo}` : ""}>\n${p.missao}\n</pedido_do_vega>`,
    `<contexto_do_vega>\n${p.contexto || "(o Vega não mandou contexto além do pedido)"}\n</contexto_do_vega>`,
    `<briefing_do_diretor${p.diretor ? ` diretor="${p.diretor}"` : ""}>\n${p.briefing || "(sem briefing: planeje com o contexto do Vega e liste em perguntas_ao_diretor o que os gerentes devem absorver)"}\n</briefing_do_diretor>`,
  ].join("\n\n");
  const daRodada = [
    anteriores.length ? `<rodadas_anteriores>\n${JSON.stringify(anteriores)}\n</rodadas_anteriores>` : "",
    instrucao,
    "Termine chamando entregar_rodada.",
  ]
    .filter(Boolean)
    .join("\n\n");
  return [
    { type: "text", text: fixo, cache_control: controleDeCache(ttlDoContexto) },
    { type: "text", text: daRodada },
  ];
}

async function executarPropria(amb: AmbienteDoDistilla, nome: string, args: Record<string, unknown>): Promise<{ texto: string; resumo: string }> {
  if (nome === "buscar_conhecimento") {
    const a = PROPRIAS[0]!.schema.parse(args) as { pergunta: string; pasta?: string; limite?: number };
    const achados = buscar(amb.conhecimento, a.pergunta, a.limite ?? 8, a.pasta);
    return { texto: JSON.stringify({ achados }), resumo: `buscou "${uma(a.pergunta, 60)}": ${achados.length} trecho(s)` };
  }
  const a = PROPRIAS[1]!.schema.parse(args) as { arquivo: string; secao?: string; foco?: string };
  const r = ler(amb.conhecimento, a.arquivo, a.secao);
  if (!r) throw new ErroDeFerramenta(`Arquivo não encontrado no conhecimento: ${a.arquivo}. Use buscar_conhecimento para achar o caminho.`);
  // Haiku lê, Opus decide (orientação `modelos-por-tarefa`): seção longa chega resumida pelo foco; `inteiro` pula o resumo.
  const t = (r as { texto?: string }).texto ?? "";
  if (a.foco && t.length > LIMITE_LEITURA_DO_DISTILLA) {
    const c = await condensarPeloHaiku(amb.ctx, a.foco, t, LIMITE_LEITURA_DO_DISTILLA);
    if (c.condensado) {
      return { texto: JSON.stringify({ ...r, texto: c.texto, condensado_pelo_haiku: `de ${c.caracteres_originais} caracteres; para o texto inteiro, leia sem foco` }), resumo: `leu ${uma(r.arquivo, 80)} (resumo do Haiku)` };
    }
  }
  return { texto: JSON.stringify(r), resumo: `leu ${uma(r.arquivo, 80)}${a.secao ? ` § ${uma(a.secao, 40)}` : ""}` };
}

async function rodarRodada(amb: AmbienteDoDistilla, pedido: PedidoAoDistilla, rodada: number, total: number, anteriores: EntregaDaRodada[]): Promise<EntregaDaRodada> {
  const msgs: Anthropic.MessageParam[] = [{ role: "user", content: blocosDoPedido(pedido, rodada, total, anteriores, amb.cacheTtl) }];
  let lembrou = false;
  for (let volta = 0; volta <= VOLTAS_POR_RODADA; volta++) {
    if (amb.signal?.aborted) throw new ErroDeFerramenta("A conversa foi interrompida.");
    if (!amb.podeGastar()) throw new ErroDeFerramenta("O teto de custo da conversa foi atingido no meio do trabalho do Distilla.");
    let resposta: Anthropic.Message;
    try {
      resposta = await amb.claude.stream(
        {
          model: MODELO,
          max_tokens: MAX_TOKENS,
          system: blocosDeSistema(amb.base, amb.cacheTtl),
          tools: (FERRAMENTAS ??= ferramentasDoDistilla()),
          // Pontos de cache: BASE e PAPEL (TTL configurado), o pedido com o contexto e o fim das voltas (5 min) = 4.
          messages: comMarcadorDeCache(msgs, TTL_DAS_VOLTAS),
          output_config: { effort: ESFORCO },
        },
        { onText: (t) => amb.emitir({ phase: "text", round: rodada, text: t }) },
        amb.signal,
      );
    } catch (e) {
      throw new ErroDeFerramenta(`O Distilla não conseguiu falar com a API do Claude: ${classificarErro(e).message}`);
    }
    await amb.registrarCusto(resposta);
    amb.renovador?.usar("distilla", prefixoDoDistilla(amb.base, amb.cacheTtl));
    msgs.push({ role: "assistant", content: resposta.content });
    const usos = resposta.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");

    const entrega = usos.find((u) => u.name === "entregar_rodada");
    if (entrega) {
      const ok = EntregaDaRodada.safeParse(entrega.input);
      if (ok.success && (pedido.modo === "consulta" || ok.data.frentes.length >= 2)) return ok.data;
      // Entrega malformada: devolve o erro uma vez para ele corrigir.
      msgs.push({
        role: "user",
        content: usos.map((u) => ({
          type: "tool_result" as const,
          tool_use_id: u.id,
          content:
            u.id !== entrega.id
              ? "não executada"
              : ok.success
                ? "entregar_rodada sem frentes suficientes: divida a execução em no mínimo duas frentes paralelas (várias branches, gerentes, workers e VMs) e chame de novo."
                : `entregar_rodada inválida: ${ok.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}. Corrija e chame de novo.`,
          is_error: true,
        })),
      });
      continue;
    }

    if (usos.length === 0) {
      if (lembrou) break;
      lembrou = true;
      msgs.push({ role: "user", content: "Chame entregar_rodada agora com o que você já tem." });
      continue;
    }

    const blocos: Anthropic.ToolResultBlockParam[] = [];
    for (const u of usos) {
      const args = (u.input ?? {}) as Record<string, unknown>;
      try {
        if (u.name === "buscar_conhecimento" || u.name === "ler_conhecimento") {
          const r = await executarPropria(amb, u.name, args);
          amb.emitir({ phase: "tool", round: rodada, summary: r.resumo });
          blocos.push({ type: "tool_result", tool_use_id: u.id, content: r.texto });
          continue;
        }
        const def = (EMPRESTADAS as readonly string[]).includes(u.name) ? obterFerramenta(u.name) : undefined;
        if (!def?.executar) throw new ErroDeFerramenta(`Ferramenta fora do seu conjunto: ${u.name}.`);
        const parsed = def.schema.safeParse(args);
        if (!parsed.success) throw new ErroDeFerramenta(`Argumentos inválidos para ${u.name}: ${parsed.error.issues.map((i) => i.message).join("; ")}`);
        amb.emitir({ phase: "tool", round: rodada, summary: uma(def.descrever(parsed.data), 120) });
        const saida = await def.executar(
          { ...amb.ctx, toolUseId: `${amb.ctx.toolUseId}:${u.id}`, lerConhecimento: (c) => ler(amb.conhecimento, c)?.texto ?? null },
          parsed.data,
        );
        const bruto = typeof saida.data === "string" ? saida.data : JSON.stringify(saida.data);
        blocos.push({ type: "tool_result", tool_use_id: u.id, content: textoDoResultado(bruto) });
      } catch (e) {
        const m = e instanceof ErroDeFerramenta || e instanceof z.ZodError ? e.message : "a ferramenta falhou por um erro interno";
        amb.log.warn("distilla_ferramenta_falhou", { ferramenta: u.name, tipo: e instanceof Error ? e.name : "desconhecido" });
        blocos.push({ type: "tool_result", tool_use_id: u.id, content: uma(m, 400), is_error: true });
      }
    }
    // Modelos novos não aceitam tool_choice forçado: perto do limite, o pedido de entrega vai junto dos resultados.
    const fim: Anthropic.TextBlockParam[] = volta >= VOLTAS_POR_RODADA - 1 ? [{ type: "text", text: "Limite de voltas desta rodada: chame entregar_rodada agora." }] : [];
    msgs.push({ role: "user", content: [...blocos, ...fim] });
  }
  throw new ErroDeFerramenta(`O Distilla não entregou a rodada ${rodada}.`);
}

/** Roda o Distilla: 1 rodada (plano, consulta) ou N rodadas de polimento (padrão 5), grava a execução e devolve ao Vega. */
export async function rodarDistilla(amb: AmbienteDoDistilla, pedido: PedidoAoDistilla): Promise<RespostaDoDistilla> {
  const total = pedido.modo === "polimento" ? Math.min(Math.max(pedido.rodadas ?? 5, 1), 8) : 1;
  let custo = 0;
  const registrar = amb.registrarCusto;
  const ambContado: AmbienteDoDistilla = {
    ...amb,
    registrarCusto: async (m) => {
      const c = await registrar(m);
      custo += c;
      return c;
    },
  };
  amb.emitir({ phase: "start", mode: pedido.modo, total_rounds: total, summary: uma(pedido.missao, 200) });
  const rodadas: EntregaDaRodada[] = [];
  let falha: string | null = null;
  try {
    for (let r = 1; r <= total; r++) {
      const lente = pedido.modo === "polimento" ? LENTES[(r - 1) % LENTES.length] : pedido.modo === "plano" ? "Plano de front-end" : "Consulta";
      amb.emitir({ phase: "round_start", round: r, total_rounds: total, summary: lente });
      const entrega = await rodarRodada(ambContado, pedido, r, total, rodadas);
      rodadas.push(entrega);
      amb.emitir({ phase: "round_done", round: r, total_rounds: total, summary: resumoDaRodada(entrega), ok: true });
    }
  } catch (e) {
    const m = e instanceof Error ? e.message : "falha interna";
    amb.emitir({ phase: "error", summary: uma(m, 200), ok: false, round: rodadas.length + 1, total_rounds: total });
    falha = m;
  }

  const resumo =
    pedido.modo === "consulta"
      ? uma(rodadas[0]?.resposta ?? rodadas[0]?.foco ?? "", 300)
      : `${rodadas.length} de ${total} rodada(s): ${rodadas.map((x, i) => `${i + 1}) ${uma(x.foco, 70)}`).join(" · ")}`;

  // Memória da execução (coleção do painel): o Vega, a página do Distilla e as próximas rodadas leem daqui.
  let registro: string | null = null;
  const chave = `${amb.ctx.threadId}:${amb.ctx.toolUseId}`;
  try {
    await amb.ctx.painel.escrever(
      "collections/records",
      {
        collection: COLECAO_DE_EXECUCOES,
        auto_create: true,
        records: [
          {
            key: chave,
            data: {
              modo: pedido.modo,
              projeto: pedido.projeto ?? null,
              repo: pedido.repo ?? null,
              missao: pedido.missao,
              rodadas_pedidas: total,
              rodadas_feitas: rodadas.length,
              rodadas,
              resumo,
              custo_usd: Math.round(custo * 1e6) / 1e6,
              falha,
              thread_id: amb.ctx.threadId,
              quando: new Date().toISOString(),
            },
            tags: ["distilla", pedido.modo, ...(falha ? ["falhou"] : []), ...(pedido.projeto ? [pedido.projeto] : [])],
          },
        ],
      },
      `distilla:${chave}`,
    );
    registro = `${COLECAO_DE_EXECUCOES}/${chave}`;
  } catch (e) {
    amb.log.warn("distilla_registro_falhou", { tipo: e instanceof Error ? e.name : "desconhecido" });
  }

  // Memória do projeto: o que esta execução achou e mudou, com embedding, para o Vega e o próximo Distilla lembrarem.
  if (amb.ctx.memoria && rodadas.length > 0) {
    try {
      await amb.ctx.memoria.gravar([
        {
          projeto: pedido.projeto ?? "geral",
          agente: "distilla",
          fonte: "execucao",
          chave,
          titulo: `Distilla (${pedido.modo}): ${uma(pedido.missao, 150)}`,
          resumo: uma(resumo, 600),
          texto: rodadas
            .map(
              (x, i) =>
                `Rodada ${i + 1} — ${x.foco}\n` +
                [...x.achados.map((a) => `achado: ${a.problema} (${a.fonte})`), ...x.mudancas.map((m) => `mudança: ${m.onde}: ${m.o_que}`)].join("\n"),
            )
            .join("\n\n")
            .slice(0, 12_000),
          caminho: registro ?? undefined,
          meta: { modo: pedido.modo, repo: pedido.repo ?? null, caminhos: pedido.caminhos ?? [] },
        },
      ]);
    } catch (e) {
      amb.log.warn("distilla_memoria_falhou", { tipo: e instanceof Error ? e.name : "desconhecido" });
    }
  }

  // Sem nenhuma rodada, a tentativa fica gravada (com o motivo) e o Vega recebe o erro.
  if (falha !== null && rodadas.length === 0) throw new ErroDeFerramenta(falha);

  // O plano vai sozinho ao Diretor, que distribui as frentes nos chats dos gerentes, workers e VMs.
  let enviado: RespostaDoDistilla["enviado_ao_diretor"];
  if (pedido.diretor && pedido.modo !== "consulta") {
    try {
      await amb.ctx.painel.escrever(
        "agents/talk",
        { agent: pedido.diretor, text: comAviso(textoParaODiretor(pedido, rodadas, registro), 12_000), intent: "message", thread_id: amb.ctx.threadId },
        `distilla-diretor:${chave}`,
      );
      enviado = { diretor: pedido.diretor, ok: true };
    } catch (e) {
      enviado = { diretor: pedido.diretor, ok: false, detalhe: uma(e instanceof Error ? e.message : "falha ao mandar", 200) };
      amb.log.warn("distilla_envio_ao_diretor_falhou", { tipo: e instanceof Error ? e.name : "desconhecido" });
    }
  }

  amb.emitir({ phase: "done", mode: pedido.modo, round: rodadas.length, total_rounds: total, summary: uma(resumo, 240), ok: rodadas.length === total });
  return { modo: pedido.modo, rodadas, resumo, custo_usd: Math.round(custo * 1e6) / 1e6, registro, enviado_ao_diretor: enviado };
}

/** O plano para o Diretor: as frentes (de todas as rodadas), as peças e os testes, autossuficiente (ele não vê a conversa). */
export function textoParaODiretor(p: PedidoAoDistilla, rodadas: EntregaDaRodada[], registro: string | null): string {
  const frentes = rodadas.flatMap((r) => r.frentes);
  const pecas = rodadas.flatMap((r) => r.componentes_novos);
  const testes = [...new Set(rodadas.flatMap((r) => r.testes))];
  const linhas = [
    `Plano do Distilla (${p.modo}) para distribuir. Missão: ${p.missao}`,
    p.projeto || p.repo ? `Projeto: ${p.projeto ?? "-"}; repositório: ${p.repo ?? "-"}.` : "",
    "Distribua em VÁRIOS chats de gerente, workers e VMs: uma branch por frente, em paralelo, respeitando o depende_de. Cada gerente recebe o pedido da frente inteiro, com onde buscar no índice do repositório de front-end (agentes/distilla). Responda com `a2a responder` quem pegou cada frente.",
    ...frentes.map(
      (f, i) =>
        `FRENTE ${i + 1}: ${f.nome}\nbranch: ${f.branch}\ngerente: ${f.gerente}\nworkers: ${f.workers.join("; ") || "-"}${f.vm ? `\nvm: ${f.vm}` : ""}\npastas: ${f.pastas.join(", ") || "-"}\nbuscar no índice: ${f.buscar_no_indice.join(", ") || "-"}${f.depende_de ? `\ndepende de: ${f.depende_de}` : ""}\npedido: ${f.pedido}`,
    ),
    pecas.length ? `PEÇAS A GERAR:\n${pecas.map((c) => `- ${c.nome} (${c.gerador}, entra em ${c.onde_entra}): ${uma(c.prompt, 600)}`).join("\n")}` : "",
    testes.length ? `TESTES:\n${testes.map((t) => `- ${t}`).join("\n")}` : "",
    registro ? `Registro completo no painel: ${registro}` : "",
  ].filter(Boolean);
  const texto = linhas.join("\n\n");
  return texto.length > 12_000 ? `${texto.slice(0, 11_900)}\n\n(cortado; o plano inteiro está em ${registro ?? "distilla-execucoes"})` : texto;
}
