// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  alvoDeFerramenta,
  codigoDePacketDe,
  detalheDaAcao,
  interpretarEvento,
  novoTurno,
  reduzirTurno,
  statusDaConfirmacao,
  type EventoChat,
} from '../../features/chat/lib/eventos';

const ev = (event: string, dados: unknown) => interpretarEvento({ event, data: JSON.stringify(dados) });

describe('interpretarEvento: todos os eventos do contrato', () => {
  it('layer', () => {
    expect(ev('layer', { layer: 'scout', model: 'claude-haiku-5-5', effort: 'low', delegated: true })).toEqual({
      tipo: 'layer', layer: 'scout', model: 'claude-haiku-5-5', effort: 'low', delegated: true,
    });
    expect(ev('layer', { layer: 'desconhecida' })).toBeNull();
  });

  it('text_delta', () => {
    expect(ev('text_delta', { text: 'Olá, ' })).toEqual({ tipo: 'texto', texto: 'Olá, ' });
    expect(ev('text_delta', {})).toBeNull();
  });

  it('tool_call e tool_result', () => {
    expect(ev('tool_call', { tool_use_id: 't1', name: 'listar_projetos', class: 'read', summary: 'Lista' })).toEqual({
      tipo: 'tool_call', toolUseId: 't1', name: 'listar_projetos', classe: 'read', summary: 'Lista',
    });
    expect(ev('tool_result', { tool_use_id: 't1', name: 'listar_projetos', ok: false, summary: 'falhou', flagged: true })).toEqual({
      tipo: 'tool_result', toolUseId: 't1', name: 'listar_projetos', ok: false, summary: 'falhou', flagged: true,
    });
  });

  it('confirmation_request', () => {
    expect(ev('confirmation_request', { action_id: 'a1', tool: 'despachar_packet', summary: 'x', expires_at: '2026-10-28T12:00:00Z' })).toEqual({
      tipo: 'confirmacao', actionId: 'a1', tool: 'despachar_packet', summary: 'x', expiresAt: '2026-10-28T12:00:00Z',
    });
    expect(ev('confirmation_request', { action_id: 'a1', tool: 't', summary: 'x', expires_at: null })).toMatchObject({ expiresAt: null });
    expect(ev('confirmation_request', { tool: 't' })).toBeNull();
  });

  it('usage, com campos faltando virando zero', () => {
    expect(
      ev('usage', { layer: 'manager', model: 'claude-opus-5-5', input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 9, cost_usd: 0.02, thread_spent_usd: 0.3, ceiling_usd: 1.2, warn: 'near_ceiling' }),
    ).toEqual({
      tipo: 'uso',
      uso: { layer: 'manager', model: 'claude-opus-5-5', inputTokens: 10, outputTokens: 5, cacheCreationInputTokens: 0, cacheReadInputTokens: 9, costUsd: 0.02, threadSpentUsd: 0.3, ceilingUsd: 1.2, warn: 'near_ceiling' },
    });
    expect(ev('usage', { layer: 'manager', model: 'm', cost_usd: 0.01 })).toMatchObject({ uso: { inputTokens: 0, ceilingUsd: 0 } });
  });

  it('done, error e action', () => {
    expect(ev('done', { stop_reason: 'awaiting_confirmation', turn_cost_usd: 0.01, thread_spent_usd: 0.02, tool_rounds: 2 })).toEqual({
      tipo: 'fim', stopReason: 'awaiting_confirmation', turnCostUsd: 0.01, threadSpentUsd: 0.02, toolRounds: 2,
    });
    expect(ev('error', { code: 'cost_ceiling', message: 'Teto atingido.' })).toEqual({ tipo: 'erro', code: 'cost_ceiling', message: 'Teto atingido.' });
    expect(ev('action', { id: 'a1', action_id: 'a1', status: 'executed', tool: 'despachar_packet', result: { kind: 'start_task', target: { agent: 'grok-bot-1' } } })).toMatchObject({
      tipo: 'acao', actionId: 'a1', status: 'executed',
    });
  });

  it('ignora evento desconhecido e JSON inválido', () => {
    expect(ev('ping', {})).toBeNull();
    expect(interpretarEvento({ event: 'text_delta', data: '{quebrado' })).toBeNull();
  });
});

