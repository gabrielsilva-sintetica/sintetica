import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useTasks } from '../../features/tarefas/useTasks';
import { useProjects } from '../../features/projetos/useProjects';
import { useAgents } from '../../features/agentes/useAgents';
import { FakeEventSource } from './helpers/fake-event-source';
import { erroDaApi, instalarApiFalsa, lista, type Rota } from './helpers/fake-api';
import { AGENTE, CONTA, DEMANDA, PACKET, PROJETO, RUN, TAREFA } from './helpers/dados';

const SEGUNDA = { ...TAREFA, id: 't-2', title: 'Segunda tarefa', status: 'backlog', priority: 3, progress: 0 };

function rotasDeTarefas(extra: Rota[] = []): Rota[] {
  return [
    ...extra,
    lista('tasks', [TAREFA, SEGUNDA]),
    lista('runs', [RUN]),
    lista('agents', [AGENTE]),
    lista('packets', [PACKET]),
  ];
}

beforeEach(() => {
  FakeEventSource.instalar();
});

describe('useTasks', () => {
  it('carrega da API, liga o responsável pela execução e o passo atual', async () => {
    instalarApiFalsa(rotasDeTarefas());
    const { result } = renderHook(() => useTasks());
    expect(result.current.loading).toBe(true);
    expect(result.current.allTasks).toHaveLength(0);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeNull();
    const t1 = result.current.allTasks.find((t) => t.id === 't-1')!;
    expect(t1).toMatchObject({
      title: 'Tarefa da API falsa',
      assignee_agent_slug: 'claude-code-a',
      active_run_id: 'r-1',
      current_step: 'Rodando os testes',
      packet_code: 'PKT-20261028-001',
      progress: 40,
    });
    expect(result.current.demo).toBe(false);
  });

  it('erro: sem tarefas de exemplo, com mensagem, e reload refaz a busca', async () => {
    const api = instalarApiFalsa([{ caminho: /.*/, ...erroDaApi(500, 'internal', 'Erro interno da API') }]);
    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.error).toBe('Erro interno da API'));
    expect(result.current.allTasks).toHaveLength(0);
    api.definir(...rotasDeTarefas());
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.allTasks).toHaveLength(2));
    expect(result.current.error).toBeNull();
  });

  it('mover: sem confirmação pendente o servidor aplica e o cartão muda de coluna', async () => {
    const api = instalarApiFalsa(
      rotasDeTarefas([{ metodo: 'POST', caminho: 'tasks/t-1/move', resposta: { id: 't-1', status: 'running', demand_id: 'd-1', priority: 1 } }]),
    );
    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => {
      await result.current.moveTask('t-1', 'running');
    });
    expect(api.chamadasPara('tasks/t-1/move', 'POST')).toHaveLength(1);
    expect(api.chamadasPara('tasks/t-1/move', 'POST')[0].corpo).toEqual({ status: 'running' });
    expect(result.current.allTasks.find((t) => t.id === 't-1')!.status).toBe('running');
    expect(result.current.pendingConfirmation).toBeNull();
  });

  it('mover: confirmação do servidor mostra o cartão, mantém a coluna e só confirma no clique', async () => {
    const api = instalarApiFalsa(
      rotasDeTarefas([
        {
          metodo: 'POST',
          caminho: 'tasks/t-1/move',
          resposta: { id: 't-1', status: 'awaiting_confirmation', command_id: 'cmd-9', requires_confirmation: true, message: 'Iniciar a tarefa no agente?' },
        },
        { metodo: 'POST', caminho: 'commands/cmd-9/confirm', resposta: { id: 'cmd-9', status: 'pending' } },
      ]),
    );
    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => {
      await result.current.moveTask('t-1', 'running');
    });
    expect(result.current.pendingConfirmation).toMatchObject({
      taskId: 't-1',
      targetStatus: 'running',
      message: 'Iniciar a tarefa no agente?',
      confirmacao: { tipo: 'command', id: 'cmd-9' },
    });
    expect(result.current.allTasks.find((t) => t.id === 't-1')!.status).toBe('ready');
    expect(api.chamadasPara('commands/cmd-9')).toHaveLength(0);

    await act(async () => {
      await result.current.confirmPendingMove();
    });
    expect(api.chamadasPara('commands/cmd-9/confirm', 'POST')).toHaveLength(1);
    expect(result.current.pendingConfirmation).toBeNull();
  });

  it('mover: ação do agente pendente usa approve/reject do chat', async () => {
    const api = instalarApiFalsa(
      rotasDeTarefas([
        { metodo: 'POST', caminho: 'tasks/t-1/move', resposta: { pending_action: { id: 'pa-1', summary: 'Despachar o packet' } } },
        { metodo: 'POST', caminho: 'chat/actions/pa-1/reject', resposta: { ok: true } },
      ]),
    );
    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => {
      await result.current.moveTask('t-1', 'running');
    });
    expect(result.current.pendingConfirmation?.confirmacao).toEqual({ tipo: 'pending_action', id: 'pa-1', mensagem: 'Despachar o packet' });
    await act(async () => {
      await result.current.cancelPendingMove();
    });
    expect(api.chamadasPara('chat/actions/pa-1/reject', 'POST')).toHaveLength(1);
    expect(result.current.pendingConfirmation).toBeNull();
  });

  it('mover: erro do servidor reverte o cartão e mostra a mensagem', async () => {
    instalarApiFalsa(
      rotasDeTarefas([{ metodo: 'POST', caminho: 'tasks/t-2/move', ...erroDaApi(422, 'validation_failed', 'Transição de backlog para done não é permitida') }]),
    );
    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => {
      await result.current.moveTask('t-2', 'done');
    });
    expect(result.current.allTasks.find((t) => t.id === 't-2')!.status).toBe('backlog');
    expect(result.current.actionError).toContain('Transição de backlog para done não é permitida');
    act(() => result.current.clearActionError());
    expect(result.current.actionError).toBeNull();
  });

  it('ao vivo: evento task atualiza só a tarefa citada, e o mesmo evento duas vezes não duplica', async () => {
    instalarApiFalsa(rotasDeTarefas());
    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.loading).toBe(false));
    const es = FakeEventSource.ultima();
    act(() => es.abrir());
    const linha = { id: 't-1', project_id: 'p-1', title: 'Tarefa da API falsa', status: 'running', priority: 1, progress: 80, updated_at: '2026-10-28T13:00:00Z' };
    act(() => {
      es.emitir('task', linha);
      es.emitir('task', linha);
    });
    expect(result.current.allTasks).toHaveLength(2);
    expect(result.current.allTasks.find((t) => t.id === 't-1')).toMatchObject({ status: 'running', progress: 80 });
    expect(result.current.allTasks.find((t) => t.id === 't-2')!.status).toBe('backlog');
  });

  it('ao vivo: evento run e evento de progresso atualizam o passo atual da tarefa', async () => {
    instalarApiFalsa(rotasDeTarefas());
    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.loading).toBe(false));
    const es = FakeEventSource.ultima();
    act(() => es.abrir());
    act(() => es.emitir('run', { ...RUN, summary: 'Abrindo o PR', last_event_at: '2026-10-28T13:01:00Z' }));
    expect(result.current.allTasks.find((t) => t.id === 't-1')!.current_step).toBe('Abrindo o PR');
    act(() =>
      es.emitir(
        'event',
        { seq: 9, id: 'e-9', occurred_at: '2026-10-28T13:02:00Z', type: 'progress', severity: 'info', summary: 'x', data: { percent: 90, current_step: 'Revisando' }, task_id: 't-1', run_id: 'r-1' },
        9,
      ),
    );
    expect(result.current.allTasks.find((t) => t.id === 't-1')).toMatchObject({ progress: 90, current_step: 'Revisando' });
  });

  it('ao vivo: tarefa desconhecida refaz a busca em vez de inventar o cartão', async () => {
    const api = instalarApiFalsa(rotasDeTarefas());
    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.loading).toBe(false));
    const antes = api.chamadasPara('tasks', 'GET').length;
    api.definir(lista('tasks', [TAREFA, SEGUNDA, { ...SEGUNDA, id: 't-3', title: 'Terceira, criada agora' }]));
    const es = FakeEventSource.ultima();
    act(() => es.abrir());
    act(() => es.emitir('task', { id: 't-3', project_id: 'p-1', title: 'Terceira, criada agora', status: 'backlog', priority: 3, progress: 0, updated_at: '2026-10-28T13:05:00Z' }));
    await waitFor(() => expect(result.current.allTasks).toHaveLength(3));
    expect(api.chamadasPara('tasks', 'GET').length).toBeGreaterThan(antes);
  });

  it('queda e volta do fluxo refaz a busca (não perde o que aconteceu durante a queda)', async () => {
    const api = instalarApiFalsa(rotasDeTarefas());
    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.loading).toBe(false));
    const es = FakeEventSource.ultima();
    act(() => es.abrir());
    const antes = api.chamadasPara('tasks', 'GET').length;
    act(() => es.falhar());
    await waitFor(() => expect(FakeEventSource.instancias.length).toBe(2), { timeout: 3000 });
    act(() => FakeEventSource.ultima().abrir());
    await waitFor(() => expect(api.chamadasPara('tasks', 'GET').length).toBeGreaterThan(antes));
  });

  it('detalhe da tarefa selecionada traz critérios de aceite, tags e o corpo do packet', async () => {
    instalarApiFalsa(
      rotasDeTarefas([
        {
          caminho: 'tasks/t-1',
          resposta: {
            ...TAREFA,
            description_md: 'Descrição vinda do detalhe',
            acceptance: [{ id: 'A1', check: 'Kanban mostra as colunas', verify: 'manual' }],
            tags: ['front'],
            ref_commit: 'abc1234',
            assignee_agent_id: 'a-1',
          },
        },
        { caminho: 'packets/PKT-20261028-001', resposta: { ...PACKET, body: { title: 'Packet de teste', branch: 'feat/x' }, evidence: null } },
      ]),
    );
    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => result.current.setSelectedTaskId('t-1'));
    await waitFor(() => expect(result.current.selectedTask?.acceptance).toHaveLength(1));
    expect(result.current.selectedTask).toMatchObject({ description_md: 'Descrição vinda do detalhe', tags: ['front'], ref_commit: 'abc1234' });
    expect(result.current.selectedTask!.acceptance[0].text).toBe('Kanban mostra as colunas');
    await waitFor(() => expect(result.current.selectedTaskPacket?.summary).toBe('Packet de teste'));
  });

  it('demonstração: arrastar só mexe na tela e não chama a API', async () => {
    const { vi } = await import('vitest');
    vi.stubEnv('NEXT_PUBLIC_PAINEL_DEMO', '1');
    const api = instalarApiFalsa(rotasDeTarefas());
    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.demo).toBe(true);
    const alvo = result.current.allTasks.find((t) => t.status === 'backlog');
    expect(alvo).toBeTruthy();
    await act(async () => {
      await result.current.moveTask(alvo!.id, 'ready');
    });
    expect(result.current.allTasks.find((t) => t.id === alvo!.id)!.status).toBe('ready');
    expect(api.chamadas).toHaveLength(0);
  });
});

