// T4: laço do agente. Uma mensagem do usuário (ou o resultado de uma confirmação) vira um turno: o manager conversa,
// chama ferramentas (até 12 voltas), e tudo sai como eventos SSE. Ferramenta de confirmação cria uma pending_action,
// emite `confirmation_request` e ENCERRA o turno; a retomada chega como `action_result`.
import type Anthropic from "@anthropic-ai/sdk";
import type { z } from "zod";
import { blocosDeSistema, camadaNoBanco, custoUsd, esforcoDoManager, LAYERS, normalizarUso, ttlDaCamada, type LayerName, type Mode } from "./camadas.ts";
import { comMarcadorDeCache, type RenovadorDeCache } from "./cache.ts";
import { classificarErro, type ClaudePort } from "./claude.ts";
import type { Config } from "./config.ts";
import type { DoneMotivo, Emit, ErroCodigo } from "./events.ts";
import type { Logger } from "./log.ts";
import { PainelApiError, type PainelApi } from "./painel/client.ts";
import { textoDoResultado } from "./resultado.ts";
import { ferramentasParaApi, obterFerramenta } from "./tools/catalog.ts";
import { ErroDeFerramenta, type ResultadoDeCamada, type ToolCtx } from "./tools/tipos.ts";
import { ArmazemDeConversas, type EstadoDaConversa, type ItemDeHistorico, type PendenteDoTurno } from "./threads.ts";
import type { Conhecimento } from "./distilla/base.ts";
import { rodarDistilla } from "./distilla/laco.ts";
import { NOME_DO_DISTILLA } from "./distilla/nomes.ts";
import type { MemoriaPort } from "./memoria.ts";
import { blocoDeOpcoes, blocosDosAnexos, FERRAMENTAS_DO_SERVIDOR, type Anexo, type OpcoesDoTurno } from "./anexos.ts";
import { rodarTurnoGerenciado, type DependenciasGerenciadas } from "./gerenciado/turno.ts";

export type EntradaDeMensagem =
  | { kind: "user_text"; text: string; attachments?: Anexo[] | undefined }
  | { kind: "action_result"; action_id: string; decision: "approved" | "rejected" | "expired" | "failed"; detail?: string | undefined };

export interface PedidoDeTurno {
  threadId: string;
  sessionId: string;
  message: EntradaDeMensagem;
  mode: Mode;
  history?: readonly ItemDeHistorico[] | undefined;
  /** Gasto da conversa segundo o painel (fonte da verdade); o laço usa o maior entre este e o que contou. */
  threadSpentUsd?: number | undefined;
  /** Opções desta mensagem: web, execução de código e esforço (anexos.ts). */
  options?: OpcoesDoTurno | undefined;
}

export interface Dependencias {
  claude: ClaudePort;
  /** Cliente da conta da Distilla, quando ela é outra que a do Vega (duas contas de API). Sem ele, a Distilla usa `claude`. */
  claudeDistilla?: ClaudePort | undefined;
  painelPara(sessionId: string): PainelApi;
  config: Config;
  base: string;
  threads: ArmazemDeConversas;
  log: Logger;
  agora(): Date;
  /** O Distilla (subagente de front-end): BASE dele e índice do repositório. Sem isto, `invocar_distilla` avisa e não roda. */
  distilla?: { base: string; conhecimento: Conhecimento } | undefined;
  /** Mantém a BASE do Vega e a do Distilla em cache enquanto houver uso (só com TTL de 1 h). */
  renovador?: RenovadorDeCache | undefined;
  /** Renovador do cache da conta da Distilla (só com duas contas). */
  renovadorDistilla?: RenovadorDeCache | undefined;
  /** Memória por projeto (painel.memoria): lembrar, memorizar e as execuções do Distilla. */
  memoria?: MemoriaPort | undefined;
  /** Quem roda este laço quando não é o Vega do chat (ex.: "atlas"): vira o começo do `purpose` no llm_usage. */
  rotulo?: string | undefined;
  /** Agentes gerenciados da Claude Platform (VEGA gerenciado, Edwin gerenciado), escolhidos no seletor do chat. */
  gerenciado?: DependenciasGerenciadas | undefined;
}

