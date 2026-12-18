// Edwin: tipos, mapeadores puros e chamadas (BFF /api/edwin → painel-api /v1/painel/edwin, migration 20261030291000).

import { apiRequest } from '../../lib/http';
import { ehLinha, linhas, listaDeTexto, numeroOu, texto, textoOu, type Linha } from '../../lib/valores';

export type EstadoDoPedido = 'gravando' | 'enviado' | 'no_diretor' | 'transcrevendo' | 'transcrito' | 'planejando' | 'pronto' | 'erro' | 'cancelado';
export type TipoDeBloco = 'tarefa' | 'demanda' | 'crm' | 'cliente' | 'proposta' | 'drive' | 'chat' | 'diretor' | 'nota';
export type EstadoDoBloco = 'proposto' | 'executando' | 'feito' | 'descartado' | 'erro';
export type OrigemDoEdwin = 'pagina' | 'flutuante' | 'cliente' | 'crm' | 'chat' | 'projeto' | 'demanda';

export interface ContextoDoEdwin {
  clients: string[];
  projects: string[];
  demands: { id: string; title: string; project: string }[];
  deal_id?: string;
  thread_id?: string;
}

export interface BlocoDoEdwin {
  id: string;
  position: number;
  kind: TipoDeBloco;
  title: string;
  body_md: string | null;
  payload: Linha;
  target: string | null;
  status: EstadoDoBloco;
  result: Linha;
  thread_id: string | null;
}

export interface PassoDoEdwin {
  at: string;
  step: string;
  note: string | null;
  by: string;
}

export interface PedidoDoEdwin {
  id: string;
  title: string;
  status: EstadoDoPedido;
  origin: string;
  context: ContextoDoEdwin;
  text_md: string | null;
  attachments: { url: string; nome: string; tipo: string; tamanho: number }[];
  audio_count: number;
  audio_ms: number;
  director: string | null;
  thread_id: string | null;
  plan_thread_id: string | null;
  transcript_md: string | null;
  transcript_url: string | null;
  summary_md: string | null;
  steps: PassoDoEdwin[];
  error: string | null;
  created_at: string;
  updated_at: string;
  clients: { slug: string; name: string }[];
  projects: { slug: string; name: string }[];
  blocks: BlocoDoEdwin[];
  block_counts: { total: number; proposto: number; feito: number; executando: number };
}

const ESTADOS: EstadoDoPedido[] = ['gravando', 'enviado', 'no_diretor', 'transcrevendo', 'transcrito', 'planejando', 'pronto', 'erro', 'cancelado'];
const TIPOS: TipoDeBloco[] = ['tarefa', 'demanda', 'crm', 'cliente', 'proposta', 'drive', 'chat', 'diretor', 'nota'];
const ESTADOS_DO_BLOCO: EstadoDoBloco[] = ['proposto', 'executando', 'feito', 'descartado', 'erro'];

function escolher<T extends string>(v: unknown, validos: readonly T[], padrao: T): T {
  return typeof v === 'string' && (validos as readonly string[]).includes(v) ? (v as T) : padrao;
}

export function mapearContexto(v: unknown): ContextoDoEdwin {
  const c = ehLinha(v) ? v : {};
  return {
    clients: listaDeTexto(c.clients),
    projects: listaDeTexto(c.projects),
    demands: linhas(c.demands).map((d) => ({ id: textoOu(d.id, ''), title: textoOu(d.title, ''), project: textoOu(d.project, '') })),
    ...(texto(c.deal_id) ? { deal_id: texto(c.deal_id)! } : {}),
    ...(texto(c.thread_id) ? { thread_id: texto(c.thread_id)! } : {}),
  };
}

export function mapearBloco(b: Linha): BlocoDoEdwin {
  return {
    id: textoOu(b.id, ''),
    position: numeroOu(b.position, 0),
    kind: escolher(b.kind, TIPOS, 'nota'),
    title: textoOu(b.title, '(sem título)'),
    body_md: texto(b.body_md),
    payload: ehLinha(b.payload) ? b.payload : {},
    target: texto(b.target),
    status: escolher(b.status, ESTADOS_DO_BLOCO, 'proposto'),
    result: ehLinha(b.result) ? b.result : {},
    thread_id: texto(b.thread_id),
  };
}

