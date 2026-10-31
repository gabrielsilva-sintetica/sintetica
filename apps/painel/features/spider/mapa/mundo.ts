// O mundo do mapa do Spider: onde cada coisa REAL fica. Nada aqui é decoração, cada corpo tem um dado por trás:
//  - a frota (agentes da teia) orbita o Sol (Vega) no centro, nos mesmos anéis da teia;
//  - cada EMPRESA (cliente da carteira) é um cluster; dentro dele, um cluster por PROJETO; dentro do projeto, UMA bolinha
//    por TAREFA (todas, inclusive as concluídas, que ficam apagadas no fundo);
//  - o que não é cliente (interno, produto) forma clusters próprios;
//  - os ELOS são reais: tarefa → responsável (agente) e os fios da teia (criou, conversou, comandou).
// A posição é determinística (mesmos dados, mesmo mapa), então o Gabriel decora onde cada coisa mora.
import type { Camada } from '../../../lib/camadas';
import { COR_DA_CAMADA } from '../../../lib/camadas';
import type { Teia } from '../../../components/spider/spider-api';
import { hashNum, posicionar, type NoPosicionado } from '../teia-viva';
import type { Caixa, Ponto } from './camera';

export type StatusDeTarefa = 'backlog' | 'ready' | 'running' | 'blocked' | 'review' | 'done' | 'failed' | 'canceled';

export interface TarefaDeEntrada {
  id: string;
  titulo: string;
  status: StatusDeTarefa;
  prioridade: number;
  progresso: number;
  projeto: string;
  responsavel: string | null;
  atualizadoEm: string | null;
}

export interface EmpresaDeEntrada {
  slug: string;
  nome: string;
  status: string;
  projetos: { slug: string; nome: string }[];
}

export interface ProjetoDeEntrada {
  slug: string;
  nome: string;
  tipo: string | null;
}

export interface EntradaDoMundo {
  teia: Teia | null;
  tarefas: TarefaDeEntrada[];
  empresas: EmpresaDeEntrada[];
  projetos: ProjetoDeEntrada[];
}

export interface Cluster {
  id: string;
  tipo: 'frota' | 'empresa' | 'projeto';
  nome: string;
  x: number;
  y: number;
  r: number;
  /** id do cluster que contém este (projeto → empresa) */
  pai: string | null;
  cor: string;
  tarefas: number;
  abertas: number;
  emAndamento: number;
  bloqueadas: number;
  /** slug do projeto (só nos clusters de projeto) */
  slug: string | null;
  filhos: string[];
}

export interface NoDoMapa extends NoPosicionado {
  /** raio em unidades do mundo */
  rm: number;
}

export interface TarefaNoMapa {
  id: string;
  titulo: string;
  status: StatusDeTarefa;
  prioridade: number;
  progresso: number;
  projeto: string;
  cluster: string;
  responsavel: string | null;
  atualizadoEm: string | null;
  x: number;
  y: number;
  r: number;
}

export interface Elo {
  de: string;
  para: string;
  tipo: 'cria' | 'conversa' | 'comando' | 'estrada';
  n: number;
}

export interface Mundo {
  clusters: Map<string, Cluster>;
  nos: Map<string, NoDoMapa>;
  tarefas: Map<string, TarefaNoMapa>;
  /** fios da teia entre agentes */
  elos: Elo[];
  /** estradas reais: agente → cluster do projeto onde ele tem tarefa (n = quantas) */
  estradas: { agente: string; cluster: string; n: number; emAndamento: number }[];
  sol: string | null;
  /** a estação do Spider, no fim da teia (a mesma da galáxia): os fios de todas as empresas e da frota chegam nela */
  estacao: { x: number; y: number; r: number };
  caixa: Caixa;
  /** caixa só da frota e do Sol (o primeiro enquadramento da câmera) */
  caixaDaFrota: Caixa;
}

export const COR_DA_TAREFA: Record<StatusDeTarefa, string> = {
  running: '#5eead4',
  review: '#a5b4fc',
  blocked: '#f87171',
  ready: '#eaf3ff',
  backlog: '#7c8aa0',
  done: '#86efac',
  failed: '#fb7185',
  canceled: '#475569',
};

