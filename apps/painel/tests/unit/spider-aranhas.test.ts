// Módulo comum das aranhas (features/spider/aranhas/): quem sai, o que faz, onde, a ronda; e as duas telas que o usam —
// a aranha de caso no mapa da /spider (sai da estação, age enquanto o caso está aberto, volta quando fecha) e as fases da
// aranha na galáxia (desce pelo fio, age, sobe). Conta pura.
import { describe, expect, it } from 'vitest';
import { acaoDoCaso, alvoDoCaso, casosRenovados, moduloDoCheck, tripulacao, MODULOS, type Conhecidos } from '../../features/spider/aranhas/casos';
import { candidatosAAranha, filaDoMestre } from '../../features/spider/aranhas/quem';
import { CICLO_DA_RONDA_MS, ordemDaRonda, passoDaRonda } from '../../features/spider/aranhas/ronda';
import { diferencas } from '../../features/spider/aranhas/mudancas';
import { DESENHO_DO_MODULO } from '../../features/spider/aranhas/desenho';
import { gestoNoCorpo } from '../../features/spider/aranhas/gestos';
import { passoDaAranha, reconciliar, vagaNaEstacao } from '../../features/spider/mapa/aranhas';
import { montarMundo, type EntradaDoMundo } from '../../features/spider/mapa/mundo';
import { cartaoDaEstacaoDoSpider, DURACAO_DA_DESCIDA, DURACAO_DA_SUBIDA, fasesDasAranhas, fioAte, inicioNoFio, pontoDePouso, pontoNoFio, TAMANHO_DA_ARANHA } from '../../features/agentes/frota/AranhasDaGalaxia';
import type { CasoDoSpider } from '../../features/spider/api';
import type { Teia } from '../../components/spider/spider-api';
import { baseVazia } from '../../features/spider/aranhas/ligacoes';
import { montarBase } from '../../features/spider/aranhas/useBaseDasLigacoes';
import type { ExecucaoDoSpider } from '../../features/spider/api';

const AGORA = Date.parse('2026-11-03T05:30:00Z');
const exec = (tipo: string, achado: string, over: Partial<ExecucaoDoSpider> = {}): ExecucaoDoSpider => ({ id: `${tipo}-${achado}`, tipo, achado, alvo: null, resultado: 'ok', detalhe: `${tipo} ${achado}`, inicio: '2026-11-03T05:10:00Z', duracaoMs: 1000, sessao: null, branch: null, ...over });
/** O que existe de verdade num instante de exemplo: agentes da teia, conexões, execuções do Spider e a ronda da VPS. */
const baseDeExemplo = () =>
  montarBase({
    teia: {
      nos: [
        { id: 'sol', slug: 'vega', nome: 'Vega', camada: 'sol', saude: 'ok', status: 'online', ultimoSinal: null },
        { id: 'a1', slug: 'task-giver', nome: 'Task Giver', camada: 'diretor', saude: 'ok', status: 'busy', ultimoSinal: '2026-11-03T05:20:00Z' },
        { id: 'a2', slug: 'grok-machine', nome: 'Grok Machine', camada: 'diretor', saude: 'ok', status: 'online', ultimoSinal: '2026-11-03T05:20:00Z' },
        { id: 'a3', slug: 'spider-vps', nome: 'Spider (auditor constante)', camada: 'agente', saude: 'ok', status: 'online', ultimoSinal: '2026-11-03T05:28:00Z' },
      ],
      ronda: { em: '2026-11-03T05:25:00Z', alerta: 0, aviso: 6, info: 9, pedidos: 0, duracaoMs: 500, maquina: null, sondas: [{ nome: 'painel-api', ok: true, ms: 48 }] },
      cicloEm: '2026-11-03T05:15:00Z',
    },
    logs: null,
    conexoes: ['anthropic-vega', 'painel-api', 'github', 'grok-bot', 'cursor'].map((slug) => ({ slug, nome: slug, estado: 'ok' as const, checadaEm: '2026-11-03T05:00:00Z', mensagem: 'ok' })),
    execucoes: [exec('revisao', 'revisao_diaria'), exec('caca', 'caca_limpa'), exec('conserto', 'prompt_numeracao', { resultado: 'proposta', branch: 'spider/prompt-numeracao-1' })],
    projetos: ['iocus', 'k2con'],
    agora: AGORA,
  });

