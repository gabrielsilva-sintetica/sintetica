// Agentes agindo (galáxia viva, frente 3, 31/10). Gabriel: o Distilla não aparecia agindo sobre o IOCUS; o planeta tem de
// responder, com as naves e estações dele repensando, reconstruindo e pintando, e indo embora quando acabar.
// Aqui fica só o estado, a partir da execução real (GET fleet → current_run, que nasce de ingest_event run_started /
// progress / run_ended): quem age, em que planeta e seção, com que gesto e em que fase. Nada sorteado; sem execução, sem
// ação. O desenho fica em AcaoNaSecao.tsx; o porquê de cada comportamento, em POSICOES.md ("Agentes agindo").
import type { Camada } from '../../../lib/camadas';
import type { AgenteDaFrota, Frota } from './frota-api';
import { hash, industriaDo } from './galaxia';
import { gestoDoResumo, type Passagem } from './rastros';

export { gestoDoResumo };

/** repensar = lendo e planejando (nada mudou ainda); reconstruir = mudando código; pintar = mudando só a aparência. */
export type Gesto = 'repensar' | 'reconstruir' | 'pintar';
/** indo = saiu da órbita e voa até a seção; agindo = na seção; partindo = a execução acabou e ela vai embora;
 *  rastro = já foi, e fica a marca de quem esteve ali e do que mudou (rastros.ts), apagando com a idade. */
export type FaseDaAcao = 'indo' | 'agindo' | 'partindo' | 'rastro';

export interface AcaoNaSecao {
  slug: string;
  nome: string;
  /** planeta (projeto) onde age */
  projeto: string;
  /** seção do projeto onde age (null = o projeto inteiro: a nave para no centro do planeta) */
  secao: string | null;
  camada: Camada;
  /** a indústria, quando a camada é fábrica */
  industria: 'estaleiro' | 'fundicao' | null;
  /** máquina virtual (`cloud_vm` ou VM do Colab): módulo de VM, diferente da fábrica orbital do Cursor Cloud */
  vm?: boolean;
  /** o especialista dono da execução (a nave leva a cara dele): `vps-<especialista>-<projeto>` ou o pai especialista */
  especialista: string | null;
  /** quem comanda (o worker leva e traz carga dele) */
  pai: string | null;
  gesto: Gesto;
  fase: FaseDaAcao;
  /** quando a fase começou (ms) */
  desde: number;
  /** a execução (run) que a move; a mesma ação segue enquanto o run for o mesmo */
  run: string | null;
  /** a passagem do Git que a move (rastros.ts), quando quem age é um chat que commita direto no repositório */
  passagem?: Passagem;
  /** estação de bot de tarefa estacionada na doca da cidade da seção dele: não voou, mora ali (ANCORAS_DA_CIDADE) */
  estacionada?: boolean;
  /** o bot está ocupado ou com execução aberta: a luz de obra e o feixe ligam; sem isso, só descansa na doca */
  trabalhando?: boolean;
  /** o bot está no ar; offline = luzes apagadas na doca */
  ligada?: boolean;
  /** o que o bot hospeda e não está agindo agora: descansa em volta da doca */
  hospedados?: HospedadoNaDoca[];
}

export interface HospedadoNaDoca {
  slug: string;
  nome: string;
  camada: Camada;
  /** a peça no catálogo: nave-worker, nave-gerente, industria-orbital, vm-modulo ou satelite */
  peca: string;
}

/** Quanto dura a ida da órbita até a seção, e a partida da seção até sumir (ms). Medidas de desenho. */
export const DURACAO_DA_IDA = 4200;
export const DURACAO_DA_PARTIDA = 6500;

const ESTADOS_ABERTOS = new Set(['started', 'working', 'waiting', 'blocked', 'limit_reached', 'error']);
const ESPECIALISTAS = ['distilla', 'spider', 'edwin', 'veluna', 'zombee', 'prompt-lens'];

/** Agente da fila da VPS (`external_ref` = `vps:<pedido>`): só existe na galáxia enquanto age (sobe, executa e some). */
export const ehVisitante = (a: Pick<AgenteDaFrota, 'ref'>): boolean => (a.ref ?? '').startsWith('vps:');

/** Bot de tarefa (estação) ligado a uma seção do projeto: estaciona na cidade dela (`metadata.section` do cadastro). */
export const ehBotDeTarefa = (a: Pick<AgenteDaFrota, 'tipo' | 'papel'>): boolean => a.tipo === 'grok_bot' && a.papel === 'task_bot';
export const estacionavel = (a: AgenteDaFrota): boolean => ehBotDeTarefa(a) && !!a.projeto && !!a.secaoDoProjeto?.slug;

