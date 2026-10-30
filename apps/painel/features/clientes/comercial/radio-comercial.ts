// Rádio do comercial: as últimas interações com cada empresa (atividades do CRM e mensagens de WhatsApp) em falas
// curtas de rádio, no mesmo formato e na mesma cadeia de som do rádio da galáxia (lib/radio.ts). Puro e testado.
// Só dado real: a fala é o título da atividade ou o texto da mensagem, encurtado por `humanizar`.

import { humanizar, type Transmissao } from '../../../lib/radio';
import { NOME_DA_ATIVIDADE, type Atividade, type TipoDeAtividade } from '../types';
import { diaMes } from '../whatsapp';

/** A última mensagem de WhatsApp de um cliente (vem das métricas do WhatsApp: uma por cliente). */
export interface MensagemDoCanal {
  slug: string;
  author: string;
  body: string;
  sent_at: string;
}

export interface Interacao {
  id: string;
  em: string;
  slug: string;
  nome: string;
  /** quem falou: o autor da mensagem, o Vega ou a equipe */
  quem: string;
  tipo: TipoDeAtividade | 'whatsapp';
  texto: string;
}

const AGENTES = new Set(['panel_agent', 'vega', 'agent', 'grok', 'agente']);
/** O que vai ao rádio: conversa e compromisso com o cliente (o trabalho interno do Vega, Drive, repositório e pesquisa, fica de fora). */
export const NO_RADIO: readonly TipoDeAtividade[] = ['call', 'meeting', 'email', 'note', 'proposal', 'task'];

export function autorDaAtividade(createdBy: string): string {
  if (AGENTES.has(createdBy.toLowerCase())) return 'Vega';
  // os bots do Grok gravam como "grok-bot-1", "grok-bot-2"…
  if (/^grok[-_ ]?bot/i.test(createdBy)) return 'Grok';
  if (createdBy === 'human') return 'Equipe Sintetica';
  return createdBy;
}

/** A fala de uma atividade: tarefa com prazo diz o prazo; o resto diz o tipo quando ele ajuda ("Ligação: …"). */
export function falaDaAtividade(a: Pick<Atividade, 'kind' | 'title' | 'due_at' | 'done_at'>): string {
  const t = humanizar(a.title, 110);
  if (!t) return '';
  if (a.kind === 'task') return a.done_at ? `Feito: ${t}` : a.due_at ? `Para ${diaMes(a.due_at)}: ${t}` : t;
  if (['call', 'meeting', 'email', 'proposal'].includes(a.kind)) return `${NOME_DA_ATIVIDADE[a.kind]}: ${t}`;
  return t;
}

/** As interações mais recentes de todas as empresas (ou de uma), da mais nova para a mais antiga. */
export function interacoesRecentes(
  atividades: ReadonlyMap<string, readonly Atividade[]>,
  mensagens: readonly MensagemDoCanal[],
  nomes: ReadonlyMap<string, string>,
  limite = 12,
  slug?: string,
): Interacao[] {
  const todas: Interacao[] = [];
  atividades.forEach((lista, s) => {
    if (slug && s !== slug) return;
    for (const a of lista) {
      if (!NO_RADIO.includes(a.kind)) continue;
      const texto = falaDaAtividade(a);
      if (texto && a.created_at) todas.push({ id: a.id, em: a.created_at, slug: s, nome: nomes.get(s) ?? s, quem: autorDaAtividade(a.created_by), tipo: a.kind, texto });
    }
  });
  for (const m of mensagens) {
    if (!m.slug || (slug && m.slug !== slug)) continue;
    const texto = humanizar(m.body, 110);
    if (texto) todas.push({ id: `w-${m.slug}-${m.sent_at}`, em: m.sent_at, slug: m.slug, nome: nomes.get(m.slug) ?? m.slug, quem: m.author || 'WhatsApp', tipo: 'whatsapp', texto });
  }
  return todas.filter((i) => Number.isFinite(Date.parse(i.em))).sort((a, b) => Date.parse(b.em) - Date.parse(a.em)).slice(0, limite);
}

/**
 * A transmissão de um canal (uma empresa, ou o canal geral): as interações em ordem de acontecimento (a mais antiga
 * primeiro, como uma conversa). Sem nenhuma, nula (o canal fica quieto).
 */
export function transmissaoDasInteracoes(canal: string, interacoes: readonly Interacao[], maximo = 5): Transmissao | null {
  const falas = interacoes
    .slice(0, maximo)
    .reverse()
    .map((i) => ({ quem: { slug: i.slug, nome: canal === 'comercial' ? `${i.quem} · ${i.nome}` : i.quem, papel: null }, texto: i.texto, textoEn: null }));
  if (!falas.length) return null;
  return {
    slug: `comercial:${canal}`,
    geradoEm: interacoes[0]!.em,
    proximoEm: null,
    novidade: true,
    resumo: '',
    falas,
    audioUrl: null,
  };
}
