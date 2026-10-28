import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StreamHub, getStreamHub, normalizarEventoSse } from '../../lib/stream-hub';
import { useLiveStream } from '../../lib/use-live-stream';
import { FakeEventSource } from './helpers/fake-event-source';

const LINHA_EVENTO = {
  seq: 7,
  id: 'e-7',
  occurred_at: '2026-10-28T12:00:00Z',
  type: 'progress',
  severity: 'info',
  summary: 'Fez metade',
  data: { percent: 50 },
  task_id: 't-1',
  run_id: 'r-1',
};

describe('normalizarEventoSse', () => {
  it('evento do banco: usa o id SSE como seq e o resumo do servidor', () => {
    const r = normalizarEventoSse('event', '7', JSON.stringify(LINHA_EVENTO));
    expect(r?.evento).toMatchObject({ seq: 7, type: 'event', summary: 'Fez metade', timestamp: '2026-10-28T12:00:00Z' });
    expect(r?.chave).toBe('event:7');
    expect((r?.evento.data as { task_id: string }).task_id).toBe('t-1');
  });

  it('JSON inválido é descartado', () => {
    expect(normalizarEventoSse('event', '1', '{nao e json')).toBeNull();
  });

  it('resume run, task, agent, command e pending_action em português', () => {
    expect(normalizarEventoSse('run', '', JSON.stringify({ id: 'r', state: 'working', tool: 'claude_code' }))?.evento.summary).toContain('working');
    expect(normalizarEventoSse('task', '', JSON.stringify({ id: 't', title: 'Kanban', status: 'done', progress: 100 }))?.evento.summary).toBe('Tarefa "Kanban" agora em "done" (100%)');
    expect(normalizarEventoSse('agent', '', JSON.stringify({ id: 'a', slug: 'grok-bot-1', status: 'online' }))?.evento.summary).toContain('grok-bot-1');
    expect(normalizarEventoSse('command', '3', JSON.stringify({ id: 'c', seq: 3, kind: 'pause', status: 'pending' }))?.evento.summary).toContain('pause');
    expect(normalizarEventoSse('pending_action', '', JSON.stringify({ id: 'p', summary: 'Despachar packet' }))?.evento.summary).toContain('Despachar packet');
  });

  it('gravidade error/critical vira status danger', () => {
    const r = normalizarEventoSse('event', '9', JSON.stringify({ ...LINHA_EVENTO, seq: 9, severity: 'critical' }));
    expect(r?.evento.status).toBe('danger');
  });
});

describe('StreamHub', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    FakeEventSource.instalar();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  function criar() {
    return new StreamHub({ url: '/api/stream', reconnectBaseMs: 100, createSource: (u) => new FakeEventSource(u) });
  }

  it('abre uma única conexão para vários retentores e fecha quando o último sai', () => {
    const hub = criar();
    const a = hub.retain();
    const b = hub.retain();
    expect(FakeEventSource.instancias).toHaveLength(1);
    a();
    expect(FakeEventSource.ativas()).toHaveLength(1);
    b();
    expect(FakeEventSource.ativas()).toHaveLength(0);
    expect(hub.getSnapshot().status).toBe('idle');
  });

  it('não repete o mesmo evento (mesmo seq) nem o mesmo snapshot', () => {
    const hub = criar();
    hub.retain();
    const es = FakeEventSource.ultima();
    es.abrir();
    const recebidos: string[] = [];
    hub.onEvent((e) => recebidos.push(e.summary));
    es.emitir('event', LINHA_EVENTO, 7);
    es.emitir('event', LINHA_EVENTO, 7);
    es.emitir('task', { id: 't', title: 'X', status: 'running', progress: 10, updated_at: '2026-10-28T12:00:01Z' });
    es.emitir('task', { id: 't', title: 'X', status: 'running', progress: 10, updated_at: '2026-10-28T12:00:01Z' });
    es.emitir('task', { id: 't', title: 'X', status: 'running', progress: 20, updated_at: '2026-10-28T12:00:02Z' });
    expect(recebidos).toHaveLength(3);
    expect(hub.getSnapshot().events).toHaveLength(3);
    expect(hub.getSnapshot().lastEventId).toBe(7);
  });

  it('ping não entra na lista', () => {
    const hub = criar();
    hub.retain();
    const es = FakeEventSource.ultima();
    es.abrir();
    es.emitir('ping', {});
    expect(hub.getSnapshot().events).toHaveLength(0);
  });

  it('reconecta com recuo, pede after_seq do último evento e avisa o resync', () => {
    const hub = criar();
    const resync = vi.fn();
    hub.onResync(resync);
    hub.retain();
    const primeira = FakeEventSource.ultima();
    primeira.abrir();
    primeira.emitir('event', LINHA_EVENTO, 7);
    expect(hub.getSnapshot().status).toBe('connected');

    primeira.falhar();
    expect(primeira.fechado).toBe(true);
    expect(hub.getSnapshot().status).toBe('reconnecting');
    expect(FakeEventSource.instancias).toHaveLength(1);

    vi.advanceTimersByTime(100);
    expect(FakeEventSource.instancias).toHaveLength(2);
    const segunda = FakeEventSource.ultima();
    expect(segunda.url).toBe('/api/stream?after_seq=7');
    segunda.abrir();
    expect(hub.getSnapshot().status).toBe('connected');
    expect(resync).toHaveBeenCalledTimes(1);

    // o servidor reenvia o evento 7 junto com o 8: só o 8 é novo
    segunda.emitir('event', LINHA_EVENTO, 7);
    segunda.emitir('event', { ...LINHA_EVENTO, seq: 8, id: 'e-8', summary: 'Quase lá' }, 8);
    expect(hub.getSnapshot().events.map((e) => e.summary)).toEqual(['Quase lá', 'Fez metade']);
  });

  it('o recuo dobra a cada falha seguida e vira "error" depois de várias', () => {
    const hub = criar();
    hub.retain();
    for (let i = 0; i < 4; i++) {
      FakeEventSource.ultima().falhar();
      vi.advanceTimersByTime(100 * 2 ** i);
    }
    expect(hub.getSnapshot().status).toBe('error');
    expect(FakeEventSource.instancias.length).toBeGreaterThanOrEqual(5);
  });

  it('sair cancela a reconexão agendada', () => {
    const hub = criar();
    const liberar = hub.retain();
    FakeEventSource.ultima().falhar();
    liberar();
    vi.advanceTimersByTime(60_000);
    expect(FakeEventSource.instancias).toHaveLength(1);
  });
});

