// WhatsApp na seção Clientes (pedido do Gabriel, 2026-10-30): importar a conversa exportada do WhatsApp para um cliente
// ou para um projeto, listar as conversas e ler as métricas comerciais para a carta. Backend da sessão whatsapp-backend,
// contrato em docs/integracoes/painel-whatsapp.md (`POST whatsapp/import`, `GET whatsapp/chats`, `GET whatsapp/metrics`,
// `PATCH whatsapp/chats/{id}`). Sem a rota no ar (404), a tela diz "sem canal" e não inventa nada.
//
// O arquivo não atravessa o BFF como binário (o proxy lê o corpo como texto e a Vercel corta acima de 4,5 MB): o .zip é
// aberto aqui no navegador (o `.txt` da conversa vai como `text`, os outros nomes como `media_files`). Conversa maior
// que ~3 MB vai em partes com o mesmo título e destino: o backend junta tudo na mesma conversa (reimportar é seguro,
// repetidas viram `duplicates`) e só a última parte pede o resumo.

import { ApiError, apiRequest } from '../../lib/http';
import { type Linha, ehLinha, linhas, numero, numeroOu, texto, textoOu } from '../../lib/valores';

export type DestinoDoWhatsApp = 'client' | 'project';
export type Lado = 'us' | 'them';

export interface Participante {
  name: string;
  messages: number;
  from_us: boolean;
}

export interface UltimaMensagem {
  author: string;
  body: string;
  sent_at: string;
  from_us: boolean;
}

/** Resposta de `POST whatsapp/import` (somada entre as partes quando a conversa vai em mais de uma). */
export interface ResultadoDaImportacao {
  chat_id: string;
  import_id: string;
  title: string;
  format: string;
  is_group: boolean;
  messages: { parsed: number; inserted: number; duplicates: number; system: number; media: number };
  participants: Participante[];
  period: { from: string | null; to: string | null };
  summary: string | null;
  summary_source: string | null;
  warnings: string[];
}

/** Uma conversa (`GET whatsapp/chats`). */
export interface ConversaDoWhatsApp {
  id: string;
  title: string;
  is_group: boolean;
  source: string;
  owner: string | null;
  client: { slug: string; name: string } | null;
  project: { slug: string; name: string } | null;
  message_count: number;
  first_message_at: string | null;
  last_message_at: string | null;
  last_from: Lado | null;
  last_message: UltimaMensagem | null;
  summary: string | null;
  imports: number;
  created_at: string;
}

/** Métricas comerciais de um cliente (`GET whatsapp/metrics`). */
export interface MetricaDoWhatsApp {
  client_slug: string;
  client_name: string;
  chats: number;
  messages: number;
  last_interaction_at: string | null;
  last_from: Lado | null;
  last_message: UltimaMensagem | null;
  /** eles falaram por último: desde quando esperam a nossa resposta */
  waiting_reply_since: string | null;
  messages_per_week: number;
  weeks: { week_start: string; from_us: number; from_them: number }[];
  response_time_min: { us: number | null; them: number | null };
}

/** O resumo das métricas de todos os clientes, para o HUD e a carta. */
export interface MetricasDoWhatsApp {
  itens: MetricaDoWhatsApp[];
  /** mensagens na semana corrente (a última das 8 semanas), somadas entre os clientes */
  mensagensNaSemana: number;
  conversas: number;
  /** clientes cuja última mensagem foi deles (esperando a nossa resposta) */
  esperandoResposta: number;
  /** mediana do nosso tempo de resposta entre os clientes, em minutos */
  nossaResposta: number | null;
  ultimaEm: string | null;
}

/** O que voltou de uma rota do WhatsApp: o dado, ou "sem canal" (404 da rota que o backend não publicou). */
export type Resposta<T> = { ligado: true; dado: T } | { ligado: false };

// ---------------------------------------------------------------- mapeadores (puros, testados)
const lado = (v: unknown): Lado | null => (v === 'us' || v === 'them' ? v : null);

function participantes(v: unknown): Participante[] {
  return linhas(v)
    .map((p) => ({ name: textoOu(p.name, ''), messages: numeroOu(p.messages, 0), from_us: p.from_us === true }))
    .filter((p) => p.name);
}

