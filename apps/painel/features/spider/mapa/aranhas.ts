// As aranhas do mapa: cada uma é um agente com atividade REAL nos logs (eventos, execuções, mensagens) ou com tarefa em
// andamento, mais o Spider, que ronda onde há caso aberto. Nada anda ao acaso:
//  - a aranha de um agente vive no nó dele e sai pela "estrada" (agente → projeto) até a bolinha da tarefa dela;
//    trabalha lá (solda se a tarefa está em execução), volta e pega a próxima; sem tarefa, visita os vizinhos da teia;
//  - o tamanho vem da atividade nos logs, a cor da camada, o vermelho de nó preso ou com erro;
//  - o Spider (mestre, prata) vai ao alvo dos casos abertos, depois aos nós presos, depois aos que mais erram.
import type { Camada } from '../../../lib/camadas';
import { COR_DA_CAMADA } from '../../../lib/camadas';
import type { LogsDoSpider, CasoDoSpider } from '../api';
import { hashNum } from '../teia-viva';
import type { Alvo, Mundo, NoDoMapa, TarefaNoMapa } from './mundo';
import { estaAberta } from './mundo';
import type { Ponto } from './camera';

export type EstadoDaAranha = 'casa' | 'indo' | 'trabalhando' | 'voltando' | 'ronda';
export type SaudeDaAranha = 'ok' | 'aviso' | 'preso';

export interface Aranha {
  id: string;
  slug: string;
  nome: string;
  mestre: boolean;
  camada: Camada;
  cor: string;
  escala: number;
  saude: SaudeDaAranha;
  x: number;
  y: number;
  /** direção em radianos (0 = para a direita) */
  ang: number;
  estado: EstadoDaAranha;
  rota: Ponto[];
  /** quanto da rota já foi andado (unidades do mundo) */
  andado: number;
  comprimento: number;
  alvo: Alvo | null;
  espera: number;
  atividade: number;
  linhas: string[];
  /** fase do ciclo das pernas (radianos) */
  fase: number;
  casa: string;
  /** quantas tarefas já visitou (para alternar) */
  volta: number;
  /** o que ela está fazendo, em palavras, para o cartão */
  fazendo: string;
  /** o ponto do mundo onde ela está soldando (a obra); null quando não está trabalhando */
  obra: Ponto | null;
  /** a mudança real que a mandou para lá (o que o painel mostra como obra em andamento) */
  motivo: string | null;
}

const MAX_ARANHAS = 40;

/** O posto da aranha: ao lado e abaixo da joia do agente (nunca em cima dela, para a joia continuar visível). */
export function postoDaAranha(no: { x: number; y: number; rm: number } | undefined, mestre: boolean): Ponto {
  if (!no) return { x: 0, y: 0 };
  return mestre ? { x: no.x, y: no.y + no.rm * 2.6 } : { x: no.x + no.rm * 2.1, y: no.y + no.rm * 1.5 };
}

export function comprimentoDaRota(r: Ponto[]): number {
  let c = 0;
  for (let i = 1; i < r.length; i++) c += Math.hypot(r[i]!.x - r[i - 1]!.x, r[i]!.y - r[i - 1]!.y);
  return c;
}

/** O ponto e a direção a `d` unidades do começo da rota (limitado ao fim). */
export function pontoNaRota(r: Ponto[], d: number): { x: number; y: number; ang: number } {
  if (r.length === 0) return { x: 0, y: 0, ang: 0 };
  if (r.length === 1) return { ...r[0]!, ang: 0 };
  let resto = Math.max(0, d);
  for (let i = 1; i < r.length; i++) {
    const a = r[i - 1]!;
    const b = r[i]!;
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    if (resto <= seg || i === r.length - 1) {
      const k = seg === 0 ? 1 : Math.min(1, resto / seg);
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, ang: Math.atan2(b.y - a.y, b.x - a.x) };
    }
    resto -= seg;
  }
  const u = r[r.length - 1]!;
  return { ...u, ang: 0 };
}

