// Uma conexão SSE por URL, compartilhada por todas as telas que escutam o fluxo ao vivo (/api/stream).
// Faz a normalização dos eventos nomeados do contrato 06 (event, run, task, agent, command, pending_action, client,
// agent_message e notice da frota do Grok),
// descarta repetição (reconexão com after_seq, mesmo snapshot duas vezes) e reconecta com recuo.

import type { StreamEventPayload } from './api-client';

export type StreamStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'error';
export type StreamEventType = StreamEventPayload['type'];

export const TIPOS_DE_EVENTO: StreamEventType[] = [
  'event',
  'run',
  'task',
  'agent',
  'command',
  'pending_action',
  'client',
  'agent_message',
  'notice',
  'ping',
];

/** O mínimo do EventSource que o hub usa (facilita o servidor falso dos testes). */
export interface EventSourceLike {
  onopen: ((ev: unknown) => void) | null;
  onerror: ((ev: unknown) => void) | null;
  onmessage: ((ev: MessageEventLike) => void) | null;
  addEventListener(tipo: string, ouvinte: (ev: MessageEventLike) => void): void;
  close(): void;
}

export interface MessageEventLike {
  data: string;
  lastEventId?: string;
}

export interface StreamSnapshot {
  events: StreamEventPayload[]; // mais novo primeiro
  status: StreamStatus;
  lastEventId: number;
}

export interface StreamHubOptions {
  url: string;
  maxEvents?: number;
  /** Atraso base do recuo (ms). Máximo 16 s. */
  reconnectBaseMs?: number;
  createSource?: (url: string) => EventSourceLike;
}

const SEQ_LOCAL_INICIAL = 1_000_000_000;

function texto(v: unknown): string | undefined {
  return typeof v === 'string' && v.length > 0 ? v : undefined;
}

function numero(v: unknown): number | undefined {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
  return Number.isFinite(n) ? n : undefined;
}

type Linha = Record<string, unknown>;

function resumo(tipo: StreamEventType, d: Linha): { summary: string; status: StreamEventPayload['status']; source: string } {
  switch (tipo) {
    case 'event': {
      const sev = texto(d.severity);
      return {
        summary: texto(d.summary) ?? `Evento ${texto(d.type) ?? ''}`.trim(),
        status: sev === 'error' || sev === 'critical' ? 'danger' : sev === 'warning' ? 'accent' : 'ok',
        source: texto(d.type) ?? 'evento',
      };
    }
    case 'run': {
      const estado = texto(d.state) ?? 'desconhecido';
      const extra = texto(d.summary);
      return {
        summary: `Execução (${texto(d.tool) ?? 'ferramenta'}) em "${estado}"${extra ? `: ${extra}` : ''}`,
        status: estado === 'error' || estado === 'blocked' ? 'danger' : estado === 'finished' ? 'ok' : 'accent',
        source: texto(d.tool) ?? 'execução',
      };
    }
    case 'task': {
      const status = texto(d.status) ?? 'desconhecido';
      const prog = numero(d.progress);
      return {
        summary: `Tarefa "${texto(d.title) ?? texto(d.id) ?? '?'}" agora em "${status}"${prog !== undefined ? ` (${prog}%)` : ''}`,
        status: status === 'failed' || status === 'blocked' ? 'danger' : status === 'done' ? 'ok' : 'accent',
        source: 'tarefas',
      };
    }
    case 'agent': {
      const status = texto(d.status) ?? 'desconhecido';
      return {
        summary: `Agente ${texto(d.slug) ?? '?'} está "${status}"`,
        status: status === 'error' ? 'danger' : status === 'offline' ? 'idle' : 'ok',
        source: texto(d.slug) ?? 'agente',
      };
    }
    case 'command': {
      const status = texto(d.status) ?? 'desconhecido';
      return {
        summary: `Comando ${texto(d.kind) ?? '?'} em "${status}"`,
        status: status === 'failed' || status === 'expired' ? 'danger' : status === 'awaiting_confirmation' ? 'accent' : 'ok',
        source: 'comandos',
      };
    }
    case 'client': {
      // C2: clientes, CRM, atividades e rotinas do Vega (as telas da seção Clientes buscam de novo)
      const tabela = texto(d.table) ?? 'clients';
      const nomes: Record<string, string> = {
        clients: 'cliente atualizado',
        crm_deals: 'negócio do CRM atualizado',
        client_activities: 'atividade de cliente registrada',
        vega_routines: 'rotina do Vega atualizada',
      };
      return { summary: `Clientes: ${nomes[tabela] ?? 'mudança'}`, status: 'accent', source: 'clientes' };
    }
    case 'agent_message': {
      // D1: conversa do painel com um agente da frota (ida ou volta)
      const volta = texto(d.direction) === 'from_agent';
      return {
        summary: `${volta ? 'Resposta de' : 'Enviado a'} ${texto(d.focus) ?? texto(d.bot) ?? 'agente'}: ${texto(d.text) ?? ''}`.slice(0, 200),
        status: volta ? 'ok' : 'accent',
        source: texto(d.bot) ?? 'frota',
      };
    }
    case 'notice': {
      // D1: aviso do VEGA Retro (atualização em andamento, publicada, falhou)
      const kind = texto(d.kind) ?? 'info';
      return {
        summary: texto(d.title) ?? 'Aviso do painel',
        status: kind === 'update_failed' ? 'danger' : kind === 'update_started' ? 'accent' : 'ok',
        source: texto(d.created_by) ?? 'painel',
      };
    }
    case 'pending_action': {
      return {
        summary: `Confirmação pendente: ${texto(d.summary) ?? texto(d.tool_name) ?? 'ação do agente'}`,
        status: 'accent',
        source: texto(d.tool_name) ?? 'confirmações',
      };
    }
    default:
      return { summary: 'ping', status: 'idle', source: 'painel-api' };
  }
}