export const NOME_DO_STATUS_DE_TAREFA: Record<StatusDeTarefa, string> = {
  running: 'em execução',
  review: 'em revisão',
  blocked: 'bloqueada',
  ready: 'pronta',
  backlog: 'na fila',
  done: 'concluída',
  failed: 'falhou',
  canceled: 'cancelada',
};

const ORDEM: StatusDeTarefa[] = ['running', 'review', 'blocked', 'ready', 'backlog', 'failed', 'done', 'canceled'];
const ABERTA = new Set<StatusDeTarefa>(['running', 'review', 'blocked', 'ready', 'backlog']);
export const estaAberta = (s: StatusDeTarefa) => ABERTA.has(s);

const COR_DA_EMPRESA = '#eaf3ff';
const COR_DO_PROJETO = '#aeb9ca';
const PASSO_DA_TAREFA = 24;

export interface Circulo {
  x: number;
  y: number;
  r: number;
}

/** Empacota círculos o mais perto possível do centro, sem se tocar (guloso e determinístico: a ordem de entrada manda). */
export function empacotar(raios: number[], folga: number, fixos: Circulo[] = []): Ponto[] {
  const postos: Circulo[] = [...fixos];
  const saida: Ponto[] = [];
  for (const r of raios) {
    const cabe = (x: number, y: number) => postos.every((c) => Math.hypot(c.x - x, c.y - y) >= c.r + r + folga);
    let achado: Ponto | null = null;
    if (!postos.length) achado = { x: 0, y: 0 };
    for (let d = 0; !achado && d < 60000; d += Math.max(6, r / 6)) {
      const passos = d === 0 ? 1 : Math.max(16, Math.ceil((2 * Math.PI * d) / Math.max(14, r * 0.6)));
      for (let i = 0; i < passos; i++) {
        const a = (i / passos) * Math.PI * 2 + (d === 0 ? 0 : d * 0.013);
        const x = Math.cos(a) * d;
        const y = Math.sin(a) * d;
        if (cabe(x, y)) {
          achado = { x, y };
          break;
        }
      }
    }
    const p = achado ?? { x: 0, y: 0 };
    postos.push({ x: p.x, y: p.y, r });
    saida.push(p);
  }
  return saida;
}

/** A bolinha `i` de `n` na espiral de girassol (a mais importante no miolo): posição relativa ao centro do projeto. */
export function girassol(i: number): Ponto {
  const a = i * 2.399963229728653; // ângulo de ouro
  const r = PASSO_DA_TAREFA * Math.sqrt(i + 0.6);
  return { x: Math.cos(a) * r, y: Math.sin(a) * r };
}

export const raioDoProjeto = (n: number) => Math.max(84, PASSO_DA_TAREFA * Math.sqrt(n + 1) + 56);

const NOME_DA_TIPO: Record<string, string> = { internal: 'Sintetica · interno', product: 'Produtos', client: 'Clientes sem cadastro' };

const vazio = (): Caixa => ({ x0: 0, y0: 0, x1: 0, y1: 0 });

