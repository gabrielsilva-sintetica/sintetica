// Chamadas do chat ao BFF (/api/chat/*) e o mapeamento do que a painel-api devolve para os tipos da tela.
// Nada aqui inventa dado: erro de rede/HTTP vira ApiError e a tela mostra o estado de erro.
import { textoVisivel } from '../../../lib/foco-do-vega';
import { API_BASE, ApiError, apiList, apiRequest } from '@/lib/http';
import { markMock } from '@/lib/mock-flag';
import type { AcceptanceItem, ChatMessage, ChatThread, ConfirmationRequest, PacketPreview, SubagenteExecucao, ToolCallItem } from '../types';
import { EXPIRA_EM_MS } from './eventos';
import { anexosDoConteudo, opcoesParaAApi, type ExtrasDaMensagem } from './anexos';

type Obj = Record<string, unknown>;
const eObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string => (typeof v === 'string' ? v : '');

// ---------------------------------------------------------------- mapeamento
/** `content` da API é uma lista de blocos `[{type:'text', text}]` (ou texto puro); só o texto visível interessa. */
export function textoDeConteudo(conteudo: unknown): string {
  if (typeof conteudo === 'string') return conteudo;
  if (!Array.isArray(conteudo)) return '';
  return conteudo
    .map((b) => (typeof b === 'string' ? b : eObj(b) && b.type === 'text' ? str(b.text) : ''))
    .filter((t) => t !== '')
    .join('\n');
}

export function mapearConversaDaLista(o: Obj): ChatThread {
  const pendentes = typeof o.pending_actions === 'number' ? o.pending_actions : Number(o.pending_actions ?? 0);
  return {
    id: str(o.id),
    title: str(o.title).trim() || 'Nova conversa',
    project: str(o.project).trim() || undefined,
    description: str(o.description).trim() || undefined,
    createdAt: str(o.created_at),
    updatedAt: str(o.updated_at) || str(o.created_at),
    messageCount: Number(o.messages ?? 0) || 0,
    status: pendentes > 0 ? 'awaiting_confirmation' : 'active',
  };
}

export interface ConversaCarregada {
  thread: ChatThread;
  messages: ChatMessage[];
  spentUsd: number;
}

/**
 * Execuções gravadas pela painel-api junto da resposta (bloco `{type:'execucoes'}` do `content`): as ferramentas do Vega
 * e os subagentes (o Distilla e o Atlas) com as rodadas. Assim a conversa reaberta mostra o mesmo que se viu ao vivo.
 */
export function execucoesDoConteudo(conteudo: unknown): { toolCalls: ToolCallItem[]; subagentes: SubagenteExecucao[] } {
  const bloco = Array.isArray(conteudo) ? conteudo.find((b) => eObj(b) && b.type === 'execucoes') : undefined;
  if (!eObj(bloco)) return { toolCalls: [], subagentes: [] };
  const classe = (c: string): ToolCallItem['toolClass'] => (c === 'internal_write' || c === 'confirm' ? c : 'read');
  const toolCalls = (Array.isArray(bloco.ferramentas) ? bloco.ferramentas.filter(eObj) : []).map(
    (f): ToolCallItem => ({
      toolUseId: str(f.tool_use_id),
      name: str(f.name) || 'ferramenta',
      toolClass: classe(str(f.class)),
      summary: str(f.summary),
      status: f.ok === false ? 'failed' : 'completed',
      ...(typeof f.result === 'string' ? { resultSummary: f.result } : {}),
      startedAt: 0,
    }),
  );
  const modos = ['plano', 'polimento', 'consulta'] as const;
  const estados = ['running', 'done', 'partial', 'failed'] as const;
  const subagentes = (Array.isArray(bloco.subagentes) ? bloco.subagentes.filter(eObj) : [])
    .filter((x) => x.agent === 'distilla' || x.agent === 'atlas')
    .map((x): SubagenteExecucao => {
      const mode = str(x.mode) as (typeof modos)[number];
      const status = str(x.status) as (typeof estados)[number];
      return {
        toolUseId: str(x.tool_use_id),
        agent: x.agent === 'atlas' ? 'atlas' : 'distilla',
        name: str(x.name) || (x.agent === 'atlas' ? 'Atlas' : 'Distilla'),
        ...(modos.includes(mode) ? { mode } : {}),
        ...(typeof x.total_rounds === 'number' ? { totalRounds: x.total_rounds } : {}),
        ...(typeof x.mission === 'string' ? { mission: x.mission } : {}),
        rounds: (Array.isArray(x.rounds) ? x.rounds.filter(eObj) : []).map((r) => ({
          round: typeof r.round === 'number' ? r.round : 0,
          ...(typeof r.lens === 'string' ? { lens: r.lens } : {}),
          ...(typeof r.summary === 'string' ? { summary: r.summary } : {}),
          ...(typeof r.ok === 'boolean' ? { ok: r.ok } : {}),
        })),
        texto: '',
        ...(typeof x.summary === 'string' ? { summary: x.summary } : {}),
        // Gravado ainda "rodando" = o turno caiu no meio: na conversa reaberta, conta como parcial.
        status: estados.includes(status) && status !== 'running' ? status : 'partial',
      };
    });
  return { toolCalls, subagentes };
}

