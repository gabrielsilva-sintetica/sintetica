// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ApiError } from '../../lib/http';
import { mapearConversaCompleta, mapearConversaDaLista, textoDeConteudo } from '../../features/chat/lib/chat-api';
import { executarTurno, servidorGravouSoOUsuario, servidorJaGravou } from '../../features/chat/lib/turno';
import type { EventoChat } from '../../features/chat/lib/eventos';

const enc = new TextEncoder();
const sse = (...blocos: [string, unknown][]) => blocos.map(([e, d]) => `event: ${e}\ndata: ${JSON.stringify(d)}\n\n`).join('');
// Entrega o texto num pedaço e só depois fecha (ou derruba) o fluxo, como a rede faz.
const corpo = (texto: string, erroNoFim?: Error) => {
  let enviado = false;
  return new ReadableStream<Uint8Array>({
    pull(c) {
      if (!enviado) {
        enviado = true;
        c.enqueue(enc.encode(texto));
        return;
      }
      if (erroNoFim) c.error(erroNoFim);
      else c.close();
    },
  });
};

describe('executarTurno: como o turno terminou', () => {
  const rodar = async (abrir: () => Promise<ReadableStream<Uint8Array>>, sinal = new AbortController().signal) => {
    const eventos: EventoChat[] = [];
    const desfecho = await executarTurno(abrir, (e) => eventos.push(e), sinal);
    return { desfecho, eventos };
  };

  it('done = concluído, com todos os eventos entregues na ordem', async () => {
    const { desfecho, eventos } = await rodar(async () =>
      corpo(
        sse(
          ['layer', { layer: 'manager', model: 'm', effort: 'medium', delegated: false }],
          ['text_delta', { text: 'a' }],
          ['text_delta', { text: 'b' }],
          ['done', { stop_reason: 'end_turn', turn_cost_usd: 0, thread_spent_usd: 0, tool_rounds: 0 }],
        ),
      ),
    );
    expect(desfecho.tipo).toBe('concluido');
    expect(eventos.map((e) => e.tipo)).toEqual(['layer', 'texto', 'texto', 'fim']);
  });

  it('error do agente (teto de custo) também é concluído: o erro é mostrado, não recuperado', async () => {
    const { desfecho } = await rodar(async () => corpo(sse(['error', { code: 'cost_ceiling', message: 'Teto.' }], ['done', { stop_reason: 'cost_ceiling' }])));
    expect(desfecho.tipo).toBe('concluido');
  });

  it('fluxo que acaba sem done = queda', async () => {
    const { desfecho } = await rodar(async () => corpo(sse(['text_delta', { text: 'parcial' }])));
    expect(desfecho.tipo).toBe('queda');
  });

  it('aviso upstream_failed do repasse = queda', async () => {
    const { desfecho } = await rodar(async () =>
      corpo(sse(['text_delta', { text: 'x' }], ['error', { code: 'upstream_failed', message: 'A conexão com o agente caiu.' }])),
    );
    expect(desfecho.tipo).toBe('queda');
  });

  it('rede cai no meio da leitura = queda', async () => {
    const { desfecho, eventos } = await rodar(async () => corpo(sse(['text_delta', { text: 'x' }]), new TypeError('network error')));
    expect(desfecho.tipo).toBe('queda');
    expect(eventos).toHaveLength(1);
  });

  it('recusa HTTP antes do fluxo = falha_http com a mensagem do servidor', async () => {
    const { desfecho } = await rodar(async () => {
      throw new ApiError('Já existe uma resposta em andamento nesta conversa.', { status: 409, code: 'conflict' });
    });
    expect(desfecho).toMatchObject({ tipo: 'falha_http', erro: { status: 409, code: 'conflict' } });
  });

  it('cancelamento do operador = abortado', async () => {
    const ctl = new AbortController();
    const aberto = new ReadableStream<Uint8Array>({ start(c) { c.enqueue(enc.encode(sse(['text_delta', { text: 'x' }]))); } });
    const promessa = rodar(async () => aberto, ctl.signal);
    setTimeout(() => ctl.abort(), 20);
    expect((await promessa).desfecho.tipo).toBe('abortado');
  });
});

