// Carta de navegação comercial (pedido do Gabriel, 2026-10-30): o funil do CRM como uma rota interestelar. Cada etapa é
// um portal de salto (Entrada, Em contato, Follow-up, Em proposta); o fechamento é a sede da Sintetica, o porto onde os
// negócios ganhos atracam e os clientes da carteira orbitam como planetas. Cada negócio é um cargueiro no trecho da
// etapa em que está: o tamanho é o valor (12 meses), o brilho é quão recente foi o último contato, o alerta pisca quando
// o próximo passo ou uma tarefa comercial venceu ou quando o cliente espera a nossa resposta no WhatsApp há mais de um
// dia, e os quentes vão mais perto do próximo portal.
// Tudo aqui é puro (testado em tests/unit/comercial.test.ts): a tela só desenha o que sai daqui. Só dado real.

import { valorDoNegocio, formatarTicket } from '../api';
import { ETAPAS, type Atividade, type Cliente, type Etapa, type NegocioDoCrm, type Temperatura, type TipoDeAtividade } from '../types';
import type { MetricasDoWhatsApp } from '../whatsapp';

export type Formato = 'paisagem' | 'retrato';

const DIA = 86_400_000;
/** Atividades que são conversa com o cliente (o resto é trabalho interno: pesquisa, Drive, repositório, tarefa). */
export const CONTATOS: readonly TipoDeAtividade[] = ['call', 'meeting', 'email', 'note', 'proposal'];
/** Dias sem contato a partir dos quais a nave fica no brilho mínimo. */
export const DIAS_ATE_APAGAR = 30;
/** Cliente esperando a nossa resposta no WhatsApp há mais que isto vira alerta. */
export const ESPERA_MAXIMA_MS = 24 * 3_600_000;

export interface UltimoContato {
  /** quando foi */
  em: string;
  /** de onde veio: o tipo da atividade, `whatsapp`, ou `movimento` (só trabalho interno, nenhum contato ainda) */
  tipo: TipoDeAtividade | 'whatsapp' | 'movimento';
  titulo: string;
}

const tempo = (iso: string | null | undefined) => {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isFinite(t) ? t : null;
};

/**
 * O último contato com o cliente: a atividade de conversa mais recente ou a última mensagem de WhatsApp; sem nenhum
 * contato, o último movimento (qualquer atividade, ou a última gravação do negócio).
 */
export function ultimoContato(
  atividades: readonly Atividade[],
  whatsapp: { last_message_at: string | null; last_author: string | null } | null,
  reserva: { em: string | null; titulo: string } | null,
): UltimoContato | null {
  let melhor: UltimoContato | null = null;
  for (const a of atividades) {
    if (!CONTATOS.includes(a.kind)) continue;
    const t = tempo(a.created_at);
    if (t !== null && (!melhor || t > Date.parse(melhor.em))) melhor = { em: a.created_at, tipo: a.kind, titulo: a.title };
  }
  const tw = tempo(whatsapp?.last_message_at);
  if (whatsapp && tw !== null && (!melhor || tw > Date.parse(melhor.em))) {
    melhor = { em: whatsapp.last_message_at!, tipo: 'whatsapp', titulo: whatsapp.last_author ? `WhatsApp de ${whatsapp.last_author}` : 'WhatsApp' };
  }
  if (melhor) return melhor;
  let mov: UltimoContato | null = null;
  for (const a of atividades) {
    const t = tempo(a.created_at);
    if (t !== null && (!mov || t > Date.parse(mov.em))) mov = { em: a.created_at, tipo: 'movimento', titulo: a.title };
  }
  if (mov) return mov;
  return reserva?.em && tempo(reserva.em) !== null ? { em: reserva.em, tipo: 'movimento', titulo: reserva.titulo } : null;
}

