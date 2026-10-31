// Página do Spider: a geometria da teia (posições, curvas, toque), os mapeadores do dossiê de logs e dos casos e os textos.
import { describe, expect, it } from 'vitest';
import { aneisDaSeda, curvaDoFio, graus, larguraDoFio, noSobOPonteiro, pontoNaCurva, posicionar, vizinhos } from '../../features/spider/teia-viva';
import { mapearCasos, mapearLogs } from '../../features/spider/api';
import { alvoLegivel, duracao, nomeDoAchado } from '../../features/spider/formatos';
import type { NoDaTeia } from '../../components/spider/spider-api';

const nos: NoDaTeia[] = [
  { id: 'sol', slug: 'vega', nome: 'Vega', camada: 'sol', saude: 'ok', status: 'online', ultimoSinal: null },
  { id: 'd1', slug: 'task-giver', nome: 'Task Giver', camada: 'diretor', saude: 'ok', status: 'busy', ultimoSinal: null },
  { id: 'd2', slug: 'grok-machine', nome: 'Grok Machine', camada: 'diretor', saude: 'preso', status: 'busy', ultimoSinal: null },
  { id: 'w1', slug: 'chatgpt', nome: 'ChatGPT', camada: 'worker', saude: 'ok', status: 'idle', ultimoSinal: null },
];

describe('teia viva: geometria', () => {
  it('põe o Sol no centro e os outros em anéis, sempre dentro do quadro e de forma estável', () => {
    const a = posicionar(nos, 'sol', 1000, 600);
    const b = posicionar(nos, 'sol', 1000, 600);
    expect(a.get('sol')).toMatchObject({ x: 500, y: 300, camada: 'sol' });
    for (const n of a.values()) {
      expect(n.x).toBeGreaterThan(0);
      expect(n.x).toBeLessThan(1000);
      expect(n.y).toBeGreaterThan(0);
      expect(n.y).toBeLessThan(600);
      expect(b.get(n.id)).toMatchObject({ x: n.x, y: n.y });
    }
    const distancia = (id: string) => Math.hypot(a.get(id)!.x - 500, a.get(id)!.y - 300);
    expect(distancia('d1')).toBeLessThan(distancia('w1')); // o Diretor orbita mais perto que o Worker
  });

  it('com muitos agentes as joias não se sobrepõem e continuam dentro do quadro', () => {
    const muitos: NoDaTeia[] = [
      nos[0]!,
      ...Array.from({ length: 18 }, (_, i) => ({ id: `d${i}`, slug: `diretor-${i}`, nome: `Diretor ${i}`, camada: 'diretor' as const, saude: 'ok' as const, status: 'idle', ultimoSinal: null })),
      ...Array.from({ length: 7 }, (_, i) => ({ id: `g${i}`, slug: `gerente-${i}`, nome: `Gerente ${i}`, camada: 'gerente' as const, saude: 'ok' as const, status: 'idle', ultimoSinal: null })),
      ...Array.from({ length: 6 }, (_, i) => ({ id: `w${i}`, slug: `worker-${i}`, nome: `Worker ${i}`, camada: 'worker' as const, saude: 'ok' as const, status: 'idle', ultimoSinal: null })),
    ];
    const lista = [...posicionar(muitos, 'sol', 1000, 620).values()];
    for (const n of lista) {
      expect(n.x).toBeGreaterThan(n.r);
      expect(n.x).toBeLessThan(1000 - n.r);
      expect(n.y).toBeGreaterThan(n.r);
      expect(n.y).toBeLessThan(620 - n.r);
    }
    let menor = Infinity;
    for (let i = 0; i < lista.length; i++)
      for (let j = i + 1; j < lista.length; j++) menor = Math.min(menor, Math.hypot(lista[i]!.x - lista[j]!.x, lista[i]!.y - lista[j]!.y) / Math.max(lista[i]!.r, lista[j]!.r));
    expect(menor).toBeGreaterThan(2.9); // o anel hexagonal de cada joia tem 1,55 do raio
  });

  it('reconhece o Sol pelo id mesmo que a camada venha diferente, e escala a joia pela largura', () => {
    const m = posicionar([{ ...nos[0]!, camada: 'agente' }], 'sol', 500, 400);
    expect(m.get('sol')!.camada).toBe('sol');
    expect(posicionar(nos, 'sol', 1000, 600).get('d1')!.r).toBeGreaterThan(posicionar(nos, 'sol', 500, 600).get('d1')!.r);
  });

  it('conta fios e vizinhos', () => {
    const fios = [
      { de: 'sol', para: 'd1', tipo: 'comando' as const, n: 8 },
      { de: 'd1', para: 'w1', tipo: 'cria' as const, n: 1 },
    ];
    expect(graus(fios).get('d1')).toBe(2);
    expect(vizinhos(fios).get('d1')).toEqual(['sol', 'w1']);
  });

  it('o fio é curva estável, passa pelas pontas e engrossa com a contagem', () => {
    const a = { x: 0, y: 0 };
    const b = { x: 100, y: 0 };
    const k = curvaDoFio(a, b, 'x>y');
    expect(curvaDoFio(a, b, 'x>y')).toEqual(k);
    expect(pontoNaCurva(k, 0)).toEqual(a);
    expect(pontoNaCurva(k, 1)).toEqual(b);
    expect(Math.abs(pontoNaCurva(k, 0.5).y)).toBeGreaterThan(0); // não é régua
    expect(larguraDoFio(1)).toBeLessThan(larguraDoFio(12));
    expect(larguraDoFio(10_000)).toBeLessThanOrEqual(3.7);
  });

  it('acha o nó sob o ponteiro (o mais perto) e ignora o que está longe', () => {
    const m = posicionar(nos, 'sol', 1000, 600);
    const d1 = m.get('d1')!;
    expect(noSobOPonteiro(m.values(), { x: d1.x + 3, y: d1.y })!.id).toBe('d1');
    expect(noSobOPonteiro(m.values(), { x: 2, y: 2 })).toBeNull();
  });

  it('a seda decorativa tem um anel por fração, com o número de lados pedido', () => {
    const aneis = aneisDaSeda(1000, 600, [0.2, 0.5, 0.9], 12);
    expect(aneis).toHaveLength(3);
    expect(aneis[0]).toHaveLength(12);
  });
});

