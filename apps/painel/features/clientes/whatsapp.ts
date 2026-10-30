// WhatsApp na seção Clientes (pedido do Gabriel, 2026-10-30): importar a conversa exportada do WhatsApp para um cliente
// ou para um projeto, e ler as mensagens e as métricas das conversas para a carta comercial. O backend é da sessão
// whatsapp-backend (contrato em docs/integracoes/painel-whatsapp.md); enquanto a rota não existe, 404 vira "ainda não
// ligado" e a tela não inventa nada.
//
// O arquivo não atravessa o BFF como binário (o proxy lê o corpo como texto e a Vercel corta acima de 4,5 MB): o .zip é
// aberto aqui no navegador (só o `.txt` da conversa; a mídia fica de fora), e o texto vai em JSON, em partes de até
// ~3 MB cortadas em quebra de linha. O parser do formato do WhatsApp é do backend (fonte única).

import { ApiError, apiRequest } from '../../lib/http';
import { type Linha, ehLinha, linhas, numeroOu, texto, textoOu } from '../../lib/valores';

export type DestinoDoWhatsApp = 'client' | 'project';
export type EstadoDaImportacao = 'receiving' | 'processing' | 'done' | 'failed';

export interface Importacao {
  id: string;
  status: EstadoDaImportacao;
  target_kind: DestinoDoWhatsApp;
  target_slug: string;
  file_name: string;
  parts_received: number;
  part_total: number;
  messages: number;
  participants: { name: string; messages: number }[];
  first_at: string | null;
  last_at: string | null;
  error: string | null;
  created_at: string;
}

export interface MensagemDoWhatsApp {
  id: string;
  at: string;
  author: string;
  text: string;
  target_kind: DestinoDoWhatsApp | null;
  target_slug: string | null;
  client_slug: string | null;
  source: 'import' | 'live';
  from_partner: boolean;
}

export interface MetricasDoWhatsApp {
  messages: number;
  conversations: number;
  imports: number;
  last_message_at: string | null;
  by_client: { client_slug: string; messages: number; last_message_at: string | null; last_author: string | null }[];
}

/** O que voltou de uma rota do WhatsApp: o dado, ou "ainda não ligado" (404 da rota que o backend ainda não publicou). */
export type Resposta<T> = { ligado: true; dado: T } | { ligado: false };

const ESTADOS: readonly EstadoDaImportacao[] = ['receiving', 'processing', 'done', 'failed'];

// ---------------------------------------------------------------- mapeadores (puros, testados)
export function mapearImportacao(v: Linha): Importacao {
  return {
    id: textoOu(v.id, ''),
    status: ESTADOS.includes(v.status as EstadoDaImportacao) ? (v.status as EstadoDaImportacao) : 'processing',
    target_kind: v.target_kind === 'project' ? 'project' : 'client',
    target_slug: textoOu(v.target_slug, ''),
    file_name: textoOu(v.file_name, 'conversa.txt'),
    parts_received: numeroOu(v.parts_received, 0),
    part_total: numeroOu(v.part_total, 1),
    messages: numeroOu(v.messages, 0),
    participants: linhas(v.participants)
      .map((p) => ({ name: textoOu(p.name, ''), messages: numeroOu(p.messages, 0) }))
      .filter((p) => p.name),
    first_at: texto(v.first_at),
    last_at: texto(v.last_at),
    error: texto(v.error),
    created_at: textoOu(v.created_at, ''),
  };
}

export function mapearMensagem(v: Linha): MensagemDoWhatsApp {
  return {
    id: textoOu(v.id, ''),
    at: textoOu(v.at, ''),
    author: textoOu(v.author, 'WhatsApp'),
    text: textoOu(v.text, ''),
    target_kind: v.target_kind === 'project' ? 'project' : v.target_kind === 'client' ? 'client' : null,
    target_slug: texto(v.target_slug),
    client_slug: texto(v.client_slug) ?? (v.target_kind === 'client' ? texto(v.target_slug) : null),
    source: v.source === 'live' ? 'live' : 'import',
    from_partner: v.from_partner === true,
  };
}

export function mapearMetricas(v: unknown): MetricasDoWhatsApp {
  const corpo = ehLinha(v) ? v : {};
  const t = ehLinha(corpo.totals) ? corpo.totals : {};
  return {
    messages: numeroOu(t.messages, 0),
    conversations: numeroOu(t.conversations, 0),
    imports: numeroOu(t.imports, 0),
    last_message_at: texto(t.last_message_at),
    by_client: linhas(corpo.by_client)
      .map((c) => ({
        client_slug: textoOu(c.client_slug, ''),
        messages: numeroOu(c.messages, 0),
        last_message_at: texto(c.last_message_at),
        last_author: texto(c.last_author),
      }))
      .filter((c) => c.client_slug),
  };
}

// ---------------------------------------------------------------- arquivo exportado (puro, testado)
/** Tamanho máximo de cada parte enviada (abaixo do corte de 4,5 MB da Vercel, com folga para o JSON). */
export const TAMANHO_DA_PARTE = 3_000_000;