function carimbo(tipo: StreamEventType, d: Linha, agora: Date): string {
  const candidatos =
    tipo === 'event'
      ? [d.occurred_at, d.received_at]
      : tipo === 'run'
        ? [d.last_event_at]
        : tipo === 'task'
          ? [d.updated_at]
          : tipo === 'agent'
            ? [d.last_seen_at]
            : tipo === 'client'
              ? [d.updated_at]
              : [d.created_at];
  for (const c of candidatos) {
    const t = texto(c);
    if (t) return t;
  }
  return agora.toISOString();
}

/** Chave de repetição: o mesmo fato recebido duas vezes não entra duas vezes. */
export function chaveDeEvento(tipo: StreamEventType, d: Linha, idSse: number | undefined): string {
  const id = texto(d.id) ?? '';
  switch (tipo) {
    case 'event':
      return `event:${idSse ?? numero(d.seq) ?? id}`;
    case 'command':
      return `command:${idSse ?? numero(d.seq) ?? id}:${texto(d.status) ?? ''}`;
    case 'run':
      return `run:${id}:${texto(d.state) ?? ''}:${texto(d.last_event_at) ?? ''}`;
    case 'task':
      return `task:${id}:${texto(d.status) ?? ''}:${numero(d.progress) ?? ''}:${texto(d.updated_at) ?? ''}`;
    case 'agent':
      return `agent:${id}:${texto(d.status) ?? ''}:${texto(d.last_seen_at) ?? ''}`;
    case 'client':
      return `client:${texto(d.table) ?? ''}:${id}:${texto(d.updated_at) ?? ''}`;
    case 'agent_message':
      return `agent_message:${id}`;
    case 'notice':
      return `notice:${id}:${texto(d.kind) ?? ''}`;
    default:
      return `${tipo}:${id}:${texto(d.status) ?? ''}`;
  }
}

