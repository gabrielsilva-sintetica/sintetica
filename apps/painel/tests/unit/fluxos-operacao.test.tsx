// Fluxos das telas de operação: execuções ao vivo, Colab, Conexões ("Verificar agora"), Continuidade (rascunho de packet),
// Custos (período e formatos da API) e Centro de comando (aprovar e recusar).
import React from 'react';
import { act, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useRunsAndEvents } from '../../features/execucoes/useRunsAndEvents';
import { ColabDashboard } from '../../features/colab/ColabDashboard';
import { ConnectionsDashboard } from '../../features/conexoes/ConnectionsDashboard';
import { ContinuityDashboard } from '../../features/continuidade/ContinuityDashboard';
import { CostDashboard } from '../../features/custos/CostDashboard';
import CentroDeComandoPage from '../../app/(painel)/comando/page';
import { FakeEventSource } from './helpers/fake-event-source';
import { erroDaApi, falhaDaApi, instalarApiFalsa, lista, type Rota } from './helpers/fake-api';
import {
  AGENTE,
  COLAB_JOB,
  COMANDO_PENDENTE,
  CONEXAO,
  DOC,
  DOC_ANTERIOR,
  EVENTO,
  PROJETO,
  RUN,
  TAREFA,
  USO_POR_CAMADA,
  USO_POR_DIA,
  USO_POR_MODELO,
} from './helpers/dados';

beforeEach(() => {
  FakeEventSource.instalar();
});

describe('execuções e eventos', () => {
  function evento(seq: number) {
    return { ...EVENTO, seq, id: `e-${seq}`, summary: `Evento número ${seq}` };
  }
  const rotasBase = (): Rota[] => [lista('runs', [RUN]), lista('agents', [AGENTE]), lista('projects', [PROJETO]), lista('tasks', [TAREFA])];

  it('busca por cursor até o fim e mostra os eventos mais novos primeiro (nomes de agente e projeto resolvidos)', async () => {
    const api = instalarApiFalsa([
      ...rotasBase(),
      {
        caminho: /^events\?/,
        resposta: (c) => {
          const after = Number(new URL(`http://x/${c.caminho}`).searchParams.get('after_seq'));
          const todos = Array.from({ length: 203 }, (_, i) => evento(i + 1));
          return todos.filter((e) => e.seq > after).slice(0, 200);
        },
      },
    ]);
    const { result } = renderHook(() => useRunsAndEvents());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(api.chamadasPara('events').map((c) => c.caminho)).toEqual(['events?after_seq=0&limit=200', 'events?after_seq=200&limit=200']);
    expect(result.current.allEvents).toHaveLength(203);
    expect(result.current.allEvents[0].seq).toBe(203);
    expect(result.current.allEvents[0]).toMatchObject({ agent: 'claude-code-a', project: 'painel-a2a', run_id: 'r-1' });
    expect(result.current.runs[0]).toMatchObject({ agent_slug: 'claude-code-a', task_title: 'Tarefa da API falsa', state: 'working' });
  });

  it('ao vivo: evento novo entra uma vez; repetido (mesmo seq) é ignorado; run atualiza a execução', async () => {
    instalarApiFalsa([...rotasBase(), lista(/^events\?/, [evento(1), evento(2)])]);
    const { result } = renderHook(() => useRunsAndEvents());
    await waitFor(() => expect(result.current.loading).toBe(false));
    const es = FakeEventSource.ultima();
    act(() => es.abrir());
    act(() => {
      es.emitir('event', { ...evento(3), summary: 'Chegou pelo fluxo' }, 3);
      es.emitir('event', { ...evento(3), summary: 'Chegou pelo fluxo' }, 3);
      es.emitir('event', evento(2), 2); // já veio da busca
    });
    expect(result.current.allEvents.map((e) => e.seq)).toEqual([3, 2, 1]);
    expect(result.current.allEvents[0].summary).toBe('Chegou pelo fluxo');

    act(() => es.emitir('run', { ...RUN, state: 'finished', summary: 'Terminou', last_event_at: '2026-10-28T14:00:00Z' }));
    expect(result.current.runs.find((r) => r.id === 'r-1')).toMatchObject({ state: 'finished', summary: 'Terminou' });
    expect(result.current.runs).toHaveLength(1);
  });

  it('filtros usam o que a API devolveu', async () => {
    instalarApiFalsa([...rotasBase(), lista(/^events\?/, [evento(1), { ...evento(2), severity: 'error' }])]);
    const { result } = renderHook(() => useRunsAndEvents());
    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => result.current.setSelectedSeverity('error'));
    expect(result.current.events.map((e) => e.seq)).toEqual([2]);
  });
});

