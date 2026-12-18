// Eventos SSE do chat (contrato 06 e docs/integracoes/agente.md §5) e o estado de um turno do agente.
// Tudo aqui é função pura: o hook do chat só liga isto à tela. Nomes dos eventos vêm de services/agente/src/events.ts
// mais o evento `action`, que a painel-api manda antes da continuação quando o usuário clica em aprovar/recusar.
import type {
  AgentLayer,
  AgentTarget,
  AgentToolClass,
  Atividade,
  ConfirmationRequest,
  ConfirmationStatus,
  Roteamento,
  SubagenteExecucao,
  ToolCallItem,
  UsageMetrics,
} from '../types';
import type { EventoSse } from './sse';

export const EXPIRA_EM_MS = 30 * 60 * 1000;

export type EventoChat =
  | { tipo: 'layer'; layer: AgentLayer; model: string; effort: string; delegated: boolean }
  | { tipo: 'texto'; texto: string }
  | { tipo: 'tool_call'; toolUseId: string; name: string; classe: AgentToolClass; summary: string }
  | { tipo: 'tool_result'; toolUseId: string; name: string; ok: boolean; summary: string; flagged: boolean }
  | { tipo: 'confirmacao'; actionId: string; tool: string; summary: string; expiresAt: string | null }
  | { tipo: 'uso'; uso: UsageMetrics }
  | { tipo: 'fim'; stopReason: string; turnCostUsd: number; threadSpentUsd: number; toolRounds: number }
  | { tipo: 'erro'; code: string; message: string }
  | { tipo: 'acao'; actionId: string; status: string; tool: string; result: Record<string, unknown>; erro?: { code: string; message: string } }
  | {
      tipo: 'subagente';
      toolUseId: string;
      agent: SubagenteExecucao['agent'];
      name: string;
      phase: 'start' | 'round_start' | 'tool' | 'text' | 'round_done' | 'done' | 'error';
      mode?: SubagenteExecucao['mode'];
      round?: number;
      totalRounds?: number;
      summary?: string;
      text?: string;
      ok?: boolean;
    };

const FASES = ['start', 'round_start', 'tool', 'text', 'round_done', 'done', 'error'] as const;
const MODOS = ['plano', 'polimento', 'consulta'] as const;
/** Subagentes com cartão no chat e o nome padrão de cada um. */
export const SUBAGENTES = { distilla: 'Distilla', atlas: 'Atlas' } as const;
const ehSubagente = (v: unknown): v is SubagenteExecucao['agent'] => typeof v === 'string' && v in SUBAGENTES;
/** Quanto do texto corrido do subagente fica na tela (o fim; o resto já virou resumo da rodada). */
export const TEXTO_DO_SUBAGENTE_MAX = 900;

type Obj = Record<string, unknown>;
const eObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, padrao = ''): string => (typeof v === 'string' ? v : padrao);
const num = (v: unknown, padrao = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : padrao);

const CAMADAS: AgentLayer[] = ['scout', 'worker', 'manager'];
const CLASSES: AgentToolClass[] = ['read', 'internal_write', 'confirm'];

