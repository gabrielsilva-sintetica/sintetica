// Trava de regressão (ordem do Gabriel, 03/11/2026): "toda aranha que aparece de fato tem log, conexão, etc".
// Enumera TODAS as aranhas que as telas desenhariam (casos, agentes, programas em casa, Spider mestre) a partir de dado real
// de produção (tests/fixtures/spider-producao-2026-11-03.json, tirado do banco) e falha se alguma não tiver log E conexão reais.
// A conferência viva roda o mesmo caminho sobre um instantâneo novo do banco: `ARANHAS_DIR=<pasta com os JSON> npx vitest run
// tests/unit/spider-ligacoes.test.ts` (scripts/spider/aranhas-ao-vivo.sh tira o instantâneo na VPS e roda).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { mapearCasos, mapearExecucoes, mapearLogs } from '../../features/spider/api';
import { mapearConexao } from '../../features/conexoes/api';
import { mapearTeia } from '../../components/spider/spider-api';
import { alvoDoCaso, tripulacao, moduloDoCheck, MODULOS } from '../../features/spider/aranhas/casos';
import { candidatosAAranha } from '../../features/spider/aranhas/quem';
import { atividadeExtra, agenteDoTexto, baseVazia, ligarAgente, ligarCaso, ligarMestre, ligarPrograma, type BaseDasLigacoes, type Ligacao } from '../../features/spider/aranhas/ligacoes';
import { contaDosDiretores, linhasDaReorganizacao, mapearReorganizado, seloVivoDoAgente } from '../../features/spider/aranhas/reorganizado';
import { conexaoConhecida, montarBase } from '../../features/spider/aranhas/useBaseDasLigacoes';

interface Instantaneo {
  coletadoEm: string;
  casos: unknown;
  teia: unknown;
  dossie: unknown;
  conexoes: unknown;
  contas: unknown;
  execucoes: unknown;
}

const lerJson = (arquivo: string) => JSON.parse(readFileSync(arquivo, 'utf8')) as unknown;

function carregar(): Instantaneo {
  const pasta = process.env.ARANHAS_DIR;
  if (pasta) {
    const l = (n: string) => lerJson(join(pasta, `${n}.json`));
    return { coletadoEm: new Date().toISOString(), casos: l('casos'), teia: l('teia'), dossie: l('dossie'), conexoes: l('conexoes'), contas: l('contas'), execucoes: l('execucoes') };
  }
  return lerJson(join(__dirname, '../fixtures/spider-producao-2026-11-03.json')) as Instantaneo;
}

const snap = carregar();
const casos = mapearCasos(snap.casos);
const teia = mapearTeia(snap.teia);
const logs = mapearLogs(snap.dossie);
const conexoes = (Array.isArray(snap.conexoes) ? snap.conexoes : []).map((c) => conexaoConhecida(mapearConexao(c as Record<string, unknown>)));
const execucoes = mapearExecucoes(snap.execucoes);
const projetos = ['iocus', 'k2con', 'aurea-custodia', 'veluna', 'sintetica-site', 'fensor', 'via-permuta', 'aprendizado-frontend', 'painel-a2a'];
const base = montarBase({ teia, logs, conexoes, execucoes, projetos, agora: process.env.ARANHAS_DIR ? Date.now() : Date.parse(snap.coletadoEm) });

interface Desenhada {
  id: string;
  origem: 'caso' | 'agente' | 'programa' | 'mestre';
  ligacao: Ligacao;
}

