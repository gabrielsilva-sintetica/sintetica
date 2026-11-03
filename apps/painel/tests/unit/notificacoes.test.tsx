// Seção Notificações: leitura da resposta, contagem de urgentes, a tela (urgente em destaque, passos, marcar como vista/resolvida,
// reabrir), a faixa global e o item no menu.
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { NAV_ITEMS } from '@painel/ui';
import { contarAbertas, mapearNotificacao } from '../../features/notificacoes/api';
import { FaixaDeNotificacoes } from '../../features/notificacoes/FaixaDeNotificacoes';
import { haQuanto, NotificacoesTela } from '../../features/notificacoes/NotificacoesTela';
import { instalarApiFalsa, lista } from './helpers/fake-api';

const URGENTE = {
  id: '11111111-1111-1111-1111-111111111111',
  urgencia: 'urgente',
  titulo: 'Faltam webhooks dos Grok Bots do grupo principal',
  corpo: 'Sem eles o ouvinte não acorda esses bots na hora.',
  origem: 'atlas',
  passos: ['Abra a rotina no Grok e ligue o webhook.', 'Rode a2a acesso gravar --rotulo webhook-ciclo-grok-task-giver'],
  estado: 'aberta',
  ocorrencias: 3,
  atualizada_em: '2026-11-05T06:00:00Z',
};
const INFO = { id: '22222222-2222-2222-2222-222222222222', urgencia: 'info', titulo: 'Grupo principal reativado', origem: 'atlas', passos: [], estado: 'vista', ocorrencias: 1 };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-11-05T09:00:00Z'));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('leitura e contagem', () => {
  it('mapeia o que a API devolve e tolera campo faltando', () => {
    const n = mapearNotificacao(URGENTE);
    expect(n).toMatchObject({ urgencia: 'urgente', estado: 'aberta', ocorrencias: 3 });
    expect(n.passos).toHaveLength(2);
    expect(mapearNotificacao({ id: 'x' })).toMatchObject({ urgencia: 'normal', estado: 'aberta', titulo: '(sem título)', passos: [], ocorrencias: 1 });
    expect(mapearNotificacao({ id: 'x', urgencia: 'grave', estado: 'sumida' })).toMatchObject({ urgencia: 'normal', estado: 'aberta' });
  });
  it('conta abertas e urgentes (resolvida não conta)', () => {
    const l = [URGENTE, INFO, { ...URGENTE, id: 'z', estado: 'resolvida' }].map(mapearNotificacao);
    expect(contarAbertas(l)).toEqual({ abertas: 2, urgentes: 1 });
  });
  it('"há quanto tempo" só com o relógio do navegador', () => {
    const agora = Date.parse('2026-11-05T09:00:00Z');
    expect(haQuanto('2026-11-05T06:00:00Z', null)).toBe('');
    expect(haQuanto('2026-11-05T06:00:00Z', agora)).toBe('há 3 h');
    expect(haQuanto('2026-11-05T08:58:00Z', agora)).toBe('há 2 min');
    expect(haQuanto('2026-11-03T09:00:00Z', agora)).toBe('há 2 d');
  });
  it('o item está no menu, na seção de operação, e nenhum item antigo mudou de número', () => {
    const i = NAV_ITEMS.findIndex((x) => x.id === 'notificacoes');
    expect(i).toBe(NAV_ITEMS.length - 1);
    expect(NAV_ITEMS[i]).toMatchObject({ href: '/notificacoes', section: 'operacao', iconName: 'bell' });
  });
});

