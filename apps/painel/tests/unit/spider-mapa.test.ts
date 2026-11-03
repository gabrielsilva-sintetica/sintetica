// Mapa do Spider: câmera (zoom e voo), layout do mundo (clusters, tarefas, estradas), aranhas (de onde vêm, por onde andam) e
// os pulsos do rádio. Tudo conta pura; o desenho em canvas se confere na tela.
import { describe, expect, it } from 'vitest';
import { aproximar, arrastar, enquadrar, paraMundo, paraTela, zoomEm } from '../../features/spider/mapa/camera';
import { alvoSob, buscarNoMundo, empacotar, girassol, montarMundo, raioDoProjeto, type EntradaDoMundo, type TarefaDeEntrada } from '../../features/spider/mapa/mundo';
import { comprimentoDaRota, curvaAmostrada, despachar, passoDaAranha, pontoNaRota, reconciliar, tarefasDoAgente } from '../../features/spider/mapa/aranhas';
import { pulsosDaTransmissao } from '../../features/spider/mapa/radio-mapa';
import { aneis, RAIO_INICIAL, RAZAO_DOS_ANEIS } from '../../features/spider/mapa/teia-vetorial';
import type { LogsDoSpider } from '../../features/spider/api';
import type { Teia } from '../../components/spider/spider-api';
import { montarBase } from '../../features/spider/aranhas/useBaseDasLigacoes';

const teia: Teia = {
  estado: 'tecendo',
  sol: 'sol',
  presos: 0,
  geradoEm: null,
  ronda: null,
  cicloEm: null,
  nos: [
    { id: 'sol', slug: 'vega', nome: 'Vega', camada: 'sol', saude: 'ok', status: 'online', ultimoSinal: null },
    { id: 'a1', slug: 'task-giver', nome: 'Task Giver', camada: 'diretor', saude: 'ok', status: 'busy', ultimoSinal: null },
    { id: 'a2', slug: 'grok-machine', nome: 'Grok Machine', camada: 'diretor', saude: 'preso', status: 'busy', ultimoSinal: null },
    { id: 'a3', slug: 'worker-1', nome: 'Worker 1', camada: 'worker', saude: 'ok', status: 'idle', ultimoSinal: null },
  ],
  fios: [
    { de: 'sol', para: 'a1', tipo: 'comando', n: 5 },
    { de: 'a1', para: 'a3', tipo: 'cria', n: 1 },
  ],
};

const t = (id: string, projeto: string, status: TarefaDeEntrada['status'], responsavel: string | null = null): TarefaDeEntrada => ({ id, titulo: `Tarefa ${id}`, status, prioridade: 3, progresso: status === 'running' ? 40 : 0, projeto, responsavel, atualizadoEm: null });

const entrada: EntradaDoMundo = {
  teia,
  tarefas: [t('1', 'k2con-site', 'running', 'task-giver'), t('2', 'k2con-site', 'backlog'), t('3', 'k2con-app', 'ready', 'task-giver'), t('4', 'k2con-app', 'done'), t('5', 'painel', 'blocked', 'grok-machine'), ...Array.from({ length: 30 }, (_, i) => t(`m${i}`, 'painel', 'backlog'))],
  empresas: [{ slug: 'k2con', nome: 'K2CON', status: 'active', projetos: [{ slug: 'k2con-site', nome: 'Site K2CON' }, { slug: 'k2con-app', nome: 'App K2CON' }] }],
  projetos: [{ slug: 'painel', nome: 'Painel', tipo: 'internal' }],
};