/** A peça do catálogo de quem descansa na doca (ou faz vai-e-volta dela): pela camada. */
export function pecaDoHospedado(a: Pick<AgenteDaFrota, 'camada' | 'tipo'>): string {
  if (a.camada === 'worker') return 'nave-worker';
  if (a.camada === 'gerente') return 'nave-gerente';
  if (a.camada === 'fabrica') return a.tipo === 'cloud_vm' || a.tipo === 'colab' ? 'vm-modulo' : 'industria-orbital';
  return 'satelite';
}

/** Tem execução aberta num projeto: é o que põe a nave em ação. */
export function estaAgindo(a: AgenteDaFrota): boolean {
  return !!a.projeto && !!a.execucao && ESTADOS_ABERTOS.has(a.execucao.estado);
}

/** O especialista dono: o slug da fila (`vps-distilla-iocus`) ou o pai, quando o pai é um especialista. */
export function especialistaDo(a: Pick<AgenteDaFrota, 'slug' | 'pai'>): string | null {
  const m = /^vps-([a-z-]+?)-[a-z0-9-]+$/.exec(a.slug);
  if (m && ESPECIALISTAS.includes(m[1])) return m[1];
  return a.pai && ESPECIALISTAS.includes(a.pai.slug) ? a.pai.slug : null;
}

/**
 * O estado novo das ações a partir da frota e do estado anterior (`antes`). Quem tem execução aberta age (indo, depois
 * agindo); quem tinha e não tem mais parte (partindo) e some depois de DURACAO_DA_PARTIDA. Puro: mesma entrada, mesma saída.
 */
export function acoesDaFrota(frota: Frota | null, antes: ReadonlyMap<string, AcaoNaSecao>, agora: number): Map<string, AcaoNaSecao> {
  const saida = new Map<string, AcaoNaSecao>();
  const vistos = new Set<string>();
  const agentes = frota?.agentes ?? [];
  const porSlug = new Map(agentes.map((a) => [a.slug, a]));
  // quem o bot estacionado hospeda herda a seção dele (a cidade onde o bot mora) quando a execução não diz outra
  const secaoHerdada = (a: AgenteDaFrota): string | null => {
    const bot = a.pai ? porSlug.get(a.pai.slug) : undefined;
    return bot && estacionavel(bot) && bot.projeto?.slug === a.projeto?.slug ? bot.secaoDoProjeto!.slug : null;
  };
  // 1. os bots de tarefa com seção: estacionam na doca da cidade e ficam (nada de ida: eles moram ali)
  for (const a of agentes) {
    if (!estacionavel(a)) continue;
    vistos.add(a.slug);
    const ex = a.execucao && ESTADOS_ABERTOS.has(a.execucao.estado) ? a.execucao : null;
    const anterior = antes.get(a.slug);
    saida.set(a.slug, {
      slug: a.slug,
      nome: a.nome,
      projeto: a.projeto!.slug,
      secao: a.secaoDoProjeto!.slug,
      camada: a.camada,
      industria: null,
      especialista: null,
      pai: a.pai?.slug ?? null,
      gesto: gestoDoResumo(ex?.resumo ?? null, ex?.estado ?? 'working'),
      fase: 'agindo',
      desde: anterior?.estacionada ? anterior.desde : agora,
      run: ex?.id ?? null,
      estacionada: true,
      trabalhando: a.status === 'busy' || !!ex,
      ligada: a.status !== 'offline',
      hospedados: agentes
        .filter((h) => h.pai?.slug === a.slug && !estaAgindo(h))
        .map((h) => ({ slug: h.slug, nome: h.nome, camada: h.camada, peca: pecaDoHospedado(h) })),
    });
  }
  for (const a of agentes) {
    if (estacionavel(a) || !estaAgindo(a)) continue;
    vistos.add(a.slug);
    const ex = a.execucao!;
    const anterior = antes.get(a.slug);
    const mesmaExecucao = anterior && !anterior.estacionada && anterior.fase !== 'partindo' && anterior.run === ex.id && anterior.projeto === a.projeto!.slug;
    const fase: FaseDaAcao = mesmaExecucao ? (anterior.fase === 'indo' && agora - anterior.desde >= DURACAO_DA_IDA ? 'agindo' : anterior.fase) : 'indo';
    saida.set(a.slug, {
      slug: a.slug,
      nome: a.nome,
      projeto: a.projeto!.slug,
      secao: ex.secao ?? secaoHerdada(a),
      camada: a.camada,
      industria: a.camada === 'fabrica' ? industriaDo(a) : null,
      vm: a.tipo === 'cloud_vm' || a.tipo === 'colab',
      especialista: especialistaDo(a),
      pai: a.pai?.slug ?? null,
      gesto: gestoDoResumo(ex.resumo, ex.estado),
      fase,
      desde: mesmaExecucao && fase === anterior.fase ? anterior.desde : agora,
      run: ex.id,
    });
  }
  for (const [slug, ac] of antes) {
    if (vistos.has(slug) || ac.fase === 'rastro' || ac.estacionada) continue;
    if (ac.fase !== 'partindo') saida.set(slug, { ...ac, fase: 'partindo', desde: agora });
    else if (agora - ac.desde < DURACAO_DA_PARTIDA) saida.set(slug, ac);
  }
  return saida;
}

