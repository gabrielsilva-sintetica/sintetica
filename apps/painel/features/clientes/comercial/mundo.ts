// O mundo da carta comercial em vários níveis de zoom (pedido do Gabriel, 31/10/2026: "constelações se formando, processos
// comerciais e negociações acontecendo, narrativas cada vez melhores"). Tudo puro e testado (tests/unit/comercial-mundo.test.ts):
// a tela só desenha o que sai daqui. Regra de ouro: SÓ dado real. O que não tem dado por trás não existe aqui (o interior de um
// negócio só tem as partes que têm dado; a constelação só tem as ligações que têm motivo; a equipe só tem quem trabalhou).
// Cada coisa carrega `porque` (o dado que a põe naquele lugar), no padrão de features/agentes/frota/POSICOES.md.
//
// Níveis (zoom relativo ao quadro que mostra a carta inteira; 1 = a carta cabe no palco):
//   L0 a carta inteira · L1 cada portal vira estação com doca · L2 o interior do negócio (a empresa como planeta, com a proposta,
//   o contrato, os contatos e as atividades como partes) · L3 gente e agentes trabalhando (Vega, Edwin, workers, equipe humana).

import type { PedidoDoEdwin } from '../../edwin/api';
import type { VersaoDaProposta } from '../proposta/campos';
import type { Atividade, Cliente, Etapa, NegocioDoCrm } from '../types';
import { ETAPAS } from '../types';
import type { MetricaDoWhatsApp } from '../whatsapp';
import type { Carta, Nave, Ponto, PlanetaDaCarteira } from './carta';
import { esperaDemais } from './carta';
import { autorDaAtividade } from './radio-comercial';

const DIA = 86_400_000;
const HORA = 3_600_000;
const tempo = (iso: string | null | undefined) => {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isFinite(t) ? t : null;
};
const limitar = (x: number) => Math.min(1, Math.max(0, x));

// ---------------------------------------------------------------- níveis

export type Nivel = 0 | 1 | 2 | 3;

/** Zoom relativo (1 = a carta inteira no palco) em que cada nível começa. */
export const LIMIAR_DO_NIVEL = { l1: 1.8, l2: 4.4, l3: 6.2 } as const;
/** O maior zoom relativo: a nave maior enche o palco com folga. */
export const ZOOM_RELATIVO_MAXIMO = 12;
/** O menor: um pouco além da carta inteira (afastar daqui devolve ao Universo). */
export const ZOOM_RELATIVO_MINIMO = 0.7;

export function nivelDoZoom(rel: number): Nivel {
  return rel >= LIMIAR_DO_NIVEL.l3 ? 3 : rel >= LIMIAR_DO_NIVEL.l2 ? 2 : rel >= LIMIAR_DO_NIVEL.l1 ? 1 : 0;
}

const rampa = (z: number, de: number, ate: number) => limitar((z - de) / (ate - de));

/** O quanto de cada nível está à vista (0 a 1): as peças aparecem e somem em rampa, sem salto. */
export function visibilidadeDosNiveis(rel: number): { n1: number; n2: number; n3: number } {
  return {
    n1: rampa(rel, LIMIAR_DO_NIVEL.l1 * 0.78, LIMIAR_DO_NIVEL.l1 * 1.1),
    n2: rampa(rel, LIMIAR_DO_NIVEL.l2 * 0.82, LIMIAR_DO_NIVEL.l2 * 1.12),
    n3: rampa(rel, LIMIAR_DO_NIVEL.l3 * 0.8, LIMIAR_DO_NIVEL.l3 * 1.1),
  };
}

// ---------------------------------------------------------------- docas (L1)

export interface Doca {
  /** `portal:<etapa>` ou `porto` */
  chave: string;
  etapa: Etapa | 'porto';
  /** a porta está aberta: alguma nave passou por aqui nas últimas 48 h */
  aberta: boolean;
  /** negócios que passaram pela doca nos últimos 7 dias, a mais recente primeiro */
  passagens: { id: string; slug: string; nome: string; em: string; tipo: 'saiu' | 'atracou'; /** passou há menos de 48 h: a tela anima a saída ou a atracação */ recente: boolean }[];
  porque: string;
}

const JANELA_DA_PORTA = 48 * HORA;
const JANELA_DA_DOCA = 7 * DIA;

/**
 * As docas: cada portal tem uma doca por onde as naves saem para o trecho dele, e o porto tem a doca onde os ganhos atracam.
 * Uma nave "saiu" da doca do portal da etapa dela quando entrou nessa etapa (`stage_changed_at`); "atracou" quando o negócio
 * foi ganho (`closed_at`). A porta fica aberta 48 h depois da passagem.
 */