/** Corta o texto em partes de até `limite` caracteres, sempre numa quebra de linha (uma mensagem nunca se parte). */
export function partesDoTexto(conteudo: string, limite = TAMANHO_DA_PARTE): string[] {
  if (conteudo.length <= limite) return [conteudo];
  const partes: string[] = [];
  let inicio = 0;
  while (inicio < conteudo.length) {
    let fim = Math.min(conteudo.length, inicio + limite);
    if (fim < conteudo.length) {
      const quebra = conteudo.lastIndexOf('\n', fim - 1);
      if (quebra > inicio) fim = quebra + 1;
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

/** A conversa dentro do .zip exportado: `_chat.txt` (iPhone), `Conversa do WhatsApp com X.txt` (Android) ou o maior .txt. */
export function escolherTxtDoZip(nomes: string[]): string | null {
  const txts = nomes.filter((n) => /\.txt$/i.test(n) && !n.startsWith('__MACOSX/'));
  return txts.find((n) => /(^|\/)_chat\.txt$/i.test(n)) ?? txts.find((n) => /whatsapp/i.test(n)) ?? txts[0] ?? null;
}

/** Texto da conversa a partir do arquivo escolhido (.txt direto, ou o .txt de dentro do .zip). */
export async function lerConversaExportada(arquivo: File): Promise<{ texto: string; nome: string }> {
  const bytes = await bytesDe(arquivo);
  const ehZip = bytes.length > 4 && bytes[0] === 0x50 && bytes[1] === 0x4b;
  if (!ehZip) return { texto: new TextDecoder().decode(bytes).replace(/^﻿/, ''), nome: arquivo.name };
  const entradas = entradasDoZip(bytes);
  const nome = escolherTxtDoZip(entradas.map((e) => e.nome));
  const e = entradas.find((x) => x.nome === nome);
  if (!e) throw new Error('Não achei o .txt da conversa dentro do .zip. Exporte de novo pelo WhatsApp ("Exportar conversa").');
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const inicio = e.inicioLocal + 30 + v.getUint16(e.inicioLocal + 26, true) + v.getUint16(e.inicioLocal + 28, true);
  const dados = bytes.subarray(inicio, inicio + e.tamanhoComprimido);
  const cru = e.metodo === 0 ? dados : e.metodo === 8 ? await inflar(dados) : null;
  if (!cru) throw new Error('O .zip usa uma compressão que o navegador não abre; envie o .txt da conversa.');
  return { texto: new TextDecoder().decode(cru).replace(/^﻿/, ''), nome: e.nome.split('/').pop() || e.nome };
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

export function buscarMetricasDoWhatsApp(dias = 7, signal?: AbortSignal): Promise<Resposta<MetricasDoWhatsApp>> {
  return talvez(async () => mapearMetricas(await apiRequest<unknown>(`whatsapp/metrics${busca({ days: dias })}`, { signal })));
}

export function buscarMensagensDoWhatsApp(
  filtro: { target_kind?: DestinoDoWhatsApp; target_slug?: string; limit?: number },
  signal?: AbortSignal,
): Promise<Resposta<MensagemDoWhatsApp[]>> {
  return talvez(async () => {
    const corpo = await apiRequest<unknown>(`whatsapp/messages${busca({ ...filtro, limit: filtro.limit ?? 20 })}`, { signal });
    return linhas(ehLinha(corpo) ? corpo.messages : []).map(mapearMensagem);
  });
}

export function listarImportacoes(target_kind: DestinoDoWhatsApp, target_slug: string, signal?: AbortSignal): Promise<Resposta<Importacao[]>> {
  return talvez(async () => {
    const corpo = await apiRequest<unknown>(`whatsapp/imports${busca({ target_kind, target_slug })}`, { signal });
    return linhas(ehLinha(corpo) ? corpo.imports : []).map(mapearImportacao);
  });
}

export async function buscarImportacao(id: string, signal?: AbortSignal): Promise<Importacao> {
  const corpo = await apiRequest<unknown>(`whatsapp/imports/${encodeURIComponent(id)}`, { signal });
  const l = ehLinha(corpo) ? corpo : {};
  return mapearImportacao(ehLinha(l.import) ? l.import : l);
}

/**
 * Manda a conversa em partes (`aoAndar` recebe quantas partes já foram) e devolve a importação criada. A primeira parte
 * cria a importação; as outras levam o `import_id`.
 */
export async function enviarConversa(
  destino: { kind: DestinoDoWhatsApp; slug: string },
  arquivo: { nome: string; texto: string },
  aoAndar: (enviadas: number, total: number) => void,
  signal?: AbortSignal,
): Promise<Importacao> {
  const partes = partesDoTexto(arquivo.texto);
  let importacao: Importacao | null = null;
  for (let i = 0; i < partes.length; i += 1) {
    const corpo = await apiRequest<unknown>('whatsapp/imports', {
      method: 'POST',
      signal,
      json: {
        target_kind: destino.kind,
        target_slug: destino.slug,
        file_name: arquivo.nome,
        text: partes[i],
        part_index: i + 1,
        part_total: partes.length,
        import_id: importacao?.id ?? null,
      },
    });
    const l = ehLinha(corpo) ? corpo : {};
    importacao = mapearImportacao(ehLinha(l.import) ? l.import : l);
    aoAndar(i + 1, partes.length);
  }
  return importacao!;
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
export function periodoDaConversa(i: Pick<Importacao, 'first_at' | 'last_at'>): string {
  const d = (iso: string | null) => (iso ? diaMes(iso, true) || null : null);
  const a = d(i.first_at);
  const b = d(i.last_at);
  return a && b ? (a === b ? a : `${a} a ${b}`) : a ?? b ?? 'período desconhecido';
}

