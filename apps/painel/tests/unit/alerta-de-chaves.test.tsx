// Alerta de chaves perto de vencer: faixa global, selo e validade na tela de Conexões, cartão da home.
// "Hoje" fixo em 18/11/2026 (só a data é simulada; os temporizadores seguem reais).
import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AlertaDeChaves } from '../../app/(painel)/AlertaDeChaves';
import PainelLayout from '../../app/(painel)/layout';
import CentroDeComandoPage from '../../app/(painel)/comando/page';
import { ConnectionsDashboard } from '../../features/conexoes/ConnectionsDashboard';
import { calcularAlertas, diaDoVencimento, fraseDoAlerta, statusDaChave, textoDoSelo } from '../../features/conexoes/chaves';
import { FakeEventSource } from './helpers/fake-event-source';
import { erroDaApi, falhaDaApi, instalarApiFalsa, lista, type Rota } from './helpers/fake-api';
import { AGENTE, CONEXAO, RUN, TAREFA, USO_POR_DIA } from './helpers/dados';

const caminho = vi.hoisted(() => ({ atual: '/tarefas' }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => caminho.atual,
}));

const HOJE = new Date('2026-11-18T15:00:00Z'); // 18/11/2026 em São Paulo

function chave(slug: string, nome: string, venceEm: string | null) {
  return { ...CONEXAO, id: `id-${slug}`, slug, name: nome, expires_at: venceEm };
}

const GITHUB_9_DIAS = chave('github', 'GitHub', '2026-11-27T00:00:00Z');

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(HOJE);
  FakeEventSource.instalar();
  caminho.atual = '/tarefas';
});

afterEach(() => {
  vi.useRealTimers();
});

describe('regras de validade', () => {
  it('sem data: sem expiração e fora dos alertas', () => {
    expect(statusDaChave(null, HOJE)).toEqual({ nivel: 'sem_expiracao', dias: null, data: null, dataCurta: null });
    expect(textoDoSelo(statusDaChave(undefined, HOJE))).toBe('sem expiração');
    expect(calcularAlertas([{ slug: 'x', name: 'X', expires_at: undefined }], HOJE)).toEqual([]);
  });

  it('a frase do alerta tem o formato pedido', () => {
    expect(fraseDoAlerta('GitHub', statusDaChave('2026-11-27T00:00:00Z', HOJE))).toBe('A chave do GitHub vence em 9 dias (27/11). Atualize em Conexões.');
  });

  it('faixas: 15 dias não avisa, 14 é amarelo, 4 é amarelo, 3 é vermelho, hoje é vermelho, ontem é vencida', () => {
    const nivel = (d: string) => statusDaChave(d, HOJE).nivel;
    expect(nivel('2026-12-03')).toBe('ok');
    expect(nivel('2026-12-02')).toBe('atencao');
    expect(nivel('2026-11-22')).toBe('atencao');
    expect(nivel('2026-11-21')).toBe('critico');
    expect(nivel('2026-11-18')).toBe('critico');
    expect(nivel('2026-11-17')).toBe('vencida');
    expect(textoDoSelo(statusDaChave('2026-11-18', HOJE))).toBe('vence hoje');
    expect(textoDoSelo(statusDaChave('2026-11-19', HOJE))).toBe('vence em 1 dia');
    expect(textoDoSelo(statusDaChave('2026-11-17', HOJE))).toBe('vencida');
    expect(fraseDoAlerta('Fly', statusDaChave('2026-11-15', HOJE))).toBe('A chave do Fly venceu em 15/11 (há 3 dias). Atualize em Conexões.');
  });

  it('a data vale como dia de calendário: só-data, meia-noite UTC e fim do dia em São Paulo dão o mesmo dia', () => {
    expect(diaDoVencimento('2026-11-27')).toBe('2026-11-27');
    expect(diaDoVencimento('2026-11-27T00:00:00Z')).toBe('2026-11-27');
    expect(diaDoVencimento('2026-11-27T00:00:00.000+00:00')).toBe('2026-11-27');
    expect(diaDoVencimento('2026-11-28T02:59:59Z')).toBe('2026-11-27');
    expect(diaDoVencimento('lixo')).toBeNull();
  });

  it('os alertas saem do mais urgente para o menos', () => {
    const alertas = calcularAlertas(
      [chave('a', 'A', '2026-11-27'), chave('b', 'B', '2026-11-10'), chave('c', 'C', '2026-11-20'), chave('d', 'D', '2027-03-01'), chave('e', 'E', null)],
      HOJE,
    );
    expect(alertas.map((a) => [a.slug, a.nivel])).toEqual([
      ['b', 'vencida'],
      ['c', 'critico'],
      ['a', 'atencao'],
    ]);
  });
});

