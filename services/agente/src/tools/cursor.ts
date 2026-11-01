// Repositório pelo Cloud Cursor (regra do Gabriel, 2026-10-31: "TODAS as buscas de repositório, leituras, reorganizações,
// merge, commits, pushes.... tudo que envolve repositório ... será através do Cloud Cursor e do Origin, SEMPRE que possível").
// O Vega, o Distilla e o Edwin mandam a leitura ou a operação a um Cloud Agent do Cursor (API v1, VM do Cursor com o
// repositório clonado) e recebem só o resultado, em vez de puxar arquivos para o próprio contexto.
// Contas: `CURSOR_API_KEY_SINTETICA` (cursor-2, conta do Grok da Sintetica, prioritária) e `CURSOR_API_KEY` (cursor-1,
// reserva). Se a primeira recusar (sem chave, 400 de privacidade, 401/402/403, 429, 5xx), a próxima assume.
import { z } from "zod";
import { ErroDeFerramenta, type ToolDef, type ToolOutput } from "./tipos.ts";
import { REPO_PADRAO } from "./repo.ts";
import { condensarPeloHaiku } from "./condensar.ts";
import { AVISO_DO_METODO } from "../metodo.ts";
import { gravarPedidoNaVps } from "./vps.ts";

export interface ContaDoCursor {
  rotulo: "cursor-2" | "cursor-1";
  chave: string;
}

/** Contas na ordem de uso (cursor-2 primeiro). Só entram as que têm chave no ambiente. */
export function contasDoCursor(env: NodeJS.ProcessEnv = process.env): ContaDoCursor[] {
  const contas: ContaDoCursor[] = [];
  if (env.CURSOR_API_KEY_SINTETICA) contas.push({ rotulo: "cursor-2", chave: env.CURSOR_API_KEY_SINTETICA });
  if (env.CURSOR_API_KEY) contas.push({ rotulo: "cursor-1", chave: env.CURSOR_API_KEY });
  return contas;
}

const urlDaApi = (env: NodeJS.ProcessEnv = process.env) => (env.CURSOR_API_URL || "https://api.cursor.com").replace(/\/+$/, "");

/** Status que mandam tentar a outra conta: privacidade (400), chave, plano, cota e falha do Cursor. */
export const PASSA_PARA_A_PROXIMA = (status: number) => [400, 401, 402, 403, 429].includes(status) || status >= 500;

const TERMINAIS = new Set(["FINISHED", "COMPLETED", "FAILED", "ERROR", "CANCELLED", "CANCELED", "EXPIRED"]);

type Fetch = typeof fetch;

async function chamar(conta: ContaDoCursor, metodo: "GET" | "POST", caminho: string, corpo: unknown, f: Fetch): Promise<{ status: number; json: unknown; texto: string }> {
  const r = await f(`${urlDaApi()}${caminho}`, {
    method: metodo,
    headers: { Authorization: `Bearer ${conta.chave}`, "Content-Type": "application/json", Accept: "application/json" },
    ...(corpo === undefined ? {} : { body: JSON.stringify(corpo) }),
    signal: AbortSignal.timeout(30_000),
  });
  const texto = await r.text();
  let json: unknown = null;
  try { json = JSON.parse(texto); } catch { /* corpo não-JSON */ }
  return { status: r.status, json, texto };
}

/** O texto que vai ao Cloud Agent: a árvore atual, o modo, o método da Sintetica e o pedido. A VM nasce do snapshot do
 *  ambiente do Cursor, que pode estar atrás do GitHub (medido em 31/10: o agente leu a main antiga); o fetch traz o ref de verdade. */
export function promptDoAgente(modo: "ler" | "alterar", pedido: string, ref = "main", branch = "cursor/painel"): string {
  const atual =
    modo === "ler"
      ? `Antes de tudo, rode: git fetch origin ${ref} && git checkout --detach FETCH_HEAD (a máquina pode estar numa versão antiga).`
      : `Antes de tudo, rode: git fetch origin ${ref} && git checkout -B ${branch} FETCH_HEAD (a máquina pode estar numa versão antiga).`;
  const cabeca =
    modo === "ler"
      ? "SOMENTE LEITURA: não altere nem crie arquivo, não faça commit, branch nem push. Leia o que precisar no repositório (comece pelos MDs de cada pasta e pelo CLAUDE.md) e responda só o que o pedido pede, curto (até ~15 linhas), com caminhos e trechos curtos, em português: a resposta vai inteira para outro modelo, cada linha a mais custa."
      : `Trabalhe na branch ${branch} (se o PEDIDO nomear outra branch, use só a do pedido, sem criar a ${branch}), faça commit e push dela, sem abrir PR e sem tocar a main. Siga o CLAUDE.md da raiz e o MD da pasta que alterar. No fim, responda em português: o que mudou, arquivos, branch e commit.`;
  return `${AVISO_DO_METODO}\n\n${atual}\n${cabeca}\n\nPEDIDO:\n${pedido}`;
}

