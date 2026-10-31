// Carta comercial em níveis (mundo.ts): níveis por zoom, docas, partes do interior, equipe, processos, constelações, foco e
// portais do Universo. Só dado real: sem dado, não existe (partes, linhas, equipe).
import { describe, expect, it } from 'vitest';
import { montarCarta } from '../../features/clientes/comercial/carta';
import {
  constelacoesDaCarta,
  corpoDoPortalDaEmpresa,
  corposDasEmpresas,
  docasDaCarta,
  empresasComPortal,
  equipeDoNegocio,
  fluxosDaCarta,
  focoDoCentro,
  linhasDasConstelacoes,
  LIMIAR_DO_NIVEL,
  montarMundoDaCarta,
  nivelDoZoom,
  partesDoNegocio,
  visibilidadeDosNiveis,
} from '../../features/clientes/comercial/mundo';
import type { PedidoDoEdwin } from '../../features/edwin/api';
import type { VersaoDaProposta } from '../../features/clientes/proposta/campos';
import type { Atividade, Cliente, NegocioDoCrm } from '../../features/clientes/types';

const AGORA = Date.parse('2026-10-31T12:00:00Z');
const dias = (n: number) => new Date(AGORA - n * 86_400_000).toISOString();

function negocio(p: Partial<NegocioDoCrm> & { slug: string }): NegocioDoCrm {
  return {
    id: `d-${p.slug}`,
    title: `Negócio ${p.slug}`,
    stage: 'inbound',
    outcome: 'open',
    temperature: 'warm',
    priority: 3,
    ticket_cents: null,
    ticket_kind: 'one_off',
    next_step: null,
    next_step_at: null,
    offer_md: null,
    pains_md: null,
    owner: null,
    source: null,
    position: 0,
    stage_changed_at: dias(20),
    closed_at: null,
    created_at: dias(40),
    updated_at: dias(1),
    open_tasks: 0,
    next_task: null,
    decision_maker: null,
    ...p,
    client: { id: `c-${p.slug}`, slug: p.slug, name: p.slug.toUpperCase(), status: 'prospect', segment: null, summary: null, website: null, drive_folder_id: null, vega_synced_at: null },
  } as NegocioDoCrm;
}

function atividade(p: Partial<Atividade>): Atividade {
  return { id: Math.random().toString(36).slice(2), deal_id: null, key: null, kind: 'note', title: 'Nota', body_md: null, due_at: null, done_at: null, source_url: null, created_by: 'human', created_at: dias(1), ...p };
}

function cliente(slug: string, extra: Partial<Cliente> = {}): Cliente {
  return {
    id: slug,
    slug,
    name: slug.toUpperCase(),
    status: 'active',
    segment: null,
    website: null,
    summary: null,
    drive_folder_id: null,
    repos: [],
    tags: [],
    contacts: [],
    vega_synced_at: null,
    drive_synced_at: null,
    created_at: dias(30),
    updated_at: dias(3),
    projects: [],
    tasks: { total: 0, done: 0, running: 0, review: 0, blocked: 0, open: 0, progress: 0, last_update: null },
    open_tasks: 0,
    last_activity: null,
    deal: null,
    legal_name: null,
    cnpj: null,
    cnpj_duvida: null,
    city: null,
    region: null,
    size: { employees: null, units: null, revenue: null },
    competitors: [],
    tools: [],
    sources: [],
    researched_at: null,
    ...extra,
  };
}

function versao(p: Partial<VersaoDaProposta>): VersaoDaProposta {
  return { id: 'v', version: 1, kind: 'facilitada', number: '1', status: 'ready', stage: null, director: null, via: 'frota', title: null, summary: null, gdoc_url: null, docx_url: null, thread_id: null, error: null, created_at: dias(1), finished_at: dias(1), ...p };
}

function pedido({ clients, ...p }: Omit<Partial<PedidoDoEdwin>, 'clients'> & { clients: string[] }): PedidoDoEdwin {
  return {
    id: 'p1',
    title: 'Reunião',
    status: 'pronto',
    origin: 'cliente',
    context: { clients, projects: [], demands: [] },
    text_md: null,
    attachments: [],
    audio_count: 1,
    audio_ms: 60_000,
    director: null,
    thread_id: null,
    plan_thread_id: null,
    transcript_md: null,
    transcript_url: null,
    summary_md: null,
    steps: [],
    error: null,
    created_at: dias(1),
    updated_at: dias(0.1),
    clients: clients.map((slug) => ({ slug, name: slug })),
    projects: [],
    blocks: [],
    block_counts: { total: 0, proposto: 0, feito: 0, executando: 0 },
    ...p,
  } as unknown as PedidoDoEdwin;
}