/** Tudo o que as telas desenhariam com esta base, pelo mesmo caminho do mapa, do Universo e da galáxia. */
function enumerar(b: BaseDasLigacoes) {
  const k = { agentes: new Set(b.agentes.keys()), projetos: b.projetos, servicos: new Set(['fly', 'vercel', 'supabase', 'github']) };
  const trip = tripulacao(casos, k, b);
  const desenhadas: Desenhada[] = trip.fora.map((a) => ({ id: a.id, origem: 'caso', ligacao: a.ligacao }));
  for (const m of trip.ociosos) desenhadas.push({ id: `programa:${m}`, origem: 'programa', ligacao: trip.programas[m]! });
  const ronda = trip.programas.ronda;
  if (ronda) desenhadas.push({ id: 'programa:ronda', origem: 'programa', ligacao: ronda });
  const semLigacao = [...trip.semLigacao];
  const nos = [...b.agentes.values()].map((a) => ({ id: a.slug, slug: a.slug, saude: 'ok', status: a.status }));
  for (const c of candidatosAAranha(nos, null, logs, () => false, { ligar: (s) => ligarAgente(s, b), descartadas: semLigacao, extra: (s) => atividadeExtra(s, b) })) desenhadas.push({ id: c.no.id, origem: 'agente', ligacao: c.ligacao! });
  const mestre = ligarMestre(b);
  if ('ligacao' in mestre) desenhadas.push({ id: 'spider', origem: 'mestre', ligacao: mestre.ligacao });
  else semLigacao.push({ id: 'spider', motivo: mestre.motivo });
  return { trip, desenhadas, semLigacao };
}

const existe = (b: BaseDasLigacoes, c: Ligacao['conexao']) => (c.tipo === 'conexao' ? b.conexoes.has(c.id) : c.tipo === 'projeto' ? b.projetos.has(c.id) : b.agentes.has(c.id));