export function docasDaCarta(deals: readonly NegocioDoCrm[], agora: number): Doca[] {
  const docas: Doca[] = ETAPAS.slice(0, 4).map((e) => {
    const passagens = deals
      .filter((d) => d.stage === e.id && d.outcome === 'open')
      .map((d) => ({ id: d.id, slug: d.client.slug, nome: d.client.name, em: d.stage_changed_at, t: tempo(d.stage_changed_at) }))
      .filter((p): p is typeof p & { t: number } => p.t !== null && agora - p.t <= JANELA_DA_DOCA && agora >= p.t)
      .sort((a, b) => b.t - a.t)
      .map((p) => ({ id: p.id, slug: p.slug, nome: p.nome, em: p.em, tipo: 'saiu' as const, recente: agora - p.t <= JANELA_DA_PORTA }));
    const aberta = passagens.some((p) => p.recente);
    return {
      chave: `portal:${e.id}`,
      etapa: e.id,
      aberta,
      passagens,
      porque: passagens.length
        ? `A doca do portal "${e.nome}" tem ${passagens.length} ${passagens.length === 1 ? 'passagem' : 'passagens'} nos últimos 7 dias (data de entrada na etapa, do CRM)${aberta ? '; a porta está aberta porque a última foi há menos de 48 h' : '; a porta está fechada, sem passagem há mais de 48 h'}.`
        : `A doca do portal "${e.nome}" não teve passagem nos últimos 7 dias (nenhum negócio entrou nesta etapa); a porta fica fechada.`,
    };
  });
  const atracou = deals
    .filter((d) => d.outcome === 'won')
    .map((d) => ({ id: d.id, slug: d.client.slug, nome: d.client.name, em: d.closed_at ?? d.updated_at, t: tempo(d.closed_at ?? d.updated_at) }))
    .filter((p): p is typeof p & { t: number } => p.t !== null && agora - p.t <= JANELA_DA_DOCA && agora >= p.t)
    .sort((a, b) => b.t - a.t)
    .map((p) => ({ id: p.id, slug: p.slug, nome: p.nome, em: p.em, tipo: 'atracou' as const, recente: agora - p.t <= JANELA_DA_PORTA }));
  docas.push({
    chave: 'porto',
    etapa: 'porto',
    aberta: atracou.some((p) => p.recente),
    passagens: atracou,
    porque: atracou.length
      ? `${atracou.length} ${atracou.length === 1 ? 'negócio atracou' : 'negócios atracaram'} no porto nos últimos 7 dias (data de fechamento, do CRM).`
      : 'Nenhum negócio foi ganho nos últimos 7 dias; a doca do porto fica fechada.',
  });
  return docas;
}

// ---------------------------------------------------------------- interior do negócio (L2)

export type TipoDeParte = 'proposta' | 'contrato' | 'contatos' | 'reunioes' | 'whatsapp' | 'atividades' | 'passo';

/** O lugar de cada tipo no anel é fixo (em graus, 0 = direita, horário): documentos em cima, pessoas à direita, conversa embaixo, compromisso à esquerda. */
export const ANGULO_DA_PARTE: Record<TipoDeParte, number> = {
  proposta: -128,
  contrato: -52,
  contatos: 8,
  reunioes: 56,
  whatsapp: 112,
  atividades: 160,
  passo: -178,
};

export const NOME_DA_PARTE: Record<TipoDeParte, string> = {
  proposta: 'Proposta',
  contrato: 'Contrato',
  contatos: 'Contatos',
  reunioes: 'Reuniões',
  whatsapp: 'WhatsApp',
  atividades: 'Atividades',
  passo: 'Próximo passo',
};

export interface Parte {
  chave: string;
  slug: string;
  negocioId: string;
  tipo: TipoDeParte;
  nome: string;
  /** uma frase com o dado */
  resumo: string;
  quantidade: number;
  /** viva = acontecendo agora; feita = entregue; espera = existe mas parada; alerta = vencida ou esperando resposta */
  estado: 'viva' | 'feita' | 'espera' | 'alerta';
  angulo: number;
  porque: string;
}

export interface EntradaDasPartes {
  deal: NegocioDoCrm;
  cliente: Cliente | null;
  atividades: readonly Atividade[];
  /** versões da proposta (só buscadas para negócios em proposta ou ganhos); nulo = não buscadas */
  versoes: readonly VersaoDaProposta[] | null;
  whatsapp: MetricaDoWhatsApp | null;
  agora: number;
}

const EM_ANDAMENTO = new Set(['generating', 'drafted', 'building']);