/** Converte um evento SSE cru no evento tipado. Evento desconhecido ou JSON inválido -> null (é ignorado). */
export function interpretarEvento(ev: EventoSse): EventoChat | null {
  let d: unknown;
  try {
    d = JSON.parse(ev.data);
  } catch {
    return null;
  }
  if (!eObj(d)) return null;

  switch (ev.event) {
    case 'layer': {
      const layer = str(d.layer) as AgentLayer;
      if (!CAMADAS.includes(layer)) return null;
      return { tipo: 'layer', layer, model: str(d.model), effort: str(d.effort), delegated: d.delegated === true };
    }
    case 'text_delta':
      return typeof d.text === 'string' ? { tipo: 'texto', texto: d.text } : null;
    case 'tool_call': {
      const classe = str(d.class) as AgentToolClass;
      return {
        tipo: 'tool_call',
        toolUseId: str(d.tool_use_id),
        name: str(d.name, 'ferramenta'),
        classe: CLASSES.includes(classe) ? classe : 'read',
        summary: str(d.summary),
      };
    }
    case 'tool_result':
      return {
        tipo: 'tool_result',
        toolUseId: str(d.tool_use_id),
        name: str(d.name),
        ok: d.ok !== false,
        summary: str(d.summary),
        flagged: d.flagged === true,
      };
    case 'confirmation_request': {
      const actionId = str(d.action_id);
      if (!actionId) return null;
      return {
        tipo: 'confirmacao',
        actionId,
        tool: str(d.tool),
        summary: str(d.summary),
        expiresAt: typeof d.expires_at === 'string' ? d.expires_at : null,
      };
    }
    case 'usage': {
      const layer = str(d.layer, 'manager') as AgentLayer;
      return {
        tipo: 'uso',
        uso: {
          layer: CAMADAS.includes(layer) ? layer : 'manager',
          model: str(d.model),
          inputTokens: num(d.input_tokens),
          outputTokens: num(d.output_tokens),
          cacheCreationInputTokens: num(d.cache_creation_input_tokens),
          cacheReadInputTokens: num(d.cache_read_input_tokens),
          costUsd: num(d.cost_usd),
          threadSpentUsd: num(d.thread_spent_usd),
          ceilingUsd: num(d.ceiling_usd),
          ...(d.warn === 'near_ceiling' ? { warn: 'near_ceiling' as const } : {}),
        },
      };
    }
    case 'done':
      return {
        tipo: 'fim',
        stopReason: str(d.stop_reason, 'end_turn'),
        turnCostUsd: num(d.turn_cost_usd),
        threadSpentUsd: num(d.thread_spent_usd),
        toolRounds: num(d.tool_rounds),
      };
    case 'error':
      return { tipo: 'erro', code: str(d.code, 'internal'), message: str(d.message, 'O agente informou um erro.') };
    case 'subagent': {
      const phase = str(d.phase) as (typeof FASES)[number];
      const toolUseId = str(d.tool_use_id);
      if (!toolUseId || !FASES.includes(phase) || !ehSubagente(d.agent)) return null;
      const mode = str(d.mode) as (typeof MODOS)[number];
      return {
        tipo: 'subagente',
        toolUseId,
        agent: d.agent,
        name: str(d.name, SUBAGENTES[d.agent]),
        phase,
        ...(MODOS.includes(mode) ? { mode } : {}),
        ...(typeof d.round === 'number' ? { round: d.round } : {}),
        ...(typeof d.total_rounds === 'number' ? { totalRounds: d.total_rounds } : {}),
        ...(typeof d.summary === 'string' ? { summary: d.summary } : {}),
        ...(typeof d.text === 'string' ? { text: d.text } : {}),
        ...(typeof d.ok === 'boolean' ? { ok: d.ok } : {}),
      };
    }
    case 'action': {
      const erro = eObj(d.error) ? { code: str(d.error.code, 'internal'), message: str(d.error.message) } : undefined;
      return {
        tipo: 'acao',
        actionId: str(d.action_id) || str(d.id),
        status: str(d.status),
        tool: str(d.tool),
        result: eObj(d.result) ? d.result : {},
        ...(erro ? { erro } : {}),
      };
    }
    default:
      return null;
  }
}

// ---------------------------------------------------------------- estado do turno
export interface Turno {
  texto: string;
  /** Camada que está pensando agora (camada delegada ou manager). */
  layer: AgentLayer;
  model: string;
  effort: string;
  delegated: boolean;
  /** Camada que escreveu o texto (a do último `layer` não delegado). */
  layerDoTexto: AgentLayer;
  tools: ToolCallItem[];
  /** Subagentes chamados neste turno (o Distilla, o Atlas), na ordem em que começaram. */
  subagentes: SubagenteExecucao[];
  confirmacao?: ConfirmationRequest;
  uso?: UsageMetrics;
  roteamento: Roteamento;
  fim?: { stopReason: string; turnCostUsd: number; threadSpentUsd: number; toolRounds: number };
  erro?: { code: string; message: string };
  /** Resultado do clique (só em turnos de aprovar/recusar). */
  acao?: Extract<EventoChat, { tipo: 'acao' }>;
}

export const ATIVIDADE_VAZIA: Atividade = {
  layer: 'manager',
  model: '',
  effort: '',
  delegated: false,
  pensando: false,
  tools: [],
  roteamento: { ativo: null, ultimo: null, despachando: false },
};

export function novoTurno(inicial?: { roteamento?: Roteamento }): Turno {
  return {
    texto: '',
    layer: 'manager',
    model: '',
    effort: '',
    delegated: false,
    layerDoTexto: 'manager',
    tools: [],
    subagentes: [],
    roteamento: inicial?.roteamento ?? { ativo: null, ultimo: null, despachando: false },
  };
}