/** Nome de branch a partir do nome do agente: cursor/<slug>-<sufixo>. */
export function branchDoPedido(nome: string, sufixo = Date.now().toString(36).slice(-4)): string {
  const slug = nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  return `cursor/${slug || "painel"}-${sufixo}`;
}

/** dono/nome do repositório, qualquer que seja o endereço (https, github.com/…, apelido SSH da VPS como github-front/…). */
const semEsquema = (u: string) => u.replace(/\.git$/, "").split(/[/:]/).filter(Boolean).slice(-2).join("/").toLowerCase();

interface AgenteDaLista { id: string; status?: string; env?: { type?: string; name?: string }; repos?: { url?: string }[]; url?: string }

/** Agentes da conta já criados para o repositório e livres agora: primeiro os da nossa máquina (worker da VPS, "My
 *  Machines"), depois os da nuvem do Cursor. Medido em 31/10 (cursor-2): o follow-up (POST /runs) num agente existente roda
 *  pelo plano, sem saldo pré-pago (VPS 8 a 32 s, nuvem 15 s); só CRIAR agente pela API cobra o saldo, mesmo apontando para a
 *  VPS. Os agentes novos se criam na tela (cursor.com/agents). */
export async function agentesLivres(conta: ContaDoCursor, repo: string, f: Fetch = fetch): Promise<AgenteDaLista[]> {
  const r = await chamar(conta, "GET", "/v1/agents?limit=100", undefined, f).catch(() => null);
  const itens = ((r?.json as { items?: AgenteDaLista[] } | null)?.items ?? []);
  const alvo = semEsquema(repoUrl(repo));
  const livres = itens.filter((a) => (a.status ?? "").toUpperCase() === "IDLE" && (a.repos ?? []).some((x) => semEsquema(x.url ?? "") === alvo));
  return [...livres.filter((a) => a.env?.type === "machine"), ...livres.filter((a) => a.env?.type !== "machine")];
}

/** Manda o pedido a um agente livre já existente (follow-up), VPS primeiro. Devolve null se nenhum aceitar. */
export async function pedirNaVps(
  p: { repo: string; texto: string },
  contas: ContaDoCursor[] = contasDoCursor(),
  f: Fetch = fetch,
  esperaLivreSeg = 30,
): Promise<(Andamento & { maquina?: string | undefined }) | null> {
  // Sem agente livre agora, espera um terminar (cada um leva 8 a 30 s) antes de cair para o agente novo pago pela API.
  const fim = Date.now() + esperaLivreSeg * 1000;
  do {
    for (const conta of contas) {
      for (const a of await agentesLivres(conta, p.repo, f)) {
        const r = await chamar(conta, "POST", `/v1/agents/${encodeURIComponent(a.id)}/runs`, { prompt: { text: p.texto } }, f).catch(() => null);
        const run = (r?.json as { run?: Record<string, unknown> } | null)?.run;
        if (r && r.status < 300 && run) return { ...lerRun(conta.rotulo, a.id, run, a.url ?? `https://cursor.com/agents/${a.id}`), maquina: a.env?.type === "machine" ? a.env.name : undefined };
      }
    }
    if (Date.now() < fim) await new Promise((ok) => setTimeout(ok, 5_000));
  } while (Date.now() < fim);
  return null;
}