export function mapearPedido(v: unknown): PedidoDoEdwin {
  const p = ehLinha(v) ? v : {};
  const contagem = ehLinha(p.block_counts) ? p.block_counts : {};
  return {
    id: textoOu(p.id, ''),
    title: textoOu(p.title, 'Gravação do Edwin'),
    status: escolher(p.status, ESTADOS, 'gravando'),
    origin: textoOu(p.origin, 'pagina'),
    context: mapearContexto(p.context),
    text_md: texto(p.text_md),
    attachments: linhas(p.attachments).map((a) => ({
      url: textoOu(a.url, ''),
      nome: textoOu(a.nome, 'anexo'),
      tipo: textoOu(a.tipo, ''),
      tamanho: numeroOu(a.tamanho, 0),
    })),
    audio_count: numeroOu(p.audio_count, 0),
    audio_ms: numeroOu(p.audio_ms, 0),
    director: texto(p.director),
    thread_id: texto(p.thread_id),
    plan_thread_id: texto(p.plan_thread_id),
    transcript_md: texto(p.transcript_md),
    transcript_url: texto(p.transcript_url),
    summary_md: texto(p.summary_md),
    steps: linhas(p.steps).map((s) => ({ at: textoOu(s.at, ''), step: textoOu(s.step, ''), note: texto(s.note), by: textoOu(s.by, 'painel') })),
    error: texto(p.error),
    created_at: textoOu(p.created_at, ''),
    updated_at: textoOu(p.updated_at, ''),
    clients: linhas(p.clients).map((c) => ({ slug: textoOu(c.slug, ''), name: textoOu(c.name, textoOu(c.slug, '')) })),
    projects: linhas(p.projects).map((c) => ({ slug: textoOu(c.slug, ''), name: textoOu(c.name, textoOu(c.slug, '')) })),
    blocks: linhas(p.blocks).map(mapearBloco).sort((a, b) => a.position - b.position),
    block_counts: {
      total: numeroOu(contagem.total, 0),
      proposto: numeroOu(contagem.proposto, 0),
      feito: numeroOu(contagem.feito, 0),
      executando: numeroOu(contagem.executando, 0),
    },
  };
}

/** As cinco paradas da viagem de um pedido, para a trilha da página. */
export const PARADAS: { id: string; nome: string; estados: EstadoDoPedido[] }[] = [
  { id: 'gravado', nome: 'Gravado', estados: ['gravando', 'enviado'] },
  { id: 'diretor', nome: 'No Diretor', estados: ['no_diretor'] },
  { id: 'worker', nome: 'Workers transcrevendo', estados: ['transcrevendo'] },
  { id: 'edwin', nome: 'Edwin planejando', estados: ['transcrito', 'planejando'] },
  { id: 'blocos', nome: 'Blocos prontos', estados: ['pronto'] },
];

/** Etapas que o bot da transcrição grava com `a2a edwin etapa` sem mudar o estado do pedido. */
const ETAPAS_DO_WORKER = ['baixando', 'transcrevendo', 'revisando'];

/** O estado de verdade: com o pedido "no Diretor" e a última etapa do bot sendo de transcrição, os Workers já trabalham. */
export function estadoEfetivo(p: Pick<PedidoDoEdwin, 'status' | 'steps'>): EstadoDoPedido {
  if (p.status !== 'enviado' && p.status !== 'no_diretor') return p.status;
  const ultima = p.steps[p.steps.length - 1]?.step.toLowerCase() ?? '';
  return ETAPAS_DO_WORKER.some((e) => ultima.startsWith(e)) ? 'transcrevendo' : p.status;
}

/** Em que parada o pedido está (0 a 4); erro fica onde parou pela linha do tempo. */
export function paradaDoPedido(p: Pick<PedidoDoEdwin, 'status' | 'steps'>): number {
  if (p.status !== 'erro') {
    const e = estadoEfetivo(p);
    return Math.max(0, PARADAS.findIndex((x) => x.estados.includes(e)));
  }
  if (p.status === 'erro') {
    const ultimo = [...p.steps].reverse().find((s) => s.step !== 'erro');
    const pelo = PARADAS.findIndex((x) => x.estados.some((e) => e === ultimo?.step));
    return Math.max(0, pelo);
  }
  return 0;
}

export const NOME_DO_ESTADO: Record<EstadoDoPedido, string> = {
  gravando: 'Gravando',
  enviado: 'Enviado',
  no_diretor: 'No Diretor',
  transcrevendo: 'Transcrevendo',
  transcrito: 'Transcrito',
  planejando: 'Edwin planejando',
  pronto: 'Blocos prontos',
  erro: 'Erro',
  cancelado: 'Cancelado',
};

export const TIPOS_DE_BLOCO: { id: TipoDeBloco; nome: string; quem: 'painel' | 'vega' }[] = [
  { id: 'tarefa', nome: 'Tarefas', quem: 'painel' },
  { id: 'demanda', nome: 'Demandas', quem: 'painel' },
  { id: 'crm', nome: 'CRM', quem: 'painel' },
  { id: 'cliente', nome: 'Cadastro', quem: 'painel' },
  { id: 'proposta', nome: 'Propostas', quem: 'vega' },
  { id: 'drive', nome: 'Drive (Docs e Sheets)', quem: 'vega' },
  { id: 'diretor', nome: 'Para os Diretores', quem: 'vega' },
  { id: 'chat', nome: 'Conversas do Vega', quem: 'vega' },
  { id: 'nota', nome: 'Notas', quem: 'painel' },
];

/** Blocos agrupados por tipo, na ordem da página (grupos vazios saem). */
export function agruparBlocos(blocos: BlocoDoEdwin[]) {
  return TIPOS_DE_BLOCO.map((t) => ({ ...t, itens: blocos.filter((b) => b.kind === t.id) })).filter((g) => g.itens.length > 0);
}