describe('níveis de zoom', () => {
  it('L0 a L3 pelos limiares do zoom relativo', () => {
    expect(nivelDoZoom(1)).toBe(0);
    expect(nivelDoZoom(LIMIAR_DO_NIVEL.l1)).toBe(1);
    expect(nivelDoZoom(LIMIAR_DO_NIVEL.l2 - 0.01)).toBe(1);
    expect(nivelDoZoom(LIMIAR_DO_NIVEL.l2)).toBe(2);
    expect(nivelDoZoom(LIMIAR_DO_NIVEL.l3)).toBe(3);
    expect(nivelDoZoom(20)).toBe(3);
  });

  it('cada nível aparece em rampa e só depois do anterior', () => {
    const longe = visibilidadeDosNiveis(1);
    expect(longe).toEqual({ n1: 0, n2: 0, n3: 0 });
    const meio = visibilidadeDosNiveis(LIMIAR_DO_NIVEL.l1);
    expect(meio.n1).toBeGreaterThan(0.5);
    expect(meio.n2).toBe(0);
    const perto = visibilidadeDosNiveis(LIMIAR_DO_NIVEL.l3 * 1.2);
    expect(perto).toEqual({ n1: 1, n2: 1, n3: 1 });
  });
});

describe('docas', () => {
  const deals = [
    negocio({ slug: 'a', stage: 'contacted', stage_changed_at: dias(1) }),
    negocio({ slug: 'b', stage: 'contacted', stage_changed_at: dias(5) }),
    negocio({ slug: 'c', stage: 'proposal', stage_changed_at: dias(30) }),
    negocio({ slug: 'g', stage: 'closed', outcome: 'won', closed_at: dias(0.5) }),
  ];
  it('a porta abre só quando passou nave nas últimas 48 h; passagem velha não conta como recente', () => {
    const docas = docasDaCarta(deals, AGORA);
    const contato = docas.find((d) => d.chave === 'portal:contacted')!;
    expect(contato.aberta).toBe(true);
    expect(contato.passagens.map((p) => p.slug)).toEqual(['a', 'b']);
    expect(contato.passagens.find((p) => p.slug === 'a')!.recente).toBe(true);
    expect(contato.passagens.find((p) => p.slug === 'b')!.recente).toBe(false);
    const proposta = docas.find((d) => d.chave === 'portal:proposal')!;
    expect(proposta.aberta).toBe(false);
    expect(proposta.passagens).toEqual([]);
    expect(proposta.porque).toContain('fica fechada');
  });
  it('o porto abre quando um ganho atracou nas últimas 48 h', () => {
    const porto = docasDaCarta(deals, AGORA).find((d) => d.chave === 'porto')!;
    expect(porto.aberta).toBe(true);
    expect(porto.passagens[0]).toMatchObject({ slug: 'g', tipo: 'atracou', recente: true });
  });
});