describe('câmera', () => {
  const w = 1000;
  const h = 600;
  it('converte mundo e tela nos dois sentidos', () => {
    const c = { x: 120, y: -40, zoom: 2 };
    const p = paraTela(c, { x: 150, y: 10 }, w, h);
    const q = paraMundo(c, p, w, h);
    expect(q.x).toBeCloseTo(150);
    expect(q.y).toBeCloseTo(10);
  });
  it('o zoom mantém o ponto sob o ponteiro parado', () => {
    const c = { x: 0, y: 0, zoom: 1 };
    const ponteiro = { x: 700, y: 200 };
    const antes = paraMundo(c, ponteiro, w, h);
    const z = zoomEm(c, 3, ponteiro, w, h);
    const depois = paraMundo(z, ponteiro, w, h);
    expect(z.zoom).toBeCloseTo(3);
    expect(depois.x).toBeCloseTo(antes.x);
    expect(depois.y).toBeCloseTo(antes.y);
  });
  it('limita o zoom e arrasta no sentido do dedo', () => {
    expect(zoomEm({ x: 0, y: 0, zoom: 5 }, 100, { x: 0, y: 0 }, w, h).zoom).toBe(14);
    expect(zoomEm({ x: 0, y: 0, zoom: 0.03 }, 0.001, { x: 0, y: 0 }, w, h).zoom).toBe(0.025);
    expect(arrastar({ x: 0, y: 0, zoom: 2 }, 100, 0).x).toBe(-50);
  });
  it('enquadra uma caixa inteira e o voo termina no alvo', () => {
    const c = enquadrar({ x0: -500, y0: -500, x1: 500, y1: 500 }, w, h, 40);
    expect(c.x).toBe(0);
    expect(c.zoom * 1000).toBeLessThanOrEqual(h - 80 + 0.01);
    let cam = { x: 0, y: 0, zoom: 0.2 };
    const alvo = { x: 300, y: 100, zoom: 2 };
    for (let i = 0; i < 400 && cam !== alvo; i++) cam = aproximar(cam, alvo, 0.05);
    expect(cam).toEqual(alvo);
  });
});

describe('mundo', () => {
  const m = montarMundo(entrada);
  it('põe todas as tarefas, cada uma no cluster do seu projeto, e agrupa projetos por empresa', () => {
    expect(m.tarefas.size).toBe(entrada.tarefas.length);
    const k2 = m.clusters.get('empresa:k2con')!;
    expect(k2.filhos.sort()).toEqual(['projeto:k2con-app', 'projeto:k2con-site']);
    expect(k2.tarefas).toBe(4);
    expect(m.clusters.get('grupo:internal')?.filhos).toEqual(['projeto:painel']);
    for (const tf of m.tarefas.values()) {
      const c = m.clusters.get(tf.cluster)!;
      expect(Math.hypot(tf.x - c.x, tf.y - c.y)).toBeLessThanOrEqual(c.r);
    }
  });
  it('os clusters de nível alto não se sobrepõem entre si nem com a frota', () => {
    const topo = [...m.clusters.values()].filter((c) => c.pai === null);
    for (let i = 0; i < topo.length; i++)
      for (let j = i + 1; j < topo.length; j++) expect(Math.hypot(topo[i]!.x - topo[j]!.x, topo[i]!.y - topo[j]!.y)).toBeGreaterThanOrEqual(topo[i]!.r + topo[j]!.r - 0.5);
  });
  it('é determinístico e cria estradas só para tarefa aberta com responsável', () => {
    const b = montarMundo(entrada);
    expect([...b.tarefas.values()].map((x) => [x.x, x.y])).toEqual([...m.tarefas.values()].map((x) => [x.x, x.y]));
    const ids = m.estradas.map((e) => `${e.agente}>${e.cluster}`).sort();
    expect(ids).toEqual(['a1>projeto:k2con-app', 'a1>projeto:k2con-site', 'a2>projeto:painel']);
    expect(m.estradas.find((e) => e.agente === 'a1' && e.cluster === 'projeto:k2con-site')!.emAndamento).toBe(1);
  });
  it('empacota sem sobrepor e acha quem está sob o ponto', () => {
    const raios = [90, 70, 60, 40, 40, 30];
    const pos = empacotar(raios, 10);
    for (let i = 0; i < raios.length; i++) for (let j = i + 1; j < raios.length; j++) expect(Math.hypot(pos[i]!.x - pos[j]!.x, pos[i]!.y - pos[j]!.y)).toBeGreaterThanOrEqual(raios[i]! + raios[j]! + 10 - 0.5);
    expect(raioDoProjeto(100)).toBeGreaterThan(raioDoProjeto(4));
    expect(girassol(0)).toBeDefined();
    const tf = [...m.tarefas.values()][0]!;
    expect(alvoSob(m, { x: tf.x, y: tf.y }, 4, true)).toEqual({ tipo: 'tarefa', id: tf.id });
    const no = m.nos.get('a1')!;
    expect(alvoSob(m, { x: no.x, y: no.y }, 4, true)).toEqual({ tipo: 'no', id: 'a1' });
    expect(alvoSob(m, { x: 1e6, y: 1e6 }, 4, true)).toBeNull();
  });
  it('busca por texto em agentes, clusters e tarefas', () => {
    expect(buscarNoMundo(m, 'k2con').map((a) => a.alvo.tipo)).toContain('cluster');
    expect(buscarNoMundo(m, 'task giver')[0]!.alvo).toEqual({ tipo: 'no', id: 'a1' });
    expect(buscarNoMundo(m, 'x')).toEqual([]);
  });
});