describe('useProjects', () => {
  it('calcula progresso, saúde e contagens a partir das tarefas reais', async () => {
    instalarApiFalsa([
      lista('projects', [PROJETO]),
      lista('demands', [DEMANDA, { ...DEMANDA, id: 'd-2', status: 'done' }]),
      lista('tasks', [TAREFA, { ...TAREFA, id: 't-9', status: 'blocked', progress: 20 }, { ...TAREFA, id: 't-8', status: 'done', progress: 100, demand_id: 'd-2' }]),
    ]);
    const { result } = renderHook(() => useProjects());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.allProjects[0]).toMatchObject({
      name: 'Painel A2A de Teste',
      progress: Math.round((40 + 20 + 100) / 3),
      health: 'warning',
      blocked_tasks_count: 1,
      total_demands: 2,
      completed_demands: 1,
    });
    expect(result.current.demands.find((d) => d.id === 'd-1')).toMatchObject({ total_tasks: 2, completed_tasks: 0 });
    expect(result.current.demands.find((d) => d.id === 'd-2')).toMatchObject({ total_tasks: 1, completed_tasks: 1 });
  });

  it('evento de tarefa que falha muda a saúde do projeto para crítico', async () => {
    instalarApiFalsa([lista('projects', [PROJETO]), lista('demands', []), lista('tasks', [TAREFA])]);
    const { result } = renderHook(() => useProjects());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.allProjects[0].health).toBe('healthy');
    const es = FakeEventSource.ultima();
    act(() => es.abrir());
    act(() => es.emitir('task', { id: 't-1', project_id: 'p-1', title: 'x', status: 'failed', priority: 1, progress: 40, updated_at: '2026-10-28T13:10:00Z' }));
    expect(result.current.allProjects[0].health).toBe('critical');
  });

  it('filtra por conceito usando as demandas da API', async () => {
    instalarApiFalsa([
      lista('projects', [PROJETO, { ...PROJETO, id: 'p-2', slug: 'outro', name: 'Outro projeto' }]),
      lista('demands', [DEMANDA, { ...DEMANDA, id: 'd-3', project_id: 'p-2', concept: 'infra' }]),
      lista('tasks', []),
    ]);
    const { result } = renderHook(() => useProjects());
    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => result.current.setSelectedConcept('infra'));
    expect(result.current.projects.map((p) => p.slug)).toEqual(['outro']);
  });
});

