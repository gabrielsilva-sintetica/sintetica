// Seção Clientes: mapeadores (formato das funções SQL -> telas), formatação de ticket e regras puras da Carteira,
// do Cliente e da esteira do CRM.
import { describe, expect, it } from 'vitest';
import {
  ACOES_DO_VEGA,
  consultaComFiltros,
  lerFiltrosDoEndereco,
  diasDeAtraso,
  diasParado,
  formatarFaixa,
  formatarPotencial,
  formatarTicket,
  lerTicket,
  mapearCliente,
  mapearClienteDetalhe,
  mapearCrm,
  mapearReceita,
  mapearRotinas,
  opcoesDeFiltro,
  passaNoFiltro,
  potencialDoNegocio,
  radarDoCrm,
  tempoRelativo,
  textoDaCadencia,
  valorDoNegocio,
} from '../../features/clientes/api';
import { filtrarCarteira } from '../../features/clientes/Carteira';
import { agruparTarefas } from '../../features/clientes/ClienteDetalhe';
import { camposDaFicha, nomeDaFonte, rascunhoDaFicha } from '../../features/clientes/FichaDaEmpresa';
import { colunasDoCrm, moverLocal } from '../../features/clientes/Crm';
import { camposAlterados, rascunhoDe } from '../../features/clientes/NegocioSheet';
import type { NegocioDoCrm } from '../../features/clientes/types';

function negocio(id: string, stage: NegocioDoCrm['stage'], position: number, extra: Partial<NegocioDoCrm> = {}): NegocioDoCrm {
  const [d] = mapearCrm({
    deals: [{ id, slug: id, title: `Negócio ${id}`, stage, position, temperature: 'warm', ticket_cents: 100000, client: { slug: id, name: id.toUpperCase() } }],
  }).deals;
  return { ...d, ...extra };
}

describe('clientes: mapeadores', () => {
  it('cliente da lista: campo ausente vira vazio, nunca inventado; enum fora da lista cai no padrão', () => {
    const c = mapearCliente({ slug: 'iocus', status: 'qualquer', repos: ['iocusapp/iocus', 3], tasks: { total: '4', done: 2 } });
    expect(c).toMatchObject({ slug: 'iocus', name: 'iocus', status: 'prospect', summary: null, repos: ['iocusapp/iocus'], deal: null, last_activity: null });
    expect(c.tasks).toMatchObject({ total: 4, done: 2, running: 0, last_update: null });
  });

  it('detalhe traz tarefas, negócios, atividades e execuções', () => {
    const c = mapearClienteDetalhe({
      slug: 'k2con',
      name: 'K2CON',
      status: 'active',
      context_md: '## Contexto',
      deals: [{ id: 'd1', stage: 'proposal', outcome: 'open', ticket_cents: 1500000, ticket_kind: 'monthly' }],
      activities: [{ id: 'a1', kind: 'task', title: 'Ligar', created_by: 'panel_agent' }],
      task_list: [{ id: 't1', title: 'Painel', status: 'running', progress: 40, project: 'k2con' }],
      runs: [{ id: 'r1', tool: 'claude_code', state: 'running' }],
    });
    expect(c.context_md).toBe('## Contexto');
    expect(c.deals[0]).toMatchObject({ stage: 'proposal', ticket_kind: 'monthly', ticket_cents: 1500000 });
    expect(c.activities[0]).toMatchObject({ kind: 'task', created_by: 'panel_agent', done_at: null });
    expect(c.task_list[0]).toMatchObject({ status: 'running', progress: 40 });
    expect(c.runs).toHaveLength(1);
  });

  it('CRM e rotinas', () => {
    const { deals } = mapearCrm({ deals: [{ id: 'd', stage: 'nada', client: { name: 'Azzas' }, next_task: { id: 'x', title: 'Pesquisar Dito' } }] });
    expect(deals[0]).toMatchObject({ stage: 'inbound', temperature: 'cold', outcome: 'open', client: { name: 'Azzas' }, next_task: { title: 'Pesquisar Dito' } });
    const [r] = mapearRotinas({ items: [{ slug: 'crm-semanal', cadence: 'weekly', at_time: '08:00:00', weekday: 1, last_status: 'xx' }] });
    expect(r).toMatchObject({ at_time: '08:00', enabled: true, last_status: null });
    expect(textoDaCadencia(r)).toBe('Toda segunda às 08:00');
    expect(textoDaCadencia({ cadence: 'daily', at_time: '07:30', weekday: null })).toBe('Todo dia às 07:30');
  });
});