/** Aplica um evento `subagent` ao cartão do subagente (cria no `start` ou no primeiro evento que chegar). */
export function reduzirSubagente(lista: SubagenteExecucao[], ev: Extract<EventoChat, { tipo: 'subagente' }>): SubagenteExecucao[] {
  const atual: SubagenteExecucao = lista.find((s) => s.toolUseId === ev.toolUseId) ?? {
    toolUseId: ev.toolUseId,
    agent: ev.agent,
    name: ev.name,
    rounds: [],
    texto: '',
    status: 'running',
  };
  let s: SubagenteExecucao = { ...atual };
  switch (ev.phase) {
    case 'start':
      s = {
        ...s,
        ...(ev.mode ? { mode: ev.mode } : {}),
        ...(ev.totalRounds ? { totalRounds: ev.totalRounds } : {}),
        ...(ev.summary ? { mission: ev.summary } : {}),
      };
      break;
    case 'round_start':
      if (ev.round !== undefined && !s.rounds.some((r) => r.round === ev.round)) {
        s = { ...s, rounds: [...s.rounds, { round: ev.round, ...(ev.summary ? { lens: ev.summary } : {}) }], passo: ev.summary, texto: '' };
      }
      break;
    case 'tool':
      if (ev.summary) s = { ...s, passo: ev.summary };
      break;
    case 'text': {
      const t = s.texto + (ev.text ?? '');
      s = { ...s, texto: t.length > TEXTO_DO_SUBAGENTE_MAX ? t.slice(t.length - TEXTO_DO_SUBAGENTE_MAX) : t };
      break;
    }
    case 'round_done':
      s = {
        ...s,
        rounds: s.rounds.map((r) => (r.round === ev.round ? { ...r, ...(ev.summary ? { summary: ev.summary } : {}), ok: ev.ok !== false } : r)),
      };
      break;
    case 'done': {
      const { passo: _p, ...resto } = s;
      s = { ...resto, status: ev.ok === false ? 'partial' : 'done', ...(ev.summary ? { summary: ev.summary } : {}), texto: '' };
      break;
    }
    case 'error': {
      const { passo: _p, ...resto } = s;
      s = { ...resto, status: 'failed', ...(ev.summary ? { summary: ev.summary } : {}) };
      break;
    }
  }
  return lista.some((x) => x.toolUseId === ev.toolUseId) ? lista.map((x) => (x.toolUseId === ev.toolUseId ? s : x)) : [...lista, s];
}

/** Para onde a ferramenta de confirmação leva o trabalho (grafo de roteamento). */
export function alvoDeFerramenta(nome: string): AgentTarget | null {
  switch (nome) {
    case 'iniciar_job_colab':
      return 'colab';
    case 'delegar_cursor':
      return 'cursor';
    case 'despachar_packet':
    case 'enviar_comando_agente':
    case 'trocar_conta':
      return 'grok';
    default:
      return null;
  }
}

const ALVO_POR_TOOL_DO_COMANDO: Record<string, AgentTarget> = {
  claude_code: 'claude_code',
  antigravity: 'antigravity',
  cursor_cloud: 'cursor',
  colab: 'colab',
};

export function statusDaConfirmacao(statusDaApi: string): ConfirmationStatus {
  switch (statusDaApi) {
    case 'executed':
    case 'approved':
      return 'approved';
    case 'rejected':
      return 'rejected';
    case 'expired':
      return 'expired';
    case 'failed':
      return 'failed';
    default:
      return 'pending';
  }
}

/** Frase curta do que o painel fez ao aprovar (vem do resultado gravado pela API). */
export function detalheDaAcao(ev: Extract<EventoChat, { tipo: 'acao' }>): string | undefined {
  if (ev.erro?.message) return ev.erro.message;
  const r = ev.result;
  const alvo = eObj(r.target) ? r.target : undefined;
  if (typeof r.kind === 'string' && alvo && typeof alvo.agent === 'string') {
    return `Comando ${r.kind} criado para ${alvo.agent}.`;
  }
  if (typeof r.task_status === 'string') return 'Tarefa cancelada.';
  if (typeof r.project_status === 'string') return `Projeto ${str(r.project)} arquivado.`;
  return undefined;
}