describe('interior do negócio (L2): só as partes com dado', () => {
  const deal = negocio({ slug: 'x', stage: 'proposal', next_step: 'Enviar proposta', next_step_at: dias(1), decision_maker: 'Ana (diretora)' });
  it('sem nenhum dado, nenhuma parte', () => {
    const partes = partesDoNegocio({ deal: negocio({ slug: 'vazio' }), cliente: null, atividades: [], versoes: null, whatsapp: null, agora: AGORA });
    expect(partes).toEqual([]);
  });
  it('proposta em geração pela frota fica viva; pronta fica feita; o passo vencido é alerta', () => {
    const base = { deal, cliente: cliente('x', { contacts: [{ name: 'Ana', email: 'ana@x.com' }] }), atividades: [], whatsapp: null, agora: AGORA };
    const gerando = partesDoNegocio({ ...base, versoes: [versao({ status: 'generating', version: 2, director: 'Alfa' })] });
    expect(gerando.find((p) => p.tipo === 'proposta')).toMatchObject({ estado: 'viva' });
    expect(gerando.find((p) => p.tipo === 'proposta')!.resumo).toContain('Diretor Alfa');
    const pronta = partesDoNegocio({ ...base, versoes: [versao({ status: 'ready', version: 3 })] });
    expect(pronta.find((p) => p.tipo === 'proposta')).toMatchObject({ estado: 'feita', quantidade: 1 });
    expect(pronta.find((p) => p.tipo === 'passo')).toMatchObject({ estado: 'alerta' });
    expect(pronta.find((p) => p.tipo === 'contatos')).toMatchObject({ estado: 'viva', quantidade: 1 });
    // todas carregam o porquê em dado
    expect(pronta.every((p) => p.porque.length > 20)).toBe(true);
  });
  it('contrato só em negócio ganho (ou com versão de contrato)', () => {
    const ganho = negocio({ slug: 'g', stage: 'closed', outcome: 'won' });
    const sem = partesDoNegocio({ deal: ganho, cliente: null, atividades: [], versoes: [], whatsapp: null, agora: AGORA });
    expect(sem.find((p) => p.tipo === 'contrato')).toMatchObject({ estado: 'espera' });
    const com = partesDoNegocio({ deal: ganho, cliente: null, atividades: [], versoes: [versao({ kind: 'contrato', status: 'ready' })], whatsapp: null, agora: AGORA });
    expect(com.find((p) => p.tipo === 'contrato')).toMatchObject({ estado: 'feita' });
    expect(partesDoNegocio({ deal, cliente: null, atividades: [], versoes: [], whatsapp: null, agora: AGORA }).find((p) => p.tipo === 'contrato')).toBeUndefined();
  });
  it('reunião marcada fica viva; WhatsApp esperando há mais de um dia é alerta; os lugares dos tipos são fixos', () => {
    const w = { client_slug: 'x', client_name: 'X', chats: 1, messages: 40, last_interaction_at: dias(2), last_from: 'them', last_message: null, waiting_reply_since: dias(2), messages_per_week: 10, weeks: [], response_time_min: { us: null, them: null } } as never;
    const partes = partesDoNegocio({
      deal,
      cliente: null,
      atividades: [atividade({ kind: 'meeting', title: 'Kickoff', due_at: dias(-2), created_at: dias(3) }), atividade({ kind: 'call', created_at: dias(2) })],
      versoes: null,
      whatsapp: w,
      agora: AGORA,
    });
    expect(partes.find((p) => p.tipo === 'reunioes')).toMatchObject({ estado: 'viva' });
    expect(partes.find((p) => p.tipo === 'whatsapp')).toMatchObject({ estado: 'alerta', quantidade: 40 });
    const angulos = partes.map((p) => p.angulo);
    expect(new Set(angulos).size).toBe(angulos.length);
  });
});

describe('equipe (L3): quem de fato trabalhou', () => {
  it('Vega, workers (Grok bots) e gente pelo "criado por"; só nos últimos 30 dias', () => {
    const ativ = [
      atividade({ created_by: 'panel_agent', created_at: dias(0.02) }),
      atividade({ created_by: 'panel_agent', created_at: dias(2) }),
      atividade({ created_by: 'grok-bot-3', created_at: dias(5) }),
      atividade({ created_by: 'Bruno', created_at: dias(9) }),
      atividade({ created_by: 'panel_agent', created_at: dias(90) }),
    ];
    const equipe = equipeDoNegocio('x', ativ, [], AGORA);
    expect(equipe.map((m) => m.papel).sort()).toEqual(['humano', 'vega', 'worker']);
    const vega = equipe.find((m) => m.papel === 'vega')!;
    expect(vega.quantidade).toBe(2);
    expect(vega.trabalhando).toBe(true);
    expect(equipe.find((m) => m.papel === 'humano')!.nome).toBe('Bruno');
    expect(equipe.find((m) => m.papel === 'worker')!.trabalhando).toBe(false);
  });
  it('o Edwin só existe com pedido ligado ao cliente; anda pelas partes que os blocos dele tocam', () => {
    expect(equipeDoNegocio('x', [], [pedido({ clients: ['outro'] })], AGORA)).toEqual([]);
    const p = pedido({
      clients: ['x'],
      status: 'transcrevendo',
      blocks: [
        { id: 'b1', kind: 'proposta', title: 'Proposta', status: 'proposto' },
        { id: 'b2', kind: 'crm', title: 'Passo', status: 'proposto' },
      ] as never,
    });
    const [edwin] = equipeDoNegocio('x', [], [p], AGORA);
    expect(edwin).toMatchObject({ papel: 'edwin', trabalhando: true, acao: 'ouvindo' });
    expect(edwin!.rota).toEqual(['reunioes', 'proposta', 'passo']);
    const pronto = equipeDoNegocio('x', [], [pedido({ clients: ['x'], status: 'pronto' })], AGORA)[0]!;
    expect(pronto.trabalhando).toBe(false);
    expect(pronto.acao).toBeNull();
  });
});