const antes = (iso: string | null | undefined, agora: number) => {
  const t = tempo(iso);
  if (t === null) return 'sem data';
  const d = Math.floor((agora - t) / DIA);
  if (d < 0) return `em ${-d} d`;
  if (agora - t < HORA) return 'agora há pouco';
  if (d < 1) return `há ${Math.floor((agora - t) / HORA)} h`;
  return `há ${d} d`;
};

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/** As partes que têm dado por trás; as que não têm dado simplesmente não existem. */
export function partesDoNegocio({ deal, cliente, atividades, versoes, whatsapp, agora }: EntradaDasPartes): Parte[] {
  const slug = deal.client.slug;
  const base = { slug, negocioId: deal.id };
  const partes: Parte[] = [];
  const atividade = (tipo: TipoDeParte) => ANGULO_DA_PARTE[tipo];

  // proposta: versões geradas pela frota (CLI a2a proposta) e atividades de proposta registradas
  const propostasAtividade = atividades.filter((a) => a.kind === 'proposal');
  const propostas = (versoes ?? []).filter((v) => v.kind === 'facilitada');
  const contratos = (versoes ?? []).filter((v) => v.kind === 'contrato');
  const todasVersoes = [...propostas, ...contratos];
  const geradas = todasVersoes.filter((v) => EM_ANDAMENTO.has(v.status));
  const pronta = [...propostas].filter((v) => v.status === 'ready').sort((a, b) => b.version - a.version)[0];
  if (propostas.length || propostasAtividade.length) {
    const ultimaAtividade = [...propostasAtividade].sort((a, b) => (tempo(b.created_at) ?? 0) - (tempo(a.created_at) ?? 0))[0];
    const emAndamento = geradas.filter((v) => v.kind === 'facilitada');
    partes.push({
      ...base,
      chave: `${deal.id}:proposta`,
      tipo: 'proposta',
      nome: NOME_DA_PARTE.proposta,
      quantidade: propostas.length || propostasAtividade.length,
      estado: emAndamento.length ? 'viva' : pronta ? 'feita' : 'espera',
      resumo: emAndamento.length
        ? `Sendo gerada pela frota (versão ${emAndamento[0]!.version}${emAndamento[0]!.director ? `, Diretor ${emAndamento[0]!.director}` : ''}).`
        : pronta
          ? `Versão ${pronta.version} pronta ${antes(pronta.finished_at ?? pronta.created_at, agora)}${propostas.length > 1 ? ` (${propostas.length} versões)` : ''}.`
          : propostas.length
            ? `${plural(propostas.length, 'versão', 'versões')}, nenhuma pronta ainda.`
            : `${plural(propostasAtividade.length, 'proposta registrada', 'propostas registradas')} no CRM; a última ${antes(ultimaAtividade?.created_at, agora)}.`,
      angulo: atividade('proposta'),
      porque: propostas.length
        ? `Existe${propostas.length > 1 ? 'm' : ''} ${plural(propostas.length, 'versão', 'versões')} da proposta deste negócio na área Proposta do CRM; fica em cima, no lugar dos documentos.`
        : `O CRM tem ${plural(propostasAtividade.length, 'atividade', 'atividades')} do tipo proposta neste cliente; fica em cima, no lugar dos documentos.`,
    });
  }

  // contrato: só negócio ganho; pronto quando existe versão de contrato pronta
  if (deal.outcome === 'won' || contratos.length) {
    const pronto = contratos.filter((v) => v.status === 'ready').sort((a, b) => b.version - a.version)[0];
    const andamento = contratos.filter((v) => EM_ANDAMENTO.has(v.status));
    partes.push({
      ...base,
      chave: `${deal.id}:contrato`,
      tipo: 'contrato',
      nome: NOME_DA_PARTE.contrato,
      quantidade: contratos.length,
      estado: andamento.length ? 'viva' : pronto ? 'feita' : 'espera',
      resumo: andamento.length
        ? 'Contrato sendo gerado pela frota.'
        : pronto
          ? `Contrato (versão ${pronto.version}) pronto ${antes(pronto.finished_at ?? pronto.created_at, agora)}.`
          : 'Negócio ganho; ainda sem versão de contrato pronta.',
      angulo: atividade('contrato'),
      porque: deal.outcome === 'won' ? 'O negócio está ganho (CRM): os campos da proposta viram o contrato de prestação de serviços; fica em cima, ao lado da proposta.' : 'Há versão de contrato gerada para este negócio; fica em cima, ao lado da proposta.',
    });
  }

  // contatos: pessoas do cadastro e quem decide
  const contatos = cliente?.contacts ?? [];
  const decisor = deal.decision_maker && !/a confirmar/i.test(deal.decision_maker) ? deal.decision_maker : null;
  if (contatos.length || decisor) {
    partes.push({
      ...base,
      chave: `${deal.id}:contatos`,
      tipo: 'contatos',
      nome: NOME_DA_PARTE.contatos,
      quantidade: contatos.length,
      estado: decisor ? 'viva' : 'espera',
      resumo: `${contatos.length ? plural(contatos.length, 'contato', 'contatos') : 'Nenhum contato no cadastro'}${decisor ? `; decide: ${decisor}` : '; quem decide ainda não foi confirmado'}.`,
      angulo: atividade('contatos'),
      porque: `Vem do cadastro da empresa (${plural(contatos.length, 'contato', 'contatos')}) e do campo "quem decide" do negócio; fica à direita, onde ficam as pessoas.`,
    });
  }

  // reuniões: marcadas (com data futura, não feitas) e feitas nos últimos 30 dias
  const reunioes = atividades.filter((a) => a.kind === 'meeting');
  const marcadas = reunioes.filter((a) => !a.done_at && (tempo(a.due_at) ?? -Infinity) >= agora).sort((a, b) => (tempo(a.due_at) ?? 0) - (tempo(b.due_at) ?? 0));
  const feitas = reunioes.filter((a) => (tempo(a.created_at) ?? 0) >= agora - 30 * DIA && !marcadas.includes(a));
  if (marcadas.length || feitas.length) {
    partes.push({
      ...base,
      chave: `${deal.id}:reunioes`,
      tipo: 'reunioes',
      nome: NOME_DA_PARTE.reunioes,
      quantidade: marcadas.length + feitas.length,
      estado: marcadas.length ? 'viva' : 'feita',
      resumo: marcadas.length ? `Marcada ${antes(marcadas[0]!.due_at, agora)}: ${marcadas[0]!.title}.` : `${plural(feitas.length, 'reunião', 'reuniões')} nos últimos 30 dias.`,
      angulo: atividade('reunioes'),
      porque: `${plural(marcadas.length + feitas.length, 'atividade', 'atividades')} do tipo reunião neste cliente (data de vencimento e de registro, do CRM); fica à direita, junto das pessoas.`,
    });
  }

  // WhatsApp: conversa importada ou ingerida do cliente
  const w = whatsapp?.client_slug === slug ? whatsapp : null;
  if (w && w.chats > 0) {
    const espera = esperaDemais(w.waiting_reply_since, agora);
    partes.push({
      ...base,
      chave: `${deal.id}:whatsapp`,
      tipo: 'whatsapp',
      nome: NOME_DA_PARTE.whatsapp,
      quantidade: w.messages,
      estado: espera ? 'alerta' : 'viva',
      resumo: `${plural(w.messages, 'mensagem', 'mensagens')}${w.messages_per_week ? ` (${String(Math.round(w.messages_per_week * 10) / 10).replace('.', ',')} por semana)` : ''}${espera ? `; o cliente espera a nossa resposta desde ${antes(w.waiting_reply_since, agora)}` : w.last_interaction_at ? `; a última ${antes(w.last_interaction_at, agora)}` : ''}.`,
      angulo: atividade('whatsapp'),
      porque: `${plural(w.chats, 'conversa', 'conversas')} de WhatsApp deste cliente (importação ou ingestão Periskope/Zombee); fica embaixo, no lugar da conversa.`,
    });
  }

  // atividades: o que se mexeu nos últimos 30 dias (inclui o trabalho do Vega)
  const recentes = atividades.filter((a) => (tempo(a.created_at) ?? 0) >= agora - 30 * DIA);
  if (recentes.length) {
    const ultima = [...recentes].sort((a, b) => (tempo(b.created_at) ?? 0) - (tempo(a.created_at) ?? 0))[0]!;
    partes.push({
      ...base,
      chave: `${deal.id}:atividades`,
      tipo: 'atividades',
      nome: NOME_DA_PARTE.atividades,
      quantidade: recentes.length,
      estado: agora - (tempo(ultima.created_at) ?? 0) <= 7 * DIA ? 'viva' : 'espera',
      resumo: `${plural(recentes.length, 'atividade', 'atividades')} em 30 dias; a última ${antes(ultima.created_at, agora)}: ${ultima.title}.`,
      angulo: atividade('atividades'),
      porque: `Soma das atividades registradas no CRM para este cliente nos últimos 30 dias (${plural(recentes.length, 'registro', 'registros')}); fica embaixo, junto da conversa.`,
    });
  }

  // próximo passo: o compromisso marcado no negócio
  if (deal.next_step || deal.next_step_at) {
    const vencido = deal.outcome === 'open' && (tempo(deal.next_step_at) ?? Infinity) < agora;
    partes.push({
      ...base,
      chave: `${deal.id}:passo`,
      tipo: 'passo',
      nome: NOME_DA_PARTE.passo,
      quantidade: 1,
      estado: vencido ? 'alerta' : 'viva',
      resumo: `${deal.next_step ?? 'Passo sem texto'}${deal.next_step_at ? ` (${vencido ? 'venceu' : 'para'} ${antes(deal.next_step_at, agora)})` : ''}.`,
      angulo: atividade('passo'),
      porque: `O negócio tem próximo passo registrado${deal.next_step_at ? ` com data (${vencido ? 'já passou' : 'ainda no prazo'})` : ''}; fica à esquerda, no lugar do compromisso.`,
    });
  }
  return partes;
}