const caso = (chave: string, over: Partial<CasoDoSpider> = {}): CasoDoSpider => ({
  chave,
  check: chave.split('|')[0]!,
  gravidade: 'aviso',
  alvo: chave.split('|')[1] ?? null,
  detalhe: `detalhe ${chave}`,
  conserto: null,
  repeticoes: 1,
  estado: 'aberto',
  primeiraVez: null,
  ultimaVez: '2026-10-31T10:00:00Z',
  threadId: null,
  resolvidoEm: null,
  ...over,
});

const k: Conhecidos = { agentes: new Set(['task-giver', 'grok-machine']), projetos: new Set(['iocus', 'k2con']), servicos: new Set(['fly', 'vercel', 'supabase']) };

describe('tripulação do Spider', () => {
  it('o programa vem do nome do check, como está no código do Spider', () => {
    expect(moduloDoCheck('prompt_numeracao')).toBe('auditor');
    expect(moduloDoCheck('custo_conversa_fria')).toBe('auditor');
    expect(moduloDoCheck('servico_fora')).toBe('sondas');
    expect(moduloDoCheck('spider_proposta_de_conserto')).toBe('conserto');
    expect(moduloDoCheck('capacidade_delegar')).toBe('capacidade');
    expect(moduloDoCheck('erro_repetido')).toBe('ronda');
    expect(moduloDoCheck('agente_preso')).toBe('ciclo');
    expect(MODULOS.map((m) => m.id)).toHaveLength(7);
  });

  it('a ação: conserto em curso solda, alerta captura, aviso inspeciona, info tece', () => {
    expect(acaoDoCaso(caso('x', { estado: 'em_ia' }))).toBe('soldar');
    expect(acaoDoCaso(caso('spider_proposta_de_conserto|a'))).toBe('soldar');
    expect(acaoDoCaso(caso('x', { gravidade: 'alerta' }))).toBe('capturar');
    expect(acaoDoCaso(caso('x'))).toBe('inspecionar');
    expect(acaoDoCaso(caso('x', { gravidade: 'info' }))).toBe('tecer');
  });

  it('o alvo vira o corpo certo: agente, projeto com seção, serviço, sede ou Vega', () => {
    expect(alvoDoCaso(caso('agente_preso|grok-machine'), k)).toEqual({ tipo: 'agente', slug: 'grok-machine' });
    expect(alvoDoCaso(caso('erro_repetido|task-giver:run'), k)).toEqual({ tipo: 'agente', slug: 'task-giver' });
    expect(alvoDoCaso(caso('x|iocus/admin'), k)).toEqual({ tipo: 'projeto', slug: 'iocus', secao: 'admin' });
    expect(alvoDoCaso(caso('servico_lento|fly'), k)).toEqual({ tipo: 'servico', id: 'fly' });
    expect(alvoDoCaso(caso('ritual_sem_memoria|srv1:gvi-x'), k)).toEqual({ tipo: 'sede' });
    expect(alvoDoCaso(caso('maquina_disco|vps'), k)).toEqual({ tipo: 'sede' });
    expect(alvoDoCaso(caso('cache_frio_recorrente|llm_usage'), k)).toEqual({ tipo: 'vega' });
    expect(alvoDoCaso(caso('prompt_numeracao|services/agente/src/papeis.ts#MANAGER'), k)).toEqual({ tipo: 'vega' });
  });

  it('uma aranha por caso aberto, a mais grave primeiro; resolvido não sai; programas sem caso ficam em casa', () => {
    const t = tripulacao(
      [caso('erro_repetido|task-giver', { repeticoes: 3 }), caso('agente_preso|grok-machine', { gravidade: 'alerta' }), caso('prompt_grande|x', { estado: 'resolvido' }), caso('capacidade_delegar|k2con', { gravidade: 'info' })],
      k,
      baseDeExemplo(),
    );
    expect(t.abertos).toBe(3);
    expect(t.fora.map((a) => a.chave)).toEqual(['agente_preso|grok-machine', 'erro_repetido|task-giver', 'capacidade_delegar|k2con']);
    expect(t.fora[0]!.porque).toMatch(/Ciclo abriu o caso "agente_preso"/);
    // em casa: os programas sem caso e com log e conexão reais (a capacidade tem caso; o ciclo também)
    expect(t.ociosos).toEqual(['sondas', 'auditor', 'caca', 'conserto']);
    expect(tripulacao([caso('a|task-giver'), caso('c|grok-machine')], k, baseDeExemplo(), 1).fora).toHaveLength(1);
  });

  it('rádio: só pulsa quando a varredura vê o caso de novo', () => {
    const a = tripulacao([caso('a|task-giver'), caso('b|task-giver')], k, baseDeExemplo()).fora;
    const b = tripulacao([caso('a|task-giver', { ultimaVez: '2026-10-31T10:15:00Z' }), caso('b|task-giver'), caso('c|task-giver')], k, baseDeExemplo()).fora;
    expect(casosRenovados(a, b)).toEqual(['caso:a|task-giver']);
  });
});

