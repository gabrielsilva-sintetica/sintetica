// D3: o Distilla no chat — evento `subagent`, o cartão ao vivo, o histórico (bloco `execucoes`) e a máscara do Vega.
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { interpretarEvento, novoTurno, reduzirTurno, TEXTO_DO_SUBAGENTE_MAX, type EventoChat } from '../../features/chat/lib/eventos';
import { execucoesDoConteudo, mapearConversaCompleta } from '../../features/chat/lib/chat-api';
import { ExecucoesDoVega } from '../../features/chat/components/ExecucoesDoVega';

const ev = (event: string, dados: unknown) => interpretarEvento({ event, data: JSON.stringify(dados) });
const sub = (dados: Record<string, unknown>) => ev('subagent', { tool_use_id: 'tu_d', agent: 'distilla', name: 'Distilla', ...dados });

function rodar(eventos: (EventoChat | null)[]) {
  return eventos.reduce((t, e) => (e ? reduzirTurno(t, e) : t), novoTurno());
}

describe('evento subagent', () => {
  it('lê só o Distilla, com fase conhecida', () => {
    expect(sub({ phase: 'start', mode: 'polimento', total_rounds: 5, summary: 'polir o chat' })).toEqual({
      tipo: 'subagente', toolUseId: 'tu_d', agent: 'distilla', name: 'Distilla', phase: 'start', mode: 'polimento', totalRounds: 5, summary: 'polir o chat',
    });
    expect(ev('subagent', { tool_use_id: 'x', agent: 'outro', phase: 'start' })).toBeNull();
    expect(sub({ phase: 'qualquer' })).toBeNull();
  });

  it('o turno monta o cartão: rodadas com lente e resumo, passo, texto limitado e fim', () => {
    const t = rodar([
      ev('tool_call', { tool_use_id: 'tu_d', name: 'invocar_distilla', class: 'internal_write', summary: 'Distilla (polimento 5x): chat' }),
      sub({ phase: 'start', mode: 'polimento', total_rounds: 2, summary: 'polir o chat' }),
      sub({ phase: 'round_start', round: 1, summary: 'Estrutura e hierarquia' }),
      sub({ phase: 'tool', round: 1, summary: 'buscou "hierarquia": 4 trecho(s)' }),
      sub({ phase: 'text', round: 1, text: 'x'.repeat(TEXTO_DO_SUBAGENTE_MAX + 50) }),
    ]);
    const s = t.subagentes[0]!;
    expect(s.status).toBe('running');
    expect(s.rounds).toEqual([{ round: 1, lens: 'Estrutura e hierarquia' }]);
    expect(s.passo).toContain('buscou');
    expect(s.texto.length).toBe(TEXTO_DO_SUBAGENTE_MAX);

    const fim = rodar([
      sub({ phase: 'start', mode: 'polimento', total_rounds: 2 }),
      sub({ phase: 'round_start', round: 1, summary: 'Estrutura e hierarquia' }),
      sub({ phase: 'round_done', round: 1, summary: '3 achados', ok: true }),
      sub({ phase: 'round_start', round: 2, summary: 'Responsividade e toque' }),
      sub({ phase: 'round_done', round: 2, summary: '2 mudanças', ok: true }),
      sub({ phase: 'done', ok: true, summary: '2 de 2 rodadas' }),
    ]).subagentes[0]!;
    expect(fim.status).toBe('done');
    expect(fim.rounds.map((r) => r.summary)).toEqual(['3 achados', '2 mudanças']);
    expect(fim.passo).toBeUndefined();
    expect(fim.summary).toBe('2 de 2 rodadas');
  });
});