// ---------------------------------------------------------------- equipe (L3)

export type PapelDeEquipe = 'vega' | 'edwin' | 'worker' | 'humano';

export const ANGULO_DO_PAPEL: Record<PapelDeEquipe, number> = { vega: -150, edwin: -30, worker: 30, humano: 150 };

export interface Membro {
  chave: string;
  slug: string;
  papel: PapelDeEquipe;
  nome: string;
  quantidade: number;
  ultimo: string | null;
  /** trabalhando = fez algo na última hora (Edwin: pedido em andamento) */
  trabalhando: boolean;
  /** só o Edwin: ouvindo (gravando/transcrevendo) ou enviando (planejando/pronto) */
  acao: 'ouvindo' | 'enviando' | null;
  /** só o Edwin: as partes por onde ele passa, em ordem */
  rota: TipoDeParte[];
  angulo: number;
  porque: string;
}

/** Que parte do interior cada tipo de bloco do Edwin toca. */
const PARTE_DO_BLOCO: Record<string, TipoDeParte> = {
  proposta: 'proposta',
  crm: 'passo',
  cliente: 'contatos',
  nota: 'atividades',
  tarefa: 'atividades',
  demanda: 'atividades',
  drive: 'atividades',
  chat: 'atividades',
  diretor: 'atividades',
};

const ESTADOS_DO_EDWIN_ATIVOS = new Set(['gravando', 'enviado', 'no_diretor', 'transcrevendo', 'transcrito', 'planejando']);