/** Brilho da nave: 1 com contato de hoje, caindo até 0,35 com {@link DIAS_ATE_APAGAR} dias ou mais (ou nenhum). */
export function brilhoDoContato(em: string | null, agora: number): number {
  const t = tempo(em);
  if (t === null) return 0.35;
  const dias = Math.max(0, (agora - t) / DIA);
  return Math.round(Math.max(0.35, 1 - (dias / DIAS_ATE_APAGAR) * 0.65) * 100) / 100;
}

/** Tarefas comerciais abertas que já venceram (data de vencimento antes de agora e não feitas). */
export function tarefasVencidas(atividades: readonly Atividade[], agora: number): Atividade[] {
  return atividades.filter((a) => a.kind === 'task' && !a.done_at && (tempo(a.due_at) ?? Infinity) < agora);
}

/** O cliente espera a nossa resposta no WhatsApp há mais de um dia. */
export function esperaDemais(desde: string | null | undefined, agora: number): boolean {
  const t = tempo(desde);
  return t !== null && agora - t > ESPERA_MAXIMA_MS;
}

/** O negócio está atrasado: o próximo passo venceu, alguma tarefa comercial venceu ou o cliente espera resposta. */
export function negocioAtrasado(d: Pick<NegocioDoCrm, 'outcome' | 'next_step_at'>, vencidas: number, agora: number, esperandoDesde: string | null = null): boolean {
  if (d.outcome !== 'open') return false;
  return (tempo(d.next_step_at) ?? Infinity) < agora || vencidas > 0 || esperaDemais(esperandoDesde, agora);
}

// ---------------------------------------------------------------- métricas do HUD
export interface MetricaDaEtapa {
  id: Etapa;
  nome: string;
  quantidade: number;
  valor: number;
  /** média de dias que os negócios abertos estão parados nesta etapa (desde a última troca de etapa) */
  diasMedios: number | null;
  /** quantos negócios chegaram até aqui ou passaram (no fechamento, só os ganhos) */
  alcance: number;
  /** % dos que chegaram à etapa anterior e chegaram a esta (a passagem do portal); nula na primeira */
  passagem: number | null;
}

export interface Atrasado {
  slug: string;
  nome: string;
  titulo: string;
  venceu: string;
}

export interface MetricasDoComercial {
  valorAberto: number;
  valorGanho: number;
  abertos: number;
  ganhos: number;
  perdidos: number;
  semTicket: number;
  etapas: MetricaDaEtapa[];
  /** atividades de conversa (ligação, reunião, e-mail, nota, proposta) nos últimos 7 dias */
  contatosDaSemana: number;
  /** tudo o que se mexeu nos últimos 7 dias (inclui o trabalho do Vega: pesquisa, Drive) */
  movimentosDaSemana: number;
  /** mensagens de WhatsApp na semana corrente; nulo enquanto a rota do WhatsApp não está no ar */
  mensagensDaSemana: number | null;
  atrasados: Atrasado[];
  /** taxa de vitória entre os fechados (ganho / (ganho + perdido)); nula sem nenhum fechado */
  vitoria: number | null;
}

const indice = (e: Etapa) => ETAPAS.findIndex((x) => x.id === e);