describe('quem vira aranha e a fila do Spider', () => {
  const nos = [
    { id: 'sol', slug: 'vega', saude: 'ok', status: 'online' },
    { id: 'a1', slug: 'task-giver', saude: 'ok', status: 'busy' },
    { id: 'a2', slug: 'grok-machine', saude: 'preso', status: 'idle' },
    { id: 'a3', slug: 'quieto', saude: 'ok', status: 'idle' },
  ];
  it('só quem tem atividade real (ocupado, tarefa rodando ou logs); o sol nunca', () => {
    const c = candidatosAAranha(nos, 'sol', null, (s) => s === 'grok-machine');
    expect(c.map((x) => x.no.slug)).toEqual(['grok-machine', 'task-giver']);
    expect(c[0]!.saude).toBe('preso');
  });
  it('casos abertos primeiro, depois nós presos', () => {
    expect(filaDoMestre([caso('erro|task-giver:x')], nos, null)).toEqual([
      { slug: 'task-giver', motivo: 'caso aberto' },
      { slug: 'grok-machine', motivo: 'nó preso' },
    ]);
  });
  it('mudanças: a primeira leitura não muda nada; status trocado conta', () => {
    const l = (status: string) => ({ tarefas: new Map([['1', { id: '1', titulo: 'T', responsavel: null, status, progresso: 0 }]]), nos: new Map([['a', { id: 'a', nome: 'A', saude: 'ok' }]]) });
    expect(diferencas(null, l('ready'))).toEqual([]);
    expect(diferencas(l('ready'), l('running'))).toHaveLength(1);
  });
});

describe('ronda de auditoria', () => {
  const corpos = [
    { id: 'baixo', x: 0, y: 100 },
    { id: 'cima', x: 0, y: -100 },
    { id: 'direita', x: 100, y: 0 },
  ];
  it('volta em sentido horário a partir do alto da estação', () => {
    expect(ordemDaRonda(corpos, { x: 0, y: 0 }).map((c) => c.id)).toEqual(['cima', 'direita', 'baixo']);
  });
  it('anda no ritmo da última ronda real; sem ronda, não anda', () => {
    const ordem = ordemDaRonda(corpos, { x: 0, y: 0 });
    expect(passoDaRonda(ordem, null, 1000)).toBeNull();
    expect(passoDaRonda(ordem, 0, 0)!.para.id).toBe('cima');
    expect(passoDaRonda(ordem, 0, CICLO_DA_RONDA_MS / 2)!.para.id).toBe('direita');
    expect(passoDaRonda(ordem, 0, CICLO_DA_RONDA_MS + 1)!.volta).toBe(1);
  });
});