export function equipeDoNegocio(slug: string, atividades: readonly Atividade[], pedidos: readonly PedidoDoEdwin[], agora: number): Membro[] {
  const membros: Membro[] = [];
  const janela = agora - 30 * DIA;
  const por = new Map<PapelDeEquipe, { qtd: number; ultimo: number; nomes: Set<string> }>();
  for (const a of atividades) {
    const t = tempo(a.created_at);
    if (t === null || t < janela) continue;
    const autor = autorDaAtividade(a.created_by);
    const papel: PapelDeEquipe = autor === 'Vega' ? 'vega' : autor === 'Grok' ? 'worker' : 'humano';
    const g = por.get(papel) ?? { qtd: 0, ultimo: 0, nomes: new Set<string>() };
    g.qtd += 1;
    g.ultimo = Math.max(g.ultimo, t);
    g.nomes.add(autor);
    por.set(papel, g);
  }
  const iso = (t: number) => new Date(t).toISOString();
  const nomeDe = (papel: PapelDeEquipe, nomes: Set<string>) => (papel === 'vega' ? 'Vega' : papel === 'worker' ? 'Worker (Grok Bot)' : nomes.size === 1 ? [...nomes][0]! : 'Equipe Sintetica');
  (['vega', 'worker', 'humano'] as const).forEach((papel) => {
    const g = por.get(papel);
    if (!g) return;
    membros.push({
      chave: `${slug}:${papel}`,
      slug,
      papel,
      nome: nomeDe(papel, g.nomes),
      quantidade: g.qtd,
      ultimo: iso(g.ultimo),
      trabalhando: agora - g.ultimo <= HORA,
      acao: null,
      rota: [],
      angulo: ANGULO_DO_PAPEL[papel],
      porque: `${nomeDe(papel, g.nomes)} registrou ${plural(g.qtd, 'atividade', 'atividades')} neste cliente nos últimos 30 dias (campo "criado por" das atividades do CRM); a última ${antes(iso(g.ultimo), agora)}.`,
    });
  });
  const dele = pedidos.filter((p) => p.clients.some((c) => c.slug === slug) || p.context.clients.includes(slug));
  if (dele.length) {
    const ativos = dele.filter((p) => ESTADOS_DO_EDWIN_ATIVOS.has(p.status));
    const foco = ativos[0] ?? [...dele].sort((a, b) => (tempo(b.updated_at) ?? 0) - (tempo(a.updated_at) ?? 0))[0]!;
    const rota: TipoDeParte[] = [];
    for (const b of foco.blocks) {
      const parte = PARTE_DO_BLOCO[b.kind];
      if (parte && !rota.includes(parte)) rota.push(parte);
    }
    if (foco.audio_count > 0 && !rota.includes('reunioes')) rota.unshift('reunioes');
    const ouvindo = foco.status === 'gravando' || foco.status === 'transcrevendo' || foco.status === 'no_diretor' || foco.status === 'enviado';
    const enviando = foco.status === 'transcrito' || foco.status === 'planejando';
    membros.push({
      chave: `${slug}:edwin`,
      slug,
      papel: 'edwin',
      nome: 'Edwin',
      quantidade: dele.length,
      ultimo: foco.updated_at,
      trabalhando: ativos.length > 0,
      acao: ouvindo ? 'ouvindo' : enviando ? 'enviando' : null,
      rota,
      angulo: ANGULO_DO_PAPEL.edwin,
      porque: `${plural(dele.length, 'pedido do Edwin', 'pedidos do Edwin')} ligado${dele.length > 1 ? 's' : ''} a este cliente (gravador de bordo); o mais recente está "${foco.status}". Ele passa pelas partes que os blocos dele tocam.`,
    });
  }
  return membros;
}

// ---------------------------------------------------------------- processos em andamento (L0 a L2)

export type TipoDeFluxo = 'proposta-vai' | 'proposta-volta' | 'reuniao' | 'whatsapp';

export interface Fluxo {
  id: string;
  slug: string;
  negocioId: string;
  tipo: TipoDeFluxo;
  /** a nave (negócio) ao porto (a frota que gera) ou ao contrário */
  sentido: 'nave-para-porto' | 'porto-para-nave' | 'parado';
  porque: string;
}

/**
 * O que está acontecendo agora, só por dado: proposta sendo gerada pela frota (a nave manda o pedido ao porto), proposta
 * pronta nos últimos 3 dias (volta do porto para a nave), reunião marcada nos próximos 7 dias, cliente esperando resposta no
 * WhatsApp. Quem monta recebe as partes já calculadas de cada negócio.
 */
export function fluxosDaCarta(partes: readonly Parte[], agora: number, versoes: ReadonlyMap<string, readonly VersaoDaProposta[]>): Fluxo[] {
  const fluxos: Fluxo[] = [];
  for (const p of partes) {
    if (p.tipo === 'proposta' || p.tipo === 'contrato') {
      const v = versoes.get(p.negocioId) ?? [];
      const gerando = v.some((x) => EM_ANDAMENTO.has(x.status) && (p.tipo === 'contrato' ? x.kind === 'contrato' : x.kind === 'facilitada'));
      const recente = v.some((x) => x.status === 'ready' && (p.tipo === 'contrato' ? x.kind === 'contrato' : x.kind === 'facilitada') && agora - (tempo(x.finished_at ?? x.created_at) ?? 0) <= 3 * DIA);
      if (gerando) fluxos.push({ id: `${p.chave}:vai`, slug: p.slug, negocioId: p.negocioId, tipo: 'proposta-vai', sentido: 'nave-para-porto', porque: `Há ${p.tipo} deste negócio em geração pela frota (estado "gerando" na área Proposta): o pedido vai da nave ao porto.` });
      else if (recente) fluxos.push({ id: `${p.chave}:volta`, slug: p.slug, negocioId: p.negocioId, tipo: 'proposta-volta', sentido: 'porto-para-nave', porque: `O ${p.tipo} deste negócio ficou pronto nos últimos 3 dias: o documento voltou do porto para a nave.` });
    } else if (p.tipo === 'reunioes' && p.estado === 'viva') {
      fluxos.push({ id: `${p.chave}:marcada`, slug: p.slug, negocioId: p.negocioId, tipo: 'reuniao', sentido: 'parado', porque: 'Há reunião marcada para este negócio (atividade do tipo reunião com data futura).' });
    } else if (p.tipo === 'whatsapp' && p.estado === 'alerta') {
      fluxos.push({ id: `${p.chave}:espera`, slug: p.slug, negocioId: p.negocioId, tipo: 'whatsapp', sentido: 'parado', porque: 'O cliente falou por último no WhatsApp há mais de um dia e espera a nossa resposta.' });
    }
  }
  return fluxos;
}