describe('Colab', () => {
  it('abrir o job busca o detalhe e mostra os artefatos', async () => {
    const api = instalarApiFalsa([
      lista('colab/jobs', [COLAB_JOB]),
      lista('projects', [PROJETO]),
      lista('tasks', [TAREFA]),
      { caminho: 'colab/jobs/j-1', resposta: { ...COLAB_JOB, artifacts: [{ id: 'f1', name: 'pesos.gguf', drive_url: 'https://drive.google.com/x' }, 'saida.csv'] } },
    ]);
    render(<ColabDashboard />);
    expect(await screen.findByText('sessao-colab-da-api-falsa')).toBeTruthy();
    expect(screen.getByText(/Painel A2A de Teste/)).toBeTruthy();
    expect(screen.getAllByText('12.4').length).toBeGreaterThan(0); // cu_used veio como texto "12.40"
    fireEvent.click(screen.getByRole('button', { name: 'Ver detalhes' }));
    expect(await screen.findByText('pesos.gguf')).toBeTruthy();
    expect(screen.getByText('saida.csv')).toBeTruthy();
    expect(api.chamadasPara('colab/jobs/j-1')).toHaveLength(1);
  });
});

describe('Conexões', () => {
  it('"Verificar agora" dispara direto (sem diálogo de confirmação) e mostra o que o servidor devolveu', async () => {
    let gravado: Record<string, unknown> = CONEXAO;
    const verificada = { status: 'degraded', last_check_at: '2026-10-28T15:00:00Z', last_check_result: { status_code: 503, latency_ms: 321, message: 'Serviço instável' } };
    const api = instalarApiFalsa([
      { caminho: 'connections', resposta: () => [gravado] },
      {
        metodo: 'POST',
        caminho: 'connections/api-de-teste/check',
        resposta: () => {
          gravado = { ...CONEXAO, ...verificada };
          return { id: 'n-1', slug: 'api-de-teste', ...verificada };
        },
      },
    ]);
    render(<ConnectionsDashboard />);
    expect(await screen.findByText('Conexão da API falsa')).toBeTruthy();
    expect(screen.getByText('CHAVE_DE_TESTE')).toBeTruthy();
    expect(screen.getByText('Desconhecido')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Verificar agora/ }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(api.chamadasPara('connections/api-de-teste/check', 'POST')).toHaveLength(1));
    expect(await screen.findByText('Degradado')).toBeTruthy();
    expect(screen.getByText('321 ms')).toBeTruthy();
    expect(screen.getByText('Verificação concluída: degraded.')).toBeTruthy();
  });

  it('erro na verificação aparece no cartão e o status não é trocado por "ok"', async () => {
    instalarApiFalsa([
      lista('connections', [CONEXAO]),
      { metodo: 'POST', caminho: 'connections/api-de-teste/check', ...erroDaApi(502, 'upstream_failed', 'A conexão não respondeu') },
    ]);
    render(<ConnectionsDashboard />);
    await screen.findByText('Conexão da API falsa');
    fireEvent.click(screen.getByRole('button', { name: /Verificar agora/ }));
    expect(await screen.findByText('A conexão não respondeu')).toBeTruthy();
    expect(screen.getByText('Desconhecido')).toBeTruthy();
    expect(screen.queryByText('Saudável')).toBeNull();
  });

  it('mostra o último resultado exatamente como a API devolveu', async () => {
    instalarApiFalsa([
      lista('connections', [{ ...CONEXAO, status: 'down', last_check_at: '2026-10-28T15:00:00Z', last_check_result: { status_code: 500, detalhe_extra: 'veio da API' } }]),
    ]);
    render(<ConnectionsDashboard />);
    await screen.findByText('Conexão da API falsa');
    expect(screen.getByText('Inoperante')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Último resultado' }));
    const dialogo = await screen.findByRole('dialog');
    expect(within(dialogo).getByText(/detalhe_extra/)).toBeTruthy();
  });
});