const logs: LogsDoSpider = {
  horas: 6,
  agentes: [
    { slug: 'task-giver', nome: 'Task Giver', camada: 'diretor', tipo: '', status: 'busy', ultimoSinal: null, eventos: { info: 6, aviso: 0, erro: 0, critico: 0 }, ultimoEventoEm: null, execucoes: { total: 3, erro: 0, bloqueadas: 0, limite: 0 }, mensagens: 4, ultimaMensagemEm: null, pedidosDoSpider: 0, ultimoPedidoEm: null },
    { slug: 'grok-machine', nome: 'Grok Machine', camada: 'diretor', tipo: '', status: 'busy', ultimoSinal: null, eventos: { info: 1, aviso: 0, erro: 3, critico: 0 }, ultimoEventoEm: null, execucoes: { total: 1, erro: 1, bloqueadas: 0, limite: 0 }, mensagens: 0, ultimaMensagemEm: null, pedidosDoSpider: 0, ultimoPedidoEm: null },
  ],
  filas: [],
  erros: [{ agente: 'grok-machine', n: 3, exemplo: 'limit_reached', primeira: null, ultima: null }],
  repetidos: [],
  paralelismo: [],
  regras: [],
  mensagens: [{ em: '2026-10-30T20:00:00Z', agente: 'task-giver', autor: 'bot', texto: 'Criei o bot do projeto K2CON.' }],
};

/** O que existe de verdade: sem log e conexão reais, a aranha não é desenhada (ligacoes.ts). */
const base = montarBase({
  teia: {
    nos: [...teia.nos, { id: 'spvps', slug: 'spider-vps', nome: 'Spider (auditor constante)', camada: 'agente', saude: 'ok', status: 'online', ultimoSinal: null }],
    ronda: { em: '2026-11-03T05:25:00Z', alerta: 0, aviso: 1, info: 2, pedidos: 0, duracaoMs: 1, maquina: null, sondas: [] },
    cicloEm: null,
  },
  logs,
  conexoes: [],
  execucoes: [],
  agora: Date.parse('2026-11-03T05:30:00Z'),
});