const repoUrl = (repo: string) => (/^https?:\/\//.test(repo) ? repo : `https://github.com/${repo}`);

interface Andamento {
  conta: ContaDoCursor["rotulo"];
  agente: string;
  run: string;
  estado: string;
  url?: string | undefined;
  resultado?: string | undefined;
  branches?: unknown;
  segundos?: number | undefined;
}

function lerRun(conta: ContaDoCursor["rotulo"], agente: string, j: Record<string, unknown>, url?: string): Andamento {
  const res = typeof j.result === "string" ? j.result : undefined;
  return {
    conta,
    agente,
    run: String(j.id ?? ""),
    estado: String(j.status ?? "DESCONHECIDO").toUpperCase(),
    url,
    resultado: res && res.length > 6_000 ? `${res.slice(0, 6_000)}…` : res,
    branches: (j.git as { branches?: unknown } | undefined)?.branches,
    segundos: typeof j.durationMs === "number" ? Math.round(j.durationMs / 1000) : undefined,
  };
}

/** Cria o Cloud Agent na primeira conta que aceitar. */
export async function criarAgente(
  p: { nome: string; repo: string; ref: string; texto: string },
  contas: ContaDoCursor[] = contasDoCursor(),
  f: Fetch = fetch,
): Promise<Andamento & { recusas: string[] }> {
  if (!contas.length) throw new ErroDeFerramenta("Nenhuma chave do Cursor no ambiente (CURSOR_API_KEY_SINTETICA ou CURSOR_API_KEY).");
  const recusas: string[] = [];
  for (const conta of contas) {
    const r = await chamar(conta, "POST", "/v1/agents", {
      name: p.nome,
      prompt: { text: p.texto },
      repos: [{ url: repoUrl(p.repo), startingRef: p.ref }],
      autoCreatePR: false,
    }, f).catch((e: Error) => ({ status: 599, json: null, texto: e.message }));
    const j = r.json as { agent?: { id?: string; url?: string }; run?: Record<string, unknown> } | null;
    if (r.status < 300 && j?.agent?.id && j.run) return { ...lerRun(conta.rotulo, j.agent.id, j.run, j.agent.url), recusas };
    recusas.push(`${conta.rotulo}: HTTP ${r.status} ${r.texto.slice(0, 200)}`);
    if (!PASSA_PARA_A_PROXIMA(r.status)) break;
  }
  throw new ErroDeFerramenta(`O Cursor recusou o Cloud Agent em todas as contas: ${recusas.join(" | ")}`);
}

/** Lê o run; sem `conta`, tenta cada uma (o agente só existe na conta que o criou). */
export async function lerAgente(
  agente: string,
  run: string | undefined,
  conta: ContaDoCursor["rotulo"] | undefined,
  contas: ContaDoCursor[] = contasDoCursor(),
  f: Fetch = fetch,
): Promise<Andamento> {
  const ordem = conta ? contas.filter((c) => c.rotulo === conta) : contas;
  for (const c of ordem) {
    let runId = run;
    let url: string | undefined;
    if (!runId) {
      const a = await chamar(c, "GET", `/v1/agents/${encodeURIComponent(agente)}`, undefined, f);
      if (a.status !== 200) continue;
      const aj = a.json as { latestRunId?: string; url?: string };
      runId = aj.latestRunId;
      url = aj.url;
    }
    if (!runId) continue;
    const r = await chamar(c, "GET", `/v1/agents/${encodeURIComponent(agente)}/runs/${encodeURIComponent(runId)}`, undefined, f);
    if (r.status === 200) return lerRun(c.rotulo, agente, r.json as Record<string, unknown>, url ?? `https://cursor.com/agents/${agente}`);
  }
  throw new ErroDeFerramenta(`Cloud Agent ${agente} não encontrado nas contas do Cursor.`);
}

/** Espera o run terminar (ou o tempo acabar), lendo a cada `passoMs`. */
export async function esperar(a: Andamento, segundos: number, f: Fetch = fetch, passoMs = 5_000, contas = contasDoCursor()): Promise<Andamento> {
  const fim = Date.now() + segundos * 1000;
  let atual = a;
  while (!TERMINAIS.has(atual.estado) && Date.now() < fim) {
    await new Promise((ok) => setTimeout(ok, passoMs));
    atual = { ...(await lerAgente(a.agente, a.run, a.conta, contas, f)), url: a.url };
  }
  return atual;
}

/** Registra a execução em `painel.cursor_execucoes` (migration 20261031233000), para o painel mostrar e o Spider medir.
 *  Só registra: falha aqui nunca derruba a ferramenta. */
export async function registrarExecucao(a: Andamento & { onde?: string; maquina?: string | undefined }, meta: Record<string, unknown>, env: NodeJS.ProcessEnv = process.env, f: Fetch = fetch): Promise<void> {
  const url = env.A2A_SUPABASE_URL?.replace(/\/+$/, "");
  const chave = env.A2A_SUPABASE_KEY;
  if (!url || !chave || !a.run) return;
  const ramo = Array.isArray(a.branches) ? (a.branches as { branch?: string }[]).find((b) => b.branch)?.branch : undefined;
  await f(`${url}/rest/v1/rpc/cursor_execucao_gravar`, {
    method: "POST",
    headers: { apikey: chave, Authorization: `Bearer ${chave}`, "Content-Profile": "painel", "Content-Type": "application/json" },
    body: JSON.stringify({ p: { run: a.run, agente: a.agente, conta: a.conta, onde: a.onde, maquina: a.maquina, estado: a.estado, segundos: a.segundos, chars_resultado: a.resultado?.length, branch: ramo, ...meta } }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => undefined);
}

const esquemaPedido = z.strictObject({
  pedido: z.string().min(10).max(20_000).describe("o pedido completo e autossuficiente (o Cloud Agent não vê esta conversa): o que procurar, ler, reorganizar ou mudar, e como responder"),
  nome: z.string().min(3).max(120).describe("nome do Cloud Agent, que bate com o trabalho (ex.: 'Leitura: rotas do CRM')"),
  modo: z.enum(["ler", "alterar"]).optional().describe("ler (padrão): só lê e responde; alterar: trabalha numa branch cursor/… com commit e push, sem PR"),
  repo: z.string().max(200).optional().describe(`dono/nome ou URL do GitHub; padrão ${REPO_PADRAO}. Front-end: gabrielsilva-sintetica/aprendizado-frontend`),
  ref: z.string().min(1).max(100).regex(/^[A-Za-z0-9._/-]+$/).optional().describe("branch, tag ou commit de partida (padrão main)"),
  esperar_segundos: z.number().int().min(0).max(240).optional().describe("quanto esperar o resultado nesta chamada (padrão 150 em ler, 0 em alterar); o que passar disso se lê com ver_agente_cursor"),
});

const esquemaVer = z.strictObject({
  agente: z.string().regex(/^bc-[A-Za-z0-9-]{6,80}$/).describe("id do Cloud Agent (bc-…)"),
  run: z.string().max(100).optional().describe("id do run; padrão o último"),
  conta: z.enum(["cursor-2", "cursor-1"]).optional().describe("conta que criou o agente, se souber"),
  inteiro: z.boolean().optional().describe("true devolve a resposta inteira, sem o resumo do Haiku (por padrão, resposta longa vem resumida)"),
});

function inputSchema(s: z.ZodObject): Record<string, unknown> {
  const { $schema: _x, ...r } = z.toJSONSchema(s, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
  return r;
}

/** Resposta longa do Cloud Agent passa pelo Haiku antes de chegar ao Vega ou ao Distilla (orientação `modelos-por-tarefa`). */
async function condensarResultado(ctx: Parameters<NonNullable<ToolDef["executar"]>>[0], foco: string, out: ToolOutput): Promise<void> {
  const d = out.data as Record<string, unknown> & { resultado?: string; agente?: string };
  if (!d.resultado || !ctx?.delegar) return;
  const c = await condensarPeloHaiku(ctx, foco, d.resultado);
  if (!c.condensado) return;
  d.resultado = c.texto;
  d.condensado_pelo_haiku = `de ${c.caracteres_originais} caracteres; a resposta inteira: ver_agente_cursor com inteiro=true (agente ${d.agente})`;
}

function saida(a: Andamento, origem: string): ToolOutput {
  const pronto = TERMINAIS.has(a.estado);
  return {
    data: { ...a, ...(pronto ? {} : { proximo: `ainda ${a.estado}: leia depois com ver_agente_cursor (agente ${a.agente})` }) },
    origem,
    resumo: `${a.conta} · ${a.agente.slice(0, 14)} · ${a.estado}${a.segundos ? ` em ${a.segundos}s` : ""}`,
  };
}

export const CURSOR_CLOUD: ToolDef[] = [
  {
    name: "repo_pelo_cursor",
    class: "internal_write",
    description:
      "Caminho padrão para tudo que envolve repositório (regra do Gabriel, 31/10): busca, leitura de contexto, varredura, reorganização, merge, commit e push vão a um Cloud Agent do Cursor, que lê o repositório e devolve só o resultado. Também serve para pesquisa na web e para ler dados do painel (o agente da VPS roda a CLI a2a e o psql): só a resposta volta para você. Roda pela CLI do Cursor na VPS (fila, cursor-2, depois cursor-1, depois Claude Code), com o repositório clonado e atualizado; nunca pela API. ler_arquivo_repo direto fica para um arquivo pequeno que você vai citar.",
    schema: esquemaPedido,
    inputSchema: inputSchema(esquemaPedido),
    descrever: (a) => {
      const x = a as z.infer<typeof esquemaPedido>;
      return `Cloud Cursor (${x.modo ?? "ler"}): ${x.nome}`.slice(0, 140);
    },
    async executar(ctx, a): Promise<ToolOutput> {
      const x = esquemaPedido.parse(a);
      const modo = x.modo ?? "ler";
      const repo = x.repo ?? REPO_PADRAO;
      const ref = x.ref ?? "main";
      const texto = promptDoAgente(modo, x.pedido, ref, branchDoPedido(x.nome));
      // Regra do Gabriel (01/11): o Cursor é pela CLI `agent` (motor cursor do executor-vps), nunca pela API. O pedido vai à fila da
      // VPS (cursor-leitura / cursor-codigo, cursor-2 → cursor-1 → Claude Code) e a resposta volta pelo pedido.
      const pasta = /aprendizado-frontend/.test(repo) ? "aprendizado-frontend" : /sintetica\/sintetica|^sintetica$/.test(repo) ? "sintetica" : null;
      if (pasta) {
        const pedido = await gravarPedidoNaVps(ctx, { agente: "edwin", titulo: `Cursor (${modo}): ${x.nome}`.slice(0, 160), prompt: texto, repo: pasta, ref: { tipo: modo === "ler" ? "cursor-leitura" : "cursor-codigo", ...(modo === "alterar" ? { branch: branchDoPedido(x.nome) } : {}) } });
        const fim = Date.now() + (x.esperar_segundos ?? (modo === "ler" ? 150 : 0)) * 1000;
        let p = pedido as { id: string; estado: string; saida?: string; erro?: string; duracao_ms?: number; modelo?: string };
        while (!["feito", "erro"].includes(p.estado) && Date.now() < fim) {
          await new Promise((ok) => setTimeout(ok, 3_000));
          const r = (await ctx.painel.ler(`vps/pedidos/${pedido.id}`)) as { pedido?: typeof p } & typeof p;
          p = r.pedido ?? r;
        }
        const pronto = ["feito", "erro"].includes(p.estado);
        const data = { onde: "CLI do Cursor na VPS (fila)", pedido: pedido.id, estado: p.estado, modelo: p.modelo, segundos: p.duracao_ms ? Math.round(p.duracao_ms / 1000) : undefined, resultado: p.estado === "erro" ? p.erro : p.saida, ...(pronto ? {} : { proximo: `ainda ${p.estado}: o resultado aparece na tela /vps (pedido ${pedido.id})` }) };
        const out: ToolOutput = { data, origem: `repo_pelo_cursor:${modo}:cli`, resumo: `CLI do Cursor · ${p.estado}${data.segundos ? ` em ${data.segundos}s` : ""}` };
        await condensarResultado(ctx, x.pedido, out);
        return out;
      }
      const naVps = await pedirNaVps({ repo, texto });
      if (!naVps) throw new ErroDeFerramenta(`Repositório ${repo} sem clone na VPS e sem agente livre do Cursor para ele.`);
      const criado: Andamento & { recusas: string[] } = { ...naVps, recusas: [] as string[] };
      const fim = await esperar(criado, x.esperar_segundos ?? (modo === "ler" ? 150 : 0));
      const out = saida(fim, `repo_pelo_cursor:${modo}`);
      (out.data as Record<string, unknown>).onde = naVps?.maquina ? `VPS (${naVps.maquina})` : naVps ? "nuvem do Cursor (agente existente)" : "nuvem do Cursor (agente novo pela API)";
      if (criado.recusas.length) (out.data as Record<string, unknown>).recusas = criado.recusas;
      const onde = naVps?.maquina ? "vps" : naVps ? "nuvem" : "nuvem-nova";
      await registrarExecucao({ ...fim, onde, maquina: naVps?.maquina }, { modo, repo, nome: x.nome, origem: "painel", thread_id: ctx.threadId, detalhe: criado.recusas.length ? { recusas: criado.recusas } : {} });
      await condensarResultado(ctx, x.pedido, out);
      return out;
    },
  },
  {
    name: "ver_agente_cursor",
    class: "read",
    description: "Lê o estado e o resultado de um Cloud Agent do Cursor (bc-…) criado por repo_pelo_cursor ou pela frota: estado, resposta final, branch e duração.",
    schema: esquemaVer,
    inputSchema: inputSchema(esquemaVer),
    descrever: (a) => `Vendo o Cloud Agent ${(a as z.infer<typeof esquemaVer>).agente}`.slice(0, 140),
    async executar(ctx, a): Promise<ToolOutput> {
      const x = esquemaVer.parse(a);
      const lido = await lerAgente(x.agente, x.run, x.conta);
      await registrarExecucao(lido, {});
      const out = saida(lido, "ver_agente_cursor");
      if (!x.inteiro) await condensarResultado(ctx, "o que o Cloud Agent fez e respondeu", out);
      return out;
    },
  },
];