describe('clientes: ticket e tempo', () => {
  it('lerTicket aceita formatos brasileiros e devolve centavos', () => {
    expect(lerTicket('R$ 15.000')).toBe(1500000);
    expect(lerTicket('15000,50')).toBe(1500050);
    expect(lerTicket('1.234.567,8')).toBe(123456780);
    expect(lerTicket('2500')).toBe(250000);
    expect(lerTicket('')).toBeNull();
    expect(lerTicket('abc')).toBeNull();
  });

  it('formatarTicket e valorDoNegocio (mensal conta 12 meses)', () => {
    expect(formatarTicket(null)).toBe('sem ticket');
    expect(formatarTicket(1500000, 'monthly').replace(/\s/g, ' ')).toBe('R$ 15.000/mês');
    expect(valorDoNegocio({ ticket_cents: 100000, ticket_kind: 'monthly' })).toBe(1200000);
    expect(valorDoNegocio({ ticket_cents: 100000, ticket_kind: 'yearly' })).toBe(100000);
    expect(valorDoNegocio({ ticket_cents: null, ticket_kind: 'one_off' })).toBe(0);
  });

  it('tempoRelativo', () => {
    const agora = new Date('2026-10-28T12:00:00Z');
    expect(tempoRelativo(null, agora)).toBe('nunca');
    expect(tempoRelativo('2026-10-28T11:00:00Z', agora)).toBe('há 1 h');
    expect(tempoRelativo('2026-10-29T12:00:00Z', agora)).toBe('em 1 d');
  });
});

describe('clientes: Carteira e Cliente', () => {
  const lista = [
    mapearCliente({ slug: 'z', name: 'Zeta', status: 'paused' }),
    mapearCliente({ slug: 'a', name: 'Áurea', status: 'active', segment: 'custódia' }),
    mapearCliente({ slug: 'p', name: 'Prospect', status: 'prospect' }),
    mapearCliente({ slug: 'f', name: 'Ex', status: 'former' }),
  ];

  it('Carteira nunca mostra prospect; "atuais" = ativos e pausados, ativos primeiro', () => {
    expect(filtrarCarteira(lista, 'atuais', '').map((c) => c.slug)).toEqual(['a', 'z']);
    expect(filtrarCarteira(lista, 'former', '').map((c) => c.slug)).toEqual(['f']);
    expect(filtrarCarteira(lista, 'atuais', 'CUSTÓ').map((c) => c.slug)).toEqual(['a']);
  });

  it('tarefas agrupadas na ordem de leitura, grupos vazios somem', () => {
    const c = mapearClienteDetalhe({
      task_list: [
        { id: '1', status: 'done', priority: 3 },
        { id: '2', status: 'running', priority: 2 },
        { id: '3', status: 'backlog', priority: 1 },
      ],
    });
    expect(agruparTarefas(c.task_list).map((g) => g.nome)).toEqual(['Em execução', 'Na fila', 'Concluídas']);
  });
});

describe('clientes: esteira do CRM', () => {
  const deals = [negocio('a', 'inbound', 0), negocio('b', 'inbound', 1), negocio('c', 'proposal', 0, { temperature: 'hot' })];

  it('moverLocal tira da origem e entra na posição pedida, renumerando a coluna', () => {
    const r = moverLocal(deals, 'a', 'proposal', 0);
    const proposta = r.filter((d) => d.stage === 'proposal').sort((x, y) => x.position - y.position);
    expect(proposta.map((d) => d.id)).toEqual(['a', 'c']);
    expect(r.find((d) => d.id === 'b')?.stage).toBe('inbound');
  });

  it('entrar em Fechado sem resultado conta como ganho; sair reabre', () => {
    const fechado = moverLocal(deals, 'b', 'closed', 0);
    expect(fechado.find((d) => d.id === 'b')).toMatchObject({ stage: 'closed', outcome: 'won' });
    expect(moverLocal(fechado, 'b', 'follow_up', 0).find((d) => d.id === 'b')?.outcome).toBe('open');
  });

  it('colunasDoCrm: 5 etapas, filtro por temperatura e busca, soma em 12 meses', () => {
    const cols = colunasDoCrm(deals, 'todas', '');
    expect(cols.map((c) => c.id)).toEqual(['inbound', 'contacted', 'follow_up', 'proposal', 'closed']);
    expect(cols[0].itens.map((d) => d.id)).toEqual(['a', 'b']);
    expect(cols[0].soma).toBe(200000);
    expect(colunasDoCrm(deals, 'hot', '')[0].itens).toHaveLength(0);
    expect(colunasDoCrm(deals, 'todas', 'C')[3].itens.map((d) => d.id)).toEqual(['c']);
  });

  it('gaveta grava só o que mudou', () => {
    const n = deals[0];
    const r = { ...rascunhoDe(n), temperature: 'hot' as const, ticket: '20.000', next_step: 'Ligar' };
    expect(camposAlterados(n, rascunhoDe(n))).toEqual({});
    expect(camposAlterados(n, r)).toEqual({ temperature: 'hot', ticket_cents: 2000000, next_step: 'Ligar' });
  });
});