// Lista de ferramentas calculada uma vez, com as do servidor sempre junto: mesma ordem e mesmos bytes em toda chamada
// de toda conversa (as ferramentas vêm antes do system no prefixo; mudar a lista regravava a BASE inteira).
export const FERRAMENTAS: Anthropic.ToolUnion[] = [...ferramentasParaApi(), ...FERRAMENTAS_DO_SERVIDOR];
const AVISO_PERTO_DO_TETO = 0.8;

/** Conta da API que cobra a camada: a Distilla fica na conta atual; o resto, na conta nova (ou na atual, se não há a nova). */
export function contaDaCamada(camada: LayerName, config: Pick<Config, "anthropicApiKeyVega">): "vega" | "distilla" {
  return camada !== "distilla" && config.anthropicApiKeyVega ? "vega" : "distilla";
}

export class ConversaOcupadaError extends Error {}

type BlocoDeResultado = Anthropic.ToolResultBlockParam;

function resultado(id: string, conteudo: string, erro = false): BlocoDeResultado {
  return erro ? { type: "tool_result", tool_use_id: id, content: conteudo, is_error: true } : { type: "tool_result", tool_use_id: id, content: conteudo };
}

function umaLinha(t: string, n = 300): string {
  const s = t.replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim();
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}

function textoDosBlocos(blocos: readonly Anthropic.ContentBlock[]): string {
  return blocos.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
}

async function textoDoUsuario(painel: PainelApi, texto: string, agora: Date): Promise<string> {
  let estado = "(estado indisponível agora)";
  try {
    const bruto = JSON.stringify(await painel.ler("state"));
    estado = bruto.slice(0, 1500);
  } catch {
    /* segue sem o estado; o modelo é avisado acima */
  }
  const sp = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }).format(agora);
  return `<estado_atual hora_utc="${agora.toISOString()}" hora_sao_paulo="${sp}">\n${estado}\n</estado_atual>\n\n<mensagem_do_usuario>\n${texto}\n</mensagem_do_usuario>`;
}

const ROTULO_DECISAO: Record<string, string> = { approved: "aprovada", rejected: "recusada", expired: "expirou", failed: "falhou" };

/** Traduz a decisão da pessoa em resultado para o modelo. Para `approved`, confere o estado real na painel-api. */
async function resultadoDaDecisao(
  painel: PainelApi,
  pend: PendenteDoTurno,
  msg: Extract<EntradaDeMensagem, { kind: "action_result" }>,
): Promise<BlocoDeResultado> {
  const detalhe = msg.detail ? ` Detalhe do painel (dado): ${umaLinha(msg.detail, 400)}` : "";
  switch (msg.decision) {
    case "approved": {
      let status = "indisponível";
      try {
        status = (await painel.lerPendingAction(pend.actionId)).status;
      } catch {
        /* sem confirmação do painel, não assume aprovação */
      }
      if (status === "approved" || status === "executed") {
        return resultado(pend.toolUseId, `A pessoa APROVOU e o painel registrou a aprovação (estado: ${status}). A ação "${pend.toolName}" foi encaminhada.${detalhe}`);
      }
      if (status === "failed") return resultado(pend.toolUseId, `A pessoa aprovou, mas a execução falhou no painel.${detalhe}`, true);
      return resultado(pend.toolUseId, `Não consegui confirmar a aprovação no painel (estado: ${status}). Nada foi assumido como executado.`, true);
    }
    case "rejected":
      return resultado(pend.toolUseId, `A pessoa RECUSOU a ação "${pend.toolName}". Nada foi executado.${detalhe}`);
    case "expired":
      return resultado(pend.toolUseId, `A confirmação da ação "${pend.toolName}" EXPIROU (30 minutos). Nada foi executado.`);
    case "failed":
      return resultado(pend.toolUseId, `A ação "${pend.toolName}" falhou ao executar.${detalhe}`, true);
  }
}