export function montarMundo(e: EntradaDoMundo): Mundo {
  // 1) a frota, nos anéis da teia, em coordenadas do mundo (Sol em 0,0)
  const L = 1500;
  const nos = new Map<string, NoDoMapa>();
  if (e.teia) {
    const p = posicionar(e.teia.nos, e.teia.sol, L, L);
    // as posições abrem 2,7× (as joias mantêm o tamanho): com 40 agentes a frota precisa de ar para cada nome ser legível
    for (const n of p.values()) nos.set(n.id, { ...n, x: (n.x - L / 2) * 2.7, y: (n.y - L / 2) * 2.7, rm: n.r * 1.3 });
  }
  let raioDaFrota = 260;
  for (const n of nos.values()) raioDaFrota = Math.max(raioDaFrota, Math.hypot(n.x, n.y) + n.rm * 4.2);
  const caixaDaFrota: Caixa = { x0: -raioDaFrota, y0: -raioDaFrota, x1: raioDaFrota, y1: raioDaFrota };

  // 2) quais projetos moram em qual empresa
  const nomeDoProjeto = new Map<string, string>();
  for (const p of e.projetos) nomeDoProjeto.set(p.slug, p.nome);
  const tipoDoProjeto = new Map<string, string>();
  for (const p of e.projetos) tipoDoProjeto.set(p.slug, p.tipo ?? 'internal');
  const donoDoProjeto = new Map<string, string>();
  for (const emp of e.empresas)
    for (const p of emp.projetos) {
      donoDoProjeto.set(p.slug, `empresa:${emp.slug}`);
      nomeDoProjeto.set(p.slug, p.nome);
    }

  const tarefasPorProjeto = new Map<string, TarefaDeEntrada[]>();
  for (const t of e.tarefas) {
    const l = tarefasPorProjeto.get(t.projeto) ?? [];
    l.push(t);
    tarefasPorProjeto.set(t.projeto, l);
  }
  // projetos conhecidos: os das empresas, os da frota e os que só aparecem numa tarefa
  const todosOsProjetos = new Set<string>([...nomeDoProjeto.keys(), ...tarefasPorProjeto.keys()]);

  // 3) grupos (empresas e os grupos por tipo) → lista de projetos
  const grupos = new Map<string, { id: string; nome: string; projetos: string[]; cliente: boolean }>();
  for (const emp of e.empresas) grupos.set(`empresa:${emp.slug}`, { id: `empresa:${emp.slug}`, nome: emp.nome, projetos: [], cliente: true });
  for (const slug of [...todosOsProjetos].sort()) {
    let g = donoDoProjeto.get(slug);
    if (!g) {
      const tipo = tipoDoProjeto.get(slug) ?? 'internal';
      g = `grupo:${tipo}`;
      if (!grupos.has(g)) grupos.set(g, { id: g, nome: NOME_DA_TIPO[tipo] ?? 'Outros', projetos: [], cliente: false });
    }
    grupos.get(g)!.projetos.push(slug);
  }

  // 4) layout de cada grupo: projetos empacotados em volta do centro do grupo
  const clusters = new Map<string, Cluster>();
  const tarefas = new Map<string, TarefaNoMapa>();
  interface Montado { id: string; nome: string; r: number; projetos: { slug: string; dx: number; dy: number; r: number }[]; cliente: boolean }
  const montados: Montado[] = [];
  for (const g of grupos.values()) {
    if (!g.projetos.length) continue; // empresa sem projeto não tem onde morar no mapa
    const ps = g.projetos
      .map((slug) => ({ slug, n: tarefasPorProjeto.get(slug)?.length ?? 0 }))
      .sort((a, b) => b.n - a.n || a.slug.localeCompare(b.slug));
    const raios = ps.map((p) => raioDoProjeto(p.n));
    const pos = empacotar(raios, 56);
    let r = 0;
    pos.forEach((p, i) => (r = Math.max(r, Math.hypot(p.x, p.y) + raios[i]!)));
    montados.push({ id: g.id, nome: g.nome, r: r + 70, projetos: ps.map((p, i) => ({ slug: p.slug, dx: pos[i]!.x, dy: pos[i]!.y, r: raios[i]! })), cliente: g.cliente });
  }

  // 5) os grupos em volta da frota, os maiores mais perto do centro
  montados.sort((a, b) => b.r - a.r || a.nome.localeCompare(b.nome));
  const posG = empacotar(montados.map((m) => m.r), 230, [{ x: 0, y: 0, r: raioDaFrota + 190 }]);
  let caixa: Caixa = vazio();
  const cresce = (x: number, y: number, r: number) => {
    caixa = { x0: Math.min(caixa.x0, x - r), y0: Math.min(caixa.y0, y - r), x1: Math.max(caixa.x1, x + r), y1: Math.max(caixa.y1, y + r) };
  };
  cresce(0, 0, raioDaFrota);

  montados.forEach((m, gi) => {
    const gx = posG[gi]!.x;
    const gy = posG[gi]!.y;
    const filhos: string[] = [];
    let tG = 0;
    let aG = 0;
    let anG = 0;
    let blG = 0;
    for (const pr of m.projetos) {
      const lista = (tarefasPorProjeto.get(pr.slug) ?? []).slice().sort((a, b) => ORDEM.indexOf(a.status) - ORDEM.indexOf(b.status) || a.prioridade - b.prioridade || (b.atualizadoEm ?? '').localeCompare(a.atualizadoEm ?? ''));
      const cid = `projeto:${pr.slug}`;
      const px = gx + pr.dx;
      const py = gy + pr.dy;
      const abertas = lista.filter((t) => estaAberta(t.status)).length;
      const andamento = lista.filter((t) => t.status === 'running').length;
      const bloq = lista.filter((t) => t.status === 'blocked' || t.status === 'failed').length;
      clusters.set(cid, { id: cid, tipo: 'projeto', nome: nomeDoProjeto.get(pr.slug) ?? pr.slug, x: px, y: py, r: pr.r, pai: m.id, cor: COR_DO_PROJETO, tarefas: lista.length, abertas, emAndamento: andamento, bloqueadas: bloq, slug: pr.slug, filhos: [] });
      filhos.push(cid);
      lista.forEach((t, i) => {
        const o = girassol(i);
        tarefas.set(t.id, { id: t.id, titulo: t.titulo, status: t.status, prioridade: t.prioridade, progresso: t.progresso, projeto: pr.slug, cluster: cid, responsavel: t.responsavel, atualizadoEm: t.atualizadoEm, x: px + o.x, y: py + o.y, r: t.status === 'running' ? 9.5 : estaAberta(t.status) ? 7.5 : 5.5 });
      });
      tG += lista.length;
      aG += abertas;
      anG += andamento;
      blG += bloq;
    }
    clusters.set(m.id, { id: m.id, tipo: 'empresa', nome: m.nome, x: gx, y: gy, r: m.r, pai: null, cor: COR_DA_EMPRESA, tarefas: tG, abertas: aG, emAndamento: anG, bloqueadas: blG, slug: m.cliente ? m.id.replace('empresa:', '') : null, filhos });
    cresce(gx, gy, m.r);
  });

  clusters.set('frota', { id: 'frota', tipo: 'frota', nome: 'Frota de agentes', x: 0, y: 0, r: raioDaFrota, pai: null, cor: '#c084fc', tarefas: 0, abertas: 0, emAndamento: 0, bloqueadas: 0, slug: null, filhos: [] });

  // 6) elos reais: os fios da teia e as estradas (agente → projeto onde ele tem tarefa)
  const idDoSlug = new Map<string, string>();
  for (const n of nos.values()) idDoSlug.set(n.slug, n.id);
  const estradas = new Map<string, { agente: string; cluster: string; n: number; emAndamento: number }>();
  for (const t of tarefas.values()) {
    if (!t.responsavel || !estaAberta(t.status)) continue;
    const agente = idDoSlug.get(t.responsavel);
    if (!agente) continue;
    const k = `${agente}>${t.cluster}`;
    const x = estradas.get(k) ?? { agente, cluster: t.cluster, n: 0, emAndamento: 0 };
    x.n++;
    if (t.status === 'running') x.emAndamento++;
    estradas.set(k, x);
  }
  // a estação do Spider fica no fim da teia: para cima do centro, além de tudo o que existe no mapa
  let alcance = raioDaFrota;
  for (const c of clusters.values()) alcance = Math.max(alcance, Math.hypot(c.x, c.y) + c.r);
  const estacao = { x: 0, y: -(alcance + 1100), r: 380 };
  cresce(estacao.x, estacao.y, estacao.r * 2.3);

  const elos: Elo[] = (e.teia?.fios ?? []).filter((f) => nos.has(f.de) && nos.has(f.para)).map((f) => ({ de: f.de, para: f.para, tipo: f.tipo, n: f.n }));

  return { clusters, nos, tarefas, elos, estradas: [...estradas.values()], sol: e.teia?.sol ?? null, estacao, caixa, caixaDaFrota };
}