describe('clientes: cadastro, ticket de referência e filtros (C2h)', () => {
  const cad = mapearCliente({
    slug: 'faenol',
    legal_name: 'Fundação',
    cnpj: '64.269.898/0001-80 ou 12.924.456/0001-27',
    metadata: { cnpj_duvida: 'Doc e cadastro público divergem' },
    city: 'Nova Lima',
    size: { employees: { value: 'cerca de 40', source: 'https://x.gov.br' }, units: { value: '' }, revenue: 'lixo' },
    competitors: [{ name: 'Rival', url: 'https://rival.com' }, { url: 'https://so-link.com' }, {}],
    tools: ['Dito', 3],
    sources: [{ label: 'Site', url: 'https://faenol.org' }, { label: 'sem link' }],
  });

  it('mapeia o cadastro sem inventar: porte vazio some, lista sem link ou nome some, a dúvida vem do metadata', () => {
    expect(cad).toMatchObject({ legal_name: 'Fundação', city: 'Nova Lima', region: null, cnpj_duvida: 'Doc e cadastro público divergem' });
    expect(cad.size).toEqual({ employees: { value: 'cerca de 40', source: 'https://x.gov.br' }, units: null, revenue: null });
    expect(cad.competitors).toEqual([
      { name: 'Rival', url: 'https://rival.com' },
      { name: 'https://so-link.com', url: 'https://so-link.com' },
    ]);
    expect(cad.tools).toEqual(['Dito']);
    expect(cad.sources).toEqual([{ label: 'Site', url: 'https://faenol.org' }]);
    expect(mapearCliente({ slug: 'x' }).size).toEqual({ employees: null, units: null, revenue: null });
  });

  it('faixa de referência, potencial em 12 meses e atraso do próximo passo', () => {
    expect(formatarFaixa(null, null)).toBeNull();
    expect(formatarFaixa(450000, 200000, 'monthly')).toMatch(/2\.000 a R\$\s?4\.500\/mês/);
    expect(formatarFaixa(200000, null)).toMatch(/2\.000$/);
    expect(potencialDoNegocio({ ticket_ref_min_cents: 200000, ticket_ref_max_cents: 400000, ticket_kind: 'monthly' })).toEqual({ min: 2400000, max: 4800000 });
    expect(potencialDoNegocio({ ticket_ref_min_cents: null, ticket_ref_max_cents: 300000, ticket_kind: 'one_off' })).toEqual({ min: 300000, max: 300000 });
    expect(formatarPotencial({ min: 3600000, max: 7200000 })).toBe('R$ 36–72 mil');
    expect(formatarPotencial({ min: 90000000, max: 120000000 })).toBe('R$ 900 mil a R$ 1,2 mi');
    const agora = new Date('2026-11-05T15:00:00-03:00');
    expect(diasDeAtraso({ next_step_at: '2026-11-03T10:00:00-03:00', outcome: 'open' }, agora)).toBe(2);
    expect(diasDeAtraso({ next_step_at: '2026-11-05T09:00:00-03:00', outcome: 'open' }, agora)).toBe(0);
    expect(diasDeAtraso({ next_step_at: '2026-11-03T10:00:00-03:00', outcome: 'won' }, agora)).toBeNull();
    expect(diasDeAtraso({ next_step_at: null, outcome: 'open' }, agora)).toBeNull();
  });

  it('opções de filtro contam cidade e ferramenta sem diferenciar maiúsculas; o filtro passa ou não', () => {
    const itens = [
      { city: 'Nova Lima', tools: ['Dito', 'RD Station'] },
      { city: 'nova lima', tools: ['dito'] },
      { city: 'Belo Horizonte', tools: [] },
      { city: null, tools: ['Omnibees'] },
    ];
    const o = opcoesDeFiltro(itens);
    expect(o.cidades).toEqual([
      { nome: 'Nova Lima', n: 2 },
      { nome: 'Belo Horizonte', n: 1 },
    ]);
    expect(o.ferramentas[0]).toEqual({ nome: 'Dito', n: 2 });
    expect(passaNoFiltro(itens[1], 'NOVA LIMA', 'Dito')).toBe(true);
    expect(passaNoFiltro(itens[2], '', 'Dito')).toBe(false);
    expect(passaNoFiltro(itens[3], '', '')).toBe(true);
  });

  it('filtros de cidade e ferramenta vivem no endereço: lê, grava e mantém os outros parâmetros', () => {
    expect(lerFiltrosDoEndereco('city=Nova%20Lima&tool=Dito')).toEqual({ cidade: 'Nova Lima', ferramenta: 'Dito' });
    expect(lerFiltrosDoEndereco('')).toEqual({ cidade: '', ferramenta: '' });
    expect(lerFiltrosDoEndereco(new URLSearchParams('tool=Dito'))).toEqual({ cidade: '', ferramenta: 'Dito' });
    expect(consultaComFiltros('x=1', 'Nova Lima', 'Dito')).toBe('x=1&city=Nova+Lima&tool=Dito');
    expect(consultaComFiltros('city=A&tool=B&x=1', '', 'B')).toBe('tool=B&x=1');
    expect(consultaComFiltros('city=A', '', '')).toBe('');
  });

  it('Carteira e CRM filtram por cidade e ferramenta; a coluna soma o potencial estimado ao lado do combinado', () => {
    const ativo = { ...cad, status: 'active' as const };
    expect(filtrarCarteira([ativo], 'atuais', '', 'nova lima', 'DITO')).toHaveLength(1);
    expect(filtrarCarteira([ativo], 'atuais', '', 'Belo Horizonte')).toHaveLength(0);
    expect(filtrarCarteira([ativo], 'atuais', 'fundação')).toHaveLength(1);
    const comRef = negocio('r', 'inbound', 0, {
      ticket_cents: null,
      ticket_kind: 'monthly',
      ticket_ref_min_cents: 200000,
      ticket_ref_max_cents: 400000,
      client: { ...negocio('r', 'inbound', 0).client, city: 'Nova Lima', tools: ['Dito'] },
    });
    const cols = colunasDoCrm([comRef, negocio('s', 'inbound', 1)], 'todas', '');
    expect(cols[0].soma).toBe(100000);
    expect(cols[0].potencial).toEqual({ min: 2400000, max: 4800000 });
    expect(colunasDoCrm([comRef, negocio('s', 'inbound', 1)], 'todas', '', 'Nova Lima')[0].itens.map((d) => d.id)).toEqual(['r']);
    expect(colunasDoCrm([comRef, negocio('s', 'inbound', 1)], 'todas', '', '', 'dito')[0].itens.map((d) => d.id)).toEqual(['r']);
  });

  it('gaveta grava ticket de referência e quem decide; a ficha grava só o que mudou', () => {
    const n = negocio('g', 'proposal', 0);
    expect(camposAlterados(n, { ...rascunhoDe(n), ref_min: '2.000', ref_max: '4.500', decision_maker: 'Luciana (diretora)' })).toEqual({
      ticket_ref_min_cents: 200000,
      ticket_ref_max_cents: 450000,
      decision_maker: 'Luciana (diretora)',
    });
    const r = rascunhoDaFicha(cad);
    expect(camposDaFicha(cad, r)).toEqual({});
    expect(
      camposDaFicha(cad, {
        ...r,
        city: '  Belo Horizonte ',
        cnpj_duvida: '',
        tools: 'Dito, Omnibees',
        size: { ...r.size, units: { value: '2 sedes', source: '' } },
        sources: [...r.sources, { label: '', url: 'https://nova.com' }, { label: 'vazia', url: ' ' }],
      }),
    ).toEqual({
      city: 'Belo Horizonte',
      metadata: { cnpj_duvida: null },
      tools: ['Dito', 'Omnibees'],
      size: { employees: { value: 'cerca de 40', source: 'https://x.gov.br' }, units: { value: '2 sedes' } },
      sources: [{ label: 'Site', url: 'https://faenol.org' }, { url: 'https://nova.com' }],
    });
    expect(nomeDaFonte({ label: null, url: 'https://www.faenol.org/sobre' })).toBe('faenol.org');
  });
});

