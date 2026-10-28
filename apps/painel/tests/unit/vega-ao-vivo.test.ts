// O Vega ao vivo: o evento real do SSE (formato do StreamHub) vira o evento do contrato 02 da tabela de reações.
import { describe, expect, it } from 'vitest';
import { reacaoDoEvento } from '@painel/vega';
import { paraEventoVivo } from '../../lib/vega-ao-vivo';
import type { StreamEventPayload } from '../../lib/api-client';

const doSse = (tipo: StreamEventPayload['type'], data: unknown): StreamEventPayload => ({
  seq: 7,
  type: tipo,
  source: 'painel-api',
  summary: 'resumo',
  timestamp: '2026-10-28T20:00:00Z',
  data,
});

describe('paraEventoVivo', () => {
  it('leva type, severity, summary e data do evento do contrato 02', () => {
    const e = paraEventoVivo(
      doSse('event', { seq: 7, type: 'packet_failed', severity: 'error', summary: 'falhou o build', data: { tool: 'cursor' } }),
    );
    expect(e).toEqual({ type: 'packet_failed', severity: 'error', summary: 'falhou o build', data: { tool: 'cursor' } });
    expect(reacaoDoEvento(e!).estado).toBe('erro');
  });

  it('progress com state waiting põe o Vega esperando você', () => {
    const e = paraEventoVivo(doSse('event', { type: 'progress', severity: 'info', data: { state: 'waiting' } }));
    expect(reacaoDoEvento(e!).estado).toBe('esperando_voce');
  });

  it('ignora o que não é evento do contrato 02', () => {
    expect(paraEventoVivo(doSse('run', { state: 'working', tool: 'gpt' }))).toBeNull();
    expect(paraEventoVivo(doSse('ping', {}))).toBeNull();
    expect(paraEventoVivo(doSse('event', { type: 'tipo_que_nao_existe' }))).toBeNull();
    expect(paraEventoVivo(doSse('event', 'texto'))).toBeNull();
  });

  it('severidade fora do contrato e data que não é objeto ficam de fora, sem inventar valor', () => {
    expect(paraEventoVivo(doSse('event', { type: 'note', severity: 'urgente', data: [1, 2] }))).toEqual({
      type: 'note',
      severity: undefined,
      summary: undefined,
      data: undefined,
    });
  });
});