export function mapearConversaCompleta(o: Obj): ConversaCarregada {
  const msgsBrutas = Array.isArray(o.messages) ? o.messages.filter(eObj) : [];
  const messages: ChatMessage[] = [];
  for (const m of msgsBrutas) {
    const role = str(m.role);
    if (role !== 'user' && role !== 'assistant' && role !== 'system') continue;
    const texto = textoDeConteudo(m.content);
    const exec = role === 'assistant' ? execucoesDoConteudo(m.content) : { toolCalls: [], subagentes: [] };
    const anexos = role === 'user' ? anexosDoConteudo(m.content) : [];
    if (!texto.trim() && exec.toolCalls.length === 0 && exec.subagentes.length === 0 && anexos.length === 0) continue;
    const layer = str(m.layer);
    messages.push({
      id: str(m.id),
      role,
      content: role === 'user' ? textoVisivel(texto) : texto,
      timestamp: str(m.created_at),
      status: 'done',
      ...(layer === 'scout' || layer === 'worker' || layer === 'manager' ? { layer } : {}),
      ...(exec.toolCalls.length ? { toolCalls: exec.toolCalls } : {}),
      ...(exec.subagentes.length ? { subagentes: exec.subagentes } : {}),
      ...(anexos.length ? { anexos } : {}),
    });
  }

  const pendentes = (Array.isArray(o.pending_actions) ? o.pending_actions.filter(eObj) : []).map(
    (a): ConfirmationRequest => ({
      actionId: str(a.id),
      tool: str(a.tool),
      summary: str(a.summary),
      createdAt: str(a.created_at),
      expiresAt: str(a.expires_at) || new Date(Date.parse(str(a.created_at)) + EXPIRA_EM_MS).toISOString(),
      status: 'pending',
    }),
  );
  // O botão pendente aparece na última resposta do agente (ou numa mensagem própria se ainda não houver resposta).
  for (const p of pendentes) {
    const i = [...messages].map((m) => m.role).lastIndexOf('assistant');
    if (i >= 0 && !messages[i].confirmation) messages[i] = { ...messages[i], confirmation: p };
    else
      messages.push({
        id: `pendente-${p.actionId}`,
        role: 'assistant',
        content: '',
        timestamp: p.createdAt,
        status: 'done',
        confirmation: p,
      });
  }

  const thread = mapearConversaDaLista({ ...o, messages: messages.length, pending_actions: pendentes.length });
  const gasto = Number(o.spent_usd ?? 0);
  return { thread: { ...thread, spentUsd: Number.isFinite(gasto) ? gasto : 0 }, messages, spentUsd: Number.isFinite(gasto) ? gasto : 0 };
}

// ---------------------------------------------------------------- JSON
export async function listarConversas(signal?: AbortSignal): Promise<ChatThread[]> {
  const lista = await apiList<Obj>('chat/threads', signal);
  return lista.filter(eObj).map(mapearConversaDaLista);
}

/**
 * `titulo` opcional (o Vega flutuante nomeia pela tela e pelo card); sem ele, o título vem da primeira mensagem.
 * `projeto` (slug) liga a conversa a um projeto: ela entra na pasta do projeto e o Vega recebe o projeto como contexto.
 */
export async function criarConversa(titulo?: string, projeto?: string, agenteEmFoco?: string): Promise<ChatThread> {
  const corpo: Record<string, string> = {};
  if (titulo) corpo.title = titulo.slice(0, 60);
  if (projeto) corpo.project = projeto;
  // D1: conversa focada num agente da frota do Grok (o Vega fala com ele pelo bot que o hospeda)
  if (agenteEmFoco) corpo.focus_agent = agenteEmFoco;
  const criada = await apiRequest<Obj>('chat/threads', { method: 'POST', json: corpo });
  if (!eObj(criada) || !str(criada.id)) {
    throw new ApiError('A API devolveu uma conversa inválida.', { status: 200, code: 'invalid_response' });
  }
  return { ...mapearConversaDaLista(criada), spentUsd: 0 };
}