describe('clientes: radar do CRM e ações do Vega (C2i)', () => {
  const agora = new Date('2026-11-10T15:00:00-03:00');
  const base = (id: string, extra: Partial<NegocioDoCrm>) => negocio(id, 'contacted', 0, { stage_changed_at: '2026-11-09T12:00:00Z', ...extra });

  it('dias parado contam da última atividade; sem atividade, da troca de etapa', () => {
    expect(diasParado({ last_activity_at: '2026-10-20T15:00:00-03:00', stage_changed_at: '2026-11-09T00:00:00Z' }, agora)).toBe(21);
    expect(diasParado({ last_activity_at: null, stage_changed_at: '2026-11-08T15:00:00-03:00' }, agora)).toBe(2);
  });

  it('radar separa vencidos, parados, tarefas vencidas e sem quem decide; fechado não entra', () => {
    const deals = [
      base('vencido', { next_step_at: '2026-11-05T12:00:00-03:00', last_activity_at: '2026-11-09T12:00:00Z', decision_maker: 'Luciana (diretora)' }),
      base('parado', { last_activity_at: '2026-10-01T12:00:00Z', decision_maker: 'a confirmar (gestão)' }),
      base('tarefa', { overdue_tasks: 2, last_activity_at: '2026-11-09T12:00:00Z', decision_maker: 'Tiago' }),
      base('ganho', { outcome: 'won', stage: 'closed', last_activity_at: '2026-01-01T12:00:00Z', decision_maker: null }),
    ];
    const r = radarDoCrm(deals, agora);
    expect(r.vencidos.map((d) => d.id)).toEqual(['vencido']);
    expect(r.parados.map((d) => d.id)).toEqual(['parado']);
    expect(r.tarefas.map((d) => d.id)).toEqual(['tarefa']);
    expect(r.sem_decisor.map((d) => d.id)).toEqual(['parado']);
  });

  it('mapeia o radar do list_crm e lista as seis ações na ordem da gaveta', () => {
    const [d] = mapearCrm({ deals: [{ id: 'x', last_activity_at: '2026-11-01T00:00:00Z', overdue_tasks: '3', client: { name: 'X' } }] }).deals;
    expect(d.last_activity_at).toBe('2026-11-01T00:00:00Z');
    expect(d.overdue_tasks).toBe(3);
    expect(mapearCrm({ deals: [{ id: 'y' }] }).deals[0].overdue_tasks).toBe(0);
    expect(ACOES_DO_VEGA.map((a) => a.id)).toEqual(['pesquisa', 'follow_up', 'reuniao', 'proposta', 'referencia', 'decisor']);
  });
});

