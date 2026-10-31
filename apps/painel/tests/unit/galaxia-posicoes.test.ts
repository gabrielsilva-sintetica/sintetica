// Posições da galáxia: cada corpo no lugar que um dado real manda, sem sorteio (critérios em features/agentes/frota/POSICOES.md).
import { describe, expect, it, vi } from 'vitest';
import { mapearFrota, type Frota } from '../../features/agentes/frota/frota-api';
import { distribuirVagas, geometria, montarGalaxia, posicaoDosServicos, SERVICOS, todosOsCorpos, vagasDoAnel, type Planeta, type Sistema } from '../../features/agentes/frota/galaxia';
import { montarRotas, tamanhoDoPorto, type Emissor } from '../../features/agentes/frota/rotas';
import { duracaoDoCicloDoServico } from '../../features/agentes/frota/useConexoesDosServicos';

const TG = { slug: 'grok-task-giver', name: 'Task Giver', role: 'task_giver' };
const bot = (slug: string, projeto: string, nome: string, extra: Record<string, unknown> = {}) => ({
  slug, kind: 'grok_bot', name: nome, role: 'task_bot', status: 'idle', parent: TG, project: { slug: projeto, name: nome }, ...extra,
});

function frota(): Frota {
  return mapearFrota({
    items: [
      { slug: 'grok-machine', kind: 'grok_bot', name: 'Grok Machine', role: 'machine', status: 'online' },
      { slug: 'grok-task-giver', kind: 'grok_bot', name: 'Task Giver', role: 'task_giver', status: 'online' },
      { slug: 'grok-vega-chat', kind: 'grok_bot', name: 'VEGA Chat', role: 'vega_chat', status: 'online' },
      { slug: 'grok-vega-retro', kind: 'grok_bot', name: 'VEGA Retro', role: 'vega_retro', status: 'online' },
      { slug: 'grok-bot-1', kind: 'grok_bot', name: 'Cobaia', role: 'legacy', status: 'idle' },
      bot('aurea-balcao', 'aurea', 'Balcão', { status: 'busy', last_message: { direction: 'to_agent', text: 'faça', at: '2026-10-30T20:00:00Z' } }),
      {
        slug: 'aurea-balcao--cc', kind: 'claude_code', name: 'Claude Code · balcão', role: 'hosted', camada: 'gerente', status: 'busy',
        parent: { slug: 'aurea-balcao', name: 'Balcão', role: 'task_bot' }, project: { slug: 'aurea', name: 'Áurea' },
      },
      { slug: 'painel-sessao', kind: 'claude_code', name: 'Claude Code · painel', role: 'hosted', camada: 'gerente', status: 'idle', parent: TG, project: { slug: 'painel-a2a', name: 'Painel A2A' } },
    ],
    projects: [
      { slug: 'aurea', name: 'Áurea', kind: 'client' },
      { slug: 'fensor', name: 'Fensor', kind: 'client' },
      { slug: 'iocus', name: 'Iocus', kind: 'client' },
      { slug: 'k2con', name: 'K2CON', kind: 'client' },
      { slug: 'via', name: 'Via Permuta', kind: 'client' },
      { slug: 'painel-a2a', name: 'Painel A2A', kind: 'internal' },
      { slug: 'sintetica-site', name: 'Site da Sintetica', kind: 'internal' },
      { slug: 'veluna', name: 'Veluna', kind: 'product' },
    ],
  });
}
const FICHAS = [{ slug: 'distilla', nome: 'Distilla', narrativa: null, status: 'homologado' as const }];
const ABERTAS = new Map([['aurea', 6], ['fensor', 0], ['iocus', 5], ['k2con', 8], ['via', 2]]);
const AGORA = Date.parse('2026-10-30T20:10:00Z');

const monta = (formato: 'paisagem' | 'retrato' = 'paisagem', abertas: Map<string, number> | null = ABERTAS): Sistema =>
  montarGalaxia(frota(), formato, AGORA, FICHAS, { tarefasAbertas: abertas ?? undefined })[0]!;
const GRAU = Math.PI / 180;
const dirAnel = (s: Sistema, anel: { rx: number; ry: number }, p: { x: number; y: number }) => Math.atan2((p.y - s.geo.cy) / anel.ry, (p.x - s.geo.cx) / anel.rx) / GRAU;
const dist = (a: number, b: number) => {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return Math.min(d, 360 - d);
};
const horario = (de: number, para: number) => (((para - de) % 360) + 360) % 360;

