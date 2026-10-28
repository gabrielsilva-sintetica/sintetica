// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useChatReal } from '../../features/chat/useChatReal';

// BFF/API falsos em memória: o mesmo contrato que a painel-api devolve (threads, mensagens, SSE, approve/reject).
interface MsgServidor {
  id: string;
  role: 'user' | 'assistant';
  content: { type: 'text'; text: string }[];
  layer?: string;
  created_at: string;
}
interface Pendente {
  id: string;
  tool: string;
  summary: string;
  created_at: string;
  expires_at: string;
}

const enc = new TextEncoder();
const bloco = (e: string, d: unknown) => `event: ${e}\ndata: ${JSON.stringify(d)}\n\n`;

function sseResponse(partes: (string | Error)[], intervaloMs = 0): Response {
  let i = 0;
  const corpo = new ReadableStream<Uint8Array>({
    async pull(c) {
      if (i >= partes.length) return c.close();
      if (intervaloMs) await new Promise((ok) => setTimeout(ok, intervaloMs));
      const p = partes[i++];
      if (p instanceof Error) return c.error(p);
      c.enqueue(enc.encode(p));
    },
  });
  return new Response(corpo, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
}

function envelope(status: number, code: string, message: string) {
  return new Response(JSON.stringify({ error: { code, message, details: [], request_id: 'r' } }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } });

class ServidorFalso {
  threads: { id: string; title: string | null; messages: MsgServidor[]; pendentes: Pendente[]; spent: number }[] = [];
  apiFora = false;
  /** Como responder o próximo POST de mensagem. */
  proximoPost: (corpo: { text: string }, t: ServidorFalso['threads'][number]) => Response | Promise<Response> = () => envelope(500, 'internal', 'sem roteiro');
  /** Como responder o próximo approve/reject. */
  proximoClique: (acao: string, id: string) => Response | Promise<Response> = () => envelope(500, 'internal', 'sem roteiro');
  chamadas: { method: string; url: string; body?: unknown }[] = [];
  n = 0;

  gravar(t: ServidorFalso['threads'][number], role: 'user' | 'assistant', texto: string) {
    t.messages.push({ id: `srv-${++this.n}`, role, content: [{ type: 'text', text: texto }], layer: role === 'assistant' ? 'manager' : undefined, created_at: new Date().toISOString() });
  }

  fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = String(input);
    const method = (init?.method ?? 'GET').toUpperCase();
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    this.chamadas.push({ method, url, body });
    if (this.apiFora) throw new TypeError('fetch failed');
    const m = /^\/api\/chat\/(.*)$/.exec(url);
    if (!m) return envelope(404, 'not_found', 'rota desconhecida');
    const rota = m[1];
    if (rota === 'threads' && method === 'GET') {
      return json(this.threads.map((t) => ({ id: t.id, title: t.title, project: null, created_at: 'c', updated_at: 'u', messages: t.messages.length, pending_actions: t.pendentes.length })));
    }
    if (rota === 'threads' && method === 'POST') {
      const t = { id: `thr-${++this.n}`, title: null, messages: [], pendentes: [], spent: 0 };
      this.threads.unshift(t);
      return json({ id: t.id, title: null, project: null, created_at: 'c', updated_at: 'u' }, 201);
    }
    const thread = /^threads\/([^/]+)$/.exec(rota);
    if (thread && method === 'GET') {
      const t = this.threads.find((x) => x.id === thread[1]);
      if (!t) return envelope(404, 'not_found', 'Conversa não encontrada');
      return json({ id: t.id, title: t.title, project: null, created_at: 'c', updated_at: 'u', spent_usd: t.spent, messages: t.messages, pending_actions: t.pendentes });
    }
    const msg = /^threads\/([^/]+)\/messages$/.exec(rota);
    if (msg && method === 'POST') {
      const t = this.threads.find((x) => x.id === msg[1]);
      if (!t) return envelope(404, 'not_found', 'Conversa não encontrada');
      return this.proximoPost(body, t);
    }
    const clique = /^actions\/([^/]+)\/(approve|reject)$/.exec(rota);
    if (clique && method === 'POST') return this.proximoClique(clique[2], clique[1]);
    return envelope(404, 'not_found', 'rota desconhecida');
  };
}