function blocosEmOrdem(pend: PendenteDoTurno, decisao: BlocoDeResultado): BlocoDeResultado[] {
  const todos = new Map<string, BlocoDeResultado>([[pend.toolUseId, decisao], ...pend.resultados.map((r): [string, BlocoDeResultado] => [r.tool_use_id, r])]);
  return pend.ordem.flatMap((id) => {
    const b = todos.get(id);
    return b ? [b] : [];
  });
}

export async function executarTurno(dep: Dependencias, pedido: PedidoDeTurno, emit: Emit, signal?: AbortSignal): Promise<void> {
  const estado: EstadoDaConversa = dep.threads.obter(pedido.threadId) ?? dep.threads.criar(pedido.threadId, pedido.history);
  if (estado.ocupado) throw new ConversaOcupadaError(pedido.threadId);
  estado.ocupado = true;
  try {
    const escolhido = pedido.options?.agente;
    if (escolhido && escolhido !== "vega") await rodarGerenciado(dep, pedido, estado, escolhido, emit, signal);
    else await rodar(dep, pedido, estado, emit, signal);
  } finally {
    estado.ocupado = false;
    dep.threads.tocar(estado);
  }
}

/** Turno com um agente gerenciado (seletor do chat). O Vega de sempre continua como está para quem não escolheu. */
async function rodarGerenciado(dep: Dependencias, pedido: PedidoDeTurno, estado: EstadoDaConversa, escolhido: string, emit: Emit, signal?: AbortSignal): Promise<void> {
  const fim = (code: ErroCodigo, message: string): void => {
    emit({ event: "error", data: { code, message } });
    emit({ event: "done", data: { stop_reason: "error", turn_cost_usd: 0, thread_spent_usd: round6(estado.gastoUsd), tool_rounds: 0 } });
  };
  const g = dep.gerenciado;
  if (!g) return fim("upstream_auth", "Os agentes gerenciados precisam da conta do Vega (ANTHROPIC_API_KEY_VEGA) neste servidor. Troque para o Vega no seletor.");
  const agente = g.agentes.get(escolhido);
  if (!agente) return fim("validation_failed", `O agente ${({ "edwin-gerenciado": "Edwin gerenciado", "spider-gerenciado": "Spider gerenciado", "distilla-gerenciada": "Distilla gerenciada" } as Record<string, string>)[escolhido] ?? escolhido} ainda não está pronto na Claude Platform. Troque para o Vega no seletor.`);
  if (pedido.message.kind !== "user_text") return fim("validation_failed", "Agente gerenciado não usa confirmação do painel; responda com uma mensagem nova.");
  estado.gastoUsd = Math.max(estado.gastoUsd, pedido.threadSpentUsd ?? 0);
  const r = await rodarTurnoGerenciado(
    g,
    dep.painelPara(pedido.sessionId),
    dep.log,
    {
      threadId: pedido.threadId,
      agente,
      texto: pedido.message.text,
      mode: pedido.mode,
      attachments: pedido.message.attachments,
      history: pedido.history,
      gastoUsd: estado.gastoUsd,
      tetoUsd: dep.config.costCeilingUsd,
    },
    emit,
    signal,
  );
  estado.gastoUsd += r.custoUsd;
}