describe('reduzirTurno', () => {
  const rodar = (...eventos: (EventoChat | null)[]) =>
    eventos.reduce((t, e) => (e ? reduzirTurno(t, e) : t), novoTurno());

  it('texto em pedaços acumula e a camada do texto é a do manager', () => {
    const t = rodar(
      ev('layer', { layer: 'scout', model: 'haiku', effort: 'low', delegated: true }),
      ev('layer', { layer: 'manager', model: 'opus', effort: 'medium', delegated: false }),
      ev('text_delta', { text: 'Olá, ' }),
      ev('text_delta', { text: 'tudo bem?' }),
    );
    expect(t.texto).toBe('Olá, tudo bem?');
    expect(t.layerDoTexto).toBe('manager');
    expect(t.model).toBe('opus');
    expect(t.delegated).toBe(false);
  });

  it('ferramenta: chamada, resultado, sinalizada e resultado sem chamada', () => {
    const t = rodar(
      ev('tool_call', { tool_use_id: 't1', name: 'ler', class: 'read', summary: 'lê' }),
      ev('tool_result', { tool_use_id: 't1', name: 'ler', ok: true, summary: '3 itens' }),
      ev('tool_call', { tool_use_id: 't2', name: 'ler_repo', class: 'read', summary: 'lê repo' }),
      ev('tool_result', { tool_use_id: 't2', name: 'ler_repo', ok: true, summary: 'tinha instrução', flagged: true }),
      ev('tool_result', { tool_use_id: 't3', name: 'solta', ok: false, summary: 'erro' }),
    );
    expect(t.tools.map((x) => [x.toolUseId, x.status])).toEqual([['t1', 'completed'], ['t2', 'flagged'], ['t3', 'failed']]);
    expect(t.tools[0].resultSummary).toBe('3 itens');
    expect(typeof t.tools[0].durationMs).toBe('number');
  });

  it('confirmação acende o grafo e o fim com awaiting_confirmation mantém o despacho em curso', () => {
    const t = rodar(
      ev('tool_call', { tool_use_id: 'c1', name: 'despachar_packet', class: 'confirm', summary: 'Despachar' }),
      ev('confirmation_request', { action_id: 'a1', tool: 'despachar_packet', summary: 'Despachar', expires_at: '2026-10-28T12:00:00Z' }),
      ev('done', { stop_reason: 'awaiting_confirmation', turn_cost_usd: 0, thread_spent_usd: 0.1, tool_rounds: 1 }),
    );
    expect(t.confirmacao).toMatchObject({ actionId: 'a1', status: 'pending', targetAgent: 'grok' });
    expect(t.roteamento).toEqual({ ativo: 'grok', ultimo: 'grok', despachando: true });
    expect(t.fim?.stopReason).toBe('awaiting_confirmation');
  });

  it('o clique aprovado leva o grafo para a ferramenta do comando; recusado apaga o foco', () => {
    const base = rodar(ev('confirmation_request', { action_id: 'a1', tool: 'despachar_packet', summary: 's', expires_at: null }));
    const aprovado = reduzirTurno(base, interpretarEvento({ event: 'action', data: JSON.stringify({ action_id: 'a1', status: 'executed', tool: 'despachar_packet', result: { kind: 'start_task', target: { agent: 'grok-bot-1', tool: 'claude_code' } } }) })!);
    expect(aprovado.roteamento).toEqual({ ativo: 'claude_code', ultimo: 'claude_code', despachando: false });
    const recusado = reduzirTurno(base, interpretarEvento({ event: 'action', data: JSON.stringify({ action_id: 'a1', status: 'rejected', tool: 'despachar_packet', result: {} }) })!);
    expect(recusado.roteamento.ativo).toBeNull();
    expect(recusado.roteamento.despachando).toBe(false);
  });

  it('usage e done atualizam o gasto da conversa', () => {
    const t = rodar(
      ev('usage', { layer: 'manager', model: 'opus', cost_usd: 0.02, thread_spent_usd: 0.1, ceiling_usd: 1.2 }),
      ev('done', { stop_reason: 'end_turn', turn_cost_usd: 0.02, thread_spent_usd: 0.12, tool_rounds: 0 }),
    );
    expect(t.uso).toMatchObject({ ceilingUsd: 1.2, threadSpentUsd: 0.12 });
  });

  it('error vira estado de erro do turno', () => {
    const t = rodar(ev('error', { code: 'cost_ceiling', message: 'Teto da conversa atingido.' }));
    expect(t.erro).toEqual({ code: 'cost_ceiling', message: 'Teto da conversa atingido.' });
  });
});

describe('auxiliares', () => {
  it('traduz status da API para o cartão', () => {
    expect(statusDaConfirmacao('executed')).toBe('approved');
    expect(statusDaConfirmacao('rejected')).toBe('rejected');
    expect(statusDaConfirmacao('expired')).toBe('expired');
    expect(statusDaConfirmacao('failed')).toBe('failed');
    expect(statusDaConfirmacao('qualquer')).toBe('pending');
  });

  it('detalhe da ação aprovada vem do resultado gravado, não de texto inventado', () => {
    const a = interpretarEvento({ event: 'action', data: JSON.stringify({ action_id: 'a', status: 'executed', tool: 'despachar_packet', result: { kind: 'start_task', target: { agent: 'grok-bot-1' } } }) });
    expect(detalheDaAcao(a as never)).toBe('Comando start_task criado para grok-bot-1.');
    const f = interpretarEvento({ event: 'action', data: JSON.stringify({ action_id: 'a', status: 'failed', tool: 't', result: {}, error: { code: 'validation_failed', message: 'Packet inexistente' } }) });
    expect(detalheDaAcao(f as never)).toBe('Packet inexistente');
  });

  it('ferramenta -> alvo e código de packet', () => {
    expect(alvoDeFerramenta('iniciar_job_colab')).toBe('colab');
    expect(alvoDeFerramenta('delegar_cursor')).toBe('cursor');
    expect(alvoDeFerramenta('listar_projetos')).toBeNull();
    expect(codigoDePacketDe({ summary: 'Despachar PKT-20261028-003 ao Claude Code' })).toBe('PKT-20261028-003');
    expect(codigoDePacketDe({ summary: 'nada', resultSummary: 'ok' })).toBeNull();
  });
});