function ultimaMensagem(v: unknown): UltimaMensagem | null {
  if (!ehLinha(v)) return null;
  return { author: textoOu(v.author, ''), body: textoOu(v.body, ''), sent_at: textoOu(v.sent_at, ''), from_us: v.from_us === true };
}

function referencia(v: unknown): { slug: string; name: string } | null {
  if (!ehLinha(v) || !texto(v.slug)) return null;
  return { slug: textoOu(v.slug, ''), name: textoOu(v.name, textoOu(v.slug, '')) };
}

export function mapearResultado(v: unknown): ResultadoDaImportacao {
  const l = ehLinha(v) ? v : {};
  const m = ehLinha(l.messages) ? l.messages : {};
  const p = ehLinha(l.period) ? l.period : {};
  return {
    chat_id: textoOu(l.chat_id, ''),
    import_id: textoOu(l.import_id, ''),
    title: textoOu(l.title, 'Conversa do WhatsApp'),
    format: textoOu(l.format, ''),
    is_group: l.is_group === true,
    messages: {
      parsed: numeroOu(m.parsed, 0),
      inserted: numeroOu(m.inserted, 0),
      duplicates: numeroOu(m.duplicates, 0),
      system: numeroOu(m.system, 0),
      media: numeroOu(m.media, 0),
    },
    participants: participantes(l.participants),
    period: { from: texto(p.from), to: texto(p.to) },
    summary: texto(l.summary),
    summary_source: texto(l.summary_source),
    warnings: Array.isArray(l.warnings) ? l.warnings.filter((x): x is string => typeof x === 'string') : [],
  };
}

/** Junta o resultado de duas partes da mesma conversa (somas, participantes, período; resumo e ids da última). */
export function somarResultados(a: ResultadoDaImportacao, b: ResultadoDaImportacao): ResultadoDaImportacao {
  const porNome = new Map(a.participants.map((p) => [p.name, { ...p }]));
  for (const p of b.participants) {
    const ja = porNome.get(p.name);
    if (ja) {
      ja.messages += p.messages;
      ja.from_us = ja.from_us || p.from_us;
    } else porNome.set(p.name, { ...p });
  }
  const menor = (x: string | null, y: string | null) => (!x ? y : !y ? x : Date.parse(x) <= Date.parse(y) ? x : y);
  const maior = (x: string | null, y: string | null) => (!x ? y : !y ? x : Date.parse(x) >= Date.parse(y) ? x : y);
  return {
    ...b,
    messages: {
      parsed: a.messages.parsed + b.messages.parsed,
      inserted: a.messages.inserted + b.messages.inserted,
      duplicates: a.messages.duplicates + b.messages.duplicates,
      system: a.messages.system + b.messages.system,
      media: a.messages.media + b.messages.media,
    },
    participants: [...porNome.values()],
    period: { from: menor(a.period.from, b.period.from), to: maior(a.period.to, b.period.to) },
    warnings: [...new Set([...a.warnings, ...b.warnings])],
  };
}

export function mapearConversa(v: Linha): ConversaDoWhatsApp {
  return {
    id: textoOu(v.id, ''),
    title: textoOu(v.title, 'Conversa do WhatsApp'),
    is_group: v.is_group === true,
    source: textoOu(v.source, 'import'),
    owner: texto(v.owner),
    client: referencia(v.client),
    project: referencia(v.project),
    message_count: numeroOu(v.message_count, 0),
    first_message_at: texto(v.first_message_at),
    last_message_at: texto(v.last_message_at),
    last_from: lado(v.last_from),
    last_message: ultimaMensagem(v.last_message),
    summary: texto(v.summary),
    imports: numeroOu(v.imports, 0),
    created_at: textoOu(v.created_at, ''),
  };
}