/** Os números do boletim do topo da página, todos tirados dos pedidos reais. */
export function boletimDoEdwin(pedidos: Pick<PedidoDoEdwin, 'status' | 'block_counts' | 'audio_ms'>[]) {
  return {
    viagens: pedidos.length,
    andamento: pedidos.filter((p) => p.status !== 'pronto' && p.status !== 'erro' && p.status !== 'cancelado').length,
    esperando: pedidos.reduce((n, p) => n + p.block_counts.proposto, 0),
    feitos: pedidos.reduce((n, p) => n + p.block_counts.feito, 0),
    audioMs: pedidos.reduce((n, p) => n + p.audio_ms, 0),
  };
}

/** A frase do boletim: o que pede atenção agora. */
export function fraseDoBoletim(b: ReturnType<typeof boletimDoEdwin>): string {
  const capsulas = `${b.andamento} ${b.andamento === 1 ? 'cápsula em viagem' : 'cápsulas em viagem'}`;
  const blocos = `${b.esperando} ${b.esperando === 1 ? 'bloco esperando' : 'blocos esperando'} a sua escolha`;
  if (b.andamento > 0 && b.esperando > 0) return `${capsulas} e ${blocos}.`;
  if (b.andamento > 0) return `${capsulas}: o Diretor e os Workers estão trabalhando.`;
  if (b.esperando > 0) return `${blocos}.`;
  if (b.viagens > 0) return 'Tudo em dia. Grave o próximo pedido quando quiser.';
  return 'Nenhuma captura ainda. Grave uma reunião, uma ideia ou um pedido.';
}

export function duracao(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

// ---------------------------------------------------------------- chamadas
export async function listarPedidos(signal?: AbortSignal): Promise<PedidoDoEdwin[]> {
  const corpo = await apiRequest<unknown>('edwin', { signal });
  return linhas(ehLinha(corpo) ? corpo.items : []).map(mapearPedido);
}

export async function verPedido(id: string, signal?: AbortSignal): Promise<PedidoDoEdwin> {
  return mapearPedido(await apiRequest<unknown>(`edwin/${encodeURIComponent(id)}`, { signal }));
}

export function criarPedido(campos: { title: string; origin: OrigemDoEdwin; context: ContextoDoEdwin; text_md?: string; attachments?: unknown[] }) {
  return apiRequest<{ id: string; status: EstadoDoPedido }>('edwin', { method: 'POST', json: campos });
}

export function atualizarPedido(id: string, campos: Record<string, unknown>) {
  return apiRequest<{ id: string }>(`edwin/${encodeURIComponent(id)}`, { method: 'PATCH', json: campos });
}

export function assinarParte(id: string, n: number, mime: string) {
  return apiRequest<{ n: number; upload_url: string; url: string }>(`edwin/${encodeURIComponent(id)}/partes`, {
    method: 'POST',
    json: { n, mime },
  });
}

export function confirmarParte(id: string, parte: { n: number; url: string; bytes: number; ms: number; mime: string }) {
  return apiRequest<{ audio_count: number }>(`edwin/${encodeURIComponent(id)}/partes/ok`, { method: 'POST', json: parte });
}

export function enviarPedido(id: string) {
  return apiRequest<{ id: string; status: EstadoDoPedido; director?: string; thread_id?: string }>(`edwin/${encodeURIComponent(id)}/enviar`, {
    method: 'POST',
  });
}

export function replanejar(id: string) {
  return apiRequest<unknown>(`edwin/${encodeURIComponent(id)}/planejar`, { method: 'POST' });
}

export function executarBlocos(id: string, blocos: string[]) {
  return apiRequest<{ items: { id: string; status: EstadoDoBloco; thread_id?: string; error?: string }[] }>(
    `edwin/${encodeURIComponent(id)}/executar`,
    { method: 'POST', json: { blocks: blocos } },
  );
}

export function descartarBloco(id: string) {
  return apiRequest<unknown>(`edwin/blocos/${encodeURIComponent(id)}`, { method: 'PATCH', json: { status: 'descartado' } });
}

/** Link da página do Edwin com o contexto de onde o Gabriel clicou (e gravando já, se `gravar`). */
export function linkDoEdwin(o: { origem?: OrigemDoEdwin; cliente?: string | null; projeto?: string | null; negocio?: string | null; gravar?: boolean }): string {
  const q = new URLSearchParams();
  if (o.gravar) q.set('gravar', '1');
  if (o.origem) q.set('origem', o.origem);
  if (o.cliente) q.set('cliente', o.cliente);
  if (o.projeto) q.set('projeto', o.projeto);
  if (o.negocio) q.set('negocio', o.negocio);
  const s = q.toString();
  return s ? `/edwin?${s}` : '/edwin';
}

/** Cancela o pedido em qualquer estado: encerra, limpa o que ele guardou (banco e Storage) e tira a cápsula da fila. */
export function cancelarPedido(id: string) {
  return apiRequest<{ id: string; status: EstadoDoPedido; arquivos_apagados: number; blocos_apagados: number }>(
    `edwin/${encodeURIComponent(id)}/cancelar`,
    { method: 'POST' },
  );
}