describe('Continuidade: retomar com outro agente', () => {
  const rotasBase = (): Rota[] => [
    lista('continuity', [DOC, DOC_ANTERIOR]),
    lista('projects', [PROJETO]),
    { caminho: 'continuity/doc-2', resposta: { ...DOC, project_id: 'p-1', content_md: '# Texto novo' } },
    { caminho: 'continuity/doc-1', resposta: { ...DOC_ANTERIOR, project_id: 'p-1', content_md: '# Texto antigo' } },
    lista('packets', [{ code: 'PKT-20000101-007' }]),
  ];

  async function abrirModal() {
    render(<ContinuityDashboard />);
    await screen.findAllByText('Resumo do documento da API falsa');
    fireEvent.click(screen.getAllByRole('button', { name: /Retomar com outro agente/ })[0]);
    return screen.findByRole('dialog');
  }

  it('cria o rascunho em POST packets com projeto, commit e código do dia', async () => {
    const api = instalarApiFalsa([...rotasBase(), { metodo: 'POST', caminho: 'packets', resposta: (c) => ({ id: 'k-9', code: (c.corpo as { code: string }).code, status: 'draft' }) }]);
    const dialogo = await abrirModal();
    // o projeto é resolvido pelo detalhe do documento (project_id -> slug)
    await waitFor(() => expect((within(dialogo).getByLabelText('Projeto do packet:') as HTMLSelectElement).value).toBe('painel-a2a'));
    expect((within(dialogo).getByLabelText('Commit de referência:') as HTMLInputElement).value).toBe('abc1234');
    expect(within(dialogo).getByText('Conferido: pronto para criar')).toBeTruthy();

    fireEvent.click(within(dialogo).getByRole('button', { name: 'Criar rascunho' }));
    await waitFor(() => expect(api.chamadasPara('packets', 'POST')).toHaveLength(1));
    const corpo = api.chamadasPara('packets', 'POST')[0].corpo as Record<string, unknown>;
    expect(corpo).toMatchObject({ schema: 'a2a.packet.v1', project: 'painel-a2a', ref_commit: 'abc1234', repo: 'dono/repositorio', branch: 'feat/retomada-painel-a2a' });
    expect(String(corpo.code)).toMatch(/^PKT-\d{8}-001$/);
    expect(await screen.findByText(/Rascunho criado: PKT-\d{8}-001/)).toBeTruthy();
  });

  it('código do dia já usado (409): tenta o número seguinte', async () => {
    let chamadas = 0;
    const api = instalarApiFalsa([
      ...rotasBase(),
      {
        metodo: 'POST',
        caminho: 'packets',
        resposta: (c) => {
          chamadas++;
          if (chamadas === 1) return falhaDaApi(409, 'conflict', 'Código de packet já existe');
          return { id: 'k', code: (c.corpo as { code: string }).code, status: 'draft' };
        },
      },
    ]);
    const dialogo = await abrirModal();
    await waitFor(() => expect((within(dialogo).getByLabelText('Projeto do packet:') as HTMLSelectElement).value).toBe('painel-a2a'));
    fireEvent.click(within(dialogo).getByRole('button', { name: 'Criar rascunho' }));
    await waitFor(() => expect(api.chamadasPara('packets', 'POST')).toHaveLength(2));
    const codigos = api.chamadasPara('packets', 'POST').map((c) => (c.corpo as { code: string }).code);
    expect(codigos[0]).toMatch(/-001$/);
    expect(codigos[1]).toMatch(/-002$/);
    expect(await screen.findByText(/Rascunho criado: PKT-\d{8}-002/)).toBeTruthy();
  });

  it('sem commit de referência o botão fica travado e a tela diz o que falta', async () => {
    instalarApiFalsa([
      lista('continuity', [{ ...DOC, commit_sha: null }]),
      lista('projects', [PROJETO]),
      { caminho: 'continuity/doc-2', resposta: { ...DOC, commit_sha: null, project_id: 'p-1', content_md: 'x' } },
      lista('packets', []),
    ]);
    const dialogo = await abrirModal();
    expect(within(dialogo).getByText(/Informe o commit de referência/)).toBeTruthy();
    expect((within(dialogo).getByRole('button', { name: 'Criar rascunho' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(within(dialogo).getByLabelText('Commit de referência:'), { target: { value: 'deadbeef' } });
    await waitFor(() => expect((within(dialogo).getByRole('button', { name: 'Criar rascunho' }) as HTMLButtonElement).disabled).toBe(false));
  });

  it('erro do servidor ao criar o rascunho aparece no diálogo', async () => {
    instalarApiFalsa([...rotasBase(), { metodo: 'POST', caminho: 'packets', ...erroDaApi(422, 'validation_failed', 'Packet inválido: falta acceptance') }]);
    const dialogo = await abrirModal();
    await waitFor(() => expect((within(dialogo).getByLabelText('Projeto do packet:') as HTMLSelectElement).value).toBe('painel-a2a'));
    fireEvent.click(within(dialogo).getByRole('button', { name: 'Criar rascunho' }));
    expect(await screen.findByText(/Packet inválido: falta acceptance/)).toBeTruthy();
  });

  it('a aba Markdown mostra o texto completo e o diff usa a versão anterior', async () => {
    instalarApiFalsa(rotasBase());
    render(<ContinuityDashboard />);
    await screen.findAllByText('Resumo do documento da API falsa');
    fireEvent.click(screen.getByRole('tab', { name: 'Markdown' }));
    expect(await screen.findByText('# Texto novo')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: /Diff Versões/ }));
    expect(await screen.findByText('Versão Anterior (1)')).toBeTruthy();
  });
});

describe('Custos', () => {
  const rotasDeUso = (): Rota[] => [
    { caminho: /^usage\?.*group=day/, resposta: USO_POR_DIA },
    { caminho: /^usage\?.*group=layer/, resposta: USO_POR_CAMADA },
    { caminho: /^usage\?.*group=model/, resposta: USO_POR_MODELO },
  ];

  it('mostra total, cache, camada e modelo da API e pede os três agrupamentos', async () => {
    const api = instalarApiFalsa(rotasDeUso());
    render(<CostDashboard />);
    expect((await screen.findAllByText('US$ 12.34')).length).toBeGreaterThan(0);
    expect(screen.getByText('worker')).toBeTruthy();
    expect(screen.getAllByText(/Worker \(execução e código\)/).length).toBeGreaterThan(0);
    const grupos = api.chamadasPara('usage').map((c) => new URL(`http://x/${c.caminho}`).searchParams.get('group'));
    expect(grupos.sort()).toEqual(['day', 'layer', 'model']);
  });

  it('trocar o período refaz a busca com outro intervalo', async () => {
    const api = instalarApiFalsa(rotasDeUso());
    render(<CostDashboard />);
    await screen.findAllByText('US$ 12.34');
    const intervalo = (c: { caminho: string }) => {
      const p = new URL(`http://x/${c.caminho}`).searchParams;
      return `${p.get('from')}..${p.get('to')}`;
    };
    const antes = new Set(api.chamadasPara('usage').map(intervalo));
    fireEvent.click(screen.getByRole('button', { name: '30 dias' }));
    await waitFor(() => expect(new Set(api.chamadasPara('usage').map(intervalo)).size).toBe(antes.size + 1));
  });

  it('formato antigo (só o total): mostra o valor e avisa que falta o agrupamento', async () => {
    instalarApiFalsa([{ caminho: /^usage\?/, resposta: { total_cost_usd: '3.50', input_tokens: 1000, output_tokens: 50, cache_read_tokens: 500 } }]);
    render(<CostDashboard />);
    expect((await screen.findAllByText('US$ 3.50')).length).toBeGreaterThan(0);
    expect(screen.getByText(/A API devolveu só o total/)).toBeTruthy();
  });
});

describe('Centro de comando', () => {
  const rotas = (extra: Rota[] = []): Rota[] => [
    ...extra,
    lista('agents', [AGENTE]),
    lista('runs', [RUN]),
    lista('commands', [COMANDO_PENDENTE, { ...COMANDO_PENDENTE, id: 'cmd-2', status: 'done' }]),
    lista('tasks', [TAREFA]),
    { caminho: /^usage\?/, resposta: USO_POR_DIA },
  ];

  afterEach(() => {
    vi.useRealTimers();
  });

  it('mostra só os comandos que aguardam confirmação, agentes, execuções e custo do dia', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-10-28T15:00:00Z'));
    instalarApiFalsa(rotas());
    render(<CentroDeComandoPage />);
    expect(await screen.findByText('Parar execução')).toBeTruthy();
    expect(screen.getByText('Parar a execução do teste')).toBeTruthy();
    expect(screen.getByText('A cadeia de comando')).toBeTruthy(); // a hierarquia vem de GET fleet; a central em teste só traz o que o painel lê
    expect(screen.getAllByText('Tarefa da API falsa').length).toBeGreaterThan(0);
    expect(screen.getByText('US$ 7.34')).toBeTruthy(); // só o dia de hoje do fuso, quando existe; senão 0
  });

  it('aprovar chama commands/{id}/confirm e tira o cartão; recusar chama cancel', async () => {
    let comandos = [COMANDO_PENDENTE, { ...COMANDO_PENDENTE, id: 'cmd-3', payload: { summary: 'Segundo comando' } }];
    const decidir = (id: string, status: string) => {
      comandos = comandos.map((c) => (c.id === id ? { ...c, status } : c));
      return { id, status };
    };
    const api = instalarApiFalsa(
      rotas([
        { caminho: 'commands', resposta: () => comandos },
        { metodo: 'POST', caminho: 'commands/cmd-1/confirm', resposta: () => decidir('cmd-1', 'pending') },
        { metodo: 'POST', caminho: 'commands/cmd-3/cancel', resposta: () => decidir('cmd-3', 'failed') },
      ]),
    );
    render(<CentroDeComandoPage />);
    await screen.findByText('Segundo comando');
    const cartoes = screen.getAllByRole('button', { name: /Confirmar ação/ });
    fireEvent.click(cartoes[0]);
    await waitFor(() => expect(api.chamadasPara('commands/cmd-1/confirm', 'POST')).toHaveLength(1));
    await waitFor(() => expect(screen.queryByText('Parar a execução do teste')).toBeNull());

    fireEvent.click(screen.getAllByRole('button', { name: /Rejeitar/ })[0]);
    await waitFor(() => expect(api.chamadasPara('commands/cmd-3/cancel', 'POST')).toHaveLength(1));
  });

  it('erro ao aprovar mostra a mensagem do servidor e mantém o cartão', async () => {
    instalarApiFalsa(rotas([{ metodo: 'POST', caminho: 'commands/cmd-1/confirm', ...erroDaApi(409, 'conflict', 'Comando não está aguardando confirmação') }]));
    render(<CentroDeComandoPage />);
    await screen.findByText('Parar a execução do teste');
    fireEvent.click(screen.getAllByRole('button', { name: /Confirmar ação/ })[0]);
    expect(await screen.findByText(/Comando não está aguardando confirmação/)).toBeTruthy();
    expect(screen.getByText('Parar a execução do teste')).toBeTruthy();
  });

  it('evento ao vivo entra no feed e dispara nova busca dos números', async () => {
    const api = instalarApiFalsa(rotas());
    render(<CentroDeComandoPage />);
    await screen.findByText('Parar execução');
    const es = FakeEventSource.ultima();
    act(() => es.abrir());
    const antes = api.chamadasPara('agents').length;
    act(() => es.emitir('agent', { id: 'a-1', slug: 'claude-code-a', status: 'error', last_seen_at: '2026-10-28T16:00:00Z' }));
    expect(await screen.findByText(/Agente claude-code-a está "error"/)).toBeTruthy();
    await waitFor(() => expect(api.chamadasPara('agents').length).toBeGreaterThan(antes));
  });
});