describe('galáxia: posições com porquê', () => {
  it('é determinística e não sorteia nada', () => {
    const sorteio = vi.spyOn(Math, 'random');
    expect(monta()).toEqual(monta());
    expect(sorteio).not.toHaveBeenCalled();
    sorteio.mockRestore();
  });

  it('o VEGA Retro fica de frente para a sede, que é o painel', () => {
    for (const formato of ['paisagem', 'retrato'] as const) {
      const s = monta(formato);
      const retro = s.comandos.find((c) => c.a.papel === 'vega_retro')!;
      const dirSede = dirAnel(s, { rx: s.geo.kx, ry: s.geo.ky }, s.sede!);
      expect(dist(retro.angulo, dirSede)).toBeLessThan(0.5);
      expect(retro.porque).toMatch(/de frente para a sede/);
    }
  });

  it('o planeta com trabalho fica do lado de quem o comanda (o Task Giver), com o porquê dito', () => {
    const s = monta();
    const tg = s.comandos.find((c) => c.a.papel === 'task_giver')!;
    const aurea = s.planetas.find((p) => p.chave === 'aurea')!;
    const outros = s.planetas.filter((p) => p.forma === 'planeta' && p.chave !== 'aurea');
    const dAurea = dist(dirAnel(s, s.geo.planetas, aurea), tg.angulo);
    for (const o of outros) expect(dAurea).toBeLessThanOrEqual(dist(dirAnel(s, o.vazio ? s.geo.cinturao : s.geo.planetas, o), tg.angulo));
    expect(aurea.porque).toMatch(/anel de trabalho, do lado do Task Giver/);
    expect(aurea.porque).toMatch(/Tem 6 tarefas em aberto/);
  });

  it('o cinturão é uma fila a partir do Task Giver: mais tarefas em aberto primeiro, no sentido horário', () => {
    const s = monta();
    const tg = s.comandos.find((c) => c.a.papel === 'task_giver')!;
    const fila = s.planetas
      .filter((p) => p.forma === 'planeta' && p.vazio)
      .sort((a, b) => horario(tg.angulo, dirAnel(s, s.geo.cinturao, a)) - horario(tg.angulo, dirAnel(s, s.geo.cinturao, b)))
      .map((p) => p.chave);
    expect(fila).toEqual(['k2con', 'iocus', 'via', 'fensor']);
    expect(s.planetas.find((p) => p.chave === 'k2con')!.porque).toMatch(/mais tarefas em aberto entra primeiro.*Tem 8 tarefas/);
  });

  it('sem a carteira a fila segue o nome e o porquê diz isso (nada inventado)', () => {
    const s = monta('paisagem', null);
    const tg = s.comandos.find((c) => c.a.papel === 'task_giver')!;
    const fila = s.planetas
      .filter((p) => p.forma === 'planeta' && p.vazio)
      .sort((a, b) => horario(tg.angulo, dirAnel(s, s.geo.cinturao, a)) - horario(tg.angulo, dirAnel(s, s.geo.cinturao, b)))
      .map((p) => p.chave);
    expect(fila).toEqual(['fensor', 'iocus', 'k2con', 'via']);
    expect(s.planetas.find((p) => p.chave === 'fensor')!.porque).toMatch(/ordem alfabética/);
  });

  it('nenhum planeta de cliente cai nos cantos da sede e dos especialistas', () => {
    for (const formato of ['paisagem', 'retrato'] as const) {
      const s = monta(formato);
      const g = geometria(formato);
      const sede = dirAnel(s, g.planetas, s.sede!);
      const esp = dirAnel(s, g.planetas, { x: formato === 'retrato' ? 70 : 76, y: formato === 'retrato' ? 92 : 70 });
      for (const p of s.planetas.filter((x) => x.forma === 'planeta')) {
        const d = dirAnel(s, p.vazio ? g.cinturao : g.planetas, p);
        expect(dist(d, sede)).toBeGreaterThan(28);
        expect(dist(d, esp)).toBeGreaterThan(25);
      }
    }
  });

  it('as estações do Vega ficam no vão entre planetas, nunca em cima de um, e a nave sai da mais perta de quem tem tráfego', () => {
    const s = monta();
    expect(s.estacoes).toHaveLength(2);
    const clientes = s.planetas.filter((p) => p.forma === 'planeta');
    for (const e of s.estacoes) {
      const d = dirAnel(s, { rx: s.geo.kx * 272, ry: s.geo.ky * 272 }, e);
      for (const p of clientes) expect(dist(d, dirAnel(s, p.vazio ? s.geo.cinturao : s.geo.planetas, p))).toBeGreaterThan(12);
      expect(e.porque).toMatch(/vão entre/);
    }
    expect(s.estacoes.flatMap((e) => e.destinos)).toEqual(['aurea']);
    const ativa = s.estacoes.find((e) => e.destinos.length)!;
    expect(ativa.porque).toMatch(/há tráfego com Áurea/);
  });

  it('o interno fica junto da sede e o produto um pouco mais perto do Vega', () => {
    const f = frota();
    f.projetos.push({ slug: 'produto-x', nome: 'Produto X', tipo: 'product' });
    const s = montarGalaxia(f, 'paisagem', AGORA, [], { tarefasAbertas: ABERTAS })[0]!;
    const longe = (c: string) => {
      const p = s.planetas.find((x) => x.chave === c)!;
      return Math.hypot(p.x - s.sede!.x, p.y - s.sede!.y);
    };
    expect(longe('sintetica-site')).toBeLessThan(longe('produto-x'));
    expect(longe('sintetica-site')).toBeLessThan(longe('veluna'));
  });

  it('todo corpo tem o porquê do lugar (diretores, planetas, estações, sede, especialistas e agentes)', () => {
    const s = monta();
    const corpos = [
      ...s.comandos,
      ...s.planetas,
      ...s.estacoes,
      ...s.especialistas,
      s.sede!,
      ...[...s.comandos, ...s.planetas, ...s.especialistas, s.sede!].flatMap((c) => todosOsCorpos(c.luas)),
    ];
    expect(corpos.length).toBeGreaterThan(15);
    for (const c of corpos) expect(c.porque.length).toBeGreaterThan(20);
    expect(s.sede!.porque).toMatch(/Supabase/);
    expect(todosOsCorpos(s.planetas.find((p) => p.chave === 'aurea')!.luas).find((l) => l.tipo === 'cruzador')!.porque).toMatch(/orbita a estação Balcão/);
  });

  it('as luas começam no alto e giram pelo peso do corpo, não por sorteio nem pelo estado', () => {
    const s = monta();
    const aurea = s.planetas.find((p) => p.chave === 'aurea')!;
    const estacao = aurea.luas[0]!;
    expect(estacao.angulo).toBe(-90);
    expect(estacao.volta).toBe(130);
    expect(estacao.luas![0]!.volta).toBe(41); // gerente em volta da estação: 75 × 0,55
    const parado = frota();
    parado.agentes.forEach((a) => (a.status = 'offline'));
    const s2 = montarGalaxia(parado, 'paisagem', AGORA, FICHAS, { tarefasAbertas: ABERTAS })[0]!;
    expect(s2.planetas.find((p) => p.chave === 'aurea')!.luas[0]!.volta).toBe(130);
  });
});