async function rodar(dep: Dependencias, pedido: PedidoDeTurno, estado: EstadoDaConversa, emit: Emit, signal?: AbortSignal): Promise<void> {
  const { config, log } = dep;
  const painel = dep.painelPara(pedido.sessionId);
  const teto = config.costCeilingUsd;
  estado.gastoUsd = Math.max(estado.gastoUsd, pedido.threadSpentUsd ?? 0);

  let gastoDoTurno = 0;
  let voltas = 0;
  let limiteAtingido = false;
  let pendenteLocal: PendenteDoTurno | null = estado.pendente;
  const trabalho: Anthropic.MessageParam[] = estado.mensagens.slice();

  const confirmar = (): void => {
    estado.mensagens = trabalho.slice();
    estado.pendente = pendenteLocal;
  };
  const terminar = (motivo: DoneMotivo): void => {
    emit({ event: "done", data: { stop_reason: motivo, turn_cost_usd: round6(gastoDoTurno), thread_spent_usd: round6(estado.gastoUsd), tool_rounds: voltas } });
  };
  const falhar = (code: ErroCodigo, message: string, motivo: DoneMotivo = "error"): void => {
    emit({ event: "error", data: { code, message } });
    terminar(motivo);
  };

  const nomesDasFerramentas = (m: Anthropic.Message): string[] =>
    m.content.flatMap((b) => (b.type === "tool_use" || b.type === "server_tool_use" ? [b.name] : []));

  const registrarCusto = async (camada: LayerName, msg: Anthropic.Message, delegada: boolean): Promise<number> => {
    const spec = LAYERS[camada];
    const noBanco = camadaNoBanco(camada);
    const custo = custoUsd(spec.model, msg.usage, config.cacheTtl);
    estado.gastoUsd += custo;
    gastoDoTurno += custo;
    const uso = normalizarUso(msg.usage);
    emit({
      event: "usage",
      data: {
        layer: noBanco,
        model: spec.model,
        ...uso,
        cost_usd: round6(custo),
        thread_spent_usd: round6(estado.gastoUsd),
        ceiling_usd: teto,
        ...(estado.gastoUsd >= AVISO_PERTO_DO_TETO * teto ? { warn: "near_ceiling" as const } : {}),
      },
    });
    const total = uso.input_tokens + uso.cache_creation_input_tokens + uso.cache_read_input_tokens;
    log.info("chamada_ao_modelo", {
      camada,
      modelo: spec.model,
      delegada,
      ...uso,
      cache_lido_pct: total ? Math.round((uso.cache_read_input_tokens / total) * 100) : 0,
      custo_usd: round6(custo),
    });
    try {
      await painel.registrarUso({
        thread_id: pedido.threadId,
        layer: noBanco,
        model: spec.model,
        ...uso,
        cost_usd: round6(custo),
        tool_names: nomesDasFerramentas(msg),
        request_id: msg.id,
        purpose: camada === "distilla" || camada === "estrategista" ? camada : `${dep.rotulo ? `${dep.rotulo}:` : ""}${delegada ? "delegation" : "chat"}`,
        conta: contaDaCamada(camada, config),
      });
    } catch (e) {
      log.warn("falha_ao_registrar_uso", { motivo: e instanceof PainelApiError ? e.code : "desconhecido" });
    }
    return custo;
  };

  const delegar: ToolCtx["delegar"] = async (camada, mensagem, schema?: z.ZodType): Promise<ResultadoDeCamada> => {
    if (estado.gastoUsd >= teto) throw new ErroDeFerramenta("O teto de custo da conversa foi atingido; não deleguei o pedido.");
    const spec = LAYERS[camada];
    emit({ event: "layer", data: { layer: camadaNoBanco(camada), model: spec.model, effort: spec.effort, delegated: true } });
    const params: Anthropic.MessageCreateParamsNonStreaming = {
      model: spec.model,
      max_tokens: spec.maxTokens,
      system: blocosDeSistema(dep.base, camada, ttlDaCamada(camada, config.cacheTtl)),
      messages: [{ role: "user", content: mensagem }],
      output_config: { effort: spec.effort },
    };
    try {
      const r = await dep.claude.complete(params, schema, signal);
      await registrarCusto(camada, r.message, true);
      if (r.message.stop_reason === "refusal") throw new ErroDeFerramenta("A camada delegada recusou responder (filtro de segurança do provedor).");
      return { texto: textoDosBlocos(r.message.content), parsed: r.parsed };
    } catch (e) {
      if (e instanceof ErroDeFerramenta) throw e;
      throw new ErroDeFerramenta(`A camada ${camada} falhou: ${classificarErro(e).message}`);
    }
  };

  let precisaCodigo = false;
  // ---------- 1. mensagem de entrada -> bloco de usuário ----------
  const msg = pedido.message;
  let conteudo: Anthropic.ContentBlockParam[];
  if (msg.kind === "action_result" && pendenteLocal && pendenteLocal.actionId === msg.action_id) {
    const decisao = await resultadoDaDecisao(painel, pendenteLocal, msg);
    conteudo = blocosEmOrdem(pendenteLocal, decisao);
    pendenteLocal = null;
  } else if (msg.kind === "action_result") {
    // Decisão tardia de uma ação que o laço já não aguarda: vira aviso em texto, sem mexer no pedido pendente atual.
    conteudo = [
      {
        type: "text",
        text: `<atualizacao_do_painel>A ação ${msg.action_id} foi ${ROTULO_DECISAO[msg.decision] ?? msg.decision}.${msg.detail ? ` Detalhe (dado): ${umaLinha(msg.detail, 400)}` : ""}</atualizacao_do_painel>`,
      },
    ];
  } else {
    const texto = await textoDoUsuario(painel, msg.text, dep.agora());
    if (pendenteLocal) {
      // A pessoa seguiu a conversa sem decidir: fecha o tool_use pendente sem executar nada e mantém o pedido no painel.
      const pend = pendenteLocal;
      const aberto = resultado(pend.toolUseId, `A pessoa ainda não decidiu sobre a ação "${pend.toolName}" e seguiu a conversa. Nada foi executado; o pedido continua aberto no painel.`);
      conteudo = [...blocosEmOrdem(pend, aberto), { type: "text", text: texto }];
      pendenteLocal = null;
    } else {
      conteudo = [{ type: "text", text: texto }];
    }
    // anexos antes do texto (imagem e documento primeiro, como a API recomenda)
    if (msg.attachments?.length) {
      const arquivos = dep.claude.enviarArquivo ? { enviarArquivo: dep.claude.enviarArquivo.bind(dep.claude) } : undefined;
      const r = await blocosDosAnexos(msg.attachments, arquivos);
      conteudo = [...r.blocos, ...conteudo];
      precisaCodigo = r.precisaCodigo;
    }
  }
  const opcoes: OpcoesDoTurno = { web: !!pedido.options?.web, codigo: !!pedido.options?.codigo, esforco: pedido.options?.esforco };
  // As ferramentas são sempre as mesmas (FERRAMENTAS); o que a pessoa ligou vai em texto, depois da BASE.
  if (msg.kind === "user_text") conteudo = [...conteudo, { type: "text", text: blocoDeOpcoes(opcoes, precisaCodigo) }];
  trabalho.push({ role: "user", content: conteudo });

  // ---------- 2. laço do manager ----------
  const manager = LAYERS.manager;
  const esforco = opcoes.esforco ?? esforcoDoManager(pedido.mode);
  let semFerramentas = false;

  for (;;) {
    if (signal?.aborted) return;
    if (estado.gastoUsd >= teto) {
      falhar(
        "cost_ceiling",
        `Esta conversa chegou ao teto de custo de US$ ${teto.toFixed(2)}. Abra uma nova conversa ou peça ao administrador para subir o teto.`,
        "cost_ceiling",
      );
      return;
    }

    emit({ event: "layer", data: { layer: "manager", model: manager.model, effort: esforco, delegated: false } });
    const params: Anthropic.MessageStreamParams = {
      model: manager.model,
      max_tokens: manager.maxTokens,
      system: blocosDeSistema(dep.base, "manager", config.cacheTtl),
      tools: FERRAMENTAS,
      ...(semFerramentas ? { tool_choice: { type: "none" as const } } : {}),
      messages: comMarcadorDeCache(trabalho, config.cacheTtl),
      output_config: { effort: esforco },
    };

    let resposta: Anthropic.Message;
    try {
      resposta = await dep.claude.stream(params, { onText: (t) => emit({ event: "text_delta", data: { text: t } }) }, signal);
    } catch (e) {
      if (signal?.aborted) return;
      const c = classificarErro(e);
      log.error("falha_na_chamada_ao_modelo", { code: c.code, nome: e instanceof Error ? e.name : "desconhecido" });
      falhar(c.code, c.message);
      return;
    }
    await registrarCusto("manager", resposta, false);
    // o mesmo prefixo da chamada: a lista de ferramentas é uma só, então há uma só entrada de cache do Vega
    dep.renovador?.usar("vega-manager", { model: manager.model, system: params.system as Anthropic.TextBlockParam[], tools: FERRAMENTAS });

    trabalho.push({ role: "assistant", content: resposta.content });
    const usos = resposta.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");

    if (resposta.stop_reason === "refusal") {
      trabalho.pop();
      falhar("refusal", "O provedor de IA recusou responder a esta solicitação (filtro de segurança). Reformule o pedido.", "refusal");
      return;
    }
    if (resposta.stop_reason === "max_tokens") {
      if (usos.length > 0) {
        trabalho.pop(); // entrada de ferramenta possivelmente cortada: nunca executa
        falhar("max_tokens", "A resposta foi cortada pelo limite de tamanho no meio de uma chamada de ferramenta. Peça de novo, em partes menores.", "max_tokens");
        return;
      }
      confirmar();
      emit({ event: "error", data: { code: "max_tokens", message: "A resposta foi cortada pelo limite de tamanho. Peça para continuar." } });
      terminar("max_tokens");
      return;
    }
    if (resposta.stop_reason !== "tool_use" && resposta.stop_reason !== "pause_turn") {
      confirmar();
      terminar(limiteAtingido ? "tool_limit" : "end_turn");
      return;
    }
    if (resposta.stop_reason === "pause_turn" || usos.length === 0) {
      if (++voltas > config.maxToolRounds) {
        confirmar();
        terminar("tool_limit");
        return;
      }
      continue;
    }

    // ---------- 3. ferramentas ----------
    if (semFerramentas) {
      // Mesmo sem permissão o modelo pediu ferramenta: descarta e encerra.
      trabalho.pop();
      limiteAtingido = true;
      terminar("tool_limit");
      return;
    }
    if (voltas >= config.maxToolRounds) {
      limiteAtingido = true;
      semFerramentas = true;
      trabalho.push({
        role: "user",
        content: usos.map((u) =>
          resultado(u.id, `Limite de ${config.maxToolRounds} voltas de ferramenta atingido; esta chamada NÃO foi executada. Resuma o que já tem e pergunte à pessoa como seguir.`, true),
        ),
      });
      continue;
    }
    voltas++;

    const blocos: BlocoDeResultado[] = [];
    let aguardando: PendenteDoTurno | null = null;

    for (const uso of usos) {
      const def = obterFerramenta(uso.name);
      if (!def) {
        blocos.push(resultado(uso.id, `Ferramenta desconhecida: ${uso.name}. Use só as ferramentas listadas.`, true));
        emit({ event: "tool_result", data: { tool_use_id: uso.id, name: uso.name, ok: false, summary: "ferramenta desconhecida" } });
        continue;
      }
      const parsed = def.schema.safeParse(uso.input);
      if (!parsed.success) {
        const erros = parsed.error.issues.map((i) => `${i.path.join(".") || "(raiz)"}: ${i.message}`).join("; ");
        emit({ event: "tool_call", data: { tool_use_id: uso.id, name: def.name, class: def.class, summary: `${def.name}: argumentos inválidos` } });
        blocos.push(resultado(uso.id, `Argumentos inválidos para ${def.name}: ${erros}. Corrija e chame de novo.`, true));
        emit({ event: "tool_result", data: { tool_use_id: uso.id, name: def.name, ok: false, summary: "argumentos inválidos" } });
        continue;
      }
      emit({ event: "tool_call", data: { tool_use_id: uso.id, name: def.name, class: def.class, summary: def.descrever(parsed.data) } });

      if (def.class === "confirm") {
        if (aguardando) {
          blocos.push(resultado(uso.id, "Só uma ação com confirmação por vez. Peça de novo depois que a pessoa decidir a anterior.", true));
          emit({ event: "tool_result", data: { tool_use_id: uso.id, name: def.name, ok: false, summary: "uma confirmação por vez" } });
          continue;
        }
        const resumo = umaLinha((parsed.data as { summary: string }).summary);
        try {
          const criada = await painel.criarPendingAction({
            thread_id: pedido.threadId,
            tool: def.name,
            args: parsed.data,
            summary: resumo,
            idempotency_key: `${pedido.threadId}:${uso.id}`,
          });
          if (criada.auto_approved && (criada.status === "executed" || criada.status === "failed")) {
            // Piloto automático: a API já executou (ou tentou). O turno continua com o resultado, sem botão.
            const executou = criada.status === "executed";
            const detalhe = umaLinha(JSON.stringify(criada.result ?? {}), 1500);
            blocos.push(
              resultado(
                uso.id,
                executou ? `Ação executada automaticamente (piloto automático). Resultado: ${detalhe}` : `A ação foi tentada automaticamente e falhou: ${detalhe}`,
                !executou,
              ),
            );
            emit({ event: "tool_result", data: { tool_use_id: uso.id, name: def.name, ok: executou, summary: executou ? "executada automaticamente" : "falhou no piloto automático" } });
            continue;
          }
          aguardando = { toolUseId: uso.id, actionId: criada.id, toolName: def.name, ordem: usos.map((u) => u.id), resultados: [] };
          emit({ event: "confirmation_request", data: { action_id: criada.id, tool: def.name, summary: resumo, expires_at: criada.expires_at } });
          emit({ event: "tool_result", data: { tool_use_id: uso.id, name: def.name, ok: true, summary: "aguardando confirmação da pessoa" } });
        } catch (e) {
          const m = e instanceof PainelApiError ? `A painel-api recusou o pedido (${e.code}): ${umaLinha(e.message, 200)}` : "Não consegui criar o pedido de confirmação.";
          blocos.push(resultado(uso.id, m, true));
          emit({ event: "tool_result", data: { tool_use_id: uso.id, name: def.name, ok: false, summary: "falha ao criar o pedido de confirmação" } });
        }
        continue;
      }

      // read ou internal_write
      try {
        const ctx: ToolCtx = { painel, threadId: pedido.threadId, toolUseId: uso.id, config, delegar, memoria: dep.memoria };
        const distilla = dep.distilla;
        if (distilla) {
          const idDoUso = uso.id;
          ctx.invocarDistilla = (p) =>
            rodarDistilla(
              {
                claude: dep.claudeDistilla ?? dep.claude,
                base: distilla.base,
                conhecimento: distilla.conhecimento,
                cacheTtl: config.cacheTtl,
                log,
                ctx,
                signal,
                podeGastar: () => estado.gastoUsd < teto,
                registrarCusto: (m) => registrarCusto("distilla", m, true),
                renovador: dep.renovadorDistilla ?? dep.renovador,
                emitir: (ev) => emit({ event: "subagent", data: { tool_use_id: idDoUso, agent: "distilla", name: NOME_DO_DISTILLA, ...ev } }),
              },
              p,
            );
        }
        const saida = await def.executar!(ctx, parsed.data);
        const bruto = typeof saida.data === "string" ? saida.data : JSON.stringify(saida.data);
        blocos.push(resultado(uso.id, textoDoResultado(bruto)));
        emit({ event: "tool_result", data: { tool_use_id: uso.id, name: def.name, ok: true, summary: saida.resumo } });
      } catch (e) {
        const m =
          e instanceof ErroDeFerramenta
            ? e.message
            : e instanceof PainelApiError
              ? `A painel-api recusou a chamada (${e.code}): ${umaLinha(e.message, 200)}`
              : "A ferramenta falhou por um erro interno.";
        // Com o motivo da API (código, status, mensagem curta e request_id) para dar para diagnosticar pelo log.
        log.warn("ferramenta_falhou", {
          ferramenta: def.name,
          tipo: e instanceof Error ? e.name : "desconhecido",
          ...(e instanceof PainelApiError
            ? { status: e.status, codigo: e.code, motivo: umaLinha(e.message, 200), request_id: e.requestId }
            : {}),
        });
        blocos.push(resultado(uso.id, m, true));
        emit({ event: "tool_result", data: { tool_use_id: uso.id, name: def.name, ok: false, summary: umaLinha(m, 160) } });
      }
    }

    if (aguardando) {
      aguardando.resultados = blocos;
      pendenteLocal = aguardando;
      confirmar();
      terminar("awaiting_confirmation");
      return;
    }
    trabalho.push({ role: "user", content: blocos });
    confirmar();
  }
}

function round6(n: number): number {
  return Math.round(n * 1e6) / 1e6;
}