describe('aranhas', () => {
  const m = montarMundo(entrada);
  it('nascem da atividade real nos logs: o Spider sempre, os agentes que aparecem nos logs, e o nó preso fica vermelho', () => {
    const a = reconciliar(new Map(), m, { base, logs, casos: [] });
    expect([...a.keys()].sort()).toEqual(['a1', 'a2', 'spider']);
    expect(a.get('a2')!.saude).toBe('preso');
    expect(a.get('a1')!.saude).toBe('ok');
    expect(a.get('a1')!.linhas.some((l) => l.includes('Criei o bot'))).toBe(true);
    expect(a.get('a1')!.escala).toBeGreaterThan(0.85);
    // agente sem atividade nem tarefa não ganha aranha
    expect(a.has('a3')).toBe(false);
  });
  it('mantém a aranha (e onde ela está) quando os dados mudam', () => {
    const a = reconciliar(new Map(), m, { base, logs, casos: [] });
    a.get('a1')!.x = 777;
    const b = reconciliar(a, m, { base, logs, casos: [] });
    expect(b.get('a1')!.x).toBe(777);
  });
  it('a aranha de um agente vai à tarefa dele pela estrada (via o centro do projeto) e trabalha lá', () => {
    const a = reconciliar(new Map(), m, { base, logs, casos: [] }).get('a1')!;
    expect(tarefasDoAgente(m, 'task-giver')[0]!.status).toBe('running'); // a em execução vem primeiro
    a.espera = 0;
    passoDaAranha(a, m, { base, logs, casos: [] }, 0.05);
    expect(a.estado).toBe('indo');
    expect(a.alvo).toEqual({ tipo: 'tarefa', id: '1' });
    const centro = m.clusters.get('projeto:k2con-site')!;
    expect(a.rota.some((p) => Math.hypot(p.x - centro.x, p.y - centro.y) < 1)).toBe(true);
    for (let i = 0; i < 4000 && a.estado === 'indo'; i++) passoDaAranha(a, m, { base, logs, casos: [] }, 0.05);
    expect(a.estado).toBe('trabalhando');
    const tf = m.tarefas.get('1')!;
    expect(Math.hypot(a.x - tf.x, a.y - tf.y)).toBeLessThan(2);
  });
  it('o Spider vai ao alvo do caso aberto', () => {
    const spider = reconciliar(new Map(), m, { base, logs, casos: [{ chave: 'c', check: 'agente_preso', gravidade: 'alerta', alvo: 'grok-machine:1', detalhe: 'preso', conserto: null, repeticoes: 1, estado: 'aberto', primeiraVez: null, ultimaVez: null, threadId: null, resolvidoEm: null }] }).get('spider')!;
    spider.espera = 0;
    passoDaAranha(spider, m, { base, logs, casos: [{ chave: 'c', check: 'agente_preso', gravidade: 'alerta', alvo: 'grok-machine:1', detalhe: 'preso', conserto: null, repeticoes: 1, estado: 'aberto', primeiraVez: null, ultimaVez: null, threadId: null, resolvidoEm: null }] }, 0.05);
    expect(spider.alvo).toEqual({ tipo: 'no', id: 'a2' });
  });
  it('a rota: curva passa pelas pontas e o ponto a uma distância cai sobre ela', () => {
    const c = curvaAmostrada({ x: 0, y: 0 }, { x: 100, y: 0 }, 'k');
    expect(c[0]).toEqual({ x: 0, y: 0 });
    expect(c[c.length - 1]!.x).toBeCloseTo(100);
    expect(Math.abs(c[Math.floor(c.length / 2)]!.y)).toBeGreaterThan(1);
    const r = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }];
    expect(comprimentoDaRota(r)).toBe(20);
    expect(pontoNaRota(r, 15)).toMatchObject({ x: 10, y: 5 });
    expect(pontoNaRota(r, 999)).toMatchObject({ x: 10, y: 10 });
  });
});

describe('rádio do mapa', () => {
  it('cada fala vira um pulso, na ordem, de quem fala para quem responde', () => {
    const p = pulsosDaTransmissao(
      {
        slug: 'rota:painel',
        geradoEm: '2026-10-30T20:00:00Z',
        proximoEm: null,
        novidade: true,
        resumo: 'x',
        audioUrl: null,
        falas: [
          { quem: { slug: 'vega', nome: 'Vega', papel: null }, texto: 'Como foi a rodada?', textoEn: null },
          { quem: { slug: 'task-giver', nome: 'Task Giver', papel: null }, texto: 'Terminei.', textoEn: null },
        ],
      },
      10,
    );
    expect(p).toHaveLength(2);
    expect(p[0]).toMatchObject({ de: 'vega', para: 'task-giver', texto: 'Como foi a rodada?' });
    expect(p[1]).toMatchObject({ de: 'task-giver', para: 'vega' });
    expect(p[1]!.inicio).toBeGreaterThan(p[0]!.inicio);
  });
});

