// O Atlas no chat do VEGA gerenciado — evento `subagent` com agent "atlas", o cartão ao vivo e depois, e o histórico.
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { interpretarEvento, novoTurno, reduzirTurno, type EventoChat } from '../../features/chat/lib/eventos';
import { execucoesDoConteudo } from '../../features/chat/lib/chat-api';
import { ExecucoesDoVega } from '../../features/chat/components/ExecucoesDoVega';

const ev = (event: string, dados: unknown) => interpretarEvento({ event, data: JSON.stringify(dados) });
const sub = (dados: Record<string, unknown>) => ev('subagent', { tool_use_id: 'tu_a', agent: 'atlas', name: 'Atlas', ...dados });
const rodar = (eventos: (EventoChat | null)[]) => eventos.reduce((t, e) => (e ? reduzirTurno(t, e) : t), novoTurno());

describe('Atlas: evento subagent', () => {
  it('lê o Atlas como subagente, com o nome padrão', () => {
    expect(sub({ phase: 'start', summary: 'Criar a tarefa X' })).toEqual({ tipo: 'subagente', toolUseId: 'tu_a', agent: 'atlas', name: 'Atlas', phase: 'start', summary: 'Criar a tarefa X' });
    expect((ev('subagent', { tool_use_id: 'y', agent: 'atlas', phase: 'start' }) as { name: string }).name).toBe('Atlas');
  });

  it('o turno monta o cartão: pedido, passos e resultado', () => {
    const t = rodar([
      ev('tool_call', { tool_use_id: 'tu_a', name: 'pedir_ao_atlas', class: 'read', summary: 'executar_no_painel' }),
      sub({ phase: 'start', summary: 'Criar a tarefa X no painel-a2a' }),
    ]);
    expect(t.subagentes[0]!.status).toBe('running');
    const fim = rodar([
      sub({ phase: 'start', summary: 'Criar a tarefa X no painel-a2a' }),
      sub({ phase: 'round_start', round: 1, total_rounds: 2, summary: 'tarefas e demandas' }),
      sub({ phase: 'round_done', round: 1, summary: '1 operação aplicada', ok: true }),
      sub({ phase: 'round_start', round: 2, total_rounds: 2, summary: 'tarefa' }),
      sub({ phase: 'round_done', round: 2, summary: 'tarefa lida', ok: true }),
      sub({ phase: 'done', ok: true, summary: 'id b90cd283 · 7 s · US$ 0.0036' }),
    ]).subagentes[0]!;
    expect(fim.status).toBe('done');
    expect(fim.rounds.map((r) => [r.lens, r.summary])).toEqual([['tarefas e demandas', '1 operação aplicada'], ['tarefa', 'tarefa lida']]);
    expect(fim.summary).toContain('b90cd283');
  });
});

describe('Atlas: cartão no chat', () => {
  it('ao vivo: identidade, pedido e estado "carregando o céu"', () => {
    const t = rodar([ev('tool_call', { tool_use_id: 'tu_a', name: 'pedir_ao_atlas', class: 'read', summary: 'x' }), sub({ phase: 'start', summary: 'Criar a tarefa X' })]);
    render(<ExecucoesDoVega tools={t.tools} subagentes={t.subagentes} aoVivo />);
    expect(screen.getByLabelText(/Atlas, camada 1: carregando o céu/)).toBeTruthy();
    expect(screen.getByText('Criar a tarefa X')).toBeTruthy();
    expect(screen.getByText(/camada 1 · executa no painel/)).toBeTruthy();
  });

  it('na conversa reaberta: passos e resultado pelo bloco execucoes', () => {
    const { subagentes } = execucoesDoConteudo([
      { type: 'text', text: 'Feito.' },
      {
        type: 'execucoes',
        ferramentas: [{ tool_use_id: 'tu_a', name: 'pedir_ao_atlas', class: 'read', summary: 'x', ok: true }],
        subagentes: [
          {
            tool_use_id: 'tu_a', agent: 'atlas', name: 'Atlas', mission: 'Criar a tarefa X', status: 'done', summary: 'tarefa criada',
            rounds: [{ round: 1, lens: 'tarefas e demandas', summary: '1 operação aplicada', ok: true }],
          },
        ],
      },
    ]);
    expect(subagentes).toHaveLength(1);
    expect(subagentes[0]!.agent).toBe('atlas');
    render(<ExecucoesDoVega tools={[]} subagentes={subagentes} />);
    expect(screen.getByLabelText(/Atlas, camada 1: entregue/)).toBeTruthy();
    expect(screen.getByText('tarefas e demandas')).toBeTruthy();
    expect(screen.getByText('tarefa criada')).toBeTruthy();
  });
});