/** Converte uma mensagem SSE crua em StreamEventPayload (sem o número local de `seq`, que o hub atribui). */
export function normalizarEventoSse(
  tipo: StreamEventType,
  lastEventId: string | undefined,
  dataTexto: string,
  agora: Date = new Date(),
): { evento: StreamEventPayload; chave: string; seqServidor?: number } | null {
  let bruto: unknown;
  try {
    bruto = JSON.parse(dataTexto);
  } catch {
    return null;
  }
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return null;
  const d = bruto as Linha;
  const idSse = lastEventId ? numero(lastEventId) : undefined;
  const seqServidor = tipo === 'event' ? (idSse ?? numero(d.seq)) : undefined;
  const r = resumo(tipo, d);
  return {
    chave: chaveDeEvento(tipo, d, idSse),
    seqServidor,
    evento: {
      seq: seqServidor ?? 0,
      type: tipo,
      source: r.source,
      summary: r.summary,
      timestamp: carimbo(tipo, d, agora),
      status: r.status,
      data: d,
    },
  };
}

export class StreamHub {
  readonly url: string;
  private readonly maxEvents: number;
  private readonly reconnectBaseMs: number;
  private readonly createSource?: (url: string) => EventSourceLike;

  private snapshot: StreamSnapshot = { events: [], status: 'idle', lastEventId: 0 };
  private fonte: EventSourceLike | null = null;
  private retentores = 0;
  private tentativas = 0;
  private temporizador: ReturnType<typeof setTimeout> | null = null;
  private jaConectouUmaVez = false;
  private contadorLocal = SEQ_LOCAL_INICIAL;
  private vistos = new Set<string>();
  private filaDeVistos: string[] = [];
  private readonly ouvintesDeMudanca = new Set<() => void>();
  private readonly ouvintesDeEvento = new Set<(e: StreamEventPayload) => void>();
  private readonly ouvintesDeResync = new Set<() => void>();

  constructor(opts: StreamHubOptions) {
    this.url = opts.url;
    this.maxEvents = opts.maxEvents ?? 100;
    this.reconnectBaseMs = opts.reconnectBaseMs ?? 1000;
    this.createSource = opts.createSource;
  }

  // ---- leitura (useSyncExternalStore)
  getSnapshot = (): StreamSnapshot => this.snapshot;

  subscribeChange = (ouvinte: () => void): (() => void) => {
    this.ouvintesDeMudanca.add(ouvinte);
    return () => {
      this.ouvintesDeMudanca.delete(ouvinte);
    };
  };

  onEvent(ouvinte: (e: StreamEventPayload) => void): () => void {
    this.ouvintesDeEvento.add(ouvinte);
    return () => {
      this.ouvintesDeEvento.delete(ouvinte);
    };
  }

  /** Chamado depois de uma reconexão: o que veio durante a queda pode ter se perdido, então a tela refaz a busca. */
  onResync(ouvinte: () => void): () => void {
    this.ouvintesDeResync.add(ouvinte);
    return () => {
      this.ouvintesDeResync.delete(ouvinte);
    };
  }

  // ---- ciclo de vida
  /** Pede a conexão; devolve a função que a libera. A conexão fecha quando ninguém mais a usa. */
  retain(): () => void {
    this.retentores++;
    if (this.retentores === 1) this.conectar();
    let liberado = false;
    return () => {
      if (liberado) return;
      liberado = true;
      this.retentores--;
      if (this.retentores === 0) this.desconectar();
    };
  }

