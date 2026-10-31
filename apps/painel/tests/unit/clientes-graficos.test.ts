import { describe, expect, it } from 'vitest';
import {
  calcularFunil,
  calcularDistribuicaoTemperatura,
  calcularProgresso,
  calcularTarefasPorDia,
  calcularRitmoVega,
} from '../../features/clientes/graficos';
import type { NegocioDoCrm, TarefaDoCliente, Atividade } from '../../features/clientes/types';

describe('Gráficos de Clientes — funções puras', () => {
  describe('calcularFunil', () => {
    it('calcula quantidades, valores e conversões para as 5 etapas da esteira', () => {
      const deals: NegocioDoCrm[] = [
        {
          id: 'd1',
          slug: 'neg-1',
          title: 'Lead 1',
          stage: 'inbound',
          outcome: 'open',
          temperature: 'hot',
          priority: 1,
          ticket_cents: 100000, // 1.000 R$
          ticket_kind: 'one_off',
          next_step: null,
          next_step_at: null,
          ticket_ref_min_cents: null,
          ticket_ref_max_cents: null,
          decision_maker: null,
          offer_md: null,
          pains_md: null,
          owner: null,
          source: null,
          position: 0,
          stage_changed_at: '2026-10-28T00:00:00Z',
          closed_at: null,
          created_at: '2026-10-28T00:00:00Z',
          updated_at: '2026-10-28T00:00:00Z',
          client: {
            id: 'c1',
            slug: 'cli-1',
            name: 'Cliente 1',
            status: 'prospect',
            segment: null,
            summary: null,
            website: null,
            drive_folder_id: null,
            vega_synced_at: null,
            city: null,
            region: null,
            tools: [],
          },
          open_tasks: 0,
          next_task: null,
          last_activity_at: null,
          overdue_tasks: 0,
        },
        {
          id: 'd2',
          slug: 'neg-2',
          title: 'Lead 2',
          stage: 'contacted',
          outcome: 'open',
          temperature: 'warm',
          priority: 2,
          ticket_cents: 50000, // 500 R$/mês = 6.000 R$ anual
          ticket_kind: 'monthly',
          next_step: null,
          next_step_at: null,
          ticket_ref_min_cents: null,
          ticket_ref_max_cents: null,
          decision_maker: null,
          offer_md: null,
          pains_md: null,
          owner: null,
          source: null,
          position: 0,
          stage_changed_at: '2026-10-28T00:00:00Z',
          closed_at: null,
          created_at: '2026-10-28T00:00:00Z',
          updated_at: '2026-10-28T00:00:00Z',
          client: {
            id: 'c2',
            slug: 'cli-2',
            name: 'Cliente 2',
            status: 'prospect',
            segment: null,
            summary: null,
            website: null,
            drive_folder_id: null,
            vega_synced_at: null,
            city: null,
            region: null,
            tools: [],
          },
          open_tasks: 0,
          next_task: null,
          last_activity_at: null,
          overdue_tasks: 0,
        },
        {
          id: 'd3',
          slug: 'neg-3',
          title: 'Lead 3',
          stage: 'proposal',
          outcome: 'open',
          temperature: 'hot',
          priority: 1,
          ticket_cents: 200000,
          ticket_kind: 'one_off',
          next_step: null,
          next_step_at: null,
          ticket_ref_min_cents: null,
          ticket_ref_max_cents: null,
          decision_maker: null,
          offer_md: null,
          pains_md: null,
          owner: null,
          source: null,
          position: 0,
          stage_changed_at: '2026-10-28T00:00:00Z',
          closed_at: null,
          created_at: '2026-10-28T00:00:00Z',
          updated_at: '2026-10-28T00:00:00Z',
          client: {
            id: 'c3',
            slug: 'cli-3',
            name: 'Cliente 3',
            status: 'prospect',
            segment: null,
            summary: null,
            website: null,
            drive_folder_id: null,
            vega_synced_at: null,
            city: null,
            region: null,
            tools: [],
          },
          open_tasks: 0,
          next_task: null,
          last_activity_at: null,
          overdue_tasks: 0,
        },
      ];

      const funil = calcularFunil(deals);
      expect(funil).toHaveLength(5);
      expect(funil[0].id).toBe('inbound');
      expect(funil[0].quantidade).toBe(1);
      expect(funil[0].valorTotal).toBe(100000);

      expect(funil[1].id).toBe('contacted');
      expect(funil[1].quantidade).toBe(1);
      expect(funil[1].valorTotal).toBe(600000); // 50.000 * 12

      expect(funil[2].id).toBe('follow_up');
      expect(funil[2].quantidade).toBe(0);

      expect(funil[3].id).toBe('proposal');
      expect(funil[3].quantidade).toBe(1);
      expect(funil[3].valorTotal).toBe(200000);

      expect(funil[4].id).toBe('closed');
      expect(funil[4].quantidade).toBe(0);
    });

    it('conversão conta quem chegou até a etapa ou além e nunca passa de 100% (caso do ar em 2026-10-28)', () => {
      const base = calcularFunil([])[0];
      expect(base.taxaConversao).toBe(0);
      const um = (stage: NegocioDoCrm['stage'], outcome: NegocioDoCrm['outcome'] = 'open') =>
        ({ stage, outcome, ticket_cents: null, ticket_kind: 'one_off' }) as NegocioDoCrm;
      const deals = [
        um('inbound'), um('inbound'),
        um('contacted'), um('contacted'), um('contacted'),
        um('follow_up'), um('follow_up'),
        um('proposal'),
        um('closed', 'won'), um('closed', 'lost'),
      ];
      const taxas = calcularFunil(deals).map((e) => e.taxaConversao);
      // chegaram: 9 (perdido não conta em Fechado, mas passou pelas anteriores) → 10, 8, 5, 3, 1
      expect(taxas).toEqual([100, 80, 63, 60, 33]);
      expect(Math.max(...taxas)).toBeLessThanOrEqual(100);
    });
  });

  describe('calcularDistribuicaoTemperatura', () => {
    it('separa negócios abertos por temperatura e calcula porcentagens', () => {
      const deals: NegocioDoCrm[] = [
        {
          id: 'd1',
          slug: 'neg-1',
          title: 'Lead 1',
          stage: 'inbound',
          outcome: 'open',
          temperature: 'hot',
          priority: 1,
          ticket_cents: 100000,
          ticket_kind: 'one_off',
          next_step: null,
          next_step_at: null,
          ticket_ref_min_cents: null,
          ticket_ref_max_cents: null,
          decision_maker: null,
          offer_md: null,
          pains_md: null,
          owner: null,
          source: null,
          position: 0,
          stage_changed_at: '2026-10-28T00:00:00Z',
          closed_at: null,
          created_at: '2026-10-28T00:00:00Z',
          updated_at: '2026-10-28T00:00:00Z',
          client: {
            id: 'c1',
            slug: 'cli-1',
            name: 'Cliente 1',
            status: 'prospect',
            segment: null,
            summary: null,
            website: null,
            drive_folder_id: null,
            vega_synced_at: null,
            city: null,
            region: null,
            tools: [],
          },
          open_tasks: 0,
          next_task: null,
          last_activity_at: null,
          overdue_tasks: 0,
        },
        {
          id: 'd2',
          slug: 'neg-2',
          title: 'Lead 2',
          stage: 'contacted',
          outcome: 'open',
          temperature: 'warm',
          priority: 2,
          ticket_cents: 200000,
          ticket_kind: 'one_off',
          next_step: null,
          next_step_at: null,
          ticket_ref_min_cents: null,
          ticket_ref_max_cents: null,
          decision_maker: null,
          offer_md: null,
          pains_md: null,
          owner: null,
          source: null,
          position: 0,
          stage_changed_at: '2026-10-28T00:00:00Z',
          closed_at: null,
          created_at: '2026-10-28T00:00:00Z',
          updated_at: '2026-10-28T00:00:00Z',
          client: {
            id: 'c2',
            slug: 'cli-2',
            name: 'Cliente 2',
            status: 'prospect',
            segment: null,
            summary: null,
            website: null,
            drive_folder_id: null,
            vega_synced_at: null,
            city: null,
            region: null,
            tools: [],
          },
          open_tasks: 0,
          next_task: null,
          last_activity_at: null,
          overdue_tasks: 0,
        },
        {
          id: 'd3',
          slug: 'neg-3',
          title: 'Lead 3 (fechado/ignorado)',
          stage: 'closed',
          outcome: 'won', // não conta nos abertos
          temperature: 'hot',
          priority: 1,
          ticket_cents: 500000,
          ticket_kind: 'one_off',
          next_step: null,
          next_step_at: null,
          ticket_ref_min_cents: null,
          ticket_ref_max_cents: null,
          decision_maker: null,
          offer_md: null,
          pains_md: null,
          owner: null,
          source: null,
          position: 0,
          stage_changed_at: '2026-10-28T00:00:00Z',
          closed_at: null,
          created_at: '2026-10-28T00:00:00Z',
          updated_at: '2026-10-28T00:00:00Z',
          client: {
            id: 'c3',
            slug: 'cli-3',
            name: 'Cliente 3',
            status: 'prospect',
            segment: null,
            summary: null,
            website: null,
            drive_folder_id: null,
            vega_synced_at: null,
            city: null,
            region: null,
            tools: [],
          },
          open_tasks: 0,
          next_task: null,
          last_activity_at: null,
          overdue_tasks: 0,
        },
      ];

      const res = calcularDistribuicaoTemperatura(deals);
      expect(res.totalCount).toBe(2);
      expect(res.hot.count).toBe(1);
      expect(res.hot.pct).toBe(50);
      expect(res.warm.count).toBe(1);
      expect(res.warm.pct).toBe(50);
      expect(res.cold.count).toBe(0);
      expect(res.cold.pct).toBe(0);
    });
  });

  describe('calcularProgresso', () => {
    it('calcula a circunferência e o offset para o anel de progresso', () => {
      const p1 = calcularProgresso(5, 10, 20);
      expect(p1.pct).toBe(50);
      expect(p1.concluidas).toBe(5);
      expect(p1.total).toBe(10);
      expect(p1.circumference).toBeCloseTo(2 * Math.PI * 20, 2);
      expect(p1.strokeDashoffset).toBeCloseTo(p1.circumference * 0.5, 2);

      const p2 = calcularProgresso(0, 0);
      expect(p2.pct).toBe(0);
      expect(p2.strokeDashoffset).toBe(p2.circumference);

      const p3 = calcularProgresso(10, 10);
      expect(p3.pct).toBe(100);
      expect(p3.strokeDashoffset).toBe(0);
    });
  });

  describe('calcularTarefasPorDia', () => {
    it('agrupa tarefas com completed_at pelos últimos dias e gera caminhos SVG', () => {
      const hoje = new Date('2026-10-28T12:00:00Z');
      const tarefas: TarefaDoCliente[] = [
        {
          id: 't1',
          title: 'Tarefa 1',
          status: 'done',
          priority: 1,
          progress: 100,
          project: 'proj',
          assignee: 'Vega',
          branch: null,
          description_md: null,
          updated_at: '2026-10-28T10:00:00Z',
          completed_at: '2026-10-28T10:00:00Z',
        },
        {
          id: 't2',
          title: 'Tarefa 2',
          status: 'done',
          priority: 1,
          progress: 100,
          project: 'proj',
          assignee: 'Vega',
          branch: null,
          description_md: null,
          updated_at: '2026-10-28T11:00:00Z',
          completed_at: '2026-10-28T11:00:00Z',
        },
        {
          id: 't3',
          title: 'Tarefa 3',
          status: 'done',
          priority: 2,
          progress: 100,
          project: 'proj',
          assignee: 'Vega',
          branch: null,
          description_md: null,
          updated_at: '2026-10-27T10:00:00Z',
          completed_at: '2026-10-27T10:00:00Z',
        },
        {
          id: 't4',
          title: 'Tarefa em aberto (não conta)',
          status: 'running',
          priority: 1,
          progress: 40,
          project: 'proj',
          assignee: 'Vega',
          branch: null,
          description_md: null,
          updated_at: '2026-10-28T10:00:00Z',
          completed_at: null,
        },
      ];

      const serie = calcularTarefasPorDia(tarefas, 7, hoje);
      expect(serie.pontos).toHaveLength(7);
      expect(serie.totalPeriodo).toBe(3);
      expect(serie.pontos[6].data).toBe('2026-10-28');
      expect(serie.pontos[6].concluidas).toBe(2);
      expect(serie.pontos[5].data).toBe('2026-10-27');
      expect(serie.pontos[5].concluidas).toBe(1);
      expect(serie.svgLinha).toContain('M ');
      expect(serie.svgArea).toContain('Z');
    });
  });

  describe('calcularRitmoVega', () => {
    it('separa atividades do Vega das atividades de equipe e calcula taxa de autonomia', () => {
      const hoje = new Date('2026-10-28T12:00:00Z');
      const atividades: Atividade[] = [
        {
          id: 'a1',
          deal_id: null,
          key: null,
          kind: 'vega',
          title: 'Vega leu o Drive',
          body_md: null,
          due_at: null,
          done_at: null,
          source_url: null,
          created_by: 'panel_agent',
          created_at: '2026-10-28T09:00:00Z',
        },
        {
          id: 'a2',
          deal_id: null,
          key: null,
          kind: 'note',
          title: 'Reunião comercial',
          body_md: null,
          due_at: null,
          done_at: null,
          source_url: null,
          created_by: 'gabriel',
          created_at: '2026-10-28T10:00:00Z',
        },
        {
          id: 'a3',
          deal_id: null,
          key: null,
          kind: 'task',
          title: 'Sincronização Vega',
          body_md: null,
          due_at: null,
          done_at: null,
          source_url: null,
          created_by: 'panel_agent',
          created_at: '2026-10-27T08:00:00Z',
        },
      ];

      const ritmo = calcularRitmoVega(atividades, 7, hoje);
      expect(ritmo.dias).toHaveLength(7);
      expect(ritmo.totalVega).toBe(2);
      expect(ritmo.totalEquipe).toBe(1);
      expect(ritmo.totalGeral).toBe(3);
      expect(ritmo.taxaAutonomia).toBe(67); // 2 de 3 = ~67%
    });
  });
});