/** Uma curva suave de `a` a `b` (a estrada tem curva, não é régua), amostrada em pontos. */
export function curvaAmostrada(a: Ponto, b: Ponto, chave: string, pontos?: number): Ponto[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const n = pontos ?? Math.max(6, Math.min(48, Math.round(len / 36)));
  const lado = hashNum(chave) % 2 ? 1 : -1;
  const cx = (a.x + b.x) / 2 - (dy / (len || 1)) * len * 0.16 * lado;
  const cy = (a.y + b.y) / 2 + (dx / (len || 1)) * len * 0.16 * lado;
  const saida: Ponto[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    saida.push({ x: u * u * a.x + 2 * u * t * cx + t * t * b.x, y: u * u * a.y + 2 * u * t * cy + t * t * b.y });
  }
  return saida;
}

const PESO_DO_STATUS: Record<string, number> = { running: 0, review: 1, blocked: 2, ready: 3, backlog: 4 };

/** As tarefas abertas de um agente, a mais importante primeiro (em execução, revisão, bloqueada, pronta, fila). */
export function tarefasDoAgente(m: Mundo, slug: string): TarefaNoMapa[] {
  return [...m.tarefas.values()]
    .filter((t) => t.responsavel === slug && estaAberta(t.status))
    .sort((a, b) => (PESO_DO_STATUS[a.status] ?? 9) - (PESO_DO_STATUS[b.status] ?? 9) || a.prioridade - b.prioridade || a.id.localeCompare(b.id));
}

const hora = (iso: string | null) => (iso ? new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '--:--');
const curto = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);

/** Linhas de log reais de um agente (as mensagens e os erros que o dossiê trouxe), a mais nova primeiro. */
export function linhasDoLog(slug: string, logs: LogsDoSpider | null): string[] {
  if (!logs) return [];
  const linhas: string[] = [];
  const ag = logs.agentes.find((a) => a.slug === slug);
  if (ag) {
    const { eventos: e, execucoes: x } = ag;
    linhas.push(`${e.info + e.aviso + e.erro + e.critico} eventos (${e.erro + e.critico} com erro) · ${x.total} execuções (${x.erro} com erro) · ${ag.mensagens} mensagens`);
  }
  for (const er of logs.erros.filter((x) => x.agente === slug).slice(0, 2)) linhas.push(`erro ×${er.n}: ${curto(er.exemplo, 90)}`);
  for (const m of logs.mensagens.filter((x) => x.agente === slug).slice(0, 4)) linhas.push(`${hora(m.em)} ${m.autor}: ${curto(m.texto, 96)}`);
  return linhas;
}

export interface DadosDasAranhas {
  logs: LogsDoSpider | null;
  casos: CasoDoSpider[] | null;
}

function criar(no: NoDoMapa | null, mestre: boolean, atividade: number, saude: SaudeDaAranha, logs: LogsDoSpider | null, m: Mundo): Aranha {
  const slug = mestre ? 'spider' : no!.slug;
  const sol = m.sol ? m.nos.get(m.sol) : null;
  const base = no ?? sol ?? ({ x: 0, y: 0 } as NoDoMapa);
  return {
    id: mestre ? 'spider' : no!.id,
    slug,
    nome: mestre ? 'Spider' : no!.nome,
    mestre,
    camada: mestre ? 'sol' : no!.camada,
    cor: mestre ? '#eaf3ff' : COR_DA_CAMADA[no!.camada],
    escala: mestre ? 1.9 : 0.85 + Math.min(0.9, Math.log10(1 + atividade) * 0.42),
    saude,
    x: postoDaAranha(base, mestre).x,
    y: postoDaAranha(base, mestre).y,
    ang: -Math.PI / 2,
    estado: 'casa',
    rota: [],
    andado: 0,
    comprimento: 0,
    alvo: null,
    espera: 0.4 + (hashNum(slug) % 20) / 10,
    atividade,
    linhas: linhasDoLog(slug, logs),
    fase: (hashNum(slug) % 628) / 100,
    casa: mestre ? (m.sol ?? '') : no!.id,
    volta: 0,
    fazendo: 'acordando',
    obra: null,
    motivo: null,
  };
}

/** Atividade nos logs de um agente: eventos + 2×execuções + mensagens + pedidos do Spider. */
function atividadeDe(slug: string, logs: LogsDoSpider | null): number {
  const a = logs?.agentes.find((x) => x.slug === slug);
  if (!a) return 0;
  return a.eventos.info + a.eventos.aviso + a.eventos.erro + a.eventos.critico + 2 * a.execucoes.total + a.mensagens + a.pedidosDoSpider;
}