  private definir(parcial: Partial<StreamSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...parcial };
    this.ouvintesDeMudanca.forEach((l) => l());
  }

  private fabricarFonte(url: string): EventSourceLike {
    if (this.createSource) return this.createSource(url);
    const Ctor = (globalThis as { EventSource?: new (u: string) => EventSourceLike }).EventSource;
    if (!Ctor) throw new Error('EventSource indisponível neste ambiente.');
    return new Ctor(url);
  }

  private urlDeConexao(): string {
    if (this.snapshot.lastEventId <= 0) return this.url;
    const sep = this.url.includes('?') ? '&' : '?';
    return `${this.url}${sep}after_seq=${this.snapshot.lastEventId}`;
  }

  private conectar(): void {
    if (this.fonte) return;
    // Em nova tentativa mantém "reconnecting"/"error" até a conexão abrir; só a primeira vez é "connecting".
    if (this.tentativas === 0) this.definir({ status: this.jaConectouUmaVez ? 'reconnecting' : 'connecting' });
    let fonte: EventSourceLike;
    try {
      fonte = this.fabricarFonte(this.urlDeConexao());
    } catch {
      this.agendarReconexao();
      return;
    }
    this.fonte = fonte;

    fonte.onopen = () => {
      if (this.fonte !== fonte) return;
      const eraReconexao = this.jaConectouUmaVez;
      this.jaConectouUmaVez = true;
      this.tentativas = 0;
      this.definir({ status: 'connected' });
      if (eraReconexao) this.ouvintesDeResync.forEach((l) => l());
    };

    const receber = (tipo: StreamEventType) => (ev: MessageEventLike) => {
      if (this.fonte !== fonte) return;
      if (tipo === 'ping') return;
      this.receber(tipo, ev);
    };
    for (const tipo of TIPOS_DE_EVENTO) fonte.addEventListener(tipo, receber(tipo));
    fonte.onmessage = (ev) => {
      if (this.fonte !== fonte) return;
      this.receber('event', ev);
    };

    fonte.onerror = () => {
      if (this.fonte !== fonte) return;
      fonte.close();
      this.fonte = null;
      this.agendarReconexao();
    };
  }

  private agendarReconexao(): void {
    this.tentativas++;
    this.definir({ status: this.tentativas >= 4 ? 'error' : 'reconnecting' });
    if (this.temporizador) clearTimeout(this.temporizador);
    const atraso = Math.min(this.reconnectBaseMs * 2 ** (this.tentativas - 1), 16_000);
    this.temporizador = setTimeout(() => {
      this.temporizador = null;
      if (this.retentores > 0) this.conectar();
    }, atraso);
  }

  private desconectar(): void {
    if (this.temporizador) {
      clearTimeout(this.temporizador);
      this.temporizador = null;
    }
    if (this.fonte) {
      this.fonte.close();
      this.fonte = null;
    }
    this.tentativas = 0;
    this.definir({ status: 'idle' });
  }

  private lembrar(chave: string): boolean {
    if (this.vistos.has(chave)) return false;
    this.vistos.add(chave);
    this.filaDeVistos.push(chave);
    if (this.filaDeVistos.length > 2000) {
      const velho = this.filaDeVistos.shift();
      if (velho) this.vistos.delete(velho);
    }
    return true;
  }

  private receber(tipo: StreamEventType, ev: MessageEventLike): void {
    const r = normalizarEventoSse(tipo, ev.lastEventId, ev.data);
    if (!r) return;
    if (!this.lembrar(r.chave)) return;
    const evento = r.evento;
    if (evento.seq === 0) evento.seq = ++this.contadorLocal;
    const lastEventId = r.seqServidor !== undefined ? Math.max(this.snapshot.lastEventId, r.seqServidor) : this.snapshot.lastEventId;
    this.definir({ events: [evento, ...this.snapshot.events].slice(0, this.maxEvents), lastEventId });
    this.ouvintesDeEvento.forEach((l) => l(evento));
  }

  /** Só para testes. */
  _reset(): void {
    this.desconectar();
    this.snapshot = { events: [], status: 'idle', lastEventId: 0 };
    this.vistos.clear();
    this.filaDeVistos = [];
    this.jaConectouUmaVez = false;
  }
}

const hubs = new Map<string, StreamHub>();

export function getStreamHub(url: string): StreamHub {
  let hub = hubs.get(url);
  if (!hub) {
    hub = new StreamHub({ url });
    hubs.set(url, hub);
  }
  return hub;
}

/** Só para testes. */
export function resetStreamHubs(): void {
  hubs.forEach((h) => h._reset());
  hubs.clear();
}
