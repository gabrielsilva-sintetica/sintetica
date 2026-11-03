// Turno do chat do painel com um agente gerenciado da Claude Platform (VEGA gerenciado; Edwin gerenciado quando o
// piloto tiver o id). Uma sessão por conversa: cria na primeira mensagem e retoma nas seguintes. Os eventos da sessão
// viram os mesmos eventos SSE do Vega de sempre (texto, ferramenta, uso, fim), então a painel-api e a tela não mudam.
// O Atlas (camada 1) é chamado pelos próprios agentes por MCP; aqui não há laço de ferramenta.
// Custo: cada `span.model_request_end` vira uma linha em painel.llm_usage (conta vega) pelo preço de tabela do modelo; o
// tempo ativo da sessão e a diferença para o custo de tabela da sessão (conselheiro Opus, arredondamento) entram no fim.
// Teto: a sessão nasce com orçamento (`budget`) = o menor entre o teto da sessão gerenciada e o que resta do teto da
// conversa; o teto por usuário continua na painel-api, que soma estas linhas antes de cada mensagem.
import type Anthropic from "@anthropic-ai/sdk";
import { custoUsd, normalizarUso } from "../camadas.ts";
import type { DoneMotivo, Emit, ErroCodigo } from "../events.ts";
import type { Logger } from "../log.ts";
import { PainelApiError, type PainelApi } from "../painel/client.ts";
import type { ItemDeHistorico } from "../threads.ts";
import type { AgenteGerenciado } from "./agentes.ts";
import { ArmazemDeSessoes, type SessaoDaConversa } from "./sessoes.ts";
import { ehAtlas, eventosDoAtlas, missaoDoAtlas, NOME_DO_ATLAS, type SaidaDoAtlas } from "./atlas-no-chat.ts";

/** Preço de tabela do tempo ativo de sessão (US$ 0,08 por hora de sessão). */
const USD_POR_SEGUNDO_ATIVO = 0.08 / 3600;
const AVISO_PERTO_DO_TETO = 0.8;

export interface DependenciasGerenciadas {
  cliente: Anthropic;
  agentes: ReadonlyMap<string, AgenteGerenciado>;
  sessoes: ArmazemDeSessoes;
  /** Teto de uma sessão gerenciada, em US$ (padrão 1). */
  tetoDaSessaoUsd: number;
  /** Token do GitHub para montar o repositório (Distilla). Sem ele, a sessão nasce sem o repositório e o agente é avisado. */
  githubToken?: string | undefined;
}

export interface PedidoGerenciado {
  threadId: string;
  agente: AgenteGerenciado;
  texto: string;
  mode: "chat" | "plan";
  attachments?: { url: string; nome: string; tipo: string }[] | undefined;
  history?: readonly ItemDeHistorico[] | undefined;
  /** Gasto da conversa antes deste turno e o teto dela (US$). */
  gastoUsd: number;
  tetoUsd: number;
}

interface EventoBruto {
  type: string;
  id?: string;
  [k: string]: unknown;
}

const round6 = (n: number) => Math.round(n * 1e6) / 1e6;
const umaLinha = (t: string, n = 200) => {
  const s = t.replace(/\s+/g, " ").trim();
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
};

function textoDoConteudo(c: unknown): string {
  if (!Array.isArray(c)) return "";
  return c.flatMap((b) => (b && typeof b === "object" && (b as { type?: string }).type === "text" ? [String((b as { text?: unknown }).text ?? "")] : [])).join("");
}