describe('aranha de caso no mapa da /spider', () => {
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
    ],
    fios: [{ de: 'sol', para: 'a1', tipo: 'comando', n: 1 }],
  };
  const entrada: EntradaDoMundo = { teia, tarefas: [], empresas: [], projetos: [] };
  it('sai da estação até o alvo, age enquanto o caso está aberto e volta quando fecha', () => {
    const m = montarMundo(entrada);
    const base = baseDeExemplo();
    const aberto = [caso('erro_repetido|task-giver')];
    let ar = reconciliar(new Map(), m, { logs: null, casos: aberto, base });
    const a = ar.get('caso:erro_repetido|task-giver')!;
    expect(a).toBeDefined();
    expect({ x: a.x, y: a.y }).toEqual(vagaNaEstacao(m, a.id));
    for (let i = 0; i < 2000 && a.estado !== 'trabalhando'; i++) passoDaAranha(a, m, { logs: null, casos: aberto, base }, 0.05);
    expect(a.estado).toBe('trabalhando');
    expect(a.fazendo).toMatch(/^inspecionando/);
    for (let i = 0; i < 200; i++) passoDaAranha(a, m, { logs: null, casos: aberto, base }, 0.05);
    expect(a.estado).toBe('trabalhando');
    // varredura viu de novo: rádio no fio
    ar = reconciliar(ar, m, { logs: null, casos: [caso('erro_repetido|task-giver', { ultimaVez: '2026-10-31T10:15:00Z' })], base });
    expect(a.radio).toBeGreaterThan(0);
    // o caso fecha: recolhe e volta
    ar = reconciliar(ar, m, { logs: null, casos: [], base });
    expect(a.encerrada).toBe(true);
    expect(a.estado).toBe('voltando');
    for (let i = 0; i < 2000 && a.estado !== 'casa'; i++) passoDaAranha(a, m, { logs: null, casos: [], base }, 0.05);
    expect(a.estado).toBe('casa');
    expect(reconciliar(ar, m, { logs: null, casos: [], base }).has(a.id)).toBe(false);
  });
});

describe('gesto no corpo (o mesmo na galáxia e no mapa)', () => {
  const d = { x: 0, y: 0, r: 100 };
  it('cada programa tem o seu desenho', () => {
    const equipamentos = new Set(Object.values(DESENHO_DO_MODULO).map((x) => x.equipamento));
    expect(equipamentos.size).toBe(MODULOS.length);
  });
  it('inspecionar: anda pela borda e a lente aponta para a superfície', () => {
    const a = gestoNoCorpo('inspecionar', d, 0, 1);
    const b = gestoNoCorpo('inspecionar', d, 0, 3);
    expect(Math.hypot(a.x, a.y)).toBeCloseTo(100);
    expect(a.x === b.x && a.y === b.y).toBe(false);
    expect(a.lente!.ate - a.lente!.de).toBeCloseTo(0.76);
  });
  it('soldar: a costura abre enquanto o maçarico corre e depois esfria', () => {
    const cedo = gestoNoCorpo('soldar', d, 0, 1).costura!;
    const tarde = gestoNoCorpo('soldar', d, 0, 4.5).costura!;
    expect(tarde.ate - tarde.de).toBeGreaterThan(cedo.ate - cedo.de);
    expect(cedo.frio).toBe(0);
    expect(gestoNoCorpo('soldar', d, 0, 6.5).costura!.frio).toBeGreaterThan(0);
  });
  it('tecer: dá a volta e as voltas prontas ficam', () => {
    expect(gestoNoCorpo('tecer', d, 0, 1).tecido!.voltas).toBe(0);
    expect(gestoNoCorpo('tecer', d, 0, 25).tecido!.voltas).toBe(1);
  });
  it('capturar: persegue, enrola no casulo e leva', () => {
    expect(gestoNoCorpo('capturar', d, 0, 1).captura!.casulo).toBe(0);
    expect(gestoNoCorpo('capturar', d, 0, 5.5).captura!.casulo).toBeGreaterThan(0);
    expect(gestoNoCorpo('capturar', d, 0, 8).captura!.levando).toBe(true);
  });
});

