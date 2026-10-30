// Edwin: mapeadores, a viagem do pedido, os grupos de blocos, os links com contexto e o gravador.
import { describe, expect, it } from 'vitest';
import { agruparBlocos, duracao, linkDoEdwin, mapearPedido, paradaDoPedido } from '../../features/edwin/api';
import { contextoDaUrl, tituloAutomatico } from '../../features/edwin/EdwinPagina';
import { contextoDoFoco } from '../../features/edwin/EdwinFlutuante';
import { mimeDoGravador } from '../../features/edwin/gravador';

describe('Edwin: pedido e blocos', () => {
  it('mapeia o pedido sem inventar: estado e tipo desconhecidos caem no padrão, blocos na ordem', () => {
    const p = mapearPedido({
      id: 'p1',
      status: 'voando',
      context: { clients: ['faenol', 3], demands: [{ id: 'd1', title: 'Painel', project: 'faenol' }] },
      blocks: [
        { id: 'b2', position: 2, kind: 'crm', title: 'Atualizar negócio' },
        { id: 'b1', position: 1, kind: 'qualquer', title: 'Nota' },
      ],
      block_counts: { total: 2, feito: 1 },
      audio_ms: 125000,
    });
    expect(p.status).toBe('gravando');
    expect(p.context.clients).toEqual(['faenol']);
    expect(p.context.demands[0].title).toBe('Painel');
    expect(p.blocks.map((b) => b.id)).toEqual(['b1', 'b2']);
    expect(p.blocks[0].kind).toBe('nota');
    expect(p.block_counts).toEqual({ total: 2, proposto: 0, feito: 1, executando: 0 });
    expect(duracao(p.audio_ms)).toBe('2:05');
    expect(duracao(3_725_000)).toBe('1:02:05');
  });

  it('a viagem: cada estado na parada certa; erro fica onde parou', () => {
    const passo = (step: string) => ({ at: '', step, note: null, by: 'x' });
    expect(paradaDoPedido({ status: 'gravando', steps: [] })).toBe(0);
    expect(paradaDoPedido({ status: 'no_diretor', steps: [] })).toBe(1);
    expect(paradaDoPedido({ status: 'transcrevendo', steps: [] })).toBe(2);
    expect(paradaDoPedido({ status: 'planejando', steps: [] })).toBe(3);
    expect(paradaDoPedido({ status: 'pronto', steps: [] })).toBe(4);
    expect(paradaDoPedido({ status: 'erro', steps: [passo('criado'), passo('no_diretor'), passo('erro')] })).toBe(1);
  });

  it('blocos agrupados por tipo, na ordem da página, sem grupo vazio', () => {
    const b = (id: string, kind: string) => mapearPedido({ blocks: [{ id, kind, title: id }] }).blocks[0];
    const g = agruparBlocos([b('1', 'chat'), b('2', 'tarefa'), b('3', 'tarefa')]);
    expect(g.map((x) => x.id)).toEqual(['tarefa', 'chat']);
    expect(g[0].itens).toHaveLength(2);
    expect(g[1].quem).toBe('vega');
  });
});

describe('Edwin: contexto de onde o Gabriel clicou', () => {
  it('link e URL com cliente, projeto, negócio e gravar', () => {
    const l = linkDoEdwin({ origem: 'crm', cliente: 'faenol', negocio: 'd1', gravar: true });
    expect(l).toBe('/edwin?gravar=1&origem=crm&cliente=faenol&negocio=d1');
    const c = contextoDaUrl(new URLSearchParams(l.split('?')[1]));
    expect(c).toEqual({ origem: 'crm', gravar: true, contexto: { clients: ['faenol'], projects: [], demands: [], deal_id: 'd1' } });
    expect(contextoDaUrl(new URLSearchParams('origem=hackear')).origem).toBe('pagina');
    expect(linkDoEdwin({})).toBe('/edwin');
  });

  it('o flutuante lê o foco da tela e a rota', () => {
    const foco = { tipo: 'Negócio', titulo: 'FAENOL', dados: { cliente: 'faenol', negocio_id: 'd1' } };
    expect(contextoDoFoco(foco, '/clientes/crm')).toEqual({ origem: 'crm', cliente: 'faenol', projeto: undefined, negocio: 'd1' });
    expect(contextoDoFoco(null, '/chat').origem).toBe('chat');
    expect(contextoDoFoco(null, '/clientes/iocus').origem).toBe('cliente');
    expect(contextoDoFoco(null, '/').origem).toBe('flutuante');
  });

  it('título automático com o contexto e a hora; mídia do gravador por navegador', () => {
    const t = tituloAutomatico(['FAENOL', 'Painel', 'Outro'], new Date('2026-10-30T15:05:00-03:00'));
    expect(t).toMatch(/^FAENOL e Painel · 30\/10.*15:05$/);
    expect(tituloAutomatico([], new Date('2026-10-30T15:05:00-03:00'))).toMatch(/^Captura · /);
    expect(mimeDoGravador((m) => m.startsWith('audio/webm'))).toBe('audio/webm;codecs=opus');
    expect(mimeDoGravador((m) => m === 'audio/mp4')).toBe('audio/mp4');
    expect(mimeDoGravador(() => false)).toBe('');
  });
});