export async function lerConversa(id: string, signal?: AbortSignal): Promise<ConversaCarregada> {
  const o = await apiRequest<Obj>(`chat/threads/${encodeURIComponent(id)}`, { signal });
  if (!eObj(o) || !str(o.id)) {
    throw new ApiError('A API devolveu uma conversa inválida.', { status: 200, code: 'invalid_response' });
  }
  return mapearConversaCompleta(o);
}

// ---------------------------------------------------------------- SSE (POST)
async function lerEnvelopeDeErro(res: Response): Promise<ApiError> {
  let code = `http_${res.status}`;
  let message = `A API respondeu com erro ${res.status}.`;
  let requestId: string | undefined;
  try {
    const j: unknown = JSON.parse(await res.text());
    if (eObj(j) && eObj(j.error)) {
      code = str(j.error.code) || code;
      message = str(j.error.message) || message;
      requestId = str(j.error.request_id) || undefined;
    }
  } catch {
    /* corpo fora do envelope: fica a mensagem padrão */
  }
  return new ApiError(message, { status: res.status, code, requestId });
}

/** Abre um POST que responde SSE. Devolve o corpo (fluxo) ou lança ApiError (HTTP) / TypeError (rede). */
export async function abrirSse(
  caminho: string,
  json: unknown,
  signal: AbortSignal,
): Promise<ReadableStream<Uint8Array>> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/${caminho}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify(json ?? {}),
      signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') throw err;
    throw new ApiError('Sem conexão com o servidor do painel.', { status: 0, code: 'network' });
  }
  if (res.headers.get('x-painel-mock') === '1') markMock();
  if (!res.ok) throw await lerEnvelopeDeErro(res);
  if (!res.body) throw new ApiError('A resposta do servidor veio sem corpo.', { status: res.status, code: 'invalid_response' });
  const tipo = (res.headers.get('content-type') ?? '').toLowerCase();
  if (!tipo.includes('text/event-stream')) {
    throw new ApiError('O servidor não respondeu com um fluxo de eventos.', { status: res.status, code: 'invalid_response' });
  }
  return res.body;
}

export function enviarMensagem(
  threadId: string,
  texto: string,
  signal: AbortSignal,
  modo: 'chat' | 'plan' = 'chat',
  extras?: ExtrasDaMensagem,
) {
  const options = opcoesParaAApi(extras?.opcoes);
  return abrirSse(
    `chat/threads/${encodeURIComponent(threadId)}/messages`,
    { text: texto, mode: modo, ...(extras?.anexos?.length ? { attachments: extras.anexos } : {}), ...(options ? { options } : {}) },
    signal,
  );
}

export function decidirAcao(actionId: string, decisao: 'approve' | 'reject', signal: AbortSignal) {
  return abrirSse(`chat/actions/${encodeURIComponent(actionId)}/${decisao}`, {}, signal);
}

// ---------------------------------------------------------------- packet (gaveta)
const lista = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