let srv: ServidorFalso;
beforeEach(() => {
  srv = new ServidorFalso();
  vi.stubGlobal('fetch', srv.fetch);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

const montar = async () => {
  const h = renderHook(() => useChatReal());
  await waitFor(() => expect(h.result.current.conversas.estado).not.toBe('carregando'));
  return h;
};

const done = (spent = 0.01) => bloco('done', { stop_reason: 'end_turn', turn_cost_usd: 0.01, thread_spent_usd: spent, tool_rounds: 0 });

describe('useChatReal', () => {
  it('lista as conversas da API, abre a mais recente e mostra o histórico gravado', async () => {
    const t = { id: 't1', title: 'Planejar', messages: [] as MsgServidor[], pendentes: [], spent: 0.4 };
    srv.gravar(t, 'user', 'oi');
    srv.gravar(t, 'assistant', 'olá!');
    srv.threads.push(t);
    const h = await montar();
    await waitFor(() => expect(h.result.current.mensagens).toHaveLength(2));
    expect(h.result.current.threads.map((x) => x.title)).toEqual(['Planejar']);
    expect(h.result.current.mensagens.map((m) => m.content)).toEqual(['oi', 'olá!']);
    expect(h.result.current.uso?.threadSpentUsd).toBe(0.4);
  });

  it('envia o corpo certo ({text, mode}), cria a conversa se não há nenhuma e recebe o texto em pedaços', async () => {
    srv.proximoPost = (corpo, t) => {
      srv.gravar(t, 'user', corpo.text);
      return sseResponse(
        [
          bloco('layer', { layer: 'scout', model: 'claude-haiku-5-5', effort: 'low', delegated: true }),
          bloco('tool_call', { tool_use_id: 'x1', name: 'listar_projetos', class: 'read', summary: 'Lê projetos' }),
          bloco('tool_result', { tool_use_id: 'x1', name: 'listar_projetos', ok: true, summary: '3 projetos' }),
          bloco('layer', { layer: 'manager', model: 'claude-opus-5-5', effort: 'medium', delegated: false }),
          bloco('text_delta', { text: 'Olá, ' }),
          bloco('text_delta', { text: 'tudo bem?' }),
          bloco('usage', { layer: 'manager', model: 'claude-opus-5-5', input_tokens: 10, output_tokens: 4, cost_usd: 0.01, thread_spent_usd: 0.01, ceiling_usd: 1.2 }),
          done(0.01),
        ],
        5,
      );
    };
    const h = await montar();
    expect(h.result.current.threads).toEqual([]);
    expect(h.result.current.ativaId).toBeNull();

    await act(async () => {
      await h.result.current.enviar('oi, tudo bem?');
    });

    const post = srv.chamadas.find((c) => c.method === 'POST' && c.url.endsWith('/messages'))!;
    expect(post.body).toEqual({ text: 'oi, tudo bem?', mode: 'chat' });
    expect(srv.chamadas.filter((c) => c.method === 'POST' && c.url === '/api/chat/threads')).toHaveLength(1);

    const msgs = h.result.current.mensagens;
    expect(msgs.map((m) => [m.role, m.content])).toEqual([['user', 'oi, tudo bem?'], ['assistant', 'Olá, tudo bem?']]);
    expect(msgs[1].status).toBe('done');
    expect(msgs[1].toolCalls?.[0]).toMatchObject({ name: 'listar_projetos', status: 'completed', resultSummary: '3 projetos' });
    expect(h.result.current.atividade.tools).toHaveLength(1);
    expect(h.result.current.atividade.model).toBe('claude-opus-5-5');
    expect(h.result.current.uso).toMatchObject({ ceilingUsd: 1.2, threadSpentUsd: 0.01 });
    expect(h.result.current.transmitindo).toBe(false);
  });

  it('enviar logo depois de "Nova Conversa" vai para a conversa nova, não para a anterior', async () => {
    const velha = { id: 'velha', title: 'Antiga', messages: [] as MsgServidor[], pendentes: [], spent: 0 };
    srv.threads.push(velha);
    srv.proximoPost = (corpo, t) => {
      srv.gravar(t, 'user', corpo.text);
      srv.gravar(t, 'assistant', 'ok');
      return sseResponse([bloco('text_delta', { text: 'ok' }), done()]);
    };
    const h = await montar();
    await waitFor(() => expect(h.result.current.ativaId).toBe('velha'));
    await act(async () => {
      h.result.current.novaConversa(); // não espera: o operador já está digitando
      await h.result.current.enviar('para a nova');
    });
    const post = srv.chamadas.find((c) => c.method === 'POST' && c.url.endsWith('/messages'))!;
    expect(post.url).not.toContain('/velha/');
    expect(h.result.current.ativaId).not.toBe('velha');
    expect(velha.messages).toHaveLength(0);
    expect(h.result.current.mensagens.map((m) => m.content)).toEqual(['para a nova', 'ok']);
  });

  it('queda do stream no meio: mostra o que o servidor gravou, sem mensagem duplicada', async () => {
    srv.proximoPost = (corpo, t) => {
      srv.gravar(t, 'user', corpo.text);
      // O servidor termina de gravar o parcial um instante depois da queda (como a painel-api faz).
      setTimeout(() => srv.gravar(t, 'assistant', 'Iniciando a análise… Conectando ao Fly…'), 250);
      return sseResponse(
        [
          bloco('layer', { layer: 'manager', model: 'claude-opus-5-5', effort: 'medium', delegated: false }),
          bloco('text_delta', { text: 'Iniciando a análise… ' }),
          bloco('text_delta', { text: 'Conectando ao Fly…' }),
          new TypeError('network error'),
        ],
        5,
      );
    };
    const h = await montar();
    await act(async () => {
      await h.result.current.enviar('analise o repositório');
    });

    expect(h.result.current.mensagens.map((m) => [m.role, m.content])).toEqual([
      ['user', 'analise o repositório'],
      ['assistant', 'Iniciando a análise… Conectando ao Fly…'],
    ]);
    expect(h.result.current.mensagens.every((m) => m.id.startsWith('srv-'))).toBe(true);
    expect(h.result.current.aviso?.texto).toContain('conexão caiu');
    expect(h.result.current.transmitindo).toBe(false);
  });

  it('o aviso upstream_failed do repasse também recupera o gravado', async () => {
    srv.proximoPost = (corpo, t) => {
      srv.gravar(t, 'user', corpo.text);
      srv.gravar(t, 'assistant', 'parcial gravado');
      return sseResponse([
        bloco('text_delta', { text: 'parcial gravado' }),
        bloco('error', { code: 'upstream_failed', message: 'A conexão com o agente caiu.' }),
      ]);
    };
    const h = await montar();
    await act(async () => {
      await h.result.current.enviar('oi');
    });
    expect(h.result.current.mensagens).toHaveLength(2);
    expect(h.result.current.mensagens[1].content).toBe('parcial gravado');
  });

  it('recusa HTTP (conversa ocupada): erro visível com "tentar de novo" e sem mensagem fantasma', async () => {
    srv.proximoPost = () => envelope(409, 'conflict', 'Já existe uma resposta em andamento nesta conversa.');
    const h = await montar();
    await act(async () => {
      await h.result.current.enviar('oi');
    });
    expect(h.result.current.aviso).toMatchObject({ tipo: 'erro', texto: 'Já existe uma resposta em andamento nesta conversa.' });
    expect(h.result.current.aviso?.tentarDeNovo).toBeTypeOf('function');
    expect(h.result.current.mensagens.map((m) => m.role)).toEqual(['user']);
    expect(h.result.current.mensagens[0].status).toBe('error');

    // "Tentar de novo" reenvia o mesmo texto, sem acumular a mensagem com erro.
    srv.proximoPost = (corpo, t) => {
      srv.gravar(t, 'user', corpo.text);
      srv.gravar(t, 'assistant', 'agora foi');
      return sseResponse([bloco('text_delta', { text: 'agora foi' }), done()]);
    };
    await act(async () => {
      h.result.current.aviso?.tentarDeNovo?.();
    });
    await waitFor(() => expect(h.result.current.mensagens.map((m) => m.content)).toEqual(['oi', 'agora foi']));
  });

  it('API fora do ar: estado de erro com "tentar de novo", nenhuma conversa de exemplo', async () => {
    srv.apiFora = true;
    const h = await montar();
    expect(h.result.current.conversas.estado).toBe('erro');
    expect(h.result.current.conversas.erro).toBeTruthy();
    expect(h.result.current.threads).toEqual([]);
    expect(h.result.current.mensagens).toEqual([]);

    srv.apiFora = false;
    const t = { id: 'volta', title: 'Voltou', messages: [] as MsgServidor[], pendentes: [], spent: 0 };
    srv.threads.push(t);
    act(() => h.result.current.recarregarConversas());
    await waitFor(() => expect(h.result.current.conversas.estado).toBe('pronto'));
    expect(h.result.current.threads.map((x) => x.id)).toEqual(['volta']);
  });

  it('cartão de confirmação vindo do servidor; aprovar chama approve e o resultado volta no cartão e na continuação', async () => {
    srv.proximoPost = (corpo, t) => {
      srv.gravar(t, 'user', corpo.text);
      const exp = new Date(Date.now() + 29 * 60_000).toISOString();
      t.pendentes.push({ id: 'act-1', tool: 'despachar_packet', summary: 'Despachar PKT-20261028-001', created_at: new Date().toISOString(), expires_at: exp });
      return sseResponse([
        bloco('layer', { layer: 'manager', model: 'claude-opus-5-5', effort: 'medium', delegated: false }),
        bloco('tool_call', { tool_use_id: 'c1', name: 'despachar_packet', class: 'confirm', summary: 'Despachar PKT-20261028-001' }),
        bloco('confirmation_request', { action_id: 'act-1', tool: 'despachar_packet', summary: 'Despachar PKT-20261028-001', expires_at: exp }),
        bloco('done', { stop_reason: 'awaiting_confirmation', turn_cost_usd: 0.01, thread_spent_usd: 0.01, tool_rounds: 1 }),
      ]);
    };
    const h = await montar();
    await act(async () => {
      await h.result.current.enviar('despache o packet');
    });
    const cartao = h.result.current.mensagens.find((m) => m.confirmation)?.confirmation;
    expect(cartao).toMatchObject({ actionId: 'act-1', tool: 'despachar_packet', status: 'pending' });
    expect(h.result.current.atividade.roteamento).toMatchObject({ ativo: 'grok', despachando: true });
    expect(h.result.current.threads[0].status).toBe('awaiting_confirmation');

    srv.proximoClique = (acao, id) => {
      expect(acao).toBe('approve');
      expect(id).toBe('act-1');
      const t = srv.threads[0];
      t.pendentes = [];
      srv.gravar(t, 'assistant', 'Comando criado.');
      return sseResponse([
        bloco('action', { id: 'act-1', action_id: 'act-1', status: 'executed', tool: 'despachar_packet', result: { kind: 'start_task', command_id: 'cmd-1', target: { agent: 'grok-bot-1', tool: 'claude_code' } } }),
        bloco('layer', { layer: 'manager', model: 'claude-opus-5-5', effort: 'medium', delegated: false }),
        bloco('text_delta', { text: 'Comando criado.' }),
        done(0.02),
      ]);
    };
    await act(async () => {
      await h.result.current.aprovar('act-1');
    });
    const msgs = h.result.current.mensagens;
    const comCartao = msgs.find((m) => m.confirmation)!;
    expect(comCartao.confirmation).toMatchObject({ status: 'approved', detail: 'Comando start_task criado para grok-bot-1.' });
    expect(msgs[msgs.length - 1]).toMatchObject({ role: 'assistant', content: 'Comando criado.' });
    expect(h.result.current.atividade.roteamento).toMatchObject({ ultimo: 'claude_code', despachando: false });
    expect(h.result.current.threads[0].status).toBe('active');
  });

  it('recusar chama reject; clique em ação já decidida mostra o erro do servidor e recarrega a verdade', async () => {
    srv.proximoPost = (corpo, t) => {
      srv.gravar(t, 'user', corpo.text);
      t.pendentes.push({ id: 'act-2', tool: 'arquivar_projeto', summary: 'Arquivar', created_at: new Date().toISOString(), expires_at: new Date(Date.now() + 60_000).toISOString() });
      return sseResponse([
        bloco('confirmation_request', { action_id: 'act-2', tool: 'arquivar_projeto', summary: 'Arquivar', expires_at: new Date(Date.now() + 60_000).toISOString() }),
        bloco('done', { stop_reason: 'awaiting_confirmation', turn_cost_usd: 0, thread_spent_usd: 0, tool_rounds: 1 }),
      ]);
    };
    const h = await montar();
    await act(async () => {
      await h.result.current.enviar('arquive');
    });
    srv.proximoClique = () => {
      srv.threads[0].pendentes = [];
      return envelope(409, 'conflict', "A ação não está pendente (estado atual: 'rejected')");
    };
    await act(async () => {
      await h.result.current.recusar('act-2');
    });
    expect(h.result.current.aviso).toMatchObject({ tipo: 'erro' });
    expect(h.result.current.aviso?.texto).toContain('não está pendente');
    await waitFor(() => expect(h.result.current.mensagens.some((m) => m.confirmation)).toBe(false));
  });
});