/** Quais aranhas existem agora e como estão (mantém as que já existiam, com posição e rota). */
export function reconciliar(antes: Map<string, Aranha>, m: Mundo, d: DadosDasAranhas): Map<string, Aranha> {
  const depois = new Map<string, Aranha>();
  const candidatos: { no: NoDoMapa; atividade: number; saude: SaudeDaAranha }[] = [];
  for (const no of m.nos.values()) {
    if (no.id === m.sol) continue;
    const ag = d.logs?.agentes.find((x) => x.slug === no.slug);
    const comTarefa = tarefasDoAgente(m, no.slug).some((t) => t.status === 'running');
    const atividade = atividadeDe(no.slug, d.logs) + (comTarefa ? 6 : 0) + (no.status === 'busy' ? 4 : 0);
    if (atividade <= 0) continue;
    const erro = (ag?.eventos.erro ?? 0) + (ag?.eventos.critico ?? 0) + (ag?.execucoes.erro ?? 0);
    candidatos.push({ no, atividade, saude: no.saude === 'preso' ? 'preso' : erro > 0 ? 'aviso' : 'ok' });
  }
  candidatos.sort((a, b) => b.atividade - a.atividade);
  const mestre = antes.get('spider') ?? criar(null, true, 0, 'ok', d.logs, m);
  mestre.linhas = [`${d.casos?.filter((c) => c.estado !== 'resolvido').length ?? 0} casos abertos`, ...(d.casos ?? []).filter((c) => c.estado !== 'resolvido').slice(0, 3).map((c) => `${c.gravidade}: ${curto(c.detalhe || c.check, 96)}`)];
  depois.set('spider', mestre);
  for (const c of candidatos.slice(0, MAX_ARANHAS)) {
    const velha = antes.get(c.no.id);
    if (velha) {
      velha.atividade = c.atividade;
      velha.saude = c.saude;
      velha.linhas = linhasDoLog(c.no.slug, d.logs);
      velha.escala = 0.85 + Math.min(0.9, Math.log10(1 + c.atividade) * 0.42);
      depois.set(c.no.id, velha);
    } else depois.set(c.no.id, criar(c.no, false, c.atividade, c.saude, d.logs, m));
  }
  return depois;
}

/** O ponto do mundo de um alvo (a tarefa, o nó ou o centro do cluster). */
export function pontoDoAlvoNoMundo(m: Mundo, alvo: Alvo | null): Ponto | null {
  if (!alvo) return null;
  if (alvo.tipo === 'tarefa') {
    const t = m.tarefas.get(alvo.id);
    return t ? { x: t.x, y: t.y } : null;
  }
  if (alvo.tipo === 'no') {
    const n = m.nos.get(alvo.id);
    return n ? { x: n.x, y: n.y } : null;
  }
  if (alvo.tipo === 'cluster') {
    const c = m.clusters.get(alvo.id);
    return c ? { x: c.x, y: c.y } : null;
  }
  return null;
}

/**
 * Manda a aranha, já, ao lugar onde os dados mudaram (tarefa que avançou ou fechou, nó que ficou preso ou voltou),
 * largando o que fazia. Ela vai pela estrada (agente → centro do projeto → tarefa), solda lá e volta.
 */
export function despachar(a: Aranha, m: Mundo, alvo: Alvo, fazendo: string): boolean {
  const destino = pontoDoAlvoNoMundo(m, alvo);
  if (!destino) return false;
  const t = alvo.tipo === 'tarefa' ? m.tarefas.get(alvo.id) : null;
  const hub = t ? m.clusters.get(t.cluster) : null;
  const alvoFinal: Ponto = alvo.tipo === 'no' ? { x: destino.x, y: destino.y - (m.nos.get(alvo.id)?.rm ?? 20) * 1.8 } : destino;
  irPara(a, m, alvoFinal, hub ? { x: hub.x, y: hub.y } : null, alvo, fazendo, `${a.id}:obra:${alvo.id}`);
  a.motivo = fazendo;
  a.volta++;
  return true;
}