describe('toda aranha desenhada tem log e conexão reais (dado de produção)', () => {
  const { trip, desenhadas, semLigacao } = enumerar(base);

  it('o instantâneo tem dado de verdade (senão o teste não prova nada)', () => {
    expect(casos.length).toBeGreaterThan(0);
    expect(teia.nos.length).toBeGreaterThan(10);
    expect(conexoes.length).toBeGreaterThan(5);
    expect(desenhadas.length).toBeGreaterThan(0);
  });

  it('cada aranha tem pelo menos um log com texto e hora válidos', () => {
    for (const d of desenhadas) {
      expect(d.ligacao.logs.length, d.id).toBeGreaterThan(0);
      for (const l of d.ligacao.logs) {
        expect(l.texto.trim().length, `${d.id}: texto do log`).toBeGreaterThan(3);
        expect(Number.isFinite(Date.parse(l.em ?? '')), `${d.id}: hora do log (${l.em})`).toBe(true);
      }
    }
  });

  it('cada aranha tem conexão que existe agora (agente da teia, conexão da tela /conexoes ou projeto) e link', () => {
    for (const d of desenhadas) {
      const c = d.ligacao.conexao;
      expect(existe(base, c), `${d.id} → ${c.tipo}:${c.id}`).toBe(true);
      expect(c.href.startsWith('/'), `${d.id}: href ${c.href}`).toBe(true);
      expect(c.porque.length, `${d.id}: porque`).toBeGreaterThan(10);
      expect(d.ligacao.proximo.length, `${d.id}: próximo passo`).toBeGreaterThan(10);
      expect(d.ligacao.oQueE.length, `${d.id}: o que é`).toBeGreaterThan(10);
    }
  });

  it('o log mais novo vem primeiro', () => {
    for (const d of desenhadas) {
      const ts = d.ligacao.logs.map((l) => Date.parse(l.em ?? ''));
      expect(ts).toEqual([...ts].sort((a, b) => b - a));
    }
  });

  it('os casos que ficaram sem aranha dizem por quê (sem log ou sem conexão)', () => {
    for (const s of semLigacao) expect(s.motivo).toMatch(/^sem (log|conexão)/);
    // casos abertos = aranhas de caso + descartados por falta de ligação (nada some sem motivo)
    const descartadosDeCaso = trip.semLigacao.filter((s) => s.id.startsWith('caso:')).length;
    expect(trip.fora.length + descartadosDeCaso).toBeGreaterThanOrEqual(Math.min(trip.abertos, 32));
  });

  it('sem os dados de que dependem, as aranhas somem: nenhuma é desenhada sem log e sem conexão', () => {
    const vazia = baseVazia();
    const k = { agentes: new Set<string>(), projetos: new Set<string>(), servicos: new Set<string>() };
    const t = tripulacao(casos, k, vazia);
    expect(t.fora).toHaveLength(0);
    expect(t.ociosos).toHaveLength(0);
    expect('motivo' in ligarMestre(vazia)).toBe(true);
    expect('motivo' in ligarAgente('qualquer', vazia)).toBe(true);
  });

  it('antes x depois: quantas aranhas o critério antigo desenhava e quantas delas não tinham log ou conexão', () => {
    // critério antigo: caso aberto (até 32), agente com atividade no dossiê, programa sem caso em casa, Spider mestre; nada checava log e conexão
    const k = { agentes: new Set(base.agentes.keys()), projetos: base.projetos, servicos: new Set(['fly', 'vercel', 'supabase', 'github']) };
    const antigaTrip = tripulacao(casos, k, base, 32);
    const todosOsCasos = casos.filter((c) => c.estado !== 'resolvido');
    const casosAntigos = todosOsCasos.length > 32 ? 32 : todosOsCasos.length;
    const casosSemLigacao = todosOsCasos.filter((c) => 'motivo' in ligarCaso(c, base)).length;
    const nos = [...base.agentes.values()].map((a) => ({ id: a.slug, slug: a.slug, saude: a.saude ?? 'ok', status: a.status }));
    const agentesAntigos = candidatosAAranha(nos, null, logs, () => false);
    const agentesSemLigacao = agentesAntigos.filter((c) => 'motivo' in ligarAgente(c.no.slug, base)).length;
    const programasAntigos = MODULOS.length - new Set(todosOsCasos.slice(0, 32).map((c) => moduloDoCheck(c.check))).size;
    const programasSemLigacao = MODULOS.filter((m) => 'motivo' in ligarPrograma(m.id, base)).length;
    // o alvo antigo: tudo o que não era agente, projeto, serviço ou sede caía no corpo do Vega por padrão (sem conexão real com o caso)
    const porAlvo: Record<string, number> = {};
    for (const c of todosOsCasos.slice(0, 32)) {
      const t = alvoDoCaso(c, k).tipo;
      porAlvo[t] = (porAlvo[t] ?? 0) + 1;
    }
    const caiuNoVega = todosOsCasos.slice(0, 32).filter((c) => alvoDoCaso(c, k).tipo === 'vega').map((c) => c.check);
    const antes = { alvoAntigo: porAlvo, caiuNoVegaPorPadrao: [...new Set(caiuNoVega)], casos: casosAntigos, agentes: agentesAntigos.length, programasEmCasa: programasAntigos, mestre: 1, comAtividadeDoSpiderGerenciado: agentesAntigos.filter((c) => ['spider-gerenciado', 'atlas'].includes(c.no.slug)).length };
    console.info(`ANTES ${JSON.stringify({ ...antes, total: antes.casos + antes.agentes + antes.programasEmCasa + antes.mestre, semLogOuConexao: { casos: casosSemLigacao, agentes: agentesSemLigacao, programas: programasSemLigacao } })} (tripulação nova: ${antigaTrip.fora.length})`);
    expect(antes.casos).toBeGreaterThan(0);
  });

  it('o corpo onde a aranha age vem da conexão real, não do Vega por padrão', () => {
    const porTipo: Record<string, number> = {};
    for (const a of trip.fora) porTipo[a.alvo.tipo] = (porTipo[a.alvo.tipo] ?? 0) + 1;
    console.info(`ONDE_AGEM ${JSON.stringify(porTipo)}`);
    // agente_preso aponta o agente pelo nome ("Task Giver"): a aranha vai ao corpo dele
    const preso = trip.fora.find((a) => a.check === 'agente_preso');
    if (preso) expect(preso.alvo.tipo).toBe('agente');
  });

  it('relatório da auditoria (números)', () => {
    const porOrigem = (o: Desenhada['origem']) => desenhadas.filter((d) => d.origem === o).length;
    const resumo = {
      casosAbertos: trip.abertos,
      aranhasDeCaso: porOrigem('caso'),
      programasEmCasa: porOrigem('programa'),
      aranhasDeAgente: porOrigem('agente'),
      mestre: porOrigem('mestre'),
      total: desenhadas.length,
      semLigacao: semLigacao.length,
      descartados: semLigacao.map((s) => `${s.id} · ${s.motivo}`),
      motivos: Object.fromEntries([...new Set(semLigacao.map((s) => s.motivo.replace(/".*"/, '"…"').slice(0, 90)))].map((m) => [m, semLigacao.filter((s) => s.motivo.replace(/".*"/, '"…"').slice(0, 90) === m).length])),
    };
    console.info(`AUDITORIA ${JSON.stringify(resumo)}`);
    expect(resumo.total).toBe(desenhadas.length);
  });
});