/** Quem está sob o ponto do mundo (a tarefa, o agente ou o cluster), do menor para o maior. `folga` em unidades do mundo. */
export type Alvo = { tipo: 'tarefa'; id: string } | { tipo: 'no'; id: string } | { tipo: 'cluster'; id: string } | { tipo: 'aranha'; id: string } | { tipo: 'estacao'; id: 'spider' };

export function alvoSob(m: Mundo, p: Ponto, folga: number, mostrarTarefas: boolean): Alvo | null {
  let melhor: { alvo: Alvo; d: number } | null = null;
  const tenta = (alvo: Alvo, x: number, y: number, r: number) => {
    const d = Math.hypot(x - p.x, y - p.y);
    if (d <= r + folga && (!melhor || d - r < melhor.d)) melhor = { alvo, d: d - r };
  };
  tenta({ tipo: 'estacao', id: 'spider' }, m.estacao.x, m.estacao.y, m.estacao.r * 1.05);
  for (const n of m.nos.values()) tenta({ tipo: 'no', id: n.id }, n.x, n.y, n.rm * 1.2);
  if (mostrarTarefas) for (const t of m.tarefas.values()) tenta({ tipo: 'tarefa', id: t.id }, t.x, t.y, t.r);
  if (melhor) return (melhor as { alvo: Alvo }).alvo;
  // cluster: o menor que contém o ponto
  let menor: Cluster | null = null;
  for (const c of m.clusters.values()) {
    if (c.tipo === 'frota') continue;
    if (Math.hypot(c.x - p.x, c.y - p.y) <= c.r && (!menor || c.r < menor.r)) menor = c;
  }
  return menor ? { tipo: 'cluster', id: menor.id } : null;
}