export function mapearMetrica(v: Linha): MetricaDoWhatsApp {
  const c = ehLinha(v.client) ? v.client : {};
  const r = ehLinha(v.response_time_min) ? v.response_time_min : {};
  return {
    client_slug: textoOu(c.slug, ''),
    client_name: textoOu(c.name, textoOu(c.slug, '')),
    chats: numeroOu(v.chats, 0),
    messages: numeroOu(v.messages, 0),
    last_interaction_at: texto(v.last_interaction_at),
    last_from: lado(v.last_from),
    last_message: ultimaMensagem(v.last_message),
    waiting_reply_since: texto(v.waiting_reply_since),
    messages_per_week: numeroOu(v.messages_per_week, 0),
    weeks: linhas(v.weeks).map((w) => ({ week_start: textoOu(w.week_start, ''), from_us: numeroOu(w.from_us, 0), from_them: numeroOu(w.from_them, 0) })),
    response_time_min: { us: numero(r.us), them: numero(r.them) },
  };
}

const mediana = (xs: number[]) => {
  if (!xs.length) return null;
  const o = [...xs].sort((a, b) => a - b);
  const m = Math.floor(o.length / 2);
  return o.length % 2 ? o[m]! : (o[m - 1]! + o[m]!) / 2;
};

export function resumirMetricas(itens: MetricaDoWhatsApp[]): MetricasDoWhatsApp {
  const validos = itens.filter((i) => i.client_slug);
  let ultimaEm: string | null = null;
  for (const i of validos) if (i.last_interaction_at && (!ultimaEm || Date.parse(i.last_interaction_at) > Date.parse(ultimaEm))) ultimaEm = i.last_interaction_at;
  return {
    itens: validos,
    mensagensNaSemana: validos.reduce((s, i) => {
      const w = i.weeks[i.weeks.length - 1];
      return s + (w ? w.from_us + w.from_them : 0);
    }, 0),
    conversas: validos.reduce((s, i) => s + i.chats, 0),
    esperandoResposta: validos.filter((i) => i.waiting_reply_since).length,
    nossaResposta: mediana(validos.map((i) => i.response_time_min.us).filter((x): x is number => x !== null)),
    ultimaEm,
  };
}

// ---------------------------------------------------------------- arquivo exportado (puro, testado)
/** Tamanho máximo de cada parte enviada (abaixo do corte de 4,5 MB da Vercel, com folga para o JSON). */
export const TAMANHO_DA_PARTE = 3_000_000;

/**
 * Começo de mensagem do WhatsApp exportado: a linha abre com a data ("30/10/2026 14:05 - " no Android ou
 * "[30/10/2026, 14:05:00] " no iPhone, que às vezes põe a marca invisível U+200E antes do colchete).
 */
const COMECO_DE_MENSAGEM = /^‎?\[?\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}/;

/**
 * Corta o texto em partes de até `limite` caracteres, sempre antes de uma linha que começa mensagem (uma mensagem de
 * várias linhas nunca se parte); sem começo de mensagem no trecho, numa quebra de linha qualquer.
 */
export function partesDoTexto(conteudo: string, limite = TAMANHO_DA_PARTE): string[] {
  if (conteudo.length <= limite) return [conteudo];
  const partes: string[] = [];
  let inicio = 0;
  while (inicio < conteudo.length) {
    let fim = Math.min(conteudo.length, inicio + limite);
    if (fim < conteudo.length) {
      const qualquer = conteudo.lastIndexOf('\n', fim - 1);
      let corte = -1;
      for (let q = qualquer; q > inicio; q = conteudo.lastIndexOf('\n', q - 1)) {
        if (COMECO_DE_MENSAGEM.test(conteudo.slice(q + 1, q + 24))) {
          corte = q;
          break;
        }
      }
      if (corte < 0) corte = qualquer;
      if (corte > inicio) fim = corte + 1;
    }
    partes.push(conteudo.slice(inicio, fim));
    inicio = fim;
  }
  return partes;
}

/** Bytes de um arquivo ou blob, sem depender de `Blob.arrayBuffer` (o jsdom dos testes não tem). */
function bytesDe(arquivo: Blob): Promise<Uint8Array> {
  if (typeof arquivo.arrayBuffer === 'function') return arquivo.arrayBuffer().then((b) => new Uint8Array(b));
  return new Promise((ok, falha) => {
    const leitor = new FileReader();
    leitor.onload = () => ok(new Uint8Array(leitor.result as ArrayBuffer));
    leitor.onerror = () => falha(leitor.error);
    leitor.readAsArrayBuffer(arquivo);
  });
}

async function inflar(dados: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') throw new Error('Este navegador não abre .zip; envie o .txt da conversa.');
  const fluxo = new Response(dados as BodyInit).body!.pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(fluxo).arrayBuffer());
}

