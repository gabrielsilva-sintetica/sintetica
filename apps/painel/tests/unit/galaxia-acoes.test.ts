// Agentes agindo (galáxia viva, frente 3): a ação nasce da execução real, nada sorteado, e vai embora quando o run acaba.
import { describe, expect, it } from 'vitest';
import { mapearFrota, type Frota } from '../../features/agentes/frota/frota-api';
import {
  acoesDaFrota,
  DURACAO_DA_IDA,
  DURACAO_DA_PARTIDA,
  especialistaDo,
  frotaComVisitantes,
  gestoDoResumo,
  lugaresNaObra,
  pontoDaSecao,
  semOsQueAgem,
} from '../../features/agentes/frota/acoes';

const MAQUINA = { slug: 'grok-machine', name: 'Grok Machine', role: 'machine' };
const distilla = (run: Record<string, unknown> | null) => ({
  slug: 'vps-distilla-iocus', kind: 'claude_code', name: 'Distilla na VPS · Admin', role: 'hosted', camada: 'gerente', status: run ? 'busy' : 'idle',
  external_ref: 'vps:p-1', parent: MAQUINA, project: { slug: 'iocus', name: 'IOCUS' }, current_run: run,
});
function frota(run: Record<string, unknown> | null, extra: Record<string, unknown>[] = []): Frota {
  return mapearFrota({
    items: [{ slug: 'grok-machine', kind: 'grok_bot', name: 'Grok Machine', role: 'machine', status: 'online' }, distilla(run), ...extra],
    projects: [{ slug: 'iocus', name: 'IOCUS', kind: 'client' }],
  });
}
const RUN = { id: 'p-1', state: 'started', summary: 'Repensando: Admin do IOCUS', section: 'admin', last_event_at: '2026-10-31T20:00:00Z' };

describe('acoes da frota', () => {
  it('lê a seção do run e, sem ela, a do agente', () => {
    expect(frota(RUN).agentes[1].execucao?.secao).toBe('admin');
    const f = mapearFrota({ items: [{ ...distilla({ ...RUN, section: undefined }), section: { slug: 'site', name: 'Site' } }], projects: [] });
    expect(f.agentes[0].execucao?.secao).toBe('site');
  });

  it('sem execução, sem ação', () => {
    expect(acoesDaFrota(frota(null), new Map(), 0).size).toBe(0);
  });

  it('vai, age e vai embora no fim do run', () => {
    const t0 = 1_000_000;
    const a1 = acoesDaFrota(frota(RUN), new Map(), t0);
    const ac = a1.get('vps-distilla-iocus')!;
    expect(ac).toMatchObject({ projeto: 'iocus', secao: 'admin', fase: 'indo', gesto: 'repensar', especialista: 'distilla', desde: t0 });
    // ainda indo antes do fim da ida; agindo depois, com o gesto novo do resumo
    expect(acoesDaFrota(frota(RUN), a1, t0 + 1000).get('vps-distilla-iocus')!.fase).toBe('indo');
    const a2 = acoesDaFrota(frota({ ...RUN, state: 'working', summary: 'Pintando: Admin do IOCUS' }), a1, t0 + DURACAO_DA_IDA);
    expect(a2.get('vps-distilla-iocus')).toMatchObject({ fase: 'agindo', gesto: 'pintar', desde: t0 + DURACAO_DA_IDA });
    // run_ended: a execução some da frota e a nave parte; depois da partida, some
    const a3 = acoesDaFrota(frota(null), a2, t0 + 60_000);
    expect(a3.get('vps-distilla-iocus')).toMatchObject({ fase: 'partindo', desde: t0 + 60_000 });
    expect(acoesDaFrota(frota(null), a3, t0 + 60_000 + DURACAO_DA_PARTIDA - 1).size).toBe(1);
    expect(acoesDaFrota(frota(null), a3, t0 + 60_000 + DURACAO_DA_PARTIDA).size).toBe(0);
  });

  it('run novo do mesmo agente recomeça a ida', () => {
    const a1 = acoesDaFrota(frota(RUN), new Map(), 0);
    const a2 = acoesDaFrota(frota({ ...RUN, id: 'p-2' }), a1, DURACAO_DA_IDA * 2);
    expect(a2.get('vps-distilla-iocus')).toMatchObject({ fase: 'indo', run: 'p-2', desde: DURACAO_DA_IDA * 2 });
  });

  it('o visitante da VPS só existe na galáxia enquanto age ou parte', () => {
    const parado = frota(null);
    expect(frotaComVisitantes(parado, new Map()).agentes.map((a) => a.slug)).toEqual(['grok-machine']);
    const agindo = frota(RUN);
    expect(frotaComVisitantes(agindo, acoesDaFrota(agindo, new Map(), 0)).agentes).toHaveLength(2);
  });

  it('gesto pelo verbo do resumo', () => {
    expect(gestoDoResumo('Repensando: x', 'working')).toBe('repensar');
    expect(gestoDoResumo('Reconstruindo: x', 'working')).toBe('reconstruir');
    expect(gestoDoResumo('Pintando: x', 'working')).toBe('pintar');
    expect(gestoDoResumo('Ajustando o CSS do cabeçalho', 'working')).toBe('pintar');
    expect(gestoDoResumo('Analisando as rotas', 'working')).toBe('repensar');
    expect(gestoDoResumo(null, 'started')).toBe('repensar');
    expect(gestoDoResumo('Corrigindo o login', 'working')).toBe('reconstruir');
    // o verbo do executor vence as palavras do título
    expect(gestoDoResumo('Reconstruindo: tokens de cor dos status', 'working')).toBe('reconstruir');
    expect(gestoDoResumo('Repensando: estilo do cabeçalho', 'started')).toBe('repensar');
  });

  it('especialista pelo slug da fila ou pelo pai', () => {
    expect(especialistaDo({ slug: 'vps-distilla-iocus', pai: null })).toBe('distilla');
    expect(especialistaDo({ slug: 'vps-gpt-iocus', pai: null })).toBeNull();
    expect(especialistaDo({ slug: 'x', pai: { slug: 'spider', nome: 'Spider', papel: null } })).toBe('spider');
  });

  it('lugar da obra estável, posição dada pela frente 2 vence, e vários na mesma obra não se sobrepõem', () => {
    expect(pontoDaSecao('admin', 50)).toEqual(pontoDaSecao('admin', 50));
    expect(pontoDaSecao(null, 50)).toEqual({ x: 0, y: 0 });
    expect(pontoDaSecao('admin', 50, new Map([['admin', { x: 3, y: 4 }]]))).toEqual({ x: 3, y: 4 });
    const t = 0;
    const f = frota(RUN, [
      { slug: 'drone', kind: 'chatgpt_web', name: 'Drone', role: 'hosted', camada: 'worker', status: 'busy', parent: MAQUINA, project: { slug: 'iocus', name: 'IOCUS' }, current_run: { ...RUN, id: 'r2' } },
    ]);
    const l = lugaresNaObra([...acoesDaFrota(f, new Map(), t).values()], 50);
    expect(l).toHaveLength(2);
    expect(l[0].acao.camada).toBe('gerente');
    expect(l[0].lugar).not.toEqual(l[1].lugar);
  });

  it('quem age sai da órbita (a estação fica)', () => {
    const luas = [{ a: { slug: 'est' }, luas: [{ a: { slug: 'x' } }, { a: { slug: 'y' } }] }, { a: { slug: 'z' } }];
    expect(semOsQueAgem(luas, new Set(['x', 'z']))).toEqual([{ a: { slug: 'est' }, luas: [{ a: { slug: 'y' } }] }]);
  });
});