describe('processos em andamento', () => {
  it('proposta gerando = nave para o porto; pronta nos últimos 3 dias = volta; reunião e WhatsApp ficam parados', () => {
    const deal = negocio({ slug: 'x', stage: 'proposal' });
    const mk = (versoes: VersaoDaProposta[]) => {
      const partes = partesDoNegocio({ deal, cliente: null, atividades: [], versoes, whatsapp: null, agora: AGORA });
      return fluxosDaCarta(partes, AGORA, new Map([[deal.id, versoes]]));
    };
    expect(mk([versao({ status: 'building' })]).map((f) => f.tipo)).toEqual(['proposta-vai']);
    expect(mk([versao({ status: 'ready', finished_at: dias(1) })]).map((f) => f.tipo)).toEqual(['proposta-volta']);
    expect(mk([versao({ status: 'ready', finished_at: dias(10) })])).toEqual([]);
  });
});

describe('constelações: só com dado em comum', () => {
  const clientes = [
    cliente('a', { segment: 'Varejo', tags: ['parceiro'], projects: [{ slug: 'p1', name: 'P1', status: 'active' }], contacts: [{ name: 'Ana', email: 'ana@x.com' }], competitors: [{ name: 'B', url: null }] }),
    cliente('b', { segment: 'varejo ', tags: ['Parceiro'], projects: [{ slug: 'p1', name: 'P1', status: 'active' }], contacts: [{ name: 'Ana Souza', email: 'ANA@x.com' }] }),
    cliente('c', { segment: 'Saúde' }),
    cliente('d', { segment: null }),
  ];
  const deals = [negocio({ slug: 'a', source: 'Indicação do Luiz' }), negocio({ slug: 'c', source: 'indicação do luiz' }), negocio({ slug: 'd', source: 'Site' })];
  const cs = constelacoesDaCarta(clientes, deals);
  const por = (tipo: string) => cs.filter((c) => c.tipo === tipo);
  it('agrupa por segmento, marca, projeto, contato, origem e concorrência, ignorando caixa e acento', () => {
    expect(por('segmento')).toHaveLength(1);
    expect(por('segmento')[0]!.slugs).toEqual(['a', 'b']);
    expect(por('tag')[0]!.slugs).toEqual(['a', 'b']);
    expect(por('projeto')[0]!.slugs).toEqual(['a', 'b']);
    expect(por('contato')[0]!.slugs).toEqual(['a', 'b']);
    expect(por('origem')[0]!.slugs).toEqual(['a', 'c']);
    // A cita B como concorrente: o par vira constelação
    expect(por('concorrente')[0]!.slugs).toEqual(['a', 'b']);
  });
  it('uma empresa sozinha num dado não forma constelação (Saúde, Site)', () => {
    expect(cs.some((c) => c.valor === 'Saúde' || c.valor === 'Site')).toBe(false);
    expect(constelacoesDaCarta([cliente('z', { segment: 'Solo' })], [])).toEqual([]);
  });
  it('cada constelação carrega o porquê com o dado', () => {
    expect(por('segmento')[0]!.porque).toContain('Varejo');
    expect(cs.every((c) => c.porque.includes('só existe por isso'))).toBe(true);
  });
  it('as linhas ligam cada empresa à mais perto já ligada (sem teia completa) e nascem em ordem', () => {
    const posicoes = new Map([
      ['a', { x: 0, y: 0 }],
      ['b', { x: 10, y: 0 }],
      ['c', { x: 100, y: 0 }],
    ]);
    const grupo = { id: 'segmento:x', tipo: 'segmento' as const, valor: 'x', slugs: ['a', 'b', 'c'], desde: null, porque: '' };
    const linhas = linhasDasConstelacoes([grupo], posicoes);
    expect(linhas).toHaveLength(2);
    expect(linhas.map((l) => [l.de, l.para])).toEqual([
      ['a', 'b'],
      ['b', 'c'],
    ]);
    expect(linhas.map((l) => l.ordem)).toEqual([0, 1]);
    // membro sem posição na carta sai do desenho
    expect(linhasDasConstelacoes([{ ...grupo, slugs: ['a', 'zz'] }], posicoes)).toEqual([]);
  });
});

describe('foco do centro', () => {
  it('o corpo mais perto do centro em relação ao próprio raio, só se o centro cai nele', () => {
    const corpos = [
      { chave: 'longe', x: 800, y: 100, raio: 40 },
      { chave: 'grande', x: 440, y: 300, raio: 200 },
      { chave: 'pequeno', x: 505, y: 300, raio: 12 },
    ];
    expect(focoDoCentro(corpos, 1000, 600)).toBe('grande');
    expect(focoDoCentro([corpos[0]!], 1000, 600)).toBeNull();
    // corpo pequeno vale por um alcance mínimo
    expect(focoDoCentro([{ chave: 'p', x: 520, y: 300, raio: 6 }], 1000, 600)).toBe('p');
    expect(focoDoCentro([{ chave: 'p', x: 560, y: 300, raio: 6 }], 1000, 600)).toBeNull();
  });
});

