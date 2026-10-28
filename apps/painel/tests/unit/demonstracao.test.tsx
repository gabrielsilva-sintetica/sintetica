// A chave de demonstração e a faixa "DADOS DE DEMONSTRAÇÃO": só aparecem com a chave (ou com resposta marcada pelo BFF).
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { emDemonstracao } from '../../lib/demo';
import { apiRequest } from '../../lib/http';
import { DemoBanner } from '../../app/(painel)/DemoBanner';
import PainelLayout from '../../app/(painel)/layout';
import { FakeEventSource } from './helpers/fake-event-source';
import { instalarApiFalsa } from './helpers/fake-api';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/tarefas',
}));

beforeEach(() => {
  FakeEventSource.instalar();
  window.history.pushState({}, '', '/');
});

describe('emDemonstracao()', () => {
  it('desligada por padrão', () => {
    expect(emDemonstracao()).toBe(false);
  });

  it('NEXT_PUBLIC_PAINEL_DEMO=1 liga', () => {
    vi.stubEnv('NEXT_PUBLIC_PAINEL_DEMO', '1');
    expect(emDemonstracao()).toBe(true);
  });

  it('?demo=1 liga fora de produção e é ignorado em produção', () => {
    window.history.pushState({}, '', '/?demo=1');
    expect(emDemonstracao()).toBe(true);
    vi.stubEnv('NODE_ENV', 'production');
    expect(emDemonstracao()).toBe(false);
  });

  it('qualquer outro valor não liga', () => {
    vi.stubEnv('NEXT_PUBLIC_PAINEL_DEMO', 'true');
    window.history.pushState({}, '', '/?demo=0');
    expect(emDemonstracao()).toBe(false);
  });
});

describe('faixa de demonstração', () => {
  it('não aparece sem a chave', () => {
    render(<DemoBanner />);
    expect(screen.queryByTestId('faixa-demonstracao')).toBeNull();
  });

  it('aparece com a chave, com o texto pedido', () => {
    vi.stubEnv('NEXT_PUBLIC_PAINEL_DEMO', '1');
    render(<DemoBanner />);
    const faixa = screen.getByTestId('faixa-demonstracao');
    expect(faixa.textContent?.toLowerCase()).toContain('dados de demonstração');
  });

  it('aparece quando o BFF marca a resposta com X-Painel-Mock: 1', async () => {
    instalarApiFalsa([{ caminho: 'agents', resposta: [], cabecalhos: { 'X-Painel-Mock': '1' } }]);
    render(<DemoBanner />);
    expect(screen.queryByTestId('faixa-demonstracao')).toBeNull();
    await apiRequest('agents');
    await waitFor(() => expect(screen.getByTestId('faixa-demonstracao')).toBeTruthy());
  });
});

describe('layout do grupo (painel)', () => {
  it('sem a chave: sem faixa, abre o fluxo ao vivo e mostra o estado real da conexão', async () => {
    instalarApiFalsa([{ caminho: 'auth/me', resposta: { user: { email: 'operador@exemplo.test' } } }]);
    render(
      <PainelLayout>
        <p>conteúdo da tela</p>
      </PainelLayout>,
    );
    expect(screen.getByText('conteúdo da tela')).toBeTruthy();
    expect(screen.queryByTestId('faixa-demonstracao')).toBeNull();
    expect(FakeEventSource.ativas()).toHaveLength(1);
    expect((await screen.findAllByText(/operador@exemplo.test/)).length).toBeGreaterThan(0);
  });

  it('com a chave: faixa em todas as telas, sem abrir o fluxo ao vivo', () => {
    vi.stubEnv('NEXT_PUBLIC_PAINEL_DEMO', '1');
    instalarApiFalsa([{ caminho: 'auth/me', resposta: { user: { email: 'operador@exemplo.test' } } }]);
    render(
      <PainelLayout>
        <p>conteúdo da tela</p>
      </PainelLayout>,
    );
    expect(screen.getByTestId('faixa-demonstracao')).toBeTruthy();
    expect(screen.getByText('conteúdo da tela')).toBeTruthy();
    expect(FakeEventSource.instancias).toHaveLength(0);
  });
});