describe('faixa global de chaves', () => {
  it('sem chave perto de vencer: não aparece (chave longe, sem expiração ou sem data)', async () => {
    const api = instalarApiFalsa([lista('connections', [chave('longe', 'Longe', '2027-03-01'), chave('livre', 'Livre', null), chave('sem-campo', 'Sem campo', null)])]);
    render(<AlertaDeChaves />);
    await waitFor(() => expect(api.chamadasPara('connections')).toHaveLength(1));
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.queryByTestId('faixa-de-chaves')).toBeNull();
  });

  it('10 dias: amarela, com o texto e o link para Conexões', async () => {
    instalarApiFalsa([lista('connections', [chave('github', 'GitHub', '2026-11-28')])]);
    render(<AlertaDeChaves />);
    const linha = await screen.findByTestId('alerta-de-chave');
    expect(linha.getAttribute('data-nivel')).toBe('atencao');
    expect(linha.textContent).toContain('A chave do GitHub vence em 10 dias (28/11). Atualize em Conexões.');
    expect(within(linha).getByRole('link', { name: 'Abrir Conexões' }).getAttribute('href')).toBe('/conexoes');
  });

  it('o exemplo do pedido: 9 dias, 27/11', async () => {
    instalarApiFalsa([lista('connections', [GITHUB_9_DIAS])]);
    render(<AlertaDeChaves />);
    expect((await screen.findByTestId('alerta-de-chave')).textContent).toContain('A chave do GitHub vence em 9 dias (27/11). Atualize em Conexões.');
  });

  it('2 dias: vermelha', async () => {
    instalarApiFalsa([lista('connections', [chave('fly', 'Fly.io', '2026-11-20')])]);
    render(<AlertaDeChaves />);
    const linha = await screen.findByTestId('alerta-de-chave');
    expect(linha.getAttribute('data-nivel')).toBe('critico');
    expect(linha.textContent).toContain('A chave do Fly.io vence em 2 dias (20/11). Atualize em Conexões.');
  });

  it('vencida: vermelha e diz há quantos dias', async () => {
    instalarApiFalsa([lista('connections', [chave('supabase', 'Supabase', '2026-11-13')])]);
    render(<AlertaDeChaves />);
    const linha = await screen.findByTestId('alerta-de-chave');
    expect(linha.getAttribute('data-nivel')).toBe('vencida');
    expect(linha.textContent).toContain('A chave do Supabase venceu em 13/11 (há 5 dias). Atualize em Conexões.');
  });

  it('várias chaves: uma linha cada, as mais urgentes primeiro, e a que está longe não entra', async () => {
    instalarApiFalsa([
      lista('connections', [chave('github', 'GitHub', '2026-11-27'), chave('fly', 'Fly.io', '2026-11-20'), chave('supabase', 'Supabase', '2026-11-13'), chave('anthropic', 'Anthropic', '2027-02-01')]),
    ]);
    render(<AlertaDeChaves />);
    await screen.findAllByTestId('alerta-de-chave');
    const linhas = screen.getAllByTestId('alerta-de-chave');
    expect(linhas.map((l) => l.getAttribute('data-slug'))).toEqual(['supabase', 'fly', 'github']);
    expect(linhas.map((l) => l.getAttribute('data-nivel'))).toEqual(['vencida', 'critico', 'atencao']);
  });

  it('API fora do ar: some em silêncio, sem erro na página', async () => {
    const api = instalarApiFalsa([{ caminho: 'connections', ...erroDaApi(502, 'upstream_failed', 'API fora') }]);
    render(<AlertaDeChaves />);
    await waitFor(() => expect(api.chamadasPara('connections')).toHaveLength(1));
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.queryByTestId('faixa-de-chaves')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('na home a faixa fica escondida (o cartão do topo faz o papel) e na demonstração não busca nada', async () => {
    const api = instalarApiFalsa([lista('connections', [GITHUB_9_DIAS])]);
    const { unmount } = render(<AlertaDeChaves oculto />);
    await new Promise((r) => setTimeout(r, 30));
    expect(api.chamadas).toHaveLength(0);
    expect(screen.queryByTestId('faixa-de-chaves')).toBeNull();
    unmount();

    vi.stubEnv('NEXT_PUBLIC_PAINEL_DEMO', '1');
    render(<AlertaDeChaves />);
    await new Promise((r) => setTimeout(r, 30));
    expect(api.chamadas).toHaveLength(0);
  });

  it('está no layout do grupo (painel): aparece nas telas e não trava a navegação (é só um aviso)', async () => {
    instalarApiFalsa([{ caminho: 'auth/me', resposta: { user: { email: 'operador@exemplo.test' } } }, lista('connections', [GITHUB_9_DIAS])]);
    render(
      <PainelLayout>
        <button type="button">botão da tela</button>
      </PainelLayout>,
    );
    expect((await screen.findByTestId('faixa-de-chaves')).textContent).toContain('A chave do GitHub vence em 9 dias (27/11)');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'botão da tela' })).toBeTruthy();
  });

  it('no layout, o Centro de comando (que tem o cartão próprio) não repete a faixa', async () => {
    caminho.atual = '/comando';
    const api = instalarApiFalsa([{ caminho: 'auth/me', resposta: { user: { email: 'operador@exemplo.test' } } }, lista('connections', [GITHUB_9_DIAS])]);
    render(
      <PainelLayout>
        <p>home</p>
      </PainelLayout>,
    );
    await screen.findByText('home');
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.queryByTestId('faixa-de-chaves')).toBeNull();
    expect(api.chamadasPara('connections')).toHaveLength(0);
  });
});