/** Os agentes que estão fora da órbita (agindo ou partindo): a órbita e o pouso não os desenham. */
export const foraDaOrbita = (acoes: ReadonlyMap<string, AcaoNaSecao>): Set<string> => new Set(acoes.keys());

/**
 * Onde fica a seção no planeta (unidades do planeta, centro 0,0, raio `raio`). `posicoes` vem da frente
 * projetos-dos-planetas (as estações das seções na superfície); sem ela, a seção fica num ponto estável pelo nome dela
 * (ângulo áureo pelo hash, a 55% do raio), e o projeto inteiro (sem seção) fica no centro.
 */
export function pontoDaSecao(
  secao: string | null,
  raio: number,
  posicoes?: ReadonlyMap<string, { x: number; y: number }>,
): { x: number; y: number } {
  if (!secao) return { x: 0, y: 0 };
  const dada = posicoes?.get(secao);
  if (dada) return dada;
  const ang = -Math.PI / 2 + ((hash(`secao:${secao}`) % 360) * Math.PI) / 180;
  return { x: Math.cos(ang) * raio * 0.55, y: Math.sin(ang) * raio * 0.55 };
}

/**
 * As âncoras de uma cidade (a arte da seção, um quadrado de `tamanho` centrado em x, y): onde a estação do bot pousa e onde
 * fica o portão por onde os workers entram. Posições combinadas com a máquina viva: o brief da cidade pede a clareira de
 * pouso no canto de baixo à direita (45°) e o portão do lado esquerdo (180°); aqui o front desenha a doca nelas, mesmo que
 * a arte não tenha saído exata. Frações do diâmetro, a partir do centro; 0° é para a direita e 90° para baixo (SVG).
 */
export const ANCORAS_DA_CIDADE = {
  pouso: { grau: 45, dist: 0.3, raio: 0.085 },
  portao: { grau: 180, dist: 0.4 },
} as const;

export interface CidadeNoChao {
  x: number;
  y: number;
  tamanho: number;
}

/** Centro e diâmetro da cidade da seção (sem a base no planeta: um tamanho de obra no ponto provisório). */
export function cidadeDaSecao(
  secao: string | null,
  raio: number,
  posicoes?: ReadonlyMap<string, { x: number; y: number; tamanho?: number }>,
): CidadeNoChao {
  const p = pontoDaSecao(secao, raio, posicoes);
  return { x: p.x, y: p.y, tamanho: (secao ? posicoes?.get(secao)?.tamanho : undefined) ?? raio * 0.4 };
}

/**
 * O "raio de referência" dos efeitos da obra (luz, andaime, tinta, anel): eles foram desenhados para a região (a maior
 * seção, 1,44 do raio do planeta de largura); numa cidade menor ou numa obra encolhem na mesma proporção, para nunca
 * passar da cidade. Sem a base da seção no planeta (ou sem seção), vale o raio do planeta.
 */
export const LARGURA_DA_REGIAO = 1.44;
export function raioDaObra(
  secao: string | null,
  raio: number,
  posicoes?: ReadonlyMap<string, { x: number; y: number; tamanho?: number }>,
): number {
  const t = secao ? posicoes?.get(secao)?.tamanho : undefined;
  return t ? Math.min(raio, t / LARGURA_DA_REGIAO) : raio;
}

const NOS_GRAUS = Math.PI / 180;
export function ancorasDaCidade(c: CidadeNoChao): { pouso: { x: number; y: number; r: number }; portao: { x: number; y: number } } {
  const { pouso, portao } = ANCORAS_DA_CIDADE;
  return {
    pouso: { x: c.x + Math.cos(pouso.grau * NOS_GRAUS) * pouso.dist * c.tamanho, y: c.y + Math.sin(pouso.grau * NOS_GRAUS) * pouso.dist * c.tamanho, r: pouso.raio * c.tamanho },
    portao: { x: c.x + Math.cos(portao.grau * NOS_GRAUS) * portao.dist * c.tamanho, y: c.y + Math.sin(portao.grau * NOS_GRAUS) * portao.dist * c.tamanho },
  };
}