describe('useLiveStream', () => {
  beforeEach(() => {
    FakeEventSource.instalar();
  });

  it('entrega cada evento uma vez ao onEvent e mostra a lista (mais novo primeiro)', () => {
    const onEvent = vi.fn();
    const { result } = renderHook(() => useLiveStream({ onEvent }));
    const es = FakeEventSource.ultima();
    act(() => es.abrir());
    expect(result.current.status).toBe('connected');
    act(() => {
      es.emitir('event', LINHA_EVENTO, 7);
      es.emitir('event', { ...LINHA_EVENTO, seq: 8, id: 'e-8', summary: 'Segundo' }, 8);
      es.emitir('event', { ...LINHA_EVENTO, seq: 8, id: 'e-8', summary: 'Segundo' }, 8);
    });
    expect(onEvent).toHaveBeenCalledTimes(2);
    expect(result.current.events.map((e) => e.summary)).toEqual(['Segundo', 'Fez metade']);
    expect(result.current.lastEventId).toBe(8);
  });

  it('função onEvent nova a cada render NÃO reconecta o fluxo', () => {
    const { rerender } = renderHook(({ n }) => useLiveStream({ onEvent: () => void n }), { initialProps: { n: 1 } });
    rerender({ n: 2 });
    rerender({ n: 3 });
    expect(FakeEventSource.instancias).toHaveLength(1);
    expect(FakeEventSource.ativas()).toHaveLength(1);
  });

  it('dois componentes compartilham a mesma conexão', () => {
    renderHook(() => useLiveStream());
    renderHook(() => useLiveStream());
    expect(FakeEventSource.instancias).toHaveLength(1);
  });

  it('enabled=false não abre conexão', () => {
    const { result } = renderHook(() => useLiveStream({ enabled: false }));
    expect(FakeEventSource.instancias).toHaveLength(0);
    expect(result.current.status).toBe('idle');
  });

  it('desmontar fecha a conexão', () => {
    const { unmount } = renderHook(() => useLiveStream());
    unmount();
    expect(FakeEventSource.ativas()).toHaveLength(0);
    expect(getStreamHub('/api/stream').getSnapshot().status).toBe('idle');
  });

  it('eventos iniciais (só da demonstração) vêm depois dos ao vivo', () => {
    const inicial = [{ seq: 1, type: 'agent' as const, source: 'x', summary: 'de exemplo', timestamp: 't' }];
    const { result } = renderHook(() => useLiveStream({ initialEvents: inicial, enabled: false }));
    expect(result.current.events.map((e) => e.summary)).toEqual(['de exemplo']);
    expect(React).toBeDefined();
  });
});