// ---------------------------------------------------------------- constelações

export type TipoDeLigacao = 'segmento' | 'origem' | 'tag' | 'contato' | 'projeto' | 'concorrente';

export const NOME_DA_LIGACAO: Record<TipoDeLigacao, string> = {
  segmento: 'Mesmo segmento',
  origem: 'Mesma origem',
  tag: 'Mesma marca no cadastro',
  contato: 'Contato em comum',
  projeto: 'Projeto em comum',
  concorrente: 'Concorrentes',
};

export interface Constelacao {
  id: string;
  tipo: TipoDeLigacao;
  /** o dado em comum (o segmento, a origem, a marca, o contato, o projeto) */
  valor: string;
  slugs: string[];
  /** quando o grupo passou a ter 2 empresas (a segunda mais antiga do cadastro), para as linhas se formarem em ordem */
  desde: string | null;
  porque: string;
}

const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/**
 * As constelações: grupos de empresas ligadas por um dado real em comum. Segmento, origem do negócio (indicação), marca do
 * cadastro (tags que o Vega ou a equipe puseram), contato em comum (mesmo e-mail ou telefone), projeto em comum e concorrência
 * declarada (a empresa cita a outra como concorrente). Grupo de uma empresa só não existe: sem dado que o justifique, não há
 * constelação.
 */
export function constelacoesDaCarta(clientes: readonly Cliente[], deals: readonly NegocioDoCrm[]): Constelacao[] {
  const grupos = new Map<string, { tipo: TipoDeLigacao; valor: string; slugs: Set<string> }>();
  const por = (tipo: TipoDeLigacao, valor: string, slug: string, rotulo?: string) => {
    const k = `${tipo}:${normalizar(valor)}`;
    const g = grupos.get(k) ?? { tipo, valor: rotulo ?? valor, slugs: new Set<string>() };
    g.slugs.add(slug);
    grupos.set(k, g);
  };
  const porSlug = new Map(clientes.map((c) => [c.slug, c]));
  for (const c of clientes) {
    if (c.segment && normalizar(c.segment)) por('segmento', c.segment, c.slug);
    for (const t of c.tags) if (normalizar(t)) por('tag', t, c.slug);
    for (const p of c.projects) por('projeto', p.slug, c.slug, p.name);
    for (const ct of c.contacts) {
      if (ct.email && normalizar(ct.email)) por('contato', ct.email, c.slug, ct.name || ct.email);
      const tel = (ct.phone ?? '').replace(/\D/g, '');
      if (tel.length >= 8) por('contato', tel, c.slug, ct.name || ct.phone || tel);
    }
  }
  for (const d of deals) {
    if (d.source && normalizar(d.source)) por('origem', d.source, d.client.slug);
  }
  // concorrência declarada: o nome do concorrente de A é o nome (ou o slug) de B
  const nomes = new Map<string, string>();
  for (const c of clientes) {
    nomes.set(normalizar(c.name), c.slug);
    nomes.set(normalizar(c.slug), c.slug);
  }
  for (const c of clientes) {
    for (const k of c.competitors) {
      const outro = nomes.get(normalizar(k.name));
      if (outro && outro !== c.slug) {
        const [a, b] = [c.slug, outro].sort();
        por('concorrente', `${a}~${b}`, a!, `${porSlug.get(a!)?.name ?? a} e ${porSlug.get(b!)?.name ?? b}`);
        por('concorrente', `${a}~${b}`, b!, `${porSlug.get(a!)?.name ?? a} e ${porSlug.get(b!)?.name ?? b}`);
      }
    }
  }
  const criado = (slug: string) => tempo(porSlug.get(slug)?.created_at) ?? Infinity;
  const saida: Constelacao[] = [];
  grupos.forEach((g, k) => {
    if (g.slugs.size < 2) return;
    const slugs = [...g.slugs].sort();
    const datas = slugs.map(criado).sort((a, b) => a - b);
    const desde = Number.isFinite(datas[1]) ? new Date(datas[1]!).toISOString() : null;
    const nomesDelas = slugs.map((s) => porSlug.get(s)?.name ?? s);
    saida.push({
      id: k,
      tipo: g.tipo,
      valor: g.valor,
      slugs,
      desde,
      porque: `${NOME_DA_LIGACAO[g.tipo]}: ${g.valor}. ${nomesDelas.slice(0, 4).join(', ')}${nomesDelas.length > 4 ? ` e mais ${nomesDelas.length - 4}` : ''} compartilham esse dado no cadastro do CRM; a linha só existe por isso.`,
    });
  });
  return saida.sort((a, b) => (tempo(a.desde) ?? Infinity) - (tempo(b.desde) ?? Infinity) || a.id.localeCompare(b.id));
}