function irPara(a: Aranha, m: Mundo, destino: Ponto, hub: Ponto | null, alvo: Alvo, fazendo: string, chave: string) {
  const casa = m.nos.get(a.casa);
  const origem: Ponto = { x: a.x, y: a.y };
  const meio = hub ?? null;
  const rota = meio ? [...curvaAmostrada(origem, meio, chave), ...curvaAmostrada(meio, destino, `${chave}:2`, 6).slice(1)] : curvaAmostrada(origem, destino, chave);
  a.rota = rota;
  a.andado = 0;
  a.comprimento = comprimentoDaRota(rota);
  a.alvo = alvo;
  a.estado = 'indo';
  a.fazendo = fazendo;
  void casa;
}

function voltar(a: Aranha, m: Mundo) {
  const casa = m.nos.get(a.casa);
  if (!casa) {
    a.estado = 'casa';
    a.espera = 1.5;
    return;
  }
  a.rota = curvaAmostrada({ x: a.x, y: a.y }, postoDaAranha(casa, a.mestre), `${a.id}:volta${a.volta}`);
  a.andado = 0;
  a.comprimento = comprimentoDaRota(a.rota);
  a.estado = 'voltando';
  a.alvo = null;
  a.fazendo = a.mestre ? 'voltando à estação' : 'voltando ao posto';
}

const NOME_DO_ESTADO: Record<string, string> = { running: 'em execução', review: 'em revisão', blocked: 'bloqueada', ready: 'pronta', backlog: 'na fila' };

/** Escolhe o próximo destino de uma aranha parada em casa. */
function proximoDestino(a: Aranha, m: Mundo, d: DadosDasAranhas) {
  const volta = a.volta++;
  if (a.mestre) {
    // 1) alvo dos casos abertos, 2) nós presos, 3) quem mais erra
    const abertos = (d.casos ?? []).filter((c) => c.estado !== 'resolvido');
    const slugs = abertos.map((c) => (c.alvo ?? '').split(':')[0]!).filter(Boolean);
    const presos = [...m.nos.values()].filter((n) => n.saude === 'preso').map((n) => n.slug);
    const erram = (d.logs?.agentes ?? []).filter((x) => x.eventos.erro + x.execucoes.erro > 0).sort((x, y) => y.eventos.erro + y.execucoes.erro - (x.eventos.erro + x.execucoes.erro)).map((x) => x.slug);
    const fila = [...slugs, ...presos, ...erram].filter((s) => [...m.nos.values()].some((n) => n.slug === s));
    const motivo = (s: string) => (slugs.includes(s) ? 'caso aberto' : presos.includes(s) ? 'nó preso' : 'erros nos logs');
    if (fila.length) {
      const slug = fila[volta % fila.length]!;
      const no = [...m.nos.values()].find((n) => n.slug === slug)!;
      irPara(a, m, { x: no.x, y: no.y - no.rm * 1.8 }, null, { tipo: 'no', id: no.id }, `indo a ${no.nome} (${motivo(slug)})`, `${a.id}:${a.volta}`);
      return;
    }
    const bloq = [...m.clusters.values()].filter((c) => c.tipo === 'projeto' && c.bloqueadas > 0);
    if (bloq.length) {
      const c = bloq[volta % bloq.length]!;
      irPara(a, m, { x: c.x, y: c.y }, null, { tipo: 'cluster', id: c.id }, `vendo ${c.nome} (tarefa bloqueada)`, `${a.id}:${a.volta}`);
      return;
    }
    const todos = [...m.nos.values()].filter((n) => n.id !== m.sol);
    if (todos.length) {
      const no = todos[(volta * 7) % todos.length]!;
      irPara(a, m, { x: no.x, y: no.y - no.rm * 1.8 }, null, { tipo: 'no', id: no.id }, `ronda em ${no.nome}`, `${a.id}:${a.volta}`);
      a.estado = 'ronda';
    } else a.espera = 3;
    return;
  }
  const tarefas = tarefasDoAgente(m, a.slug);
  if (tarefas.length) {
    // a tarefa em execução recebe duas de cada três visitas; as outras (revisão, bloqueada, pronta, fila) dividem o resto
    const emExecucao = tarefas.filter((x) => x.status === 'running');
    const resto = tarefas.filter((x) => x.status !== 'running');
    const grupo = emExecucao.length && (volta % 3 !== 2 || !resto.length) ? emExecucao : resto.length ? resto : emExecucao;
    const t = grupo[volta % grupo.length]!;
    const hub = m.clusters.get(t.cluster);
    irPara(a, m, { x: t.x, y: t.y }, hub ? { x: hub.x, y: hub.y } : null, { tipo: 'tarefa', id: t.id }, `indo à tarefa "${curto(t.titulo, 48)}" (${NOME_DO_ESTADO[t.status] ?? t.status})`, `${a.id}:${a.volta}`);
    return;
  }
  // sem tarefa: visita um vizinho da teia (fio real)
  const viz = m.elos.filter((e) => e.de === a.casa || e.para === a.casa).map((e) => (e.de === a.casa ? e.para : e.de));
  if (viz.length) {
    const no = m.nos.get(viz[volta % viz.length]!);
    if (no) {
      irPara(a, m, { x: no.x, y: no.y + no.rm * 1.6 }, null, { tipo: 'no', id: no.id }, `levando recado a ${no.nome}`, `${a.id}:${a.volta}`);
      a.estado = 'ronda';
      return;
    }
  }
  a.espera = 4;
}