/** `GET /packets/{code}` -> gaveta de prévia. Campos que o packet não traz ficam vazios (nada é inventado). */
export async function lerPacket(codigo: string, signal?: AbortSignal): Promise<PacketPreview> {
  const o = await apiRequest<Obj>(`packets/${encodeURIComponent(codigo)}`, { signal });
  const corpo = eObj(o) && eObj(o.body) ? o.body : null;
  if (!corpo) throw new ApiError('A API devolveu um packet inválido.', { status: 200, code: 'invalid_response' });
  const assignee = eObj(corpo.assignee) ? corpo.assignee : {};
  const orcamento = eObj(corpo.budget_hint) ? corpo.budget_hint : {};
  const statusDaApi = str(o.status);
  const status: PacketPreview['status'] =
    statusDaApi === 'draft' ? 'draft' : statusDaApi === 'completed' ? 'completed' : statusDaApi === 'failed' ? 'failed' : 'dispatched';
  const aceite = (Array.isArray(corpo.acceptance) ? corpo.acceptance.filter(eObj) : []).map(
    (a): AcceptanceItem => ({
      id: str(a.id),
      check: str(a.check),
      verify: (['command', 'manual', 'file_exists', 'grep'] as const).find((v) => v === a.verify) ?? 'manual',
      ...(typeof a.command === 'string' ? { command: a.command } : {}),
      ...(typeof a.expected === 'string' ? { expected: a.expected } : {}),
    }),
  );
  const tool = str(assignee.tool);
  return {
    schema: 'a2a.packet.v1',
    code: str(o.code) || codigo,
    project: str(corpo.project),
    title: str(corpo.title),
    status,
    assignee: {
      tool: (['claude_code', 'antigravity', 'gpt', 'cursor_cloud', 'colab'] as const).find((t) => t === tool) ?? 'claude_code',
      ...(typeof assignee.preferred_account === 'string' ? { preferred_account: assignee.preferred_account } : {}),
      ...(typeof assignee.reason === 'string' ? { reason: assignee.reason } : {}),
    },
    repo: str(corpo.repo),
    branch: str(corpo.branch),
    ref_commit: str(corpo.ref_commit),
    objective_md: str(corpo.objective_md),
    read: lista(corpo.read),
    touch: lista(corpo.touch),
    do_not_touch: lista(corpo.do_not_touch),
    invariants: lista(corpo.invariants),
    acceptance: aceite,
    budget_hint: {
      layer: (['scout', 'worker', 'manager'] as const).find((l) => l === orcamento.layer) ?? 'worker',
      ...(typeof orcamento.max_minutes === 'number' ? { max_minutes: orcamento.max_minutes } : {}),
      ...(typeof orcamento.max_usd === 'number' ? { max_usd: orcamento.max_usd } : {}),
    },
  };
}

// ---------------------------------------------------------------- projetos (seletor e pastas)
export interface ProjetoDoChat {
  slug: string;
  nome: string;
  tipo: string;
}

/** Projetos ativos para "Nova conversa sobre um projeto" e para nomear as pastas da lista. */
export async function listarProjetosDoChat(signal?: AbortSignal): Promise<ProjetoDoChat[]> {
  const corpo = await apiRequest<unknown>('projects', { signal });
  const itens = Array.isArray(corpo) ? corpo : eObj(corpo) && Array.isArray(corpo.items) ? corpo.items : [];
  return itens
    .filter(eObj)
    .filter((p) => (str(p.status) || 'active') !== 'archived')
    .map((p) => ({ slug: str(p.slug), nome: str(p.name) || str(p.slug), tipo: str(p.kind) }))
    .filter((p) => p.slug)
    .sort((a, b) => (a.tipo === 'client' ? 0 : 1) - (b.tipo === 'client' ? 0 : 1) || a.nome.localeCompare(b.nome, 'pt-BR'));
}

export interface SugestaoDoChat {
  titulo: string;
  prompt: string;
  motivo: string;
}

export interface SugestoesDoChat {
  /** O que o fluxo do painel guardou e pede atenção agora (erros, travadas, revisão, follow-ups…). */
  acontecimentos: SugestaoDoChat[];
  /** Pedidos que o Gabriel repete em conversas diferentes. */
  fluxos: SugestaoDoChat[];
}

function sugestoesDe(v: unknown): SugestaoDoChat[] {
  return (Array.isArray(v) ? v : [])
    .filter(eObj)
    .map((x) => ({ titulo: str(x.titulo), prompt: str(x.prompt), motivo: str(x.motivo) }))
    .filter((x) => x.titulo && x.prompt);
}

/** Atalhos vivos da tela vazia (GET chat/suggestions): mudam com o que acontece no painel e com o que você repete. */
export async function buscarSugestoesDoChat(projeto: string | undefined, signal?: AbortSignal): Promise<SugestoesDoChat> {
  const corpo = await apiRequest<unknown>(`chat/suggestions${projeto ? `?project=${encodeURIComponent(projeto)}` : ''}`, { signal });
  const o = eObj(corpo) ? corpo : {};
  return { acontecimentos: sugestoesDe(o.acontecimentos), fluxos: sugestoesDe(o.fluxos) };
}

/** Mensagem de uma conversa de projeto: o pedido vai com o projeto como contexto (o Chat mostra só o pedido). */
export function mensagemDoProjeto(texto: string, projeto: { slug: string; nome?: string }): string {
  return [
    `[Contexto do painel] Conversa do projeto ${projeto.nome ?? projeto.slug} (slug ${projeto.slug}).`,
    'Responda com os dados deste projeto: tarefas, demandas, execuções, o cliente ligado a ele (Carteira/CRM) e o Drive e o repositório do cliente quando houver.',
    '',
    texto.trim(),
  ].join('\n');
}