interface EntradaDoZip {
  nome: string;
  metodo: number;
  tamanhoComprimido: number;
  inicioLocal: number;
}

/** As entradas do diretório central do .zip (o fim do arquivo diz onde ele começa). */
export function entradasDoZip(b: Uint8Array): EntradaDoZip[] {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let fim = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65_557); i -= 1) {
    if (v.getUint32(i, true) === 0x06054b50) {
      fim = i;
      break;
    }
  }
  if (fim < 0) throw new Error('O arquivo não é um .zip válido.');
  const total = v.getUint16(fim + 10, true);
  let p = v.getUint32(fim + 16, true);
  const entradas: EntradaDoZip[] = [];
  const decodificar = new TextDecoder();
  for (let k = 0; k < total && p + 46 <= b.length; k += 1) {
    if (v.getUint32(p, true) !== 0x02014b50) break;
    const metodo = v.getUint16(p + 10, true);
    const tamanhoComprimido = v.getUint32(p + 20, true);
    const n = v.getUint16(p + 28, true);
    const extra = v.getUint16(p + 30, true);
    const comentario = v.getUint16(p + 32, true);
    const inicioLocal = v.getUint32(p + 42, true);
    entradas.push({ nome: decodificar.decode(b.subarray(p + 46, p + 46 + n)), metodo, tamanhoComprimido, inicioLocal });
    p += 46 + n + extra + comentario;
  }
  return entradas;
}

/** A conversa dentro do .zip exportado: `_chat.txt` (iPhone), `Conversa do WhatsApp com X.txt` (Android) ou o primeiro .txt. */
export function escolherTxtDoZip(nomes: string[]): string | null {
  const txts = nomes.filter((n) => /\.txt$/i.test(n) && !n.startsWith('__MACOSX/'));
  return txts.find((n) => /(^|\/)_chat\.txt$/i.test(n)) ?? txts.find((n) => /whatsapp/i.test(n)) ?? txts[0] ?? null;
}

const semBom = (t: string) => t.replace(/^﻿/, '');

/** Texto da conversa a partir do arquivo escolhido (.txt direto, ou o .txt de dentro do .zip e os nomes dos anexos). */
export async function lerConversaExportada(arquivo: File): Promise<{ texto: string; nome: string; anexos: string[] }> {
  const bytes = await bytesDe(arquivo);
  const ehZip = bytes.length > 4 && bytes[0] === 0x50 && bytes[1] === 0x4b;
  if (!ehZip) return { texto: semBom(new TextDecoder().decode(bytes)), nome: arquivo.name, anexos: [] };
  const entradas = entradasDoZip(bytes);
  const nome = escolherTxtDoZip(entradas.map((e) => e.nome));
  const e = entradas.find((x) => x.nome === nome);
  if (!e) throw new Error('Não achei o .txt da conversa dentro do .zip. Exporte de novo pelo WhatsApp ("Exportar conversa").');
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const inicio = e.inicioLocal + 30 + v.getUint16(e.inicioLocal + 26, true) + v.getUint16(e.inicioLocal + 28, true);
  const dados = bytes.subarray(inicio, inicio + e.tamanhoComprimido);
  const cru = e.metodo === 0 ? dados : e.metodo === 8 ? await inflar(dados) : null;
  if (!cru) throw new Error('O .zip usa uma compressão que o navegador não abre; envie o .txt da conversa.');
  const anexos = entradas
    .filter((x) => x !== e && !x.nome.endsWith('/') && !x.nome.startsWith('__MACOSX/'))
    .map((x) => x.nome.split('/').pop() || x.nome);
  return { texto: semBom(new TextDecoder().decode(cru)), nome: e.nome.split('/').pop() || e.nome, anexos };
}

/** O título que o backend tiraria do arquivo ("Conversa do WhatsApp com Fulano.txt" → "Fulano"), fixo entre as partes. */
export function tituloDoArquivo(nome: string): string {
  const base = nome.replace(/\.(txt|zip)$/i, '').trim();
  const com = base.match(/(?:conversa do whatsapp com|whatsapp chat with|whatsapp chat -)\s*(.+)$/i)?.[1]?.trim();
  return com || (base && base !== '_chat' ? base : 'Conversa do WhatsApp');
}