describe('galáxia: vagas', () => {
  it('sem zona reservada as vagas dão a volta inteira', () => {
    expect(vagasDoAnel(4)).toEqual([-68, 22, 112, 202]);
  });

  it('com zonas, as vagas ficam só nos arcos livres, espaçadas por igual', () => {
    const zonas = [{ centro: 40, meia: 30 }, { centro: -140, meia: 20 }];
    const v = vagasDoAnel(6, zonas);
    expect(v).toHaveLength(6);
    for (const a of v) for (const z of zonas) expect(dist(a, z.centro)).toBeGreaterThan(z.meia);
  });

  it('quem tem trabalho fica com a vaga livre mais perto de quem o comanda, e a fila vem depois, horária', () => {
    const vagas = [-80, -20, 60, 130, 200];
    const saida = distribuirVagas(
      [
        { chave: 'a', nome: 'A', comTrabalho: true, desejo: 55, abertas: 1 },
        { chave: 'b', nome: 'B', comTrabalho: true, desejo: 58, abertas: 0 },
        { chave: 'c', nome: 'C', comTrabalho: false, desejo: null, abertas: 1 },
        { chave: 'd', nome: 'D', comTrabalho: false, desejo: null, abertas: 9 },
        { chave: 'e', nome: 'E', comTrabalho: false, desejo: null, abertas: null },
      ],
      vagas,
      -90,
    );
    expect(saida.get('a')).toBe(60); // o que tem mais tarefa pega a mais perto
    expect(saida.get('b')).toBe(130); // a 60 já é do A: fica a mais próxima livre
    expect([saida.get('d'), saida.get('c'), saida.get('e')]).toEqual([-80, -20, 200]);
  });
});

