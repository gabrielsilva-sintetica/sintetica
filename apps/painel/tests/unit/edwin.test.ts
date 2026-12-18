// Edwin: mapeadores, a viagem do pedido, os grupos de blocos, os links com contexto e o gravador.
import { describe, expect, it } from 'vitest';
import { NOME_DO_ESTADO, agruparBlocos, boletimDoEdwin, duracao, estadoEfetivo, fraseDoBoletim, linkDoEdwin, mapearPedido, paradaDoPedido } from '../../features/edwin/api';
import { anguloDoVU, lampadaDoDeck, raiosDaFita } from '../../features/edwin/EdwinDeck';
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

describe('Edwin: o deck do gravador e o boletim', () => {
  it('a agulha do VU vai de -52 a +52 graus e aguenta valor torto', () => {
    expect(anguloDoVU(0)).toBe(-52);
    expect(anguloDoVU(0.5)).toBe(0);
    expect(anguloDoVU(1)).toBe(52);
    expect(anguloDoVU(7)).toBe(52);
    expect(anguloDoVU(-3)).toBe(-52);
    expect(anguloDoVU(Number.NaN)).toBe(-52);
  });

  it('a fita passa do carretes da esquerda para o da direita conforme o tempo', () => {
    expect(raiosDaFita(0)).toEqual({ esquerda: 26, direita: 13 });
    expect(raiosDaFita(1)).toEqual({ esquerda: 13, direita: 26 });
    const meio = raiosDaFita(0.5);
    expect(meio.esquerda).toBe(meio.direita);
    expect(raiosDaFita(5)).toEqual(raiosDaFita(1));
  });

  it('a lâmpada do deck por estado do gravador', () => {
    expect(lampadaDoDeck('gravando')).toEqual({ cor: 'rec', texto: 'REC' });
    expect(lampadaDoDeck('pausado').cor).toBe('pausa');
    expect(lampadaDoDeck('fechando').texto).toBe('SUBINDO');
    expect(lampadaDoDeck('parado')).toEqual({ cor: 'espera', texto: 'PRONTO' });
  });

  it('o boletim soma só o que é real e a frase diz o que pede atenção', () => {
    const p = (status: string, proposto: number, feito: number, audio_ms = 0) =>
      ({ status, audio_ms, block_counts: { total: proposto + feito, proposto, feito, executando: 0 } }) as Parameters<typeof boletimDoEdwin>[0][number];
    const b = boletimDoEdwin([p('no_diretor', 0, 0, 60000), p('pronto', 3, 1, 1000), p('erro', 0, 0), p('pronto', 2, 4)]);
    expect(b).toEqual({ viagens: 4, andamento: 1, esperando: 5, feitos: 5, audioMs: 61000 });
    expect(fraseDoBoletim(b)).toBe('1 cápsula em viagem e 5 blocos esperando a sua escolha.');
    expect(fraseDoBoletim(boletimDoEdwin([p('planejando', 0, 0), p('transcrevendo', 0, 0)]))).toMatch(/^2 cápsulas em viagem: /);
    expect(fraseDoBoletim(boletimDoEdwin([p('pronto', 1, 0)]))).toBe('1 bloco esperando a sua escolha.');
    expect(fraseDoBoletim(boletimDoEdwin([p('pronto', 0, 2)]))).toMatch(/^Tudo em dia/);
    expect(fraseDoBoletim(boletimDoEdwin([]))).toMatch(/^Nenhuma captura/);
  });
});

describe('Edwin: o estado efetivo da viagem', () => {
  const passo = (step: string) => ({ at: '', step, note: null, by: 'bot' });
  it('o bot grava só etapas: com o pedido no Diretor, baixando, transcrevendo e revisando já são os Workers', () => {
    const base = [passo('criado'), passo('no_diretor'), passo('bot criado')];
    expect(estadoEfetivo({ status: 'no_diretor', steps: base })).toBe('no_diretor');
    for (const e of ['baixando', 'Transcrevendo', 'revisando o texto']) {
      const p = { status: 'no_diretor' as const, steps: [...base, passo(e)] };
      expect(estadoEfetivo(p)).toBe('transcrevendo');
      expect(paradaDoPedido(p)).toBe(2);
    }
    // outros estados não mudam
    expect(estadoEfetivo({ status: 'transcrito', steps: [passo('revisando')] })).toBe('transcrito');
    expect(estadoEfetivo({ status: 'pronto', steps: [passo('revisando')] })).toBe('pronto');
    expect(paradaDoPedido({ status: 'no_diretor', steps: base })).toBe(1);
  });
});


describe('Edwin: pedido cancelado', () => {
  it('cancelado não é cápsula em viagem, tem nome e fica na primeira parada', () => {
    const p = (status: string) => ({ status, audio_ms: 0, block_counts: { total: 0, proposto: 0, feito: 0, executando: 0 } }) as Parameters<typeof boletimDoEdwin>[0][number];
    expect(boletimDoEdwin([p('gravando'), p('cancelado')]).andamento).toBe(1);
    expect(mapearPedido({ id: 'p', status: 'cancelado' }).status).toBe('cancelado');
    expect(NOME_DO_ESTADO.cancelado).toBe('Cancelado');
    expect(paradaDoPedido({ status: 'cancelado', steps: [] })).toBe(0);
  });
});
