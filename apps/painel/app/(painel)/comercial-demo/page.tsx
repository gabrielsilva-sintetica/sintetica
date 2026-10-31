'use client';

// APENAS PARA CONFERIR NA TELA EM DESENVOLVIMENTO (não vai para o Git): a carta comercial com dados de exemplo.
import React, { useMemo, useState } from 'react';
import { notFound } from 'next/navigation';
import { CartaComercial } from '../../../features/clientes/comercial/CartaComercial';
import { metricasDoComercial, montarCarta } from '../../../features/clientes/comercial/carta';
import { montarMundoDaCarta } from '../../../features/clientes/comercial/mundo';
import { interacoesRecentes, transmissaoDasInteracoes, type Interacao } from '../../../features/clientes/comercial/radio-comercial';
import type { Atividade, Cliente, NegocioDoCrm } from '../../../features/clientes/types';

const AGORA = Date.now();
const dias = (n: number) => new Date(AGORA - n * 86_400_000).toISOString();

function cliente(slug: string, nome: string, extra: Partial<Cliente> = {}): Cliente {
  return {
    id: slug, slug, name: nome, status: 'active', segment: null, website: null, summary: null, drive_folder_id: null, repos: [], tags: [], contacts: [], vega_synced_at: null, drive_synced_at: null,
    created_at: dias(30), updated_at: dias(3), projects: [], tasks: { total: 0, done: 0, running: 0, review: 0, blocked: 0, open: 0, progress: 0, last_update: null }, open_tasks: 0, last_activity: null, deal: null,
    legal_name: null, cnpj: null, cnpj_duvida: null, city: null, region: null, size: { employees: null, units: null, revenue: null }, competitors: [], tools: [], sources: [], researched_at: null, ...extra,
  };
}
function negocio(slug: string, nome: string, p: Partial<NegocioDoCrm>): NegocioDoCrm {
  return {
    id: `d-${slug}`, title: `Agente comercial ${nome}`, stage: 'inbound', outcome: 'open', temperature: 'warm', priority: 3, ticket_cents: null, ticket_kind: 'monthly', next_step: null, next_step_at: null, offer_md: null, pains_md: null,
    owner: null, source: null, position: 0, stage_changed_at: dias(20), closed_at: null, created_at: dias(40), updated_at: dias(1), open_tasks: 0, next_task: null, decision_maker: null, last_activity_at: null, overdue_tasks: 0,
    ...p, client: { id: slug, slug, name: nome, status: 'active', segment: null, summary: null, website: null, drive_folder_id: null, vega_synced_at: null, city: null, region: null, tools: [] },
  } as unknown as NegocioDoCrm;
}
function ativ(p: Partial<Atividade>): Atividade {
  return { id: Math.random().toString(36).slice(2), deal_id: null, key: null, kind: 'note', title: 'Nota', body_md: null, due_at: null, done_at: null, source_url: null, created_by: 'human', created_at: dias(1), ...p };
}