export interface Faisca {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  cor: string;
}

/** Um passo da simulação de uma aranha (`dt` em segundos). Devolve faíscas novas quando ela solda. */
export function passoDaAranha(a: Aranha, m: Mundo, d: DadosDasAranhas, dt: number): Faisca[] {
  const novas: Faisca[] = [];
  const velocidade = (a.mestre ? 120 : 62 + Math.min(60, a.atividade * 0.6)) * (a.saude === 'preso' ? 0.4 : 1);
  if (a.estado === 'indo' || a.estado === 'voltando' || a.estado === 'ronda') {
    a.andado += velocidade * dt;
    a.fase += dt * (6 + velocidade * 0.06);
    const p = pontoNaRota(a.rota, a.andado);
    a.x = p.x;
    a.y = p.y;
    const alvoAng = p.ang;
    const da = ((alvoAng - a.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    a.ang += da * Math.min(1, dt * 9);
    if (a.andado >= a.comprimento) {
      if (a.estado === 'voltando') {
        a.estado = 'casa';
        a.espera = (a.mestre ? 0.8 : 1.2) + (hashNum(a.id) % 10) / 10;
        a.fazendo = a.mestre ? 'na estação' : 'no posto';
      } else if (a.estado === 'ronda') {
        a.estado = 'trabalhando';
        a.espera = 2.5;
        a.fazendo = a.mestre ? 'inspecionando' : 'entregando o recado';
      } else {
        a.estado = 'trabalhando';
        const t = a.alvo?.tipo === 'tarefa' ? m.tarefas.get(a.alvo.id) : null;
        a.espera = a.motivo ? 6 : t ? (t.status === 'running' ? 7 + (100 - t.progresso) / 14 : 3) : a.mestre ? 5 : 3;
        a.obra = pontoDoAlvoNoMundo(m, a.alvo);
        a.fazendo = t ? (t.status === 'running' ? `trabalhando em "${curto(t.titulo, 44)}" (${t.progresso}%)` : `conferindo "${curto(t.titulo, 44)}"`) : a.mestre ? 'consertando o fio' : 'trabalhando';
      }
    }
  } else if (a.estado === 'trabalhando') {
    a.espera -= dt;
    a.fase += dt * 3;
    const solda = a.mestre || (a.alvo?.tipo === 'tarefa' && m.tarefas.get(a.alvo.id)?.status === 'running');
    if ((solda || a.motivo) && Math.random() < dt * 22) {
      const ang = Math.random() * Math.PI * 2;
      const v = 30 + Math.random() * 70;
      const o = a.obra ?? { x: a.x, y: a.y };
      novas.push({ x: o.x, y: o.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: 0.45 + Math.random() * 0.4, cor: a.mestre ? '255,207,112' : '190,255,248' });
    }
    if (a.espera <= 0) {
      a.obra = null;
      a.motivo = null;
      voltar(a, m);
    }
  } else {
    a.espera -= dt;
    a.fase += dt * 0.8;
    if (a.espera <= 0) proximoDestino(a, m, d);
  }
  return novas;
}