export interface LinhaDeConstelacao {
  constelacao: string;
  tipo: TipoDeLigacao;
  de: string;
  para: string;
  a: Ponto;
  b: Ponto;
  /** ordem em que a linha aparece (0, 1, 2…): as constelações se formam aos poucos */
  ordem: number;
}

/**
 * As linhas de cada constelação: a árvore geradora mínima entre os membros (cada empresa liga à mais perto já ligada), para
 * o grupo parecer uma constelação e não uma teia. `posicoes` é onde cada empresa está na carta.
 */
export function linhasDasConstelacoes(constelacoes: readonly Constelacao[], posicoes: ReadonlyMap<string, Ponto>): LinhaDeConstelacao[] {
  const linhas: LinhaDeConstelacao[] = [];
  let ordem = 0;
  for (const c of constelacoes) {
    const membros = c.slugs.filter((s) => posicoes.has(s));
    if (membros.length < 2) continue;
    const dentro = new Set<string>([membros[0]!]);
    while (dentro.size < membros.length) {
      let melhor: { de: string; para: string; d: number } | null = null;
      for (const de of dentro) {
        for (const para of membros) {
          if (dentro.has(para)) continue;
          const a = posicoes.get(de)!;
          const b = posicoes.get(para)!;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (!melhor || d < melhor.d) melhor = { de, para, d };
        }
      }
      if (!melhor) break;
      dentro.add(melhor.para);
      linhas.push({ constelacao: c.id, tipo: c.tipo, de: melhor.de, para: melhor.para, a: posicoes.get(melhor.de)!, b: posicoes.get(melhor.para)!, ordem: ordem++ });
    }
  }
  return linhas;
}

// ---------------------------------------------------------------- onde cada empresa está

export interface CorpoDaEmpresa extends Ponto {
  slug: string;
  nome: string;
  /** raio em unidades da carta */
  raio: number;
  tipo: 'nave-aberta' | 'planeta' | 'nave-ganha' | 'nave-perdida';
}

/**
 * Cada empresa tem um corpo principal na carta: a nave do negócio aberto (é onde a negociação acontece); sem negócio aberto, o
 * planeta da carteira; sem planeta, a nave ganha ou perdida. Quem aparece nos dois (negócio e carteira) usa o primeiro.
 */
export function corposDasEmpresas(carta: Pick<Carta, 'naves' | 'planetas'>): Map<string, CorpoDaEmpresa> {
  const m = new Map<string, CorpoDaEmpresa>();
  const poe = (c: CorpoDaEmpresa) => {
    if (!m.has(c.slug)) m.set(c.slug, c);
  };
  for (const n of carta.naves) if (n.estado === 'aberto') poe({ slug: n.slug, nome: n.nome, x: n.x, y: n.y, raio: n.largura * 0.3, tipo: 'nave-aberta' });
  for (const p of carta.planetas) poe({ slug: p.slug, nome: p.nome, x: p.x, y: p.y, raio: p.tamanho * 0.5, tipo: 'planeta' });
  for (const n of carta.naves) if (n.estado === 'ganho') poe({ slug: n.slug, nome: n.nome, x: n.x, y: n.y, raio: n.largura * 0.3, tipo: 'nave-ganha' });
  for (const n of carta.naves) if (n.estado === 'perdido') poe({ slug: n.slug, nome: n.nome, x: n.x, y: n.y, raio: n.largura * 0.3, tipo: 'nave-perdida' });
  return m;
}

/**
 * O corpo que o Universo usa como portal da empresa: a nave do negócio (aberto, depois ganho), porque é nela que a negociação
 * acontece e é o interior dela que a viagem enquadra (raio = o anel das partes); sem negócio, o planeta da carteira.
 */
export function corpoDoPortalDaEmpresa(carta: Pick<Carta, 'naves' | 'planetas'>, slug: string): CorpoDaEmpresa | null {
  const nave = carta.naves.find((n) => n.slug === slug && n.estado === 'aberto') ?? carta.naves.find((n) => n.slug === slug && n.estado === 'ganho');
  if (nave) return { slug, nome: nave.nome, x: nave.x, y: nave.y, raio: nave.largura * RAIO_DO_ANEL_EM_NAVES, tipo: nave.estado === 'aberto' ? 'nave-aberta' : 'nave-ganha' };
  const p = carta.planetas.find((x: PlanetaDaCarteira) => x.slug === slug);
  if (p) return { slug, nome: p.nome, x: p.x, y: p.y, raio: p.tamanho * 0.5, tipo: 'planeta' };
  return corposDasEmpresas(carta).get(slug) ?? null;
}

/** O anel das partes (L2) e o da equipe (L3), em larguras de nave: o interior de um negócio cabe num círculo deste raio. */
export const RAIO_DAS_PARTES = 0.62;
export const RAIO_DA_EQUIPE = 0.42;
export const RAIO_DO_ANEL_EM_NAVES = 0.72;