/** Memória fixa do agente e dos agentes do time (só leitura) e os repositórios montados (Distilla), na criação da sessão. */
export function recursosDaSessao(agente: AgenteGerenciado, githubToken: string | undefined) {
  const memorias = [
    ...(agente.memoryStoreId ? [{ id: agente.memoryStoreId, instrucoes: "Memória fixa: quem é quem, contas e decisões. Consulte antes de responder sobre pessoas, contas ou decisões." }] : []),
    ...agente.memoriasDoTime.map((m) => ({ id: m.id, instrucoes: `Memória fixa da ${m.nome} (agente do time): para ela ler quando você a chamar.` })),
  ];
  return [
    ...memorias.map((m) => ({ type: "memory_store" as const, memory_store_id: m.id, access: "read_only" as const, instructions: m.instrucoes })),
    ...(githubToken
      ? agente.repositorios.map((r) => ({ type: "github_repository" as const, url: r.url, authorization_token: githubToken, mount_path: r.mountPath, checkout: { type: "branch" as const, name: "main" } }))
      : []),
  ];
}

/** Agentes do time dentro da sessão do VEGA: o modelo (para o preço de tabela) e o purpose da linha em llm_usage. */
const DO_TIME: { nome: RegExp; modelo: string; purpose: string }[] = [
  { nome: /distilla/i, modelo: "claude-sonnet-5-5", purpose: "distilla-gerenciada" },
  { nome: /spider/i, modelo: "claude-sonnet-5-5", purpose: "spider-gerenciado" },
  { nome: /edwin/i, modelo: "claude-haiku-5-5", purpose: "edwin-gerenciado" },
];
export function quemDoTime(quem: string | undefined, agente: AgenteGerenciado): { modelo: string; purpose: string } {
  if (!quem) return { modelo: agente.modelo, purpose: agente.chave };
  if (quem === "advisor") return { modelo: "claude-opus-5-5", purpose: `${agente.chave}:conselheiro` };
  const t = DO_TIME.find((d) => d.nome.test(quem));
  return t ? { modelo: t.modelo, purpose: t.purpose } : { modelo: agente.modelo, purpose: agente.chave };
}

function primeiraMensagem(p: PedidoGerenciado): string {
  const partes: string[] = [];
  const hist = (p.history ?? []).filter((h) => h.text.trim());
  if (hist.length) {
    let corpo = hist.map((h) => `${h.role === "user" ? "Pessoa" : "Vega"}: ${h.text}`).join("\n\n");
    if (corpo.length > 20_000) corpo = `…${corpo.slice(-20_000)}`;
    partes.push(`<conversa_anterior_no_painel>\n${corpo}\n</conversa_anterior_no_painel>`);
  }
  return partes.join("\n\n");
}

function montarTexto(p: PedidoGerenciado, nova: boolean): string {
  const partes: string[] = [];
  if (nova) {
    const antes = primeiraMensagem(p);
    if (antes) partes.push(antes);
  }
  if (p.mode === "plan") partes.push("[Modo plano do painel: proponha o plano antes de agir.]");
  partes.push(p.texto);
  if (p.attachments?.length) partes.push(`Anexos (endereço público):\n${p.attachments.map((a) => `- ${a.nome} (${a.tipo || "arquivo"}): ${a.url}`).join("\n")}`);
  return partes.join("\n\n");
}

/** Resumo curto da entrada de uma ferramenta, para a linha do tempo da tela. */
function resumoDaEntrada(entrada: unknown): string {
  if (!entrada || typeof entrada !== "object") return "";
  const e = entrada as Record<string, unknown>;
  const principal = e["pedido"] ?? e["pergunta"] ?? e["query"] ?? e["command"] ?? e["path"];
  return umaLinha(typeof principal === "string" ? principal : JSON.stringify(entrada), 200);
}