describe('servidorJaGravou', () => {
  const antes = { textoEnviado: 'oi', ocorrenciasDoTexto: 0, ultimoAssistente: '' };
  it('só vale quando a mensagem do usuário e a resposta nova estão no servidor', () => {
    expect(servidorJaGravou([], antes)).toBe(false);
    expect(servidorJaGravou([{ role: 'user', content: 'oi' }], antes)).toBe(false);
    expect(servidorJaGravou([{ role: 'user', content: 'oi' }, { role: 'assistant', content: 'olá' }], antes)).toBe(true);
    expect(servidorGravouSoOUsuario([{ role: 'user', content: 'oi' }], antes)).toBe(true);
  });
  it('mensagem repetida: conta as ocorrências de antes', () => {
    const repetida = { textoEnviado: 'oi', ocorrenciasDoTexto: 1, ultimoAssistente: 'olá' };
    const velho = [{ role: 'user', content: 'oi' }, { role: 'assistant', content: 'olá' }];
    expect(servidorJaGravou(velho, repetida)).toBe(false);
    expect(servidorJaGravou([...velho, { role: 'user', content: 'oi' }, { role: 'assistant', content: 'de novo' }], repetida)).toBe(true);
  });
  it('continuação depois do clique: basta uma resposta nova no fim', () => {
    const a = { ocorrenciasDoTexto: 0, ultimoAssistente: 'quer aprovar?' };
    expect(servidorJaGravou([{ role: 'assistant', content: 'quer aprovar?' }], a)).toBe(false);
    expect(servidorJaGravou([{ role: 'assistant', content: 'quer aprovar?' }, { role: 'assistant', content: 'feito' }], a)).toBe(true);
  });
});

describe('mapeamento da API', () => {
  it('content em blocos vira texto', () => {
    expect(textoDeConteudo([{ type: 'text', text: 'a' }, { type: 'tool_use', name: 'x' }, { type: 'text', text: 'b' }])).toBe('a\nb');
    expect(textoDeConteudo('puro')).toBe('puro');
    expect(textoDeConteudo(null)).toBe('');
  });

  it('item da lista: título padrão e botão pendente', () => {
    expect(mapearConversaDaLista({ id: '1', title: null, created_at: 'c', updated_at: 'u', messages: 3, pending_actions: 1 })).toMatchObject({
      id: '1', title: 'Nova conversa', messageCount: 3, status: 'awaiting_confirmation',
    });
  });

  it('conversa completa: ignora mensagens sem texto e pendura o botão pendente na última resposta', () => {
    const c = mapearConversaCompleta({
      id: 't', title: 'T', created_at: 'c', updated_at: 'u', spent_usd: 0.25,
      messages: [
        { id: 'm1', role: 'user', content: [{ type: 'text', text: 'oi' }], created_at: 'x' },
        { id: 'm2', role: 'assistant', content: [{ type: 'tool_use' }], created_at: 'x' },
        { id: 'm3', role: 'assistant', content: [{ type: 'text', text: 'olá' }], layer: 'manager', created_at: 'x' },
      ],
      pending_actions: [{ id: 'a1', tool: 'despachar_packet', summary: 's', created_at: '2026-10-28T12:00:00Z', expires_at: '2026-10-28T12:30:00Z' }],
    });
    expect(c.messages.map((m) => m.id)).toEqual(['m1', 'm3']);
    expect(c.messages[1].confirmation).toMatchObject({ actionId: 'a1', status: 'pending', expiresAt: '2026-10-28T12:30:00Z' });
    expect(c.spentUsd).toBe(0.25);
    expect(c.thread.status).toBe('awaiting_confirmation');
  });
});