export function metricasDoComercial(
  deals: readonly NegocioDoCrm[],
  atividades: ReadonlyMap<string, readonly Atividade[]>,
  whatsapp: MetricasDoWhatsApp | null,
  agora: number,
): MetricasDoComercial {
  const abertos = deals.filter((d) => d.outcome === 'open');
  const ganhos = deals.filter((d) => d.outcome === 'won');
  const perdidos = deals.filter((d) => d.outcome === 'lost');
  // não se sabe em que etapa um perdido caiu (ele vai para o fechamento): conta só como entrada
  const chegou = (k: number) =>
    deals.filter((d) => (d.outcome === 'lost' ? k === 0 : ETAPAS[k]!.id === 'closed' ? d.outcome === 'won' : indice(d.stage) >= k)).length;
  const etapas = ETAPAS.map((e, k): MetricaDaEtapa => {
    const nela = deals.filter((d) => d.stage === e.id && d.outcome !== 'lost');
    const parados = nela.filter((d) => d.outcome === 'open').map((d) => tempo(d.stage_changed_at)).filter((t): t is number => t !== null);
    const alcance = chegou(k);
    const antes = k > 0 ? chegou(k - 1) : 0;
    return {
      id: e.id,
      nome: e.nome,
      quantidade: nela.length,
      valor: nela.reduce((s, d) => s + valorDoNegocio(d), 0),
      diasMedios: parados.length ? Math.round((parados.reduce((s, t) => s + (agora - t) / DIA, 0) / parados.length) * 10) / 10 : null,
      alcance,
      passagem: k === 0 ? null : antes > 0 ? Math.round((alcance / antes) * 100) : null,
    };
  });
  const semana = agora - 7 * DIA;
  let contatos = 0;
  let movimentos = 0;
  const atrasados: Atrasado[] = [];
  const nomes = new Map(deals.map((d) => [d.client.slug, d.client.name]));
  atividades.forEach((lista, slug) => {
    for (const a of lista) {
      const t = tempo(a.created_at);
      if (t !== null && t >= semana && t <= agora) {
        movimentos += 1;
        if (CONTATOS.includes(a.kind)) contatos += 1;
      }
    }
    for (const a of tarefasVencidas(lista, agora)) atrasados.push({ slug, nome: nomes.get(slug) ?? slug, titulo: a.title, venceu: a.due_at! });
  });
  for (const d of abertos) {
    if ((tempo(d.next_step_at) ?? Infinity) < agora) atrasados.push({ slug: d.client.slug, nome: d.client.name, titulo: d.next_step ?? d.title, venceu: d.next_step_at! });
  }
  for (const w of whatsapp?.itens ?? []) {
    if (!esperaDemais(w.waiting_reply_since, agora)) continue;
    const ultima = w.last_message?.body ? `: "${w.last_message.body.slice(0, 80)}"` : '';
    atrasados.push({ slug: w.client_slug, nome: w.client_name, titulo: `Esperando a nossa resposta no WhatsApp${ultima}`, venceu: w.waiting_reply_since! });
  }
  atrasados.sort((a, b) => Date.parse(a.venceu) - Date.parse(b.venceu));
  return {
    valorAberto: abertos.reduce((s, d) => s + valorDoNegocio(d), 0),
    valorGanho: ganhos.reduce((s, d) => s + valorDoNegocio(d), 0),
    abertos: abertos.length,
    ganhos: ganhos.length,
    perdidos: perdidos.length,
    semTicket: abertos.filter((d) => d.ticket_cents === null).length,
    etapas,
    contatosDaSemana: contatos,
    movimentosDaSemana: movimentos,
    mensagensDaSemana: whatsapp ? whatsapp.mensagensNaSemana : null,
    atrasados,
    vitoria: ganhos.length + perdidos.length > 0 ? Math.round((ganhos.length / (ganhos.length + perdidos.length)) * 100) : null,
  };
}

// ---------------------------------------------------------------- geometria da carta
export interface Ponto {
  x: number;
  y: number;
}

export interface Portal extends Ponto {
  etapa: Etapa;
  nome: string;
  tamanho: number;
  /** ângulo da rota ao passar pelo portal, em graus (o anel se vira para o trecho seguinte) */
  angulo: number;
  /** onde fica o rótulo: embaixo (paisagem) ou do lado oposto ao trecho seguinte (retrato, onde a rota desce) */
  rotulo: 'baixo' | 'esquerda' | 'direita';
  /** o dado que põe o portal neste lugar (campo `porque`, padrão de features/agentes/frota/POSICOES.md) */
  porque: string;
}