/** Ordem de quem divide a mesma seção: especialista e gerentes perto do centro da obra, workers e indústrias em volta. */
const ORDEM_NA_OBRA: Record<Camada, number> = { sol: 0, diretor: 1, agente: 2, gerente: 3, worker: 4, fabrica: 5 };

/** Cada ação com o ponto da obra (a seção) e o lugar dela na obra (vários na mesma seção ficam num arco, pela ordem). */
export function lugaresNaObra(
  acoes: AcaoNaSecao[],
  raio: number,
  posicoes?: ReadonlyMap<string, { x: number; y: number; tamanho?: number }>,
  /** maior nave na obra, em unidades do corpo (sede e estações); sem ele, ~0,13 do raio, como no planeta */
  nave: number = raio * 0.13,
): Array<{ acao: AcaoNaSecao; obra: { x: number; y: number }; lugar: { x: number; y: number } }> {
  const porSecao = new Map<string, AcaoNaSecao[]>();
  const saida: Array<{ acao: AcaoNaSecao; obra: { x: number; y: number }; lugar: { x: number; y: number } }> = [];
  for (const ac of acoes) {
    // o bot estacionado fica na doca da cidade (âncora de pouso), fora do anel de quem chega para trabalhar
    if (ac.estacionada) {
      const cidade = cidadeDaSecao(ac.secao, raio, posicoes);
      saida.push({ acao: ac, obra: { x: cidade.x, y: cidade.y }, lugar: ancorasDaCidade(cidade).pouso });
      continue;
    }
    const k = ac.secao ?? '';
    porSecao.set(k, [...(porSecao.get(k) ?? []), ac]);
  }
  // o worker de um bot estacionado na mesma seção sai da doca dele (e faz vai-e-volta até o portão da cidade)
  const doca = new Map(saida.filter((l) => l.acao.estacionada).map((l) => [l.acao.slug + '@' + (l.acao.secao ?? ''), l.lugar]));
  for (const [k, lista] of porSecao) {
    const obra = pontoDaSecao(k || null, raio, posicoes);
    for (const ac of [...lista]) {
      const pouso = ac.camada === 'worker' && ac.pai ? doca.get(ac.pai + '@' + k) : undefined;
      if (!pouso) continue;
      saida.push({ acao: ac, obra, lugar: pouso });
      lista.splice(lista.indexOf(ac), 1);
    }
    lista.sort((a, b) => ORDEM_NA_OBRA[a.camada] - ORDEM_NA_OBRA[b.camada] || a.nome.localeCompare(b.nome, 'pt-BR') || a.slug.localeCompare(b.slug));
    // o anel cresce com quem divide a obra, para as naves (~0,13 do raio) não se cobrirem
    const d = Math.max(raio * 0.16, nave * 1.25, (nave * 1.25 * (lista.length - 1)) / Math.PI);
    const passo = (2 * Math.PI) / Math.max(5, lista.length - 1);
    lista.forEach((acao, i) => {
      // o primeiro fica em cima da obra; os outros em volta, a passos iguais (72° até cinco), começando no alto
      const ang = -Math.PI / 2 + (i - 1) * passo;
      saida.push({ acao, obra, lugar: i === 0 ? { x: obra.x, y: obra.y - Math.min(d * 0.35, raio * 0.06) } : { x: obra.x + Math.cos(ang) * d, y: obra.y + Math.sin(ang) * d } });
    });
  }
  return saida;
}

/** As luas de um corpo sem quem está fora da órbita agindo (a estação fica; só os agentes saem dela). */
export function semOsQueAgem<L extends { a: { slug: string }; luas?: L[] }>(luas: L[], fora: ReadonlySet<string>): L[] {
  if (!fora.size) return luas;
  return luas.filter((l) => !fora.has(l.a.slug)).map((l) => (l.luas?.length ? { ...l, luas: semOsQueAgem(l.luas, fora) } : l));
}

/** A frota que a galáxia desenha: o agente da fila da VPS só aparece enquanto age ou parte (sobe, executa e some). */
export function frotaComVisitantes(frota: Frota, acoes: ReadonlyMap<string, AcaoNaSecao>): Frota {
  if (!frota.agentes.some(ehVisitante)) return frota;
  return { ...frota, agentes: frota.agentes.filter((a) => !ehVisitante(a) || acoes.has(a.slug)) };
}