export function reduzirTurno(t: Turno, ev: EventoChat): Turno {
  switch (ev.tipo) {
    case 'layer':
      return {
        ...t,
        layer: ev.layer,
        model: ev.model,
        effort: ev.effort,
        delegated: ev.delegated,
        layerDoTexto: ev.delegated ? t.layerDoTexto : ev.layer,
      };
    case 'texto':
      return { ...t, texto: t.texto + ev.texto, layer: t.delegated ? 'manager' : t.layer, delegated: false };
    case 'tool_call': {
      const item: ToolCallItem = {
        toolUseId: ev.toolUseId,
        name: ev.name,
        toolClass: ev.classe,
        summary: ev.summary,
        status: 'running',
        startedAt: Date.now(),
      };
      const alvo = ev.classe === 'confirm' ? alvoDeFerramenta(ev.name) : null;
      return {
        ...t,
        tools: [...t.tools.filter((x) => x.toolUseId !== ev.toolUseId), item],
        roteamento: alvo ? { ativo: alvo, ultimo: alvo, despachando: true } : t.roteamento,
      };
    }
    case 'tool_result': {
      const existe = t.tools.some((x) => x.toolUseId === ev.toolUseId);
      const status: ToolCallItem['status'] = !ev.ok ? 'failed' : ev.flagged ? 'flagged' : 'completed';
      const tools = existe
        ? t.tools.map((x) =>
            x.toolUseId === ev.toolUseId
              ? { ...x, status, resultSummary: ev.summary, durationMs: Date.now() - x.startedAt, flagged: ev.flagged }
              : x,
          )
        : [
            ...t.tools,
            {
              toolUseId: ev.toolUseId,
              name: ev.name,
              toolClass: 'read' as const,
              summary: ev.summary,
              status,
              resultSummary: ev.summary,
              startedAt: Date.now(),
              flagged: ev.flagged,
            },
          ];
      return { ...t, tools };
    }
    case 'confirmacao': {
      const alvo = alvoDeFerramenta(ev.tool);
      const agora = Date.now();
      return {
        ...t,
        confirmacao: {
          actionId: ev.actionId,
          tool: ev.tool,
          summary: ev.summary,
          expiresAt: ev.expiresAt ?? new Date(agora + EXPIRA_EM_MS).toISOString(),
          createdAt: new Date(agora).toISOString(),
          status: 'pending',
          ...(alvo ? { targetAgent: alvo } : {}),
        },
        roteamento: alvo ? { ativo: alvo, ultimo: alvo, despachando: true } : t.roteamento,
      };
    }
    case 'uso':
      return { ...t, uso: ev.uso };
    case 'fim': {
      const uso = t.uso ? { ...t.uso, threadSpentUsd: ev.threadSpentUsd || t.uso.threadSpentUsd } : t.uso;
      return {
        ...t,
        fim: { stopReason: ev.stopReason, turnCostUsd: ev.turnCostUsd, threadSpentUsd: ev.threadSpentUsd, toolRounds: ev.toolRounds },
        uso,
        layer: 'manager',
        delegated: false,
        // O despacho continua "em curso" no grafo enquanto o botão espera; sem botão, termina.
        roteamento:
          ev.stopReason === 'awaiting_confirmation' ? t.roteamento : { ...t.roteamento, despachando: false },
      };
    }
    case 'erro':
      return { ...t, erro: { code: ev.code, message: ev.message } };
    case 'subagente':
      return { ...t, subagentes: reduzirSubagente(t.subagentes, ev) };
    case 'acao': {
      const status = statusDaConfirmacao(ev.status);
      const alvoReal = eObj(ev.result.target) && typeof ev.result.target.tool === 'string'
        ? ALVO_POR_TOOL_DO_COMANDO[ev.result.target.tool]
        : undefined;
      const ultimo = status === 'approved' ? (alvoReal ?? alvoDeFerramenta(ev.tool) ?? t.roteamento.ultimo) : t.roteamento.ultimo;
      return {
        ...t,
        acao: ev,
        roteamento: { ativo: status === 'approved' ? ultimo : null, ultimo, despachando: false },
      };
    }
    default:
      return t;
  }
}

// ---------------------------------------------------------------- packet citado numa ferramenta
/** Código de packet: PKT-AAAAMMDD-NNN na API (a demonstração usa um código mais longo). */
export const CODIGO_DE_PACKET = /PKT-[A-Z0-9]+(?:-[A-Z0-9]+)*/;

export function codigoDePacketDe(tool: Pick<ToolCallItem, 'summary' | 'resultSummary'>): string | null {
  return CODIGO_DE_PACKET.exec(`${tool.resultSummary ?? ''} ${tool.summary}`)?.[0] ?? null;
}