describe('página do Spider: dados', () => {
  it('mapeia os casos e normaliza gravidade e estado', () => {
    const c = mapearCasos([
      { chave: 'log_ausente|x', check_nome: 'log_ausente', gravidade: 'aviso', alvo: 'x', detalhe: 'sem log', conserto: 'pedir_log', repeticoes: 3, estado: 'em_ia', thread_id: 'abc', primeira_vez: '2026-10-30T10:00:00Z' },
      { chave: 'b', check_nome: 'agente_preso', gravidade: 'estranha', estado: 'estranho' },
    ]);
    expect(c[0]).toMatchObject({ check: 'log_ausente', gravidade: 'aviso', estado: 'em_ia', repeticoes: 3, threadId: 'abc' });
    expect(c[1]).toMatchObject({ gravidade: 'aviso', estado: 'aberto', repeticoes: 1 });
    expect(mapearCasos(null)).toEqual([]);
  });

  it('mapeia o dossiê de logs e deixa só as notas em regras sem origem', () => {
    const l = mapearLogs({
      janela: { horas: 6 },
      agentes: [{ slug: 'a', nome: 'A', camada: 'diretor', status: 'busy', eventos: { info: 3, erro: 1 }, execucoes: { total: 4, erro: 2 }, mensagens_do_agente: 2, pedidos_do_spider_24h: 1 }],
      filas: [{ alvo: 'a', nome: 'A', abertos: 2, conclusao_p50_s: 600, conclusao_p95_s: 4200 }],
      erros_repetidos: [{ agente: 'a', n: 4, exemplo: 'limit_reached' }],
      paralelismo: [{ bot: 'b', nome: 'B', abertos: 3, agentes: 5, ociosos: 2, ocupados: 3 }],
      regras_suspeitas: [{ fonte: 'memoria:nota', chave: 'k', titulo: 'T', trecho: 't' }, { fonte: 'manual:vega', chave: 'v', titulo: 'V', trecho: 'x' }],
    });
    expect(l.horas).toBe(6);
    expect(l.agentes[0]).toMatchObject({ slug: 'a', eventos: { erro: 1, aviso: 0 }, execucoes: { total: 4, erro: 2 }, pedidosDoSpider: 1 });
    expect(l.filas[0]).toMatchObject({ abertos: 2, conclusaoP50: 600, conclusaoP95: 4200, aceiteP50: null });
    expect(l.erros[0]!.n).toBe(4);
    expect(l.paralelismo[0]!.ociosos).toBe(2);
    expect(l.regras).toHaveLength(1);
    expect(mapearLogs(undefined)).toMatchObject({ horas: 6, agentes: [], filas: [] });
  });

  it('textos: achados, durações e alvos', () => {
    expect(nomeDoAchado('log_ausente')).toBe('Log ausente');
    expect(nomeDoAchado('coisa_nova_do_spider')).toBe('Coisa nova do spider');
    expect(duracao(40)).toBe('40 s');
    expect(duracao(720)).toBe('12 min');
    expect(duracao(12600)).toBe('3,5 h');
    expect(duracao(null)).toBe('—');
    expect(alvoLegivel('task-giver:1a2b3c4d')).toBe('task-giver');
    expect(alvoLegivel(null)).toBe('');
  });
});