describe('aranha na galáxia', () => {
  const t = tripulacao([caso('erro_repetido|task-giver')], k, baseDeExemplo()).fora[0]!;
  const d = { x: 500, y: 300, r: 40, nome: 'Task Giver' };
  it('desce pelo fio, age e, quando o caso fecha, sobe e some', () => {
    let e = fasesDasAranhas([{ a: t, d }], new Map(), 0);
    expect(e.get(t.id)!.fase).toBe('descendo');
    e = fasesDasAranhas([{ a: t, d }], e, DURACAO_DA_DESCIDA + 1);
    expect(e.get(t.id)!.fase).toBe('agindo');
    e = fasesDasAranhas([], e, 10_000);
    expect(e.get(t.id)!.fase).toBe('subindo');
    e = fasesDasAranhas([], e, 10_000 + DURACAO_DA_SUBIDA / 2);
    expect(e.has(t.id)).toBe(true);
    e = fasesDasAranhas([], e, 10_000 + DURACAO_DA_SUBIDA + 1);
    expect(e.has(t.id)).toBe(false);
  });
  it('o fio vai da estação ao ponto de pouso na borda do corpo, do lado da estação', () => {
    const de = { x: 0, y: 300 };
    const p = pontoDePouso(de, d);
    expect(p).toEqual({ x: 468, y: 300 });
    const f = fioAte(de, { x: 234, y: 320 }, p, 1);
    expect(f.p.x).toBeCloseTo(468);
    expect(f.d.startsWith('M0 300 Q')).toBe(true);
  });
});

describe('Aranhas: o cartão da estação do Spider na galáxia', () => {
  const k: Conhecidos = { agentes: new Set(['grok-machine']), projetos: new Set(), servicos: new Set() };
  it('conta os casos por programa, as aranhas em casa e a última ronda real', () => {
    const trip = tripulacao([caso('bug_lint|grok-machine', { gravidade: 'alerta', alvo: 'grok-machine' }), caso('cache_baixo|grok-machine', { alvo: 'grok-machine' })], k, baseDeExemplo());
    const teia = { estado: 'alerta', sol: null, nos: [], fios: [], presos: 2, geradoEm: null, cicloEm: null, ronda: { em: '2026-10-31T20:00:00Z', alerta: 1, aviso: 3, info: 0, pedidos: 0, duracaoMs: null, sondas: [] } } as unknown as Teia;
    const c = cartaoDaEstacaoDoSpider('Spider', null, 'alerta', teia, trip);
    expect(c.chave).toBe('especialista:spider');
    expect(c.estado.status).toBe('error');
    expect(c.linhas.find(([r]) => r === 'Casos abertos')?.[1]).toBe('2');
    expect(c.linhas.find(([r]) => r === 'Nós presos')?.[1]).toBe('2');
    expect(c.agora?.[0]).toContain('bug_lint');
    expect(c.ultimo).toEqual({ texto: 'ronda real da VPS', quando: '2026-10-31T20:00:00Z' });
  });
  it('sem casos e sem teia: todos em casa, nada agora', () => {
    const c = cartaoDaEstacaoDoSpider('Spider', 'Especialista · Teia', 'dormindo', null, tripulacao([], k, baseVazia()));
    expect(c.agora).toBeNull();
    expect(c.ultimo).toBeNull();
    expect(c.linhas[0]).toEqual(['Casos abertos', 'nenhum']);
    // sem base (nada existe de verdade), nenhum programa é desenhado em casa
    expect(c.linhas.find(([r]) => r === 'Em casa')).toBeUndefined();
  });
});

describe('fio de seda saindo do centro da estação', () => {
  it('a aranha começa a andar na borda da estação, do lado do alvo; o fio nasce no centro', () => {
    const centro = { x: 0, y: 0 };
    expect(inicioNoFio(centro, { x: 1000, y: 0 }, 100)).toBeCloseTo(0.1);
    // alvo colado na estação: nunca passa de 60% do fio
    expect(inicioNoFio(centro, { x: 120, y: 0 }, 100)).toBe(0.6);
    expect(inicioNoFio(centro, centro, 100)).toBe(0);
  });
  it('o ponto no fio parte do centro e chega ao pouso', () => {
    const a = { x: 0, y: 0 };
    const b = { x: 400, y: 0 };
    const c = { x: 200, y: 30 };
    expect(pontoNoFio(a, c, b, 0)).toEqual(a);
    expect(pontoNoFio(a, c, b, 1)).toEqual(b);
    expect(pontoNoFio(a, c, b, 0.5).y).toBeGreaterThan(0);
  });
  it('a aranha é menor que o drone do worker (16), o cruzador (20) e a indústria (28)', () => {
    expect(TAMANHO_DA_ARANHA * 1.7).toBeLessThan(16);
  });
});