describe('histórico: bloco execucoes da painel-api', () => {
  const conteudo = [
    { type: 'text', text: 'Feito.' },
    {
      type: 'execucoes',
      ferramentas: [
        { tool_use_id: 'a', name: 'listar_projetos', class: 'read', summary: 'Listando projetos', ok: true, result: '2 itens' },
        { tool_use_id: 'tu_d', name: 'invocar_distilla', class: 'internal_write', summary: 'Distilla (polimento 5x)', ok: true, result: 'Distilla: 5 de 5' },
      ],
      subagentes: [
        {
          tool_use_id: 'tu_d', agent: 'distilla', name: 'Distilla', mode: 'polimento', total_rounds: 5, mission: 'polir o chat',
          rounds: [{ round: 1, lens: 'Estrutura e hierarquia', summary: '3 achados', ok: true }], summary: '5 de 5', status: 'done',
        },
        { tool_use_id: 'z', agent: 'distilla', name: 'Distilla', mode: 'plano', rounds: [], status: 'running' },
      ],
    },
  ];

  it('volta como ferramentas e cartões; o que ficou rodando conta como parcial', () => {
    const r = execucoesDoConteudo(conteudo);
    expect(r.toolCalls.map((t) => [t.name, t.status, t.resultSummary])).toEqual([
      ['listar_projetos', 'completed', '2 itens'],
      ['invocar_distilla', 'completed', 'Distilla: 5 de 5'],
    ]);
    expect(r.subagentes[0]).toMatchObject({ mode: 'polimento', totalRounds: 5, status: 'done', mission: 'polir o chat' });
    expect(r.subagentes[1]!.status).toBe('partial');
  });

  it('a mensagem do Vega reaberta traz as execuções; resposta só de ferramenta também aparece', () => {
    const c = mapearConversaCompleta({
      id: 't1', title: 'x', messages: [
        { id: 'm1', role: 'assistant', content: conteudo, created_at: '2026-10-30T00:00:00Z' },
        { id: 'm2', role: 'assistant', content: [{ type: 'text', text: '' }, { type: 'execucoes', ferramentas: [{ tool_use_id: 'b', name: 'ver_frota', class: 'read', summary: 'Vendo a frota', ok: false }], subagentes: [] }], created_at: '2026-10-30T00:01:00Z' },
      ],
    });
    expect(c.messages[0]!.subagentes?.[0]?.name).toBe('Distilla');
    expect(c.messages[1]!.toolCalls?.[0]?.status).toBe('failed');
  });
});

describe('ExecucoesDoVega', () => {
  it('máscara do Vega com os passos, e o Distilla no lugar da ferramenta que o chamou', () => {
    const r = execucoesDoConteudo([{ type: 'execucoes', ...conteudoDoTeste() }]);
    const { container } = render(<ExecucoesDoVega tools={r.toolCalls} subagentes={r.subagentes} />);
    expect(screen.getByRole('button', { name: /Vega executou/ }).getAttribute('aria-expanded')).toBe('false');
    expect(container.querySelector('.vega-mascara')).not.toBeNull();
    const cartao = screen.getByRole('region', { name: /Distilla, subagente de front-end: Polimento 5x, pronto/ });
    expect(cartao).toBeTruthy();
    expect(screen.getAllByRole('listitem').filter((li) => li.getAttribute('data-estado') === 'feita')).toHaveLength(1);
    expect(screen.getByText('O que cada rodada entregou')).toBeTruthy();
  });

  it('ao vivo: lista aberta, máscara animada e o passo do Distilla anunciado', () => {
    const t = rodar([
      ev('tool_call', { tool_use_id: 'a', name: 'listar_projetos', class: 'read', summary: 'Listando projetos' }),
      ev('tool_call', { tool_use_id: 'tu_d', name: 'invocar_distilla', class: 'internal_write', summary: 'Distilla' }),
      sub({ phase: 'start', mode: 'polimento', total_rounds: 5 }),
      sub({ phase: 'round_start', round: 1, summary: 'Estrutura e hierarquia' }),
      sub({ phase: 'tool', round: 1, summary: 'leu topicos/35' }),
    ]);
    const { container } = render(<ExecucoesDoVega tools={t.tools} subagentes={t.subagentes} aoVivo />);
    expect(screen.getByRole('button', { name: /Vega executando/ }).getAttribute('aria-expanded')).toBe('true');
    expect(container.querySelector('.vega-mascara[data-animado]')).not.toBeNull();
    expect(screen.getByText('leu topicos/35')).toBeTruthy();
    expect(container.querySelector('[aria-current="step"]')).not.toBeNull();
  });
});

function conteudoDoTeste() {
  return {
    ferramentas: [
      { tool_use_id: 'a', name: 'listar_projetos', class: 'read', summary: 'Listando projetos', ok: true, result: '2 itens' },
      { tool_use_id: 'tu_d', name: 'invocar_distilla', class: 'internal_write', summary: 'Distilla', ok: true },
    ],
    subagentes: [
      {
        tool_use_id: 'tu_d', agent: 'distilla', name: 'Distilla', mode: 'polimento', total_rounds: 5,
        rounds: [{ round: 1, lens: 'Estrutura e hierarquia', summary: '3 achados', ok: true }], summary: '1 de 5', status: 'done',
      },
    ],
  };
}