describe('tela de notificações', () => {
  it('mostra a urgente em destaque com os passos, e marca como vista e como resolvida pela API', async () => {
    const api = instalarApiFalsa([lista(/^notificacoes\?estado=abertas/, [URGENTE, INFO]), { metodo: 'PATCH', caminho: /^notificacoes\//, resposta: {} }]);
    render(<NotificacoesTela />);
    const cartoes = await screen.findAllByTestId('notificacao');
    expect(cartoes).toHaveLength(2);
    const urgente = cartoes[0]!;
    expect(urgente.getAttribute('data-urgencia')).toBe('urgente');
    expect(within(urgente).getByText(/Urgente · precisa de você/)).toBeTruthy();
    expect(within(urgente).getByText(/repetida 3×/)).toBeTruthy();
    expect(within(urgente).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('tab', { name: /Abertas \(2, 1 urgente\)/ })).toBeTruthy();

    fireEvent.click(within(urgente).getByRole('button', { name: /Marcar como vista/ }));
    await waitFor(() => expect(api.chamadasPara('notificacoes/', 'PATCH')).toHaveLength(1));
    expect(api.chamadasPara('notificacoes/', 'PATCH')[0]).toMatchObject({ caminho: `notificacoes/${URGENTE.id}`, corpo: { estado: 'vista' } });

    fireEvent.click(within(cartoes[0]!).getByRole('button', { name: /Resolvida/ }));
    await waitFor(() => expect(api.chamadasPara('notificacoes/', 'PATCH')).toHaveLength(2));
    expect(api.chamadasPara('notificacoes/', 'PATCH')[1]!.corpo).toEqual({ estado: 'resolvida' });
  });

  it('aba Resolvidas pede o filtro certo e oferece reabrir; sem nada, mostra o estado vazio', async () => {
    const api = instalarApiFalsa([lista(/^notificacoes\?estado=abertas/, []), lista(/^notificacoes\?estado=resolvidas/, [{ ...INFO, estado: 'resolvida', resolvida_por: 'atlas' }]), { metodo: 'PATCH', caminho: /^notificacoes\//, resposta: {} }]);
    render(<NotificacoesTela />);
    expect(await screen.findByText('Nada pendente com você')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Resolvidas' }));
    const cartao = await screen.findByTestId('notificacao');
    expect(within(cartao).getByText(/resolvida por atlas/)).toBeTruthy();
    fireEvent.click(within(cartao).getByRole('button', { name: /Reabrir/ }));
    await waitFor(() => expect(api.chamadasPara('notificacoes/', 'PATCH')[0]?.corpo).toEqual({ estado: 'aberta' }));
  });

  it('erro da API aparece com "Tentar de novo", sem dado inventado', async () => {
    instalarApiFalsa([]);
    render(<NotificacoesTela />);
    expect(await screen.findByText('Erro ao carregar as notificações')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy();
    expect(screen.queryByTestId('notificacao')).toBeNull();
  });
});

describe('faixa global', () => {
  it('aparece só com urgente aberta e leva à tela', async () => {
    instalarApiFalsa([lista(/^notificacoes\?estado=abertas/, [URGENTE, { ...URGENTE, id: 'b' }, INFO])]);
    render(<FaixaDeNotificacoes />);
    const faixa = await screen.findByTestId('faixa-de-notificacoes');
    expect(faixa.textContent).toContain('2 notificações urgentes');
    expect(screen.getByRole('link').getAttribute('href')).toBe('/notificacoes');
  });
  it('some sem urgente, na própria tela e quando a API falha', async () => {
    instalarApiFalsa([lista(/^notificacoes\?estado=abertas/, [INFO])]);
    const { unmount } = render(<FaixaDeNotificacoes />);
    await waitFor(() => expect(screen.queryByTestId('faixa-de-notificacoes')).toBeNull());
    unmount();
    instalarApiFalsa([lista(/^notificacoes\?estado=abertas/, [URGENTE])]);
    render(<FaixaDeNotificacoes oculto />);
    expect(screen.queryByTestId('faixa-de-notificacoes')).toBeNull();
    cleanup();
    instalarApiFalsa([]);
    render(<FaixaDeNotificacoes />);
    await waitFor(() => expect(screen.queryByTestId('faixa-de-notificacoes')).toBeNull());
  });
});