/** A caixa de um alvo do mundo (para a câmera voar até ele). */
export function caixaDoAlvo(m: Mundo, a: Alvo): Caixa | null {
  if (a.tipo === 'aranha') return null; // a aranha anda: quem voa até ela é a câmera, com a posição do momento
  if (a.tipo === 'estacao') return { x0: m.estacao.x - m.estacao.r * 2.2, y0: m.estacao.y - m.estacao.r * 2.2, x1: m.estacao.x + m.estacao.r * 2.2, y1: m.estacao.y + m.estacao.r * 2.2 };
  if (a.tipo === 'no') {
    const n = m.nos.get(a.id);
    return n ? { x0: n.x - n.rm * 6, y0: n.y - n.rm * 6, x1: n.x + n.rm * 6, y1: n.y + n.rm * 6 } : null;
  }
  if (a.tipo === 'tarefa') {
    const t = m.tarefas.get(a.id);
    return t ? { x0: t.x - 60, y0: t.y - 60, x1: t.x + 60, y1: t.y + 60 } : null;
  }
  const c = m.clusters.get(a.id);
  return c ? { x0: c.x - c.r, y0: c.y - c.r, x1: c.x + c.r, y1: c.y + c.r } : null;
}

export interface Achado {
  alvo: Alvo;
  titulo: string;
  sub: string;
}

/** Busca por texto em agentes, clusters e tarefas (para o campo de busca do mapa). */
export function buscarNoMundo(m: Mundo, texto: string, limite = 8): Achado[] {
  const q = texto.trim().toLowerCase();
  if (q.length < 2) return [];
  const saida: Achado[] = [];
  if ('estação do spider fim da teia'.includes(q) || 'spider'.includes(q)) saida.push({ alvo: { tipo: 'estacao', id: 'spider' }, titulo: 'Estação do Spider', sub: 'o fim da teia · informações gerais, conversa e viagem' });
  for (const n of m.nos.values()) if (`${n.nome} ${n.slug}`.toLowerCase().includes(q)) saida.push({ alvo: { tipo: 'no', id: n.id }, titulo: n.nome, sub: `agente · ${n.camada}` });
  for (const c of m.clusters.values()) if (c.tipo !== 'frota' && c.nome.toLowerCase().includes(q)) saida.push({ alvo: { tipo: 'cluster', id: c.id }, titulo: c.nome, sub: c.tipo === 'empresa' ? `empresa · ${c.tarefas} tarefas` : `projeto · ${c.abertas} abertas de ${c.tarefas}` });
  for (const t of m.tarefas.values()) if (t.titulo.toLowerCase().includes(q)) saida.push({ alvo: { tipo: 'tarefa', id: t.id }, titulo: t.titulo, sub: `tarefa · ${NOME_DO_STATUS_DE_TAREFA[t.status]}` });
  return saida.slice(0, limite);
}

export const corDoNo = (n: { camada: Camada }) => COR_DA_CAMADA[n.camada];
export { hashNum };