export async function rodarTurnoGerenciado(
  g: DependenciasGerenciadas,
  painel: PainelApi,
  log: Logger,
  p: PedidoGerenciado,
  emit: Emit,
  signal?: AbortSignal,
): Promise<{ custoUsd: number }> {
  const { agente } = p;
  let gastoDoTurno = 0;
  let gasto = p.gastoUsd;
  let voltas = 0;
  const terminar = (motivo: DoneMotivo): void => {
    emit({ event: "done", data: { stop_reason: motivo, turn_cost_usd: round6(gastoDoTurno), thread_spent_usd: round6(gasto), tool_rounds: voltas } });
  };
  const falhar = (code: ErroCodigo, message: string, motivo: DoneMotivo = "error"): { custoUsd: number } => {
    emit({ event: "error", data: { code, message } });
    terminar(motivo);
    return { custoUsd: gastoDoTurno };
  };

  const resta = p.tetoUsd - p.gastoUsd;
  if (resta <= 0) return falhar("cost_ceiling", `O teto de custo desta conversa (US$ ${p.tetoUsd.toFixed(2)}) foi atingido.`, "cost_ceiling");

  const registrar = async (linha: {
    model: string;
    uso: { input_tokens: number; output_tokens: number; cache_creation_input_tokens: number; cache_read_input_tokens: number };
    custo: number;
    requestId: string;
    purpose: string;
    layer: "manager" | "worker";
    ferramentas?: string[];
  }): Promise<void> => {
    gasto += linha.custo;
    gastoDoTurno += linha.custo;
    emit({
      event: "usage",
      data: {
        layer: linha.layer,
        model: linha.model,
        ...linha.uso,
        cost_usd: round6(linha.custo),
        thread_spent_usd: round6(gasto),
        ceiling_usd: p.tetoUsd,
        ...(gasto >= AVISO_PERTO_DO_TETO * p.tetoUsd ? { warn: "near_ceiling" as const } : {}),
      },
    });
    try {
      await painel.registrarUso({
        thread_id: p.threadId,
        layer: linha.layer,
        model: linha.model,
        ...linha.uso,
        cost_usd: round6(linha.custo),
        tool_names: linha.ferramentas ?? [],
        request_id: linha.requestId,
        purpose: linha.purpose,
        conta: "vega",
      });
    } catch (e) {
      log.warn("falha_ao_registrar_uso", { motivo: e instanceof PainelApiError ? e.code : "desconhecido", gerenciado: agente.chave });
    }
  };

  // sessão da conversa: retoma a que existe (se ainda serve) ou cria uma nova com orçamento
  const chave = ArmazemDeSessoes.chave(agente.chave, p.threadId);
  let sessao: SessaoDaConversa | undefined = g.sessoes.obter(chave);
  let nova = false;
  if (sessao) {
    try {
      const s = await g.cliente.beta.sessions.retrieve(sessao.sessionId);
      if (s.status === "terminated") sessao = undefined;
      else if (s.status === "idle" && (s as unknown as { stop_reason?: { type?: string } }).stop_reason?.type === "budget_reached")
        return falhar("cost_ceiling", `A sessão do ${agente.nome} atingiu o teto dela. Abra uma conversa nova.`, "cost_ceiling");
    } catch {
      sessao = undefined;
    }
  }
  if (!sessao) {
    const tetoCentavos = Math.max(1, Math.floor(Math.min(g.tetoDaSessaoUsd, resta) * 100));
    const recursos = recursosDaSessao(agente, g.githubToken);
    if (agente.repositorios.length && !g.githubToken) log.warn("sessao_sem_repositorio", { agente: agente.chave, motivo: "DISTILLA_GITHUB_TOKEN ausente" });
    const t0 = Date.now();
    try {
      const s = await g.cliente.beta.sessions.create({
        agent: { type: "agent", id: agente.agentId, ...(agente.versao ? { version: agente.versao } : {}) },
        environment_id: agente.environmentId,
        ...(agente.vaultIds.length ? { vault_ids: agente.vaultIds } : {}),
        title: `Painel: ${umaLinha(p.texto, 60)}`,
        metadata: { painel_thread: p.threadId, origem: "painel" },
        budget: { type: "limit", max_list_cost: { amount: String(tetoCentavos), currency: "USD" } },
        ...(recursos.length ? { resources: recursos } : {}),
      });
      sessao = { sessionId: s.id, criadaEm: new Date().toISOString(), registradoUsd: 0, segundosCobrados: 0 };
      g.sessoes.gravar(chave, sessao);
      nova = true;
      log.info("sessao_gerenciada_criada", { agente: agente.chave, sessao: s.id, segundos: (Date.now() - t0) / 1000, teto_centavos: tetoCentavos });
    } catch (e) {
      log.error("sessao_gerenciada_falhou", { agente: agente.chave, msg: umaLinha(String(e instanceof Error ? e.message : e), 300) });
      return falhar("upstream_failed", `Não consegui abrir a sessão do ${agente.nome} na Claude Platform. Troque para o Vega no seletor e tente de novo.`);
    }
  }
  const sessionId = sessao.sessionId;

  emit({ event: "layer", data: { layer: "manager", model: agente.modelo, effort: agente.esforco, delegated: false } });

  // stream primeiro, depois a mensagem (para não perder o começo)
  const ac = new AbortController();
  const aoAbortar = (): void => {
    ac.abort();
    void g.cliente.beta.sessions.events.send(sessionId, { events: [{ type: "user.interrupt" }] }).catch(() => undefined);
  };
  signal?.addEventListener("abort", aoAbortar, { once: true });

  let motivo: DoneMotivo = "end_turn";
  let ultimoUso: { list_cost?: { amount?: string }; active_seconds?: number } | undefined;
  const parcial = new Map<string, string>();
  let jaEscreveu = false;
  const escrever = (t: string): void => {
    if (!t) return;
    emit({ event: "text_delta", data: { text: t } });
    jaEscreveu = true;
  };
  const abertas = new Map<string, string>(); // tool_use_id -> nome
  const fios = new Map<string, string>(); // session_thread_id de outro agente (time, conselheiro) -> tool_use_id
  const fiosAtivos = new Set<string>();
  const quemDoFio = new Map<string, string>(); // session_thread_id -> nome do agente do time
  let fioPrincipal: string | undefined;
  try {
    const stream = await g.cliente.beta.sessions.events.stream(sessionId, { event_deltas: ["agent.message"] }, { signal: ac.signal });
    await g.cliente.beta.sessions.events.send(sessionId, {
      events: [{ type: "user.message", content: [{ type: "text", text: montarTexto(p, nova) }] }],
    });
    for await (const bruto of stream) {
      const ev = bruto as unknown as EventoBruto;
      switch (ev.type) {
        case "event_start": {
          const alvo = ev["event"] as { id?: string; type?: string } | undefined;
          if (alvo?.type === "agent.message" && alvo.id) {
            if (jaEscreveu) escrever("\n\n");
            parcial.set(alvo.id, "");
          }
          break;
        }
        case "event_delta": {
          const id = String(ev["event_id"] ?? "");
          const delta = ev["delta"] as { content?: { text?: string } } | undefined;
          const t = delta?.content?.text ?? "";
          if (parcial.has(id) && t) {
            parcial.set(id, (parcial.get(id) ?? "") + t);
            escrever(t);
          }
          break;
        }
        case "agent.message": {
          const inteiro = textoDoConteudo(ev["content"]);
          const id = ev.id ?? "";
          const visto = parcial.get(id);
          if (visto === undefined) {
            if (jaEscreveu) escrever("\n\n");
            escrever(inteiro);
          } else if (inteiro.startsWith(visto)) escrever(inteiro.slice(visto.length));
          parcial.delete(id);
          break;
        }
        case "agent.custom_tool_use": {
          // O Atlas responde por MCP (VEGA v4+, Edwin); o painel não roda ferramenta customizada. Resposta de erro só
          // para a sessão não ficar presa esperando (ex.: sessão fixada numa versão antiga com pedir_a_camada_1).
          voltas++;
          const nome = String(ev["name"] ?? "ferramenta");
          const id = ev.id ?? `t-${voltas}`;
          emit({ event: "tool_call", data: { tool_use_id: id, name: nome, class: "read", summary: resumoDaEntrada(ev["input"]) } });
          emit({ event: "tool_result", data: { tool_use_id: id, name: nome, ok: false, summary: `${nome} não roda no painel: o Atlas é chamado por MCP` } });
          await g.cliente.beta.sessions.events.send(sessionId, {
            events: [
              {
                type: "user.custom_tool_result",
                custom_tool_use_id: id,
                content: [{ type: "text", text: JSON.stringify({ status: "erro", resultado: `A ferramenta ${nome} não existe no painel; peça ao Atlas pelo MCP (pedir_ao_atlas).` }) }],
                is_error: true,
              },
            ],
          });
          break;
        }
        case "agent.tool_use":
        case "agent.mcp_tool_use": {
          voltas++;
          const id = ev.id ?? `t-${voltas}`;
          const nome = String(ev["name"] ?? (ev.type === "agent.mcp_tool_use" ? "mcp" : "ferramenta"));
          abertas.set(id, nome);
          emit({ event: "tool_call", data: { tool_use_id: id, name: nome, class: "read", summary: resumoDaEntrada(ev["input"]) } });
          // O Atlas trabalhando dentro da resposta, com a identidade dele (como o Distilla): o cartão abre na chamada
          if (ehAtlas(nome)) emit({ event: "subagent", data: { tool_use_id: id, agent: "atlas", name: NOME_DO_ATLAS, phase: "start", summary: missaoDoAtlas(ev["input"]) } });
          break;
        }
        case "agent.tool_result":
        case "agent.mcp_tool_result": {
          const id = String(ev["tool_use_id"] ?? ev["mcp_tool_use_id"] ?? "");
          const nome = abertas.get(id) ?? "ferramenta";
          abertas.delete(id);
          let resumo = ev["is_error"] === true ? "erro" : "ok";
          // O Atlas (services/agente atrás do MCP) grava o próprio uso em llm_usage, na conversa "Atlas: …" dele; aqui só
          // o resumo para a linha do tempo, com o custo que ele devolve (gravar de novo contaria duas vezes).
          if (ev.type === "agent.mcp_tool_result") {
            try {
              const saida = JSON.parse(textoDoConteudo(ev["content"])) as SaidaDoAtlas;
              if (ehAtlas(nome)) for (const e of eventosDoAtlas(id, saida, ev["is_error"] === true)) emit(e);
              // a conversa "Atlas: …" ganha o dono desta conversa: o custo do Atlas entra no teto por usuário (painel-api)
              const conversa = saida.atlas?.conversa;
              if (typeof conversa === "string" && conversa) {
                await painel
                  .escrever(`threads/${encodeURIComponent(conversa)}/dono`, { como_a_conversa: p.threadId }, `dono:${conversa}:${p.threadId}`)
                  .catch((e: unknown) => log.warn("dono_da_conversa_do_atlas_falhou", { conversa, motivo: e instanceof PainelApiError ? e.code : "desconhecido" }));
              }
              const passos = (saida.atlas?.passos ?? []).map((x) => (typeof x === "string" ? x : (x.ferramenta ?? ""))).filter(Boolean);
              const custo = saida.atlas?.custo_usd;
              if (saida.status) resumo = `Atlas: ${saida.status} · ${passos.join(", ") || "sem ferramenta"}${saida.atlas?.segundos ? ` · ${Math.round(saida.atlas.segundos)}s` : ""}${typeof custo === "number" ? ` · US$ ${custo.toFixed(4)}` : ""}`;
            } catch {
              /* resultado que não é JSON do Atlas: fica só ok/erro */
              if (ehAtlas(nome)) emit({ event: "subagent", data: { tool_use_id: id, agent: "atlas", name: NOME_DO_ATLAS, phase: "error", summary: "O Atlas não devolveu um resultado legível." } });
            }
          }
          emit({ event: "tool_result", data: { tool_use_id: id, name: nome, ok: ev["is_error"] !== true, summary: resumo } });
          break;
        }
        case "session.thread_created": {
          // conselheiro Opus (fio `anthropic.advisor`) ou outro agente do time (o Edwin no time do VEGA)
          const quem = String(ev["agent_name"] ?? ev["thread_name"] ?? ev["name"] ?? "");
          const conselheiro = quem.includes("advisor") || String(ev["thread_name"] ?? "").includes("advisor");
          const id = ev.id ?? `fio-${fios.size}`;
          const nome = conselheiro ? "conselheiro_opus" : `agente_${quem.toLowerCase().replace(/[^a-z0-9]+/g, "_") || "do_time"}`;
          abertas.set(id, nome);
          if (typeof ev["session_thread_id"] === "string") {
            fios.set(ev["session_thread_id"], id);
            quemDoFio.set(ev["session_thread_id"], conselheiro ? "advisor" : quem);
          }
          voltas++;
          emit({ event: "tool_call", data: { tool_use_id: id, name: nome, class: "read", summary: conselheiro ? `${agente.nome} consultou o conselheiro (Opus 5.5)` : `${agente.nome} chamou ${quem || "um agente do time"}` } });
          break;
        }
        case "session.thread_status_running": {
          const fio = String(ev["session_thread_id"] ?? "");
          if (!fioPrincipal) fioPrincipal = fio;
          else if (fio && fio !== fioPrincipal) fiosAtivos.add(fio);
          break;
        }
        case "session.thread_status_idle":
        case "session.thread_status_terminated": {
          const fio = String(ev["session_thread_id"] ?? "");
          fiosAtivos.delete(fio);
          const id = fios.get(fio);
          if (id && abertas.has(id)) {
            const nome = abertas.get(id) ?? "agente";
            abertas.delete(id);
            emit({ event: "tool_result", data: { tool_use_id: id, name: nome, ok: ev.type !== "session.thread_status_terminated", summary: "terminou" } });
          }
          break;
        }
        case "agent.thread_message_received": {
          for (const [id, nome] of abertas) {
            if (nome !== "conselheiro_opus") continue;
            abertas.delete(id);
            emit({ event: "tool_result", data: { tool_use_id: id, name: nome, ok: true, summary: "conselho recebido (o texto fica só com o agente)" } });
          }
          break;
        }
        case "span.model_request_end": {
          const u = (ev["model_usage"] ?? {}) as Anthropic.Usage;
          const uso = normalizarUso(u);
          // chamada de um agente do time (Distilla, Spider, Edwin, conselheiro) sai com o modelo e o nome dele
          const doTime = quemDoTime(quemDoFio.get(String(ev["session_thread_id"] ?? "")), agente);
          await registrar({
            model: doTime.modelo,
            uso,
            custo: custoUsd(doTime.modelo, u, "5m"),
            requestId: ev.id ?? `${sessionId}:${Date.now()}`,
            purpose: doTime.purpose,
            layer: "manager",
          });
          sessao.registradoUsd += custoUsd(doTime.modelo, u, "5m");
          break;
        }
        case "session.usage": {
          ultimoUso = ev["usage"] as typeof ultimoUso;
          break;
        }
        case "session.error": {
          log.warn("sessao_gerenciada_erro", { agente: agente.chave, sessao: sessionId, erro: umaLinha(JSON.stringify(ev["error"] ?? ev), 300) });
          break;
        }
        default:
          break;
      }
      if (ev.type === "session.status_terminated") {
        motivo = "error";
        emit({ event: "error", data: { code: "upstream_failed", message: `A sessão do ${agente.nome} terminou na Claude Platform.` } });
        g.sessoes.esquecer(chave);
        break;
      }
      if (ev.type === "session.status_idle") {
        const tipo = (ev["stop_reason"] as { type?: string } | undefined)?.type;
        if (tipo === "requires_action") continue;
        // outro agente do time ainda trabalhando: a sessão volta a rodar quando ele responder
        if (tipo === "end_turn" && fiosAtivos.size > 0) continue;
        if (tipo === "budget_reached") {
          motivo = "cost_ceiling";
          emit({ event: "error", data: { code: "cost_ceiling", message: `A sessão do ${agente.nome} atingiu o teto dela (orçamento da Claude Platform).` } });
        } else if (tipo && tipo !== "end_turn") {
          motivo = "error";
          emit({ event: "error", data: { code: "upstream_failed", message: `O ${agente.nome} parou: ${tipo}.` } });
        }
        break;
      }
    }
  } catch (e) {
    if (ac.signal.aborted) {
      motivo = "error";
    } else {
      log.error("turno_gerenciado_falhou", { agente: agente.chave, sessao: sessionId, msg: umaLinha(String(e instanceof Error ? e.message : e), 300) });
      emit({ event: "error", data: { code: "upstream_failed", message: `Falha na conversa com o ${agente.nome}. Troque para o Vega no seletor se continuar.` } });
      motivo = "error";
    }
  } finally {
    signal?.removeEventListener("abort", aoAbortar);
  }

  // tempo ativo da sessão e conciliação com o custo de tabela da sessão (o que as chamadas não mostram: conselheiro Opus)
  try {
    const u = ultimoUso ?? ((await g.cliente.beta.sessions.retrieve(sessionId)).usage as unknown as typeof ultimoUso);
    const segundos = u?.active_seconds ?? 0;
    const novos = Math.max(0, segundos - sessao.segundosCobrados);
    if (novos > 0) {
      const custo = novos * USD_POR_SEGUNDO_ATIVO;
      await registrar({
        model: "sessao-gerenciada",
        uso: { input_tokens: 0, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 },
        custo,
        requestId: `${sessionId}:tempo:${Math.round(segundos * 1000)}`,
        purpose: `${agente.chave}:tempo`,
        layer: "manager",
      });
      sessao.segundosCobrados = segundos;
      sessao.registradoUsd += custo;
    }
    const tabela = Number(u?.list_cost?.amount ?? 0) / 100;
    let falta = tabela - sessao.registradoUsd;
    // o fio de um agente do time não manda as chamadas ao fluxo principal: o custo de tabela de cada fio (cumulativo, em
    // centavos) vira a linha daquele agente, e só o resto fica no ajuste (conselheiro, arredondamento)
    if (falta > 0.01 && quemDoFio.size) {
      const porFio = (sessao.porFio ??= {});
      for await (const fio of g.cliente.beta.sessions.threads.list(sessionId)) {
        const quem = quemDoFio.get(fio.id) ?? (fio.agent as { name?: string }).name;
        const doTime = quemDoTime(quem, agente);
        if (!fio.parent_thread_id || doTime.purpose === agente.chave || quem === "advisor") continue;
        const custo = Number(fio.usage?.list_cost?.amount ?? 0) / 100 - (porFio[fio.id] ?? 0);
        if (custo <= 0) continue;
        await registrar({
          model: doTime.modelo,
          uso: { input_tokens: 0, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 },
          custo,
          requestId: `${sessionId}:${fio.id}:${fio.usage?.list_cost?.amount ?? "0"}`,
          purpose: doTime.purpose,
          layer: "manager",
        });
        porFio[fio.id] = (porFio[fio.id] ?? 0) + custo;
        sessao.registradoUsd += custo;
        falta -= custo;
      }
    }
    // o custo de tabela vem arredondado ao centavo: só concilia diferença acima de um centavo
    if (falta > 0.01) {
      await registrar({
        model: "sessao-gerenciada",
        uso: { input_tokens: 0, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 },
        custo: falta,
        requestId: `${sessionId}:ajuste:${u?.list_cost?.amount ?? "0"}`,
        purpose: `${agente.chave}:ajuste`,
        layer: "manager",
      });
      sessao.registradoUsd += falta;
    }
    g.sessoes.gravar(chave, sessao);
  } catch (e) {
    log.warn("uso_da_sessao_indisponivel", { agente: agente.chave, sessao: sessionId, msg: umaLinha(String(e instanceof Error ? e.message : e), 200) });
  }

  log.info("turno_gerenciado", { agente: agente.chave, sessao: sessionId, nova, motivo, voltas, custo_usd: round6(gastoDoTurno) });
  terminar(motivo);
  return { custoUsd: gastoDoTurno };
}