describe('tela Conexões: validade da chave', () => {
  /** API com estado: o PATCH grava e o GET passa a devolver o novo valor, como o banco faria. */
  function apiComEstado(inicial: Record<string, unknown>[], extra: Rota[] = []) {
    let conexoes = inicial;
    const api = instalarApiFalsa([
      ...extra,
      { caminho: 'connections', resposta: () => conexoes },
      {
        metodo: 'PATCH',
        caminho: /^connections\/[^/]+$/,
        resposta: (c) => {
          const slug = c.caminho.split('/')[1];
          const valor = (c.corpo as { expires_at: string | null }).expires_at;
          conexoes = conexoes.map((x) => (x.slug === slug ? { ...x, expires_at: valor === null ? null : `${valor}T00:00:00Z` } : x));
          return { id: `id-${slug}`, slug, status: 'unknown' };
        },
      },
    ]);
    return api;
  }

  it('cada conexão mostra o selo na cor certa: vence em N dias, vencida, sem expiração', async () => {
    instalarApiFalsa([
      lista('connections', [chave('a', 'Chave A', '2026-11-28'), chave('b', 'Chave B', '2026-11-20'), chave('c', 'Chave C', '2026-11-10'), chave('d', 'Chave D', null), chave('e', 'Chave E', '2027-02-01')]),
    ]);
    render(<ConnectionsDashboard />);
    await screen.findByText('Chave A');
    const selo = (slug: string) => within(screen.getByTestId(`validade-${slug}`)).getByTestId('selo-de-validade');
    expect(selo('a').textContent).toBe('vence em 10 dias');
    expect(selo('a').getAttribute('data-nivel')).toBe('atencao');
    expect(selo('b').textContent).toBe('vence em 2 dias');
    expect(selo('b').getAttribute('data-nivel')).toBe('critico');
    expect(selo('c').textContent).toBe('vencida');
    expect(selo('c').getAttribute('data-nivel')).toBe('vencida');
    expect(selo('d').textContent).toBe('sem expiração');
    expect(selo('e').textContent).toMatch(/^vence em \d+ dias$/);
    expect(selo('e').getAttribute('data-nivel')).toBe('ok');
  });

  it('salvar nova data: PATCH com expires_at AAAA-MM-DD, selo novo e a faixa global atualiza', async () => {
    const api = apiComEstado([chave('github', 'GitHub', '2026-11-20')]);
    render(
      <>
        <AlertaDeChaves />
        <ConnectionsDashboard />
      </>,
    );
    const linha = await screen.findByTestId('alerta-de-chave');
    expect(linha.getAttribute('data-nivel')).toBe('critico');
    expect(linha.textContent).toContain('vence em 2 dias (20/11)');

    const campo = screen.getByLabelText('Data de vencimento da chave de GitHub') as HTMLInputElement;
    expect(campo.value).toBe('2026-11-20');
    fireEvent.change(campo, { target: { value: '2026-12-31' } });
    fireEvent.click(within(screen.getByTestId('validade-github')).getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(api.chamadasPara('connections/github', 'PATCH')).toHaveLength(1));
    expect(api.chamadasPara('connections/github', 'PATCH')[0].corpo).toEqual({ expires_at: '2026-12-31' });
    await waitFor(() => expect(within(screen.getByTestId('validade-github')).getByTestId('selo-de-validade').getAttribute('data-nivel')).toBe('ok'));
    expect(screen.getByText('Validade salva.')).toBeTruthy();
    // de 18/11 a 31/12 são 43 dias: a chave sai dos alertas
    await waitFor(() => expect(screen.queryByTestId('alerta-de-chave')).toBeNull());
  });

  it('salvar uma data dentro dos 14 dias troca a cor da faixa global', async () => {
    apiComEstado([chave('github', 'GitHub', '2026-11-20')]);
    render(
      <>
        <AlertaDeChaves />
        <ConnectionsDashboard />
      </>,
    );
    await screen.findByTestId('alerta-de-chave');
    fireEvent.change(screen.getByLabelText('Data de vencimento da chave de GitHub'), { target: { value: '2026-11-30' } });
    fireEvent.click(within(screen.getByTestId('validade-github')).getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(screen.getByTestId('alerta-de-chave').getAttribute('data-nivel')).toBe('atencao'), { timeout: 4000 });
    expect(screen.getByTestId('alerta-de-chave').textContent).toContain('vence em 12 dias (30/11)');
  });

  it('"Salvar" fica travado sem data', async () => {
    apiComEstado([chave('github', 'GitHub', null)]);
    render(<ConnectionsDashboard />);
    await screen.findByText('GitHub');
    const salvar = within(screen.getByTestId('validade-github')).getByRole('button', { name: 'Salvar' }) as HTMLButtonElement;
    expect(salvar.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText('Data de vencimento da chave de GitHub'), { target: { value: '2026-12-01' } });
    expect(salvar.disabled).toBe(false);
  });

  it('"Sem expiração": PATCH com null, selo "sem expiração" e a faixa some', async () => {
    const api = apiComEstado([chave('github', 'GitHub', '2026-11-13')]);
    render(
      <>
        <AlertaDeChaves />
        <ConnectionsDashboard />
      </>,
    );
    expect((await screen.findByTestId('alerta-de-chave')).getAttribute('data-nivel')).toBe('vencida');

    fireEvent.click(within(screen.getByTestId('validade-github')).getByRole('button', { name: 'Sem expiração' }));
    await waitFor(() => expect(api.chamadasPara('connections/github', 'PATCH')).toHaveLength(1));
    expect(api.chamadasPara('connections/github', 'PATCH')[0].corpo).toEqual({ expires_at: null });
    await waitFor(() => expect(within(screen.getByTestId('validade-github')).getByTestId('selo-de-validade').textContent).toBe('sem expiração'));
    expect(screen.getByText('Marcada como sem expiração.')).toBeTruthy();
    await waitFor(() => expect(screen.queryByTestId('alerta-de-chave')).toBeNull());
    expect((screen.getByLabelText('Data de vencimento da chave de GitHub') as HTMLInputElement).value).toBe('');
  });

  it('erro ao salvar: mostra a mensagem do servidor, mantém o selo antigo e "Tentar de novo" repete o mesmo valor', async () => {
    let tentativas = 0;
    const api = apiComEstado([chave('github', 'GitHub', '2026-11-20')], [
      {
        metodo: 'PATCH',
        caminho: /^connections\/[^/]+$/,
        resposta: (c) => {
          tentativas++;
          if (tentativas === 1) return falhaDaApi(422, 'validation_failed', 'Data inválida para a validade');
          return { id: 'id-github', slug: c.caminho.split('/')[1], status: 'unknown' };
        },
      },
    ]);
    render(<ConnectionsDashboard />);
    await screen.findByText('GitHub');
    fireEvent.change(screen.getByLabelText('Data de vencimento da chave de GitHub'), { target: { value: '2026-12-10' } });
    const bloco = screen.getByTestId('validade-github');
    fireEvent.click(within(bloco).getByRole('button', { name: 'Salvar' }));

    const aviso = await within(bloco).findByRole('alert');
    expect(aviso.textContent).toContain('Data inválida para a validade');
    expect(within(bloco).getByTestId('selo-de-validade').getAttribute('data-nivel')).toBe('critico');

    fireEvent.click(within(bloco).getByRole('button', { name: 'Tentar de novo' }));
    await waitFor(() => expect(api.chamadasPara('connections/github', 'PATCH')).toHaveLength(2));
    expect(api.chamadasPara('connections/github', 'PATCH').map((c) => c.corpo)).toEqual([{ expires_at: '2026-12-10' }, { expires_at: '2026-12-10' }]);
    await waitFor(() => expect(within(bloco).queryByRole('alert')).toBeNull());
    expect(within(bloco).getByText('Validade salva.')).toBeTruthy();
  });

  it('demonstração: salvar só mexe na tela, sem PATCH', async () => {
    vi.stubEnv('NEXT_PUBLIC_PAINEL_DEMO', '1');
    const api = instalarApiFalsa([]);
    render(<ConnectionsDashboard />);
    const primeira = await screen.findAllByLabelText(/Data de vencimento da chave de/);
    fireEvent.change(primeira[0], { target: { value: '2026-12-01' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Salvar' })[0]);
    await screen.findByText('Validade salva.');
    expect(api.chamadas).toHaveLength(0);
  });
});

describe('home: cartão de chaves', () => {
  const rotasDaHome = (conexoes: unknown[]): Rota[] => [
    lista('agents', [AGENTE]),
    lista('runs', [RUN]),
    lista('commands', []),
    lista('tasks', [TAREFA]),
    { caminho: /^usage\?/, resposta: USO_POR_DIA },
    lista('connections', conexoes),
  ];

  it('chave perto de vencer: cartão no topo com o mesmo texto', async () => {
    instalarApiFalsa(rotasDaHome([GITHUB_9_DIAS]));
    render(<CentroDeComandoPage />);
    const cartao = await screen.findByTestId('cartao-de-chaves');
    expect(cartao.textContent).toContain('A chave do GitHub vence em 9 dias (27/11). Atualize em Conexões.');
    expect(within(cartao).getByRole('link', { name: 'Abrir Conexões' }).getAttribute('href')).toBe('/conexoes');
  });

  it('várias chaves: uma linha cada, vermelha para a vencida', async () => {
    instalarApiFalsa(rotasDaHome([GITHUB_9_DIAS, chave('supabase', 'Supabase', '2026-11-13')]));
    render(<CentroDeComandoPage />);
    await screen.findByTestId('cartao-de-chaves');
    const linhas = screen.getAllByTestId('alerta-de-chave');
    expect(linhas.map((l) => l.getAttribute('data-nivel'))).toEqual(['vencida', 'atencao']);
  });

  it('nenhuma chave perto de vencer: sem cartão', async () => {
    const api = instalarApiFalsa(rotasDaHome([chave('longe', 'Longe', '2027-05-01'), chave('livre', 'Livre', null)]));
    render(<CentroDeComandoPage />);
    expect((await screen.findAllByText('Tarefa da API falsa')).length).toBeGreaterThan(0);
    await waitFor(() => expect(api.chamadasPara('connections')).toHaveLength(1));
    expect(screen.queryByTestId('cartao-de-chaves')).toBeNull();
  });
});