describe('Receita Federal no cadastro', () => {
  it('lê o resumo guardado em metadata.receita sem inventar e some quando não há situação', () => {
    const r = mapearReceita(
      {
        situacao: 'ATIVA', situacao_desde: '2005-11-03', abertura: '1972-09-14', natureza_juridica: 'Sociedade Anônima Aberta',
        cnae: { codigo: 4643501, descricao: 'Comércio atacadista de calçados' }, capital_social: 2317182500,
        endereco: 'RUA X, 1', socios: [{ nome: 'Fulana', qualificacao: 'Presidente' }, { qualificacao: 'sem nome' }],
      },
      '2026-10-30T22:00:00Z',
    );
    expect(r).toMatchObject({ situacao: 'ATIVA', atividade: 'Comércio atacadista de calçados', capital_social: 2317182500, consultado_em: '2026-10-30T22:00:00Z' });
    expect(r?.socios).toEqual([{ nome: 'Fulana', qualificacao: 'Presidente' }]);
    expect(mapearReceita({}, null)).toBeNull();
    expect(mapearReceita('lixo', null)).toBeNull();
    expect(mapearCliente({ slug: 'x', metadata: { receita: { situacao: 'SUSPENSA' } } }).receita?.situacao).toBe('SUSPENSA');
  });
});