describe('estações de serviço e portos (sem rede, sem relógio, sem sorteio)', () => {
  it('posicaoDosServicos: anel parado, começa no alto, sentido horário', () => {
    const sede = { x: 100, y: 200, orbitaDosServicos: 50 };
    const a = posicaoDosServicos(sede);
    expect(a).toHaveLength(SERVICOS.length);
    expect(a[0].x).toBeCloseTo(100, 6);
    expect(a[0].y).toBeCloseTo(150, 6); // y cresce para baixo: o alto é y menor
    if (a.length > 2) expect(a[1].x).toBeGreaterThan(100); // horário: a segunda vai para a direita
    a.forEach((e) => expect(Math.hypot(e.x - sede.x, e.y - sede.y)).toBeCloseTo(50, 6));
    expect(posicaoDosServicos(sede)).toEqual(a); // parado: mesma entrada, mesma saída
  });

  it('duracaoDoCicloDoServico: 7 s + latência/60, teto de 30 s, 12 s sem latência', () => {
    const e = (latenciaMs: number | null) => ({ status: 'ok' as const, latenciaMs, verificadoEm: null, mensagem: null, detalhe: null }) as never;
    expect(duracaoDoCicloDoServico(e(600))).toBe(17);
    expect(duracaoDoCicloDoServico(e(0))).toBe(7);
    expect(duracaoDoCicloDoServico(e(60_000))).toBe(30);
    expect(duracaoDoCicloDoServico(e(null))).toBe(12);
    expect(duracaoDoCicloDoServico(undefined)).toBe(12);
  });

  const planeta = (chave: string, x: number, y: number, tamanho = 60): Planeta => ({
    chave, nome: chave, x, y, tamanho, variacao: 1, luas: [], ativo: true, vazio: false, fluxo: 'ida', peca: 'planeta-1' as never, forma: 'planeta', porque: '',
  });
  const emissor = (id: string, x: number, y: number, destinos: string[]): Emissor => ({ id, x, y, raio: 40, destinos });

  it('montarRotas: um porto por planeta, mesmo com vários emissores', () => {
    const p = planeta('p', 0, 0);
    const r = montarRotas([emissor('a', 1000, 0, ['p']), emissor('b', 0, 1000, ['p', 'inexistente'])], new Map([['p', p]]));
    expect(r.portos).toHaveLength(1);
    expect(r.rotas).toHaveLength(2); // destino que não é planeta conhecido não vira rota
    expect(r.rotas.every((x) => x.porto === r.portos[0])).toBe(true);
    expect(r.portos[0].tamanho).toBe(tamanhoDoPorto(p));
  });

  it('montarRotas: o porto fica na média das direções dos emissores, depois das órbitas', () => {
    const p = planeta('p', 0, 0);
    const um = montarRotas([emissor('a', 1000, 0, ['p'])], new Map([['p', p]])).portos[0];
    expect(um.x).toBeCloseTo(48, 6); // tamanho/2 (30) + 18 de folga, no lado do emissor
    expect(um.y).toBeCloseTo(0, 6);
    const dois = montarRotas([emissor('a', 1000, 0, ['p']), emissor('b', 0, 1000, ['p'])], new Map([['p', p]])).portos[0];
    expect(dois.x).toBeCloseTo(48 * Math.SQRT1_2, 6); // diagonal entre os dois
    expect(dois.y).toBeCloseTo(48 * Math.SQRT1_2, 6);
  });

  it('montarRotas: emissor mais perto que o alcance puxa o porto para ~metade do caminho', () => {
    const p = planeta('p', 0, 0);
    const porto = montarRotas([emissor('a', 60, 0, ['p'])], new Map([['p', p]])).portos[0];
    expect(porto.x).toBeCloseTo(60 * 0.55, 6); // 33, não 48
    expect(porto.x).toBeLessThan(60);
  });

  it('montarRotas: sentido da rota segue o fluxo (ida: doca → porto; volta: porto → doca)', () => {
    const ida = montarRotas([emissor('a', 1000, 0, ['p'])], new Map([['p', planeta('p', 0, 0)]])).rotas[0];
    expect(ida.de).toEqual({ x: ida.doca.x, y: ida.doca.y });
    expect(ida.idDocaDe).toBe(ida.idDocaEmissor);
    const volta = montarRotas([emissor('a', 1000, 0, ['p'])], new Map([['p', { ...planeta('p', 0, 0), fluxo: 'volta' as const }]])).rotas[0];
    expect(volta.para).toEqual({ x: volta.doca.x, y: volta.doca.y });
    expect(volta.idDocaDe).toBe(volta.idDocaPorto);
    expect(volta.idDocaPara).toBe(volta.idDocaEmissor);
  });
});