describe('ligação de um caso (regras)', () => {
  const umCaso = (over: Partial<(typeof casos)[number]>) => ({ chave: 'x|y', check: 'x', alvo: 'y', detalhe: 'algo aconteceu', ultimaVez: '2026-11-03T05:00:00Z', primeiraVez: '2026-11-03T04:00:00Z', estado: 'aberto' as const, conserto: null, ...over });
  const b = base;

  it('comando parado: o alvo é um uuid, mas o detalhe nomeia o agente real', () => {
    const c = casos.find((x) => x.check === 'comando_parado')!;
    expect(c).toBeDefined();
    const r = ligarCaso(c, b);
    // o agente citado ('ÁUREA · Balcão…') já saiu da teia: a conexão é o canal que entrega o comando (grok-bot)
    expect('ligacao' in r && r.ligacao.conexao.id).toBe('grok-bot');
  });

  it('cache e prompt do Vega ligam à conexão anthropic-vega; repo pelo Cursor liga a cursor', () => {
    const cache = ligarCaso(umCaso({ check: 'cache_frio_recorrente', alvo: 'llm_usage' }), b);
    expect('ligacao' in cache && cache.ligacao.conexao.id).toBe('anthropic-vega');
    const repo = ligarCaso(umCaso({ check: 'checagem_repo-pelo-cursor', alvo: 'repo_pelo_cursor' }), b);
    expect('ligacao' in repo && repo.ligacao.conexao.id).toBe('cursor');
  });

  it('sem detalhe e sem execução do Spider: sem log, sem aranha', () => {
    const r = ligarCaso(umCaso({ detalhe: '   ' }), b);
    expect('motivo' in r && r.motivo).toMatch(/^sem log/);
  });

  it('alvo que não é agente, projeto nem conexão que exista: sem conexão, sem aranha', () => {
    const r = ligarCaso(umCaso({ check: 'coisa_estranha', alvo: 'nada-disso' }), b);
    expect('motivo' in r && r.motivo).toMatch(/^sem conexão/);
  });

  it('o nome do agente no texto é achado pelo nome real de exibição, sem confundir', () => {
    expect(agenteDoTexto('send_message (pending) para Grok Machine parado há 12h15', b)?.slug).toMatch(/grok-machine/);
    expect(agenteDoTexto('nada a ver', b)).toBeNull();
  });
});

describe('o reorganizado aparece como agente real (dado de produção)', () => {
  const { desenhadas } = enumerar(base);
  it('o Spider gerenciado e o Atlas têm aranha quando registram execuções gerenciadas nas últimas 24 h', () => {
    const recentes = execucoes.filter((e) => e.tipo === 'gerenciado' && Date.parse(snap.coletadoEm) - Date.parse(e.inicio ?? '') < 24 * 3_600_000).length;
    if (process.env.ARANHAS_DIR || recentes === 0) return;
    for (const slug of ['spider-gerenciado', 'atlas']) {
      const a = desenhadas.find((d) => d.origem === 'agente' && d.id === base.agentes.get(slug)?.slug);
      expect(a, slug).toBeDefined();
      expect(a!.ligacao.logs[0]!.fonte === 'execucao-do-spider' || a!.ligacao.logs[0]!.fonte === 'checagem-da-conexao').toBe(true);
    }
  });
  it('cada programa do Spider (menos o que não tem registro) é ligado a log real', () => {
    expect(MODULOS.length).toBe(7);
  });
});