describe('portais do Universo (empresa)', () => {
  const carta = montarCarta({
    deals: [negocio({ slug: 'k2con', stage: 'follow_up' }), negocio({ slug: 'novo', stage: 'inbound' })],
    clientes: [cliente('k2con', { projects: [{ slug: 'k2con', name: 'K2CON', status: 'active' }] }), cliente('fensor', { projects: [{ slug: 'fensor', name: 'FENSOR', status: 'active' }] }), cliente('semprojeto')],
    atividades: new Map(),
    whatsapp: null,
    formato: 'paisagem',
    agora: AGORA,
  });
  it('só empresas ativas com projeto na galáxia', () => {
    const empresas = [
      { slug: 'k2con', nome: 'K2CON', status: 'active', projetos: [{ slug: 'k2con', nome: 'K2CON' }] },
      { slug: 'fensor', nome: 'FENSOR', status: 'active', projetos: [{ slug: 'fensor-app', nome: 'FENSOR App' }] },
      { slug: 'semprojeto', nome: 'Sem', status: 'active', projetos: [] },
      { slug: 'prospect', nome: 'P', status: 'prospect', projetos: [{ slug: 'p', nome: 'P' }] },
    ];
    const lista = empresasComPortal(empresas, new Set(['k2con', 'fensor-app', 'p']));
    expect(lista).toEqual([
      { slug: 'k2con', nome: 'K2CON', projeto: 'k2con' },
      { slug: 'fensor', nome: 'FENSOR', projeto: 'fensor-app' },
    ]);
  });
  it('o corpo do portal é a nave do negócio (interior), senão o planeta da carteira; empresa desconhecida não tem', () => {
    const k2 = corpoDoPortalDaEmpresa(carta, 'k2con')!;
    expect(k2.tipo).toBe('nave-aberta');
    expect(k2.raio).toBeGreaterThan(80);
    expect(corpoDoPortalDaEmpresa(carta, 'fensor')!.tipo).toBe('planeta');
    expect(corpoDoPortalDaEmpresa(carta, 'nao-existe')).toBeNull();
    expect(corposDasEmpresas(carta).get('k2con')!.tipo).toBe('nave-aberta');
  });
});

describe('montarMundoDaCarta', () => {
  it('junta docas, partes, equipe, fluxos e constelações do mesmo dado; sem dado, tudo vazio', () => {
    const deals = [negocio({ slug: 'a', stage: 'proposal', stage_changed_at: dias(0.5) }), negocio({ slug: 'b', stage: 'contacted' })];
    const clientes = [cliente('a', { segment: 'Varejo' }), cliente('b', { segment: 'Varejo' })];
    const atividades = new Map<string, readonly Atividade[]>([['a', [atividade({ created_by: 'panel_agent', created_at: dias(0.01) })]]]);
    const carta = montarCarta({ deals, clientes, atividades, whatsapp: null, formato: 'paisagem', agora: AGORA });
    const mundo = montarMundoDaCarta({ carta, deals, clientes, atividades, versoes: new Map([[deals[0]!.id, [versao({ status: 'generating' })]]]), whatsapp: null, pedidos: [], agora: AGORA });
    expect(mundo.docas.find((d) => d.chave === 'portal:proposal')!.aberta).toBe(true);
    expect(mundo.partes.get(deals[0]!.id)!.map((p) => p.tipo)).toContain('proposta');
    expect(mundo.partes.get(deals[1]!.id)).toEqual([]);
    expect(mundo.equipe.get('a')!.map((m) => m.papel)).toEqual(['vega']);
    expect(mundo.equipe.has('b')).toBe(false);
    expect(mundo.fluxos.map((f) => f.tipo)).toEqual(['proposta-vai']);
    expect(mundo.constelacoes).toHaveLength(1);
    expect(mundo.linhas).toHaveLength(1);
    expect(mundo.constelacoesPorEmpresa.get('a')![0]!.tipo).toBe('segmento');
    const vazio = montarMundoDaCarta({ carta: montarCarta({ deals: [], clientes: [], atividades: new Map(), whatsapp: null, formato: 'paisagem', agora: AGORA }), deals: [], clientes: [], atividades: new Map(), versoes: new Map(), whatsapp: null, pedidos: [], agora: AGORA });
    expect(vazio.constelacoes).toEqual([]);
    expect(vazio.linhas).toEqual([]);
    expect(vazio.fluxos).toEqual([]);
  });
});
