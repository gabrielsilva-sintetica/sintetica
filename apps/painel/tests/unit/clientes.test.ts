// Seção Clientes: mapeadores (formato das funções SQL -> telas), formatação de ticket e regras puras da Carteira,
// do Cliente e da esteira do CRM.
import { describe, expect, it } from 'vitest';
import {
  formatarTicket,
  lerTicket,
  mapearCliente,
  mapearClienteDetalhe,
  mapearCrm,
  mapearRotinas,
  tempoRelativo,
  textoDaCadencia,
  valorDoNegocio,
} from '../../features/clientes/api';
import { filtrarCarteira } from '../../features/clientes/Carteira';
import { agruparTarefas } from '../../features/clientes/ClienteDetalhe';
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