export interface Nave extends Ponto {
  id: string;
  slug: string;
  nome: string;
  titulo: string;
  etapa: Etapa;
  largura: number;
  /** ângulo do nariz em graus (0 = para a direita) */
  angulo: number;
  brilho: number;
  atrasado: boolean;
  temperatura: Temperatura;
  valor: number;
  ticket: string;
  diasNaEtapa: number | null;
  contato: UltimoContato | null;
  proximoPasso: string | null;
  proximoEm: string | null;
  estado: 'aberto' | 'ganho' | 'perdido';
  /** o dado que põe a nave neste lugar e neste tamanho */
  porque: string;
}

export interface PlanetaDaCarteira extends Ponto {
  slug: string;
  nome: string;
  /** chave da peça: o planeta próprio do cliente (pelo projeto ou pelo slug) quando existe no catálogo */
  chaves: string[];
  tamanho: number;
  brilho: number;
  contato: UltimoContato | null;
  porque: string;
}

export interface Carta {
  formato: Formato;
  largura: number;
  altura: number;
  portais: Portal[];
  porto: Ponto & { tamanho: number; porque: string };
  /** o caminho da rota (SVG `d`) passando pelos portais até o porto */
  rota: string;
  naves: Nave[];
  planetas: PlanetaDaCarteira[];
}

const GEOMETRIA: Record<Formato, { largura: number; altura: number; pontos: Ponto[]; portal: number; porto: number }> = {
  paisagem: {
    largura: 1600,
    altura: 860,
    pontos: [
      { x: 150, y: 450 },
      { x: 465, y: 340 },
      { x: 780, y: 500 },
      { x: 1095, y: 360 },
      { x: 1320, y: 450 },
    ],
    portal: 220,
    porto: 270,
  },
  retrato: {
    largura: 900,
    altura: 1760,
    pontos: [
      { x: 400, y: 170 },
      { x: 530, y: 500 },
      { x: 340, y: 830 },
      { x: 530, y: 1160 },
      { x: 450, y: 1470 },
    ],
    portal: 200,
    porto: 250,
  },
};

const graus = (a: Ponto, b: Ponto) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;