// ---------------------------------------------------------------- portais do Universo (empresa)

export interface EmpresaDoUniverso {
  slug: string;
  nome: string;
  status: string;
  projetos: { slug: string; nome: string }[];
}

/**
 * As empresas que existem na carta E têm planeta na galáxia: cliente ativo (planeta da carteira) com projeto no painel. O
 * projeto da galáxia é o do cliente (ou o de mesmo slug). Sem projeto, sem portal.
 */
export function empresasComPortal(empresas: readonly EmpresaDoUniverso[], projetosDaGalaxia: ReadonlySet<string>): { slug: string; nome: string; projeto: string }[] {
  const saida: { slug: string; nome: string; projeto: string }[] = [];
  for (const e of empresas) {
    if (e.status !== 'active') continue;
    const projeto = e.projetos.find((p) => projetosDaGalaxia.has(p.slug))?.slug ?? (projetosDaGalaxia.has(e.slug) ? e.slug : null);
    if (projeto) saida.push({ slug: e.slug, nome: e.nome, projeto });
  }
  return saida;
}

// ---------------------------------------------------------------- foco (nome, painel e rádio só no foco)

export interface CorpoFocavel {
  chave: string;
  x: number;
  y: number;
  raio: number;
}

/**
 * O corpo que o zoom trouxe ao centro da tela: o de menor distância ao centro em relação ao próprio raio, desde que o centro
 * caia dentro de 1,15 raio dele (ou dentro de `minimo` px, para corpo pequeno). Coordenadas em px de tela.
 */
export function focoDoCentro(corpos: readonly CorpoFocavel[], w: number, h: number, minimo = 34): string | null {
  let melhor: { chave: string; q: number } | null = null;
  for (const c of corpos) {
    const d = Math.hypot(c.x - w / 2, c.y - h / 2);
    const alcance = Math.max(c.raio * 1.15, minimo);
    if (d > alcance) continue;
    const q = d / Math.max(c.raio, 1);
    if (!melhor || q < melhor.q) melhor = { chave: c.chave, q };
  }
  return melhor?.chave ?? null;
}

/** Nave por id, para as partes e a equipe acharem o negócio de cada nave. */
export function navesPorId(naves: readonly Nave[]): Map<string, Nave> {
  return new Map(naves.map((n) => [n.id, n]));
}

// ---------------------------------------------------------------- tudo junto

export interface MundoDaCarta {
  docas: Doca[];
  /** partes do interior por id do negócio */
  partes: Map<string, Parte[]>;
  /** equipe por slug da empresa */
  equipe: Map<string, Membro[]>;
  fluxos: Fluxo[];
  constelacoes: Constelacao[];
  linhas: LinhaDeConstelacao[];
  /** as constelações de cada empresa (para o cartão) */
  constelacoesPorEmpresa: Map<string, Constelacao[]>;
}

export interface EntradaDoMundo {
  carta: Carta;
  deals: readonly NegocioDoCrm[];
  clientes: readonly Cliente[];
  atividades: ReadonlyMap<string, readonly Atividade[]>;
  versoes: ReadonlyMap<string, readonly VersaoDaProposta[]>;
  whatsapp: { itens: readonly MetricaDoWhatsApp[] } | null;
  pedidos: readonly PedidoDoEdwin[];
  agora: number;
}

export function montarMundoDaCarta({ carta, deals, clientes, atividades, versoes, whatsapp, pedidos, agora }: EntradaDoMundo): MundoDaCarta {
  const clientePorSlug = new Map(clientes.map((c) => [c.slug, c]));
  const doWhats = new Map((whatsapp?.itens ?? []).map((w) => [w.client_slug, w]));
  const partes = new Map<string, Parte[]>();
  const todas: Parte[] = [];
  for (const d of deals) {
    const lista = partesDoNegocio({
      deal: d,
      cliente: clientePorSlug.get(d.client.slug) ?? null,
      atividades: atividades.get(d.client.slug) ?? [],
      versoes: versoes.get(d.id) ?? null,
      whatsapp: doWhats.get(d.client.slug) ?? null,
      agora,
    });
    partes.set(d.id, lista);
    todas.push(...lista);
  }
  const equipe = new Map<string, Membro[]>();
  for (const slug of new Set([...deals.map((d) => d.client.slug), ...carta.planetas.map((p) => p.slug)])) {
    const m = equipeDoNegocio(slug, atividades.get(slug) ?? [], pedidos, agora);
    if (m.length) equipe.set(slug, m);
  }
  const constelacoes = constelacoesDaCarta(clientes, deals);
  const posicoes = new Map<string, Ponto>();
  corposDasEmpresas(carta).forEach((c, slug) => posicoes.set(slug, { x: c.x, y: c.y }));
  const porEmpresa = new Map<string, Constelacao[]>();
  for (const c of constelacoes) for (const s of c.slugs) porEmpresa.set(s, [...(porEmpresa.get(s) ?? []), c]);
  return {
    docas: docasDaCarta(deals, agora),
    partes,
    equipe,
    fluxos: fluxosDaCarta(todas, agora, versoes),
    constelacoes,
    linhas: linhasDasConstelacoes(constelacoes, posicoes),
    constelacoesPorEmpresa: porEmpresa,
  };
}