// ---------------------------------------------------------------- chamadas
async function talvez<T>(f: () => Promise<T>): Promise<Resposta<T>> {
  try {
    return { ligado: true, dado: await f() };
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return { ligado: false };
    throw e;
  }
}

function busca(params: Record<string, string | number | undefined>): string {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') q.set(k, String(v));
  });
  const s = q.toString();
  return s ? `?${s}` : '';
}

const filtroDo = (destino: { kind: DestinoDoWhatsApp; slug: string }) => (destino.kind === 'client' ? { client: destino.slug } : { project: destino.slug });

export function buscarMetricasDoWhatsApp(signal?: AbortSignal): Promise<Resposta<MetricasDoWhatsApp>> {
  return talvez(async () => {
    const corpo = await apiRequest<unknown>('whatsapp/metrics', { signal });
    return resumirMetricas(linhas(ehLinha(corpo) ? corpo.items : []).map(mapearMetrica));
  });
}

export function listarConversas(filtro: { kind: DestinoDoWhatsApp; slug: string } | null, signal?: AbortSignal): Promise<Resposta<ConversaDoWhatsApp[]>> {
  return talvez(async () => {
    const corpo = await apiRequest<unknown>(`whatsapp/chats${busca({ ...(filtro ? filtroDo(filtro) : {}), limit: 50 })}`, { signal });
    return linhas(ehLinha(corpo) ? corpo.items : []).map(mapearConversa);
  });
}

/** Corrige quem é "nós" numa conversa (as métricas mudam na hora). */
export function definirNossosAutores(chatId: string, nomes: string[]) {
  return apiRequest<unknown>(`whatsapp/chats/${encodeURIComponent(chatId)}`, { method: 'PATCH', json: { our_authors: nomes } });
}

/**
 * Manda a conversa (em partes, se for grande) e devolve o resultado somado. Todas as partes levam o mesmo título e
 * destino (caem na mesma conversa); só a última pede o resumo.
 */
export async function importarConversa(
  destino: { kind: DestinoDoWhatsApp; slug: string },
  arquivo: { nome: string; texto: string; anexos: string[] },
  aoAndar: (enviadas: number, total: number) => void,
  signal?: AbortSignal,
): Promise<ResultadoDaImportacao> {
  const partes = partesDoTexto(arquivo.texto);
  let total: ResultadoDaImportacao | null = null;
  for (let i = 0; i < partes.length; i += 1) {
    const corpo = await apiRequest<unknown>('whatsapp/import', {
      method: 'POST',
      signal,
      json: {
        ...filtroDo(destino),
        filename: arquivo.nome,
        text: partes[i],
        ...(i === 0 && arquivo.anexos.length ? { media_files: arquivo.anexos.slice(0, 2000) } : {}),
        ...(partes.length > 1 ? { title: tituloDoArquivo(arquivo.nome) } : {}),
        timezone: 'America/Sao_Paulo',
        summarize: i === partes.length - 1,
      },
    });
    const r = mapearResultado(corpo);
    total = total ? somarResultados(total, r) : r;
    aoAndar(i + 1, partes.length);
  }
  return total!;
}

/** "12 mar 2026" (ou "12 mar" sem o ano), no fuso de São Paulo, igual em qualquer navegador. */
export function diaMes(iso: string, comAno = false): string {
  const t = new Date(iso);
  if (!Number.isFinite(t.getTime())) return '';
  const partes = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', year: comAno ? 'numeric' : undefined, timeZone: 'America/Sao_Paulo' }).formatToParts(t);
  return partes
    .filter((p) => p.type === 'day' || p.type === 'month' || p.type === 'year')
    .map((p) => p.value.replace('.', ''))
    .join(' ');
}

/** Período da conversa em texto curto ("12 mar 2026 a 29 out 2026"). */
export function periodoDaConversa(i: { from: string | null; to: string | null }): string {
  const d = (iso: string | null) => (iso ? diaMes(iso, true) || null : null);
  const a = d(i.from);
  const b = d(i.to);
  return a && b ? (a === b ? a : `${a} a ${b}`) : a ?? b ?? 'período desconhecido';
}