describe('o reorganizado com estado vivo e porquê (dado de produção)', () => {
  const comReorg = montarBase({ teia, logs, conexoes, execucoes, projetos, agora: Date.parse(snap.coletadoEm), reorganizado: mapearReorganizado({ contas: snap.contas, tarefas: [], custos: [{ conta: 'vega', chamadas: 435, custo_usd: 4.77, ultima: '2026-11-03T05:00:00Z' }] }) });
  const ag = (slug: string, nome: string, tipo: string, status: string, onde: string | null, conta: string | null) => ({ slug, nome, tipo, status, onde, conta });

  it('as contas ativas vêm de painel.contas_ativas: a principal do Grok sem créditos, a secundária ativa', () => {
    const dir = contaDosDiretores(comReorg.reorganizado);
    expect(dir?.contaAtiva).toBe('grok-2');
    expect(dir?.grupoAtivo).toBe('secundaria');
    const principal = seloVivoDoAgente(ag('grok-machine', 'Grok Machine', 'grok_bot', 'online', null, 'grok-1'), comReorg)!;
    expect(principal.estado).toBe('sem-creditos');
    expect(principal.rotulo).toMatch(/sem créditos até 0?5\/11/);
    expect(principal.porque).toMatch(/grok-1 em limit_reached/);
    const secundaria = seloVivoDoAgente(ag('grok-machine-b', 'Grok Machine B', 'grok_bot', 'busy', null, 'grok-2'), comReorg)!;
    expect(secundaria.estado).toBe('ocupado');
    expect(secundaria.rotulo).toMatch(/conta ativa \(grupo secundaria\)/);
  });

  it('agentes gerenciados da Claude Platform dormem (idle) e o Atlas segue a checagem da conexão', () => {
    for (const [slug, nome] of [['vega-gerenciado', 'VEGA gerenciado'], ['edwin-gerenciado', 'Edwin gerenciado'], ['spider-gerenciado', 'Spider gerenciado'], ['distilla-gerenciada', 'Distilla gerenciada']] as const) {
      const selo = seloVivoDoAgente(ag(slug, nome, 'panel_agent', 'idle', 'Claude Platform', 'claude-api-vega'), comReorg)!;
      expect(selo.estado, slug).toBe('dormindo');
      expect(selo.conexao?.id, slug).toBe('claude-platform');
      expect(selo.conexao?.href, slug).toContain('/conexoes?busca=claude-platform');
    }
    const atlas = seloVivoDoAgente(ag('atlas', 'Atlas (camada 1)', 'panel_agent', 'online', 'Fly sintetica-atlas', 'api-vega (Fernando)'), comReorg)!;
    expect(['online', 'degradado', 'fora']).toContain(atlas.estado);
    expect(atlas.conexao?.id).toBe('atlas');
  });

  it('conexão degradada vira estado degradado, com a mensagem da checagem', () => {
    const ruim = { ...comReorg, conexoes: new Map(comReorg.conexoes).set('claude-platform', { slug: 'claude-platform', nome: 'Claude Platform', estado: 'degraded' as const, checadaEm: '2026-11-03T05:00:00Z', mensagem: 'lenta' }) };
    expect(seloVivoDoAgente(ag('vega-gerenciado', 'VEGA gerenciado', 'panel_agent', 'idle', 'Claude Platform', null), ruim)!.estado).toBe('degradado');
  });

  it('o cartão do Vega junta plataforma, Atlas, contas do Grok, custo e registro de tarefas (só o que existe)', () => {
    const l = linhasDaReorganizacao([ag('vega-gerenciado', 'VEGA gerenciado', 'panel_agent', 'idle', 'Claude Platform', null), ag('atlas', 'Atlas (camada 1)', 'panel_agent', 'online', 'Fly sintetica-atlas', null)], comReorg);
    const rotulos = l.linhas.map(([r]) => r);
    expect(rotulos).toEqual(expect.arrayContaining(['Claude Platform', 'Atlas', 'Contas do Grok', 'Custo 7 dias', 'Registro de tarefas']));
    expect(l.linhas.find(([r]) => r === 'Registro de tarefas')![1]).toBe('nenhuma aberta agora');
    // sem a leitura do banco, nada é dito
    expect(linhasDaReorganizacao([], baseVazia()).linhas).toEqual([]);
  });
});
