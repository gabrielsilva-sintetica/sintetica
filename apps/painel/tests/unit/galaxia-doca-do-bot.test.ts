// O bot de tarefa estacionado na cidade da seção dele (galáxia viva, frente 3, 1/11): a estação mora na doca da cidade, os
// workers dele fazem vai-e-volta até o portão e as aranhas descem em escala. Tudo pelo dado real (a seção do cadastro).
import { describe, expect, it } from 'vitest';
import { mapearFrota } from '../../features/agentes/frota/frota-api';
import {
  acoesDaFrota,
  ANCORAS_DA_CIDADE,
  ancorasDaCidade,
  cidadeDaSecao,
  ehBotDeTarefa,
  estacionavel,
  lugaresNaObra,
  pecaDoHospedado,
  semOsQueAgem,
} from '../../features/agentes/frota/acoes';

const TG = { slug: 'grok-task-giver', name: 'Task Giver', role: 'task_giver' };
const K2 = { slug: 'k2con', name: 'K2CON' };
const bot = (extra: Record<string, unknown> = {}) => ({
  slug: 'k2con-testes-lp', kind: 'grok_bot', name: 'Testes de LP e fluxo', role: 'task_bot', status: 'online', parent: TG, project: K2,
  section: { slug: 'landing-pages', name: 'Landing Pages e Automações', kind: 'site' }, ...extra,
});
const worker = (extra: Record<string, unknown> = {}) => ({
  slug: 'k2con-worker-1', kind: 'chatgpt_web', name: 'Worker de LP', role: 'hosted', camada: 'worker', status: 'busy',
  parent: { slug: 'k2con-testes-lp', name: 'Testes de LP e fluxo', role: 'task_bot' }, project: K2,
  current_run: { id: 'r-w', state: 'working', summary: 'Montando a LP do parceiro', last_event_at: '2026-11-01T20:00:00Z' }, ...extra,
});
const frota = (...itens: Record<string, unknown>[]) => mapearFrota({ items: [{ slug: 'grok-task-giver', kind: 'grok_bot', name: 'Task Giver', role: 'task_giver', status: 'online' }, ...itens], projects: [{ slug: 'k2con', name: 'K2CON', kind: 'client' }] });

describe('bot de tarefa estacionado na cidade', () => {
  it('só estaciona o bot de tarefa que tem seção do projeto', () => {
    const [, comSecao] = frota(bot()).agentes;
    expect(ehBotDeTarefa(comSecao)).toBe(true);
    expect(estacionavel(comSecao)).toBe(true);
    const [, semSecao] = frota(bot({ section: undefined })).agentes;
    expect(estacionavel(semSecao)).toBe(false);
    const [, hospedado] = frota(worker()).agentes;
    expect(estacionavel(hospedado)).toBe(false);
  });

  it('nasce estacionado (sem ida), parado enquanto não trabalha e apagado offline', () => {
    const t = 1_000;
    const a = acoesDaFrota(frota(bot()), new Map(), t).get('k2con-testes-lp')!;
    expect(a).toMatchObject({ estacionada: true, secao: 'landing-pages', projeto: 'k2con', fase: 'agindo', trabalhando: false, ligada: true, desde: t });
    expect(acoesDaFrota(frota(bot({ status: 'offline' })), new Map(), t).get('k2con-testes-lp')).toMatchObject({ ligada: false, trabalhando: false });
    expect(acoesDaFrota(frota(bot({ status: 'busy' })), new Map(), t).get('k2con-testes-lp')).toMatchObject({ ligada: true, trabalhando: true });
  });

  it('o gesto vem da execução do bot e a hora de chegada não se refaz a cada leitura', () => {
    const run = { id: 'r-b', state: 'working', summary: 'Pintando: layout da LP', last_event_at: '2026-11-01T20:00:00Z' };
    const a1 = acoesDaFrota(frota(bot({ status: 'busy', current_run: run })), new Map(), 10).get('k2con-testes-lp')!;
    expect(a1).toMatchObject({ gesto: 'pintar', trabalhando: true, run: 'r-b', desde: 10 });
    const a2 = acoesDaFrota(frota(bot({ status: 'busy', current_run: run })), new Map([['k2con-testes-lp', a1]]), 99_000).get('k2con-testes-lp')!;
    expect(a2.desde).toBe(10);
    expect(a2.fase).toBe('agindo');
  });

  it('o bot não voa: com a execução aberta continua parado na doca (nunca "indo" nem "partindo")', () => {
    const run = { id: 'r-b', state: 'working', summary: 'Repensando: fluxo', last_event_at: '2026-11-01T20:00:00Z' };
    const a1 = acoesDaFrota(frota(bot({ status: 'busy', current_run: run })), new Map(), 0);
    const a2 = acoesDaFrota(frota(bot({ status: 'idle' })), a1, 50_000);
    expect(a2.get('k2con-testes-lp')?.fase).toBe('agindo');
    // perdeu a seção: sai da doca e volta para a órbita (some de acoes)
    const a3 = acoesDaFrota(frota(bot({ section: undefined })), a2, 60_000);
    expect(a3.has('k2con-testes-lp')).toBe(false);
  });

  it('quem o bot hospeda herda a seção dele quando a execução não diz outra', () => {
    const a = acoesDaFrota(frota(bot(), worker()), new Map(), 5);
    expect(a.get('k2con-worker-1')).toMatchObject({ secao: 'landing-pages', projeto: 'k2con', pai: 'k2con-testes-lp', camada: 'worker', fase: 'indo' });
    // a execução do próprio agente vence a herança
    const propria = worker({ current_run: { id: 'r-w', state: 'working', summary: 'x', section: 'portal', last_event_at: '2026-11-01T20:00:00Z' } });
    expect(acoesDaFrota(frota(bot(), propria), new Map(), 5).get('k2con-worker-1')?.secao).toBe('portal');
  });

  it('quem o bot hospeda e está parado descansa na doca, com a peça da camada dele', () => {
    const parado = worker({ status: 'idle', current_run: null });
    const a = acoesDaFrota(frota(bot(), parado), new Map(), 5);
    expect(a.has('k2con-worker-1')).toBe(false);
    expect(a.get('k2con-testes-lp')?.hospedados).toEqual([{ slug: 'k2con-worker-1', nome: 'Worker de LP', camada: 'worker', peca: 'nave-worker' }]);
    expect(pecaDoHospedado({ camada: 'gerente', tipo: 'claude_code' })).toBe('nave-gerente');
    expect(pecaDoHospedado({ camada: 'fabrica', tipo: 'cloud_vm' })).toBe('vm-modulo');
    expect(pecaDoHospedado({ camada: 'fabrica', tipo: 'cursor_cloud' })).toBe('industria-orbital');
  });

  it('a estação sai da órbita (e leva as luas dela, que passam a descansar na doca)', () => {
    const luas = [{ a: { slug: 'k2con-testes-lp' }, luas: [{ a: { slug: 'k2con-worker-1' } }] }, { a: { slug: 'outro' } }];
    expect(semOsQueAgem(luas, new Set(['k2con-testes-lp']))).toEqual([{ a: { slug: 'outro' } }]);
  });
});