/** Curva suave pelos pontos (Catmull-Rom convertida em Bézier cúbica). */
export function caminhoSuave(p: readonly Ponto[]): string {
  if (p.length < 2) return '';
  const r = (n: number) => Math.round(n * 10) / 10;
  let d = `M ${r(p[0]!.x)} ${r(p[0]!.y)}`;
  for (let i = 0; i < p.length - 1; i += 1) {
    const p0 = p[Math.max(0, i - 1)]!;
    const p1 = p[i]!;
    const p2 = p[i + 1]!;
    const p3 = p[Math.min(p.length - 1, i + 2)]!;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${r(c1.x)} ${r(c1.y)} ${r(c2.x)} ${r(c2.y)} ${r(p2.x)} ${r(p2.y)}`;
  }
  return d;
}

/** Largura da nave pelo valor: sem ticket, a menor; com ticket, cresce pela raiz do valor até o maior da carta. */
export function larguraDaNave(valor: number, maior: number): number {
  if (valor <= 0 || maior <= 0) return 120;
  return Math.round(150 + 80 * Math.sqrt(Math.min(1, valor / maior)));
}

const ORDEM_DA_TEMPERATURA: Record<Temperatura, number> = { hot: 0, warm: 1, cold: 2 };

export interface EntradaDaCarta {
  deals: readonly NegocioDoCrm[];
  clientes: readonly Cliente[];
  atividades: ReadonlyMap<string, readonly Atividade[]>;
  whatsapp: MetricasDoWhatsApp | null;
  formato: Formato;
  agora: number;
}

export function montarCarta({ deals, clientes, atividades, whatsapp, formato, agora }: EntradaDaCarta): Carta {
  const g = GEOMETRIA[formato];
  const pts = g.pontos;
  const portais: Portal[] = ETAPAS.slice(0, 4).map((e, k) => ({
    etapa: e.id,
    nome: e.nome,
    x: pts[k]!.x,
    y: pts[k]!.y,
    tamanho: g.portal,
    angulo: graus(pts[k]!, pts[k + 1]!),
    rotulo: formato === 'paisagem' ? 'baixo' : pts[k + 1]!.x > pts[k]!.x ? 'esquerda' : 'direita',
    porque: `Portal ${k + 1} de 5 da rota: a etapa "${e.nome}" do CRM. A ordem é a do funil (Entrada, Em contato, Follow-up, Em proposta, Fechado) e a rota liga um portal ao seguinte até o porto.`,
  }));
  const porto = {
    ...pts[4]!,
    tamanho: g.porto,
    porque: 'O porto é a sede da Sintetica no fim do funil: onde os negócios ganhos atracam e os clientes ativos da carteira orbitam como planetas.',
  };
  const doWhats = new Map(
    (whatsapp?.itens ?? []).map((c) => [c.client_slug, { last_message_at: c.last_interaction_at, last_author: c.last_message?.author ?? null, esperando: c.waiting_reply_since }]),
  );
  const contatoDe = (slug: string, reserva: { em: string | null; titulo: string } | null) =>
    ultimoContato(atividades.get(slug) ?? [], doWhats.get(slug) ?? null, reserva);
  const maior = Math.max(0, ...deals.map((d) => valorDoNegocio(d)));

  const nave = (d: NegocioDoCrm, x: number, y: number, angulo: number, estado: Nave['estado']): Nave => {
    const contato = contatoDe(d.client.slug, { em: d.updated_at, titulo: 'Negócio atualizado' });
    const vencidas = tarefasVencidas(atividades.get(d.client.slug) ?? [], agora).length;
    const desde = tempo(d.stage_changed_at);
    const etapaNome = ETAPAS.find((e) => e.id === d.stage)?.nome ?? d.stage;
    const quente = d.temperature === 'hot' ? 'quente' : d.temperature === 'warm' ? 'morno' : 'frio';
    const porque =
      estado === 'ganho'
        ? `Atracada no porto porque o negócio foi ganho${d.closed_at ? ` em ${d.closed_at.slice(0, 10)}` : ''} (resultado do CRM). Tamanho: valor em 12 meses (${formatarTicket(d.ticket_cents, d.ticket_kind)}).`
        : estado === 'perdido'
          ? 'À deriva, fora da rota, em cinza: o negócio foi perdido (resultado do CRM).'
          : `No trecho do portal "${etapaNome}" porque o negócio está nessa etapa${desde !== null ? ` desde ${d.stage_changed_at.slice(0, 10)}` : ''}; mais perto do próximo portal quanto mais quente (temperatura ${quente}). Tamanho: valor em 12 meses (${d.ticket_cents === null ? 'sem ticket: a menor' : formatarTicket(d.ticket_cents, d.ticket_kind)}).`;
    return {
      id: d.id,
      slug: d.client.slug,
      nome: d.client.name,
      titulo: d.title,
      etapa: d.stage,
      x: Math.round(x),
      y: Math.round(y),
      largura: larguraDaNave(valorDoNegocio(d), maior),
      angulo: Math.round(angulo),
      brilho: estado === 'perdido' ? 0.3 : brilhoDoContato(contato?.em ?? null, agora),
      atrasado: negocioAtrasado(d, vencidas, agora, doWhats.get(d.client.slug)?.esperando ?? null),
      temperatura: d.temperature,
      valor: valorDoNegocio(d),
      ticket: formatarTicket(d.ticket_cents, d.ticket_kind),
      diasNaEtapa: desde !== null ? Math.max(0, Math.floor((agora - desde) / DIA)) : null,
      contato,
      proximoPasso: d.next_step ?? null,
      proximoEm: d.next_step_at ?? null,
      estado,
      porque,
    };
  };

  const naves: Nave[] = [];
  // trechos das etapas abertas: do portal da etapa até o próximo ponto; quente mais perto do próximo portal
  ETAPAS.slice(0, 4).forEach((e, k) => {
    const de = pts[k]!;
    const ate = pts[k + 1]!;
    const ang = graus(de, ate);
    const rad = (ang * Math.PI) / 180;
    const normal = { x: -Math.sin(rad), y: Math.cos(rad) };
    const nela = deals
      .filter((d) => d.stage === e.id && d.outcome !== 'lost')
      .sort((a, b) => ORDEM_DA_TEMPERATURA[a.temperature] - ORDEM_DA_TEMPERATURA[b.temperature] || a.position - b.position);
    const n = nela.length;
    // o último trecho acaba no porto (peça grande): as naves param antes dele
    const alcance = k === 3 ? 0.62 : 1;
    nela.forEach((d, i) => {
      // ao longo do trecho: de 0,74 (mais quente) a 0,3 (mais frio); de lado, alternando acima e abaixo da rota
      const t = alcance * (n === 1 ? (d.temperature === 'hot' ? 0.66 : d.temperature === 'warm' ? 0.52 : 0.36) : 0.74 - (0.44 * i) / (n - 1));
      const lado = n === 1 ? 0 : (i % 2 === 0 ? -1 : 1) * (64 + 48 * Math.floor(i / 2));
      naves.push(nave(d, de.x + (ate.x - de.x) * t + normal.x * lado, de.y + (ate.y - de.y) * t + normal.y * lado, ang, 'aberto'));
    });
  });

  // fechados: ganhos atracados na doca, de lado em relação à chegada da rota (em cima na paisagem, à direita no
  // retrato); perdidos à deriva, fora da rota
  const chegada = graus(pts[3]!, pts[4]!);
  const doca = chegada - 90;
  const ganhos = deals.filter((d) => d.outcome === 'won');
  ganhos.forEach((d, i) => {
    const a = ((doca + (i - (ganhos.length - 1) / 2) * 30) * Math.PI) / 180;
    const r = g.porto * 0.72;
    naves.push(nave(d, porto.x + Math.cos(a) * r, porto.y + Math.sin(a) * r, chegada, 'ganho'));
  });
  const perdidos = deals.filter((d) => d.outcome === 'lost');
  perdidos.forEach((d, i) => {
    const x = formato === 'paisagem' ? 1000 + i * 90 : 690 + (i % 2) * 110;
    const y = formato === 'paisagem' ? 770 - (i % 2) * 44 : 1250 - Math.floor(i / 2) * 80;
    naves.push(nave(d, x, y, chegada + 150 + i * 23, 'perdido'));
  });

  // carteira: clientes ativos em órbita do porto (os que já são da Sintetica)
  const ativos = clientes.filter((c) => c.status === 'active');
  const planetas: PlanetaDaCarteira[] = ativos.map((c, i) => {
    const total = Math.max(ativos.length, 1);
    // a órbita deixa livres a chegada da rota e a doca dos ganhos (vai de depois da doca até antes da chegada)
    const a = ((doca + 50 + (170 * (i + 0.5)) / total) * Math.PI) / 180;
    const r = g.porto * 0.84;
    const contato = contatoDe(c.slug, c.last_activity ? { em: c.last_activity.created_at, titulo: c.last_activity.title } : { em: c.updated_at, titulo: 'Cliente atualizado' });
    return {
      slug: c.slug,
      nome: c.name,
      chaves: [...c.projects.map((p) => p.slug), c.slug],
      x: Math.round(porto.x + Math.cos(a) * r),
      y: Math.round(porto.y + Math.sin(a) * r),
      tamanho: 74,
      brilho: brilhoDoContato(contato?.em ?? null, agora),
      contato,
      porque: `Em órbita do porto porque ${c.name} é cliente ativo da carteira (status "active" no CRM); o lugar na órbita segue a ordem da carteira. Brilho: último contato.`,
    };
  });

  return { formato, largura: g.largura, altura: g.altura, portais, porto, rota: caminhoSuave(pts), naves, planetas };
}
