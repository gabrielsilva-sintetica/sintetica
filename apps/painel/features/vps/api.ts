// Dados da página /vps: a fila de pedidos do painel para o Claude Code da VPS (`GET vps/pedidos`, `painel.vps_pedidos_listar`),
// o pedido inteiro (`GET vps/pedidos/{id}`) e o pedido novo (`POST vps/pedidos`).
import { apiRequest } from '../../lib/http';
import { type Linha, ehLinha, numero, texto, textoOu } from '../../lib/valores';

export type AgenteDaVps = 'edwin' | 'distilla' | 'spider' | 'gpt';
export type TipoDoGpt = 'documento' | 'edicao' | 'codigo' | 'imagem';
export type RepoDaVps = 'sintetica' | 'aprendizado-frontend';
export type EstadoDoPedido = 'fila' | 'rodando' | 'feito' | 'erro';

export interface PedidoDaVps {
  id: string;
  agente: AgenteDaVps;
  titulo: string;
  repo: RepoDaVps;
  estado: EstadoDoPedido;
  pedidoPor: string | null;
  threadId: string | null;
  executor: string | null;
  tentativas: number;
  duracaoMs: number | null;
  custoEstimadoUsd: number;
  tokensEntrada: number;
  tokensSaida: number;
  erro: string | null;
  criadoEm: string | null;
  iniciadoEm: string | null;
  concluidoEm: string | null;
  saidaInicio: string | null;
  saidaChars: number;
  /** Tipo do pedido (no agente gpt: gpt-documento, gpt-edicao, gpt-codigo, gpt-imagem). */
  tipo: string | null;
}

export interface UsoDaVps {
  execucoes5h: number;
  execucoes24h: number;
  execucoes7d: number;
  minutos5h: number;
  minutos24h: number;
  custoEstimado7dUsd: number;
}

export interface FilaDaVps {
  pedidos: PedidoDaVps[];
  fila: number;
  rodando: number;
  uso: UsoDaVps;
}

const AGENTES: AgenteDaVps[] = ['edwin', 'distilla', 'spider', 'gpt'];
const ESTADOS: EstadoDoPedido[] = ['fila', 'rodando', 'feito', 'erro'];
const n0 = (v: unknown) => numero(v) ?? 0;

export function mapearPedido(p: Linha): PedidoDaVps {
  const ag = texto(p.agente) as AgenteDaVps;
  const es = texto(p.estado) as EstadoDoPedido;
  return {
    id: textoOu(p.id, ''),
    agente: AGENTES.includes(ag) ? ag : 'edwin',
    titulo: textoOu(p.titulo, 'pedido'),
    repo: texto(p.repo) === 'aprendizado-frontend' ? 'aprendizado-frontend' : 'sintetica',
    estado: ESTADOS.includes(es) ? es : 'fila',
    pedidoPor: texto(p.pedido_por),
    threadId: texto(p.thread_id),
    executor: texto(p.executor),
    tentativas: n0(p.tentativas),
    duracaoMs: numero(p.duracao_ms),
    custoEstimadoUsd: n0(p.custo_estimado_usd),
    tokensEntrada: n0(p.tokens_entrada),
    tokensSaida: n0(p.tokens_saida),
    erro: texto(p.erro),
    criadoEm: texto(p.criado_em),
    iniciadoEm: texto(p.iniciado_em),
    concluidoEm: texto(p.concluido_em),
    saidaInicio: texto(p.saida_inicio) ?? texto(p.saida),
    saidaChars: n0(p.saida_chars) || (texto(p.saida)?.length ?? 0),
    tipo: texto(p.tipo),
  };
}

export function mapearFila(d: unknown): FilaDaVps {
  const o = ehLinha(d) ? d : {};
  const r = ehLinha(o.resumo) ? o.resumo : {};
  const u = ehLinha(r.uso) ? r.uso : {};
  return {
    pedidos: (Array.isArray(o.pedidos) ? o.pedidos : []).filter(ehLinha).map(mapearPedido),
    fila: n0(r.fila),
    rodando: n0(r.rodando),
    uso: {
      execucoes5h: n0(u.execucoes_5h),
      execucoes24h: n0(u.execucoes_24h),
      execucoes7d: n0(u.execucoes_7d),
      minutos5h: n0(u.minutos_5h),
      minutos24h: n0(u.minutos_24h),
      custoEstimado7dUsd: n0(u.custo_estimado_7d_usd),
    },
  };
}

export async function buscarFila(agente: AgenteDaVps | 'todos', signal?: AbortSignal): Promise<FilaDaVps> {
  const q = agente === 'todos' ? '' : `?agente=${agente}`;
  return mapearFila(await apiRequest<unknown>(`vps/pedidos${q}`, { signal }));
}

/** O pedido inteiro, com o texto completo da saída. */
export async function buscarPedido(id: string, signal?: AbortSignal): Promise<{ saida: string; prompt: string }> {
  const r = await apiRequest<unknown>(`vps/pedidos/${encodeURIComponent(id)}`, { signal });
  const o = ehLinha(r) ? r : {};
  return { saida: textoOu(o.saida, ''), prompt: textoOu(o.prompt, '') };
}

export async function criarPedido(p: { agente: AgenteDaVps; repo: RepoDaVps; titulo: string; prompt: string; ref?: { tipo: TipoDoGpt } }): Promise<string> {
  const r = await apiRequest<unknown>('vps/pedidos', { method: 'POST', json: p });
  return ehLinha(r) ? textoOu(r.id, '') : '';
}

export function duracao(ms: number | null): string {
  if (ms === null) return '—';
  const s = Math.round(ms / 1000);
  return s < 90 ? `${s} s` : `${Math.round(s / 60)} min`;
}