export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound();
  const [formato] = useState<'paisagem' | 'retrato'>(() => (typeof window !== 'undefined' && window.innerWidth <= 700 ? 'retrato' : 'paisagem'));
  const dados = useMemo(() => {
    const clientes = [
      cliente('k2con', 'K2CON', { segment: 'Construção', projects: [{ slug: 'k2con', name: 'K2CON', status: 'active' }], contacts: [{ name: 'Marcos', email: 'm@k2.com' }], tags: ['parceiro'] }),
      cliente('fensor', 'FENSOR', { segment: 'Indústria', projects: [{ slug: 'fensor', name: 'FENSOR', status: 'active' }], tags: ['parceiro'] }),
      cliente('aurea-custodia', 'Áurea Custódia', { segment: 'Finanças', projects: [{ slug: 'aurea-custodia', name: 'Áurea', status: 'active' }] }),
      cliente('iocus', 'IOCUS', { segment: 'Entretenimento', projects: [{ slug: 'iocus', name: 'IOCUS', status: 'active' }] }),
      cliente('via-permuta', 'Via Permuta', { segment: 'Finanças', projects: [{ slug: 'via-permuta', name: 'Via Permuta', status: 'active' }] }),
      cliente('real', 'Real Olímpico', { status: 'prospect', segment: 'Entretenimento', contacts: [{ name: 'Rita', email: 'r@real.com' }] }),
      cliente('meta', 'Meta Despachante', { status: 'prospect', segment: 'Serviços' }),
      cliente('aeon', 'AEON', { status: 'prospect', segment: 'Indústria' }),
      cliente('sjv', 'SJV', { status: 'prospect' }),
    ];
    const deals = [
      negocio('real', 'Real Olímpico', { stage: 'proposal', temperature: 'hot', ticket_cents: 300000, stage_changed_at: dias(0.4), next_step: 'Enviar contrato', next_step_at: dias(1), decision_maker: 'Rita (diretoria)' }),
      negocio('meta', 'Meta Despachante', { stage: 'contacted', temperature: 'warm', ticket_cents: 120000, stage_changed_at: dias(1.2), source: 'Indicação do Luiz' }),
      negocio('aeon', 'AEON', { stage: 'follow_up', temperature: 'cold', ticket_cents: 450000, stage_changed_at: dias(9), source: 'Indicação do Luiz' }),
      negocio('sjv', 'SJV', { stage: 'inbound', temperature: 'warm', stage_changed_at: dias(3) }),
      negocio('k2con', 'K2CON', { stage: 'closed', outcome: 'won', temperature: 'hot', ticket_cents: 600000, closed_at: dias(0.8), stage_changed_at: dias(0.8) }),
      negocio('fensor', 'FENSOR', { stage: 'closed', outcome: 'won', ticket_cents: 400000, closed_at: dias(20), stage_changed_at: dias(20) }),
    ];
    const atividades = new Map<string, Atividade[]>([
      ['real', [ativ({ kind: 'meeting', title: 'Kickoff', due_at: dias(-2), created_at: dias(3) }), ativ({ kind: 'proposal', title: 'Proposta v1', created_at: dias(5), created_by: 'panel_agent' }), ativ({ kind: 'note', title: 'Dono quer fechar rápido', created_at: dias(0.02), created_by: 'panel_agent' }), ativ({ kind: 'call', title: 'Ligação com Rita', created_at: dias(2), created_by: 'Bruno' })]],
      ['meta', [ativ({ kind: 'note', title: 'Respondeu no zap', created_at: dias(1), created_by: 'grok-bot-2' })]],
      ['k2con', [ativ({ kind: 'meeting', title: 'Assinatura', created_at: dias(1) }), ativ({ kind: 'drive', title: 'Pasta do cliente', created_at: dias(0.5), created_by: 'panel_agent' })]],
    ]);
    const versoes = new Map([
      ['d-real', [{ id: 'v1', version: 2, kind: 'facilitada', number: '2', status: 'generating', stage: null, director: 'Alfa', via: 'frota', title: null, summary: null, gdoc_url: null, docx_url: null, thread_id: null, error: null, created_at: dias(0.1), finished_at: null }]],
      ['d-k2con', [{ id: 'v2', version: 1, kind: 'contrato', number: '1', status: 'ready', stage: null, director: null, via: 'frota', title: null, summary: null, gdoc_url: null, docx_url: null, thread_id: null, error: null, created_at: dias(0.5), finished_at: dias(0.4) }]],
    ]) as never;
    const pedidos = [
      { id: 'e1', title: 'Reunião K2CON', status: 'transcrevendo', origin: 'cliente', context: { clients: ['real'], projects: [], demands: [] }, text_md: null, attachments: [], audio_count: 1, audio_ms: 1, director: null, thread_id: null, plan_thread_id: null, transcript_md: null, transcript_url: null, summary_md: null, steps: [], error: null, created_at: dias(0.1), updated_at: dias(0.01), clients: [{ slug: 'real', name: 'Real' }], projects: [], blocks: [{ id: 'b', kind: 'proposta', title: 'p', status: 'proposto' }, { id: 'b2', kind: 'crm', title: 'p', status: 'proposto' }], block_counts: { total: 2, proposto: 2, feito: 0, executando: 0 } },
    ] as never;
    const carta = montarCarta({ deals, clientes, atividades, whatsapp: null, formato, agora: AGORA });
    const mundo = montarMundoDaCarta({ carta, deals, clientes, atividades, versoes, whatsapp: null, pedidos, agora: AGORA });
    const metricas = metricasDoComercial(deals, atividades, null, AGORA);
    const nomes = new Map(clientes.map((c) => [c.slug, c.name]));
    const recentes = interacoesRecentes(atividades, [], nomes, 10);
    const porEmpresa = new Map<string, Interacao[]>();
    nomes.forEach((_, s) => porEmpresa.set(s, interacoesRecentes(atividades, [], nomes, 6, s)));
    return { carta, mundo, metricas, porEmpresa, canal: transmissaoDasInteracoes('comercial', recentes) };
  }, [formato]);

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#030305' }}>
      <CartaComercial embutida carta={dados.carta} etapas={dados.metricas.etapas} mundo={dados.mundo} interacoes={dados.porEmpresa} canalGeral={dados.canal} empresasComPortal={new Set(['k2con'])} aoViajarPara={() => undefined} />
    </div>
  );
}