describe('a cidade, a doca e o portão', () => {
  const posicoes = new Map([['landing-pages', { x: 10, y: -20, tamanho: 20 }]]);

  it('a cidade tem o centro e o diâmetro da base; sem base, um tamanho de obra', () => {
    expect(cidadeDaSecao('landing-pages', 50, posicoes)).toEqual({ x: 10, y: -20, tamanho: 20 });
    const sem = cidadeDaSecao('outra', 50, posicoes);
    expect(sem.tamanho).toBe(50 * 0.4);
    expect(cidadeDaSecao(null, 50, posicoes)).toMatchObject({ x: 0, y: 0 });
  });

  it('as âncoras são frações do diâmetro (pouso em baixo à direita, portão à esquerda) e não se sobrepõem', () => {
    const { pouso, portao } = ancorasDaCidade({ x: 10, y: -20, tamanho: 20 });
    expect(pouso.x).toBeCloseTo(10 + Math.cos(Math.PI / 4) * ANCORAS_DA_CIDADE.pouso.dist * 20, 6);
    expect(pouso.y).toBeGreaterThan(-20);
    expect(pouso.r).toBeCloseTo(ANCORAS_DA_CIDADE.pouso.raio * 20, 6);
    expect(portao.x).toBeCloseTo(10 - ANCORAS_DA_CIDADE.portao.dist * 20, 6);
    expect(portao.y).toBeCloseTo(-20, 6);
    expect(Math.hypot(pouso.x - portao.x, pouso.y - portao.y)).toBeGreaterThan(pouso.r * 2);
  });

  it('o bot fica na doca e os workers dele partem da doca; os outros agentes seguem em volta da obra', () => {
    const gerente = { slug: 'k2con-gerente', kind: 'claude_code', name: 'Claude Code · LP', role: 'hosted', camada: 'gerente', status: 'busy', parent: { slug: 'k2con-testes-lp', name: 'x', role: 'task_bot' }, project: K2, current_run: { id: 'r-g', state: 'working', summary: 'Reconstruindo: LP', last_event_at: '2026-11-01T20:00:00Z' } };
    const acoes = [...acoesDaFrota(frota(bot(), worker(), gerente), new Map(), 5).values()];
    const l = lugaresNaObra(acoes, 50, posicoes);
    const doca = ancorasDaCidade({ x: 10, y: -20, tamanho: 20 }).pouso;
    const dosBot = l.find((x) => x.acao.slug === 'k2con-testes-lp')!;
    const dosWorker = l.find((x) => x.acao.slug === 'k2con-worker-1')!;
    const dosGerente = l.find((x) => x.acao.slug === 'k2con-gerente')!;
    expect(dosBot.lugar).toMatchObject({ x: doca.x, y: doca.y });
    expect(dosWorker.lugar).toMatchObject({ x: doca.x, y: doca.y });
    expect(`${dosGerente.lugar.x},${dosGerente.lugar.y}`).not.toBe(`${doca.x},${doca.y}`);
    expect(l).toHaveLength(3);
    // a obra (o centro da cidade) é a mesma para todos
    expect(dosBot.obra).toEqual({ x: 10, y: -20 });
  });
});