describe('useAgents', () => {
  const rotas = (): Rota[] => [lista('agents', [AGENTE, { ...AGENTE, id: 'a-2', slug: 'grok-bot-1', display_name: 'Grok', status: 'idle' }]), lista('accounts', [CONTA]), lista('runs', [RUN]), lista('tasks', [TAREFA])];

  it('mostra o que cada agente faz agora e o progresso da tarefa', async () => {
    instalarApiFalsa(rotas());
    const { result } = renderHook(() => useAgents());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.agents.find((a) => a.slug === 'claude-code-a')).toMatchObject({ active_run_id: 'r-1', current_step: 'Rodando os testes', progress_percent: 40 });
    expect(result.current.agents.find((a) => a.slug === 'grok-bot-1')).toMatchObject({ active_run_id: null, progress_percent: null });
    expect(result.current.accounts[0].label).toBe('claude-max-1');
  });

  it('auditoria só aparece quando um evento a traz (sem "ok" inventado)', async () => {
    instalarApiFalsa(rotas());
    const { result } = renderHook(() => useAgents());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.agents[0].audit_verdict).toBeUndefined();
    const es = FakeEventSource.ultima();
    act(() => es.abrir());
    act(() =>
      es.emitir(
        'event',
        { seq: 12, id: 'e-12', occurred_at: '2026-10-28T13:20:00Z', type: 'progress', severity: 'info', summary: 'x', data: { percent: 75, current_step: 'Quase', account: 'claude-max-1', audit: { verdict: 'attention', notes: ['Falta teste'] } }, run_id: 'r-1', task_id: 't-1' },
        12,
      ),
    );
    expect(result.current.agents.find((a) => a.slug === 'claude-code-a')).toMatchObject({
      progress_percent: 75,
      current_step: 'Quase',
      audit_verdict: 'attention',
      audit_notes: ['Falta teste'],
      active_account: 'claude-max-1',
    });
  });

  it('evento agent muda o status; account_limit_reached marca a conta e refaz a busca', async () => {
    const api = instalarApiFalsa(rotas());
    const { result } = renderHook(() => useAgents());
    await waitFor(() => expect(result.current.loading).toBe(false));
    const es = FakeEventSource.ultima();
    act(() => es.abrir());
    act(() => es.emitir('agent', { id: 'a-2', slug: 'grok-bot-1', status: 'offline', last_seen_at: '2026-10-28T13:30:00Z' }));
    expect(result.current.agents.find((a) => a.slug === 'grok-bot-1')!.status).toBe('offline');

    const antes = api.chamadasPara('accounts').length;
    act(() =>
      es.emitir(
        'event',
        { seq: 13, id: 'e-13', occurred_at: '2026-10-28T13:31:00Z', type: 'account_limit_reached', severity: 'warning', summary: 'Limite', data: { tool: 'claude_code', account: 'claude-max-1', resets_at: '2026-10-28T18:00:00Z' } },
        13,
      ),
    );
    expect(result.current.accounts[0]).toMatchObject({ state: 'limit_reached', limit_resets_at: '2026-10-28T18:00:00Z' });
    await waitFor(() => expect(api.chamadasPara('accounts').length).toBeGreaterThan(antes));
  });
});