describe('teia vetorial de fundo', () => {
  it('os anéis crescem em razão fixa a partir do raio inicial e param no limite', () => {
    const a = aneis(2000);
    expect(a[0]).toBe(RAIO_INICIAL);
    expect(a[1]! / a[0]!).toBeCloseTo(RAZAO_DOS_ANEIS);
    expect(a[a.length - 1]!).toBeLessThanOrEqual(2000);
    expect(aneis(100)).toEqual([]);
  });
});

describe('proximidade (aproximar abre o painel)', () => {
  const m = montarMundo(entrada);
  it('com zoom alto o corpo mais perto do centro é o alvo; longe do zoom, nada, só o cluster que contém o centro', async () => {
    const { alvoNoCentro } = await import('../../features/spider/mapa/proximidade');
    const no = m.nos.get('a1')!;
    expect(alvoNoCentro(m, [], { x: no.x, y: no.y, zoom: 1.5 }, 1000, 600)).toEqual({ tipo: 'no', id: 'a1' });
    // longe de tudo e com zoom médio: sem corpo, e no meio do espaço vazio nem cluster
    expect(alvoNoCentro(m, [], { x: 1e6, y: 1e6, zoom: 0.5 }, 1000, 600)).toBeNull();
    const c = m.clusters.get('projeto:painel')!;
    expect(alvoNoCentro(m, [], { x: c.x, y: c.y, zoom: 0.2 }, 1000, 600)).toEqual({ tipo: 'cluster', id: 'projeto:painel' });
    // abaixo de 0,1× nada abre
    expect(alvoNoCentro(m, [], { x: c.x, y: c.y, zoom: 0.05 }, 1000, 600)).toBeNull();
  });
  it('tarefa só entra de perto (1,8×)', async () => {
    const { alvoNoCentro } = await import('../../features/spider/mapa/proximidade');
    const tf = m.tarefas.get('m3')!;
    expect(alvoNoCentro(m, [], { x: tf.x, y: tf.y, zoom: 3 }, 1000, 600)).toMatchObject({ tipo: 'tarefa' });
    expect(alvoNoCentro(m, [], { x: tf.x, y: tf.y, zoom: 1.2 }, 1000, 600)?.tipo).not.toBe('tarefa');
  });
});

describe('estação do Spider (o fim da teia)', () => {
  const m = montarMundo(entrada);
  it('fica além de tudo, dentro da caixa do mapa, e é achada pelo clique, pela busca e pela proximidade', async () => {
    const { alvoNoCentro } = await import('../../features/spider/mapa/proximidade');
    for (const c of m.clusters.values()) expect(Math.hypot(m.estacao.x - c.x, m.estacao.y - c.y)).toBeGreaterThan(c.r + m.estacao.r);
    expect(m.caixa.y0).toBeLessThanOrEqual(m.estacao.y - m.estacao.r);
    expect(alvoSob(m, { x: m.estacao.x, y: m.estacao.y }, 4, true)).toEqual({ tipo: 'estacao', id: 'spider' });
    expect(buscarNoMundo(m, 'spider')[0]!.alvo).toEqual({ tipo: 'estacao', id: 'spider' });
    expect(alvoNoCentro(m, [], { x: m.estacao.x, y: m.estacao.y, zoom: 0.3 }, 1000, 600)).toEqual({ tipo: 'estacao', id: 'spider' });
  });
});

describe('narrativa casada com a galáxia', () => {
  it('cada camada usa a mesma peça da galáxia (sol, estação, cruzador, drone, estaleiro ou fundição, satélite)', async () => {
    const { pecaDaCamada } = await import('../../features/spider/mapa/narrativa');
    expect(pecaDaCamada('sol')).toBe('sol');
    expect(pecaDaCamada('diretor')).toBe('estacao');
    expect(pecaDaCamada('gerente')).toBe('cruzador');
    expect(pecaDaCamada('worker')).toBe('worker');
    expect(pecaDaCamada('fabrica')).toBe('estaleiro');
    expect(pecaDaCamada('fabrica', 'fundicao')).toBe('fundicao');
    expect(pecaDaCamada('agente')).toBe('satelite');
  });
  it('o projeto mostra o planeta que tem na galáxia e o grupo interno mostra a sede', async () => {
    const { planetaDoCluster } = await import('../../features/spider/mapa/narrativa');
    const m = montarMundo(entrada);
    expect(planetaDoCluster(m.clusters.get('projeto:painel')!, m)).toMatch(/^(planeta-|estacao|sede)/);
    expect(planetaDoCluster(m.clusters.get('grupo:internal')!, m)).toBe('sede-sintetica');
    // empresa de projetos: o planeta do maior projeto
    expect(planetaDoCluster(m.clusters.get('empresa:k2con')!, m)).toBeTruthy();
  });
});

describe('o que mudou de verdade manda a aranha', () => {
  it('só tarefa que trocou de situação ou andou 10 pontos e nó que ficou preso ou voltou contam; a primeira leitura não conta', async () => {
    const { diferencas, falaDaObra } = await import('../../features/spider/mapa/mudancas');
    const antes = montarMundo(entrada);
    expect(diferencas(null, antes)).toEqual([]);
    const depoisEntrada: EntradaDoMundo = {
      ...entrada,
      tarefas: entrada.tarefas.map((x) => (x.id === '1' ? { ...x, progresso: 70 } : x.id === '3' ? { ...x, status: 'done' as const } : x.id === '2' ? { ...x, progresso: 5 } : x)),
      teia: { ...teia, nos: teia.nos.map((n) => (n.id === 'a2' ? { ...n, saude: 'ok' as const } : n)) },
    };
    const mud = diferencas(antes, montarMundo(depoisEntrada));
    expect(mud.map((x) => `${x.tipo}:${x.id}`).sort()).toEqual(['no:a2', 'tarefa:1', 'tarefa:3']);
    expect(falaDaObra(mud.find((x) => x.id === '3')!)).toMatch(/fechando/);
    expect(falaDaObra(mud.find((x) => x.id === '1')!)).toMatch(/40% → 70%/);
    expect(falaDaObra(mud.find((x) => x.id === 'a2')!)).toMatch(/soldando/);
  });
  it('despachar larga o que fazia e leva a aranha à tarefa pela estrada, e ela solda no ponto da obra', () => {
    const m = montarMundo(entrada);
    const a = reconciliar(new Map(), m, { base, logs, casos: [] }).get('a1')!;
    a.estado = 'casa' as typeof a.estado; // sem estreitar: despachar muda o estado
    expect(despachar(a, m, { tipo: 'tarefa', id: '3' }, 'fechando "Tarefa 3"')).toBe(true);
    expect(a.estado).toBe('indo');
    expect(a.motivo).toMatch(/fechando/);
    const centro = m.clusters.get('projeto:k2con-app')!;
    expect(a.rota.some((p) => Math.hypot(p.x - centro.x, p.y - centro.y) < 1)).toBe(true);
    // `as string`: depois de `a.estado = 'casa'` o TS estreita o tipo e não vê que despachar() o mudou
    for (let i = 0; i < 6000 && (a.estado as string) === 'indo'; i++) passoDaAranha(a, m, { base, logs, casos: [] }, 0.05);
    expect(a.estado).toBe('trabalhando');
    const tf = m.tarefas.get('3')!;
    expect(a.obra).toEqual({ x: tf.x, y: tf.y });
    expect(despachar(a, m, { tipo: 'tarefa', id: 'nao-existe' }, 'x')).toBe(false);
  });
  it('a aranha tem tamanho do mundo: cresce com o zoom e é maior que uma tarefa', async () => {
    const { tamanhoDaAranha } = await import('../../features/spider/mapa/desenho');
    const a = reconciliar(new Map(), montarMundo(entrada), { base, logs, casos: [] }).get('a1')!;
    expect(tamanhoDaAranha(a, 2)).toBeGreaterThan(tamanhoDaAranha(a, 1));
    expect(tamanhoDaAranha(a, 1)).toBeGreaterThan(15);
    expect(tamanhoDaAranha(a, 0.01)).toBe(11);
  });
});
