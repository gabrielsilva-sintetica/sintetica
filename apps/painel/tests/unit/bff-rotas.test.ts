// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as getCatchAll, POST as postCatchAll } from '../../app/api/[...path]/route';
import { GET as getStream } from '../../app/api/stream/route';
import { subirServidorFalso, type ServidorFalso } from './apoio/servidor-falso';

const CHAVES = ['PAINEL_API_URL', 'PAINEL_PROXY_KEY', 'PAINEL_MOCK', 'NEXT_PUBLIC_PAINEL_DEMO'] as const;
const guardado: Record<string, string | undefined> = {};
let api: ServidorFalso | undefined;

beforeEach(() => {
  for (const k of CHAVES) {
    guardado[k] = process.env[k];
    delete process.env[k];
  }
});
afterEach(async () => {
  for (const k of CHAVES) {
    if (guardado[k] === undefined) delete process.env[k];
    else process.env[k] = guardado[k];
  }
  vi.unstubAllEnvs();
  if (api) await api.fechar();
  api = undefined;
});

const ctx = (...path: string[]) => ({ params: Promise.resolve({ path }) });
const pedido = (url: string, init?: RequestInit) => new NextRequest(`http://painel.test${url}`, init as never);

describe('rotas do BFF sem a chave de demonstração', () => {
  it('sem PAINEL_API_URL: erro claro 503 no envelope, sem dado de exemplo', async () => {
    const res = await getCatchAll(pedido('/api/agents'), ctx('agents'));
    expect(res.status).toBe(503);
    expect(res.headers.get('x-painel-mock')).toBeNull();
    const j = await res.json();
    expect(j.error.code).toBe('upstream_failed');
    expect(j.error.message).toContain('PAINEL_API_URL');

    const s = await getStream(pedido('/api/stream'));
    expect(s.status).toBe(503);
    expect(s.headers.get('x-painel-mock')).toBeNull();
  });

  it('com PAINEL_API_URL: repassa para a API e não marca como mock', async () => {
    api = await subirServidorFalso((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end('[{"slug":"real"}]');
    });
    process.env.PAINEL_API_URL = api.url;
    const res = await getCatchAll(pedido('/api/agents'), ctx('agents'));
    expect(res.status).toBe(200);
    expect(res.headers.get('x-painel-mock')).toBeNull();
    expect(await res.json()).toEqual([{ slug: 'real' }]);
    expect(api.gravacoes[0].url).toBe('/v1/painel/agents');
  });

  it('API configurada e fora do ar: nunca cai no mock', async () => {
    api = await subirServidorFalso(() => {});
    process.env.PAINEL_API_URL = api.url;
    await api.fechar();
    const res = await getCatchAll(pedido('/api/agents'), ctx('agents'));
    expect(res.status).toBe(502);
    expect(res.headers.get('x-painel-mock')).toBeNull();
    expect((await res.json()).error.code).toBe('upstream_failed');
    api = undefined;
  });

  it('o POST do chat atravessa como fluxo e leva o corpo', async () => {
    api = await subirServidorFalso((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'text/event-stream' });
      res.end('event: done\ndata: {}\n\n');
    });
    process.env.PAINEL_API_URL = api.url;
    const res = await postCatchAll(
      pedido('/api/chat/threads/t1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'text/event-stream' },
        body: JSON.stringify({ text: 'oi' }),
      }),
      ctx('chat', 'threads', 't1', 'messages'),
    );
    expect(res.headers.get('cache-control')).toContain('no-store');
    expect(res.headers.get('x-accel-buffering')).toBe('no');
    expect(await res.text()).toContain('event: done');
    expect(JSON.parse(api.gravacoes[0].body)).toEqual({ text: 'oi' });
  });
});

describe('rotas do BFF com a chave de demonstração', () => {
  it('PAINEL_MOCK=1 responde com mock e marca X-Painel-Mock', async () => {
    process.env.PAINEL_MOCK = '1';
    const res = await getCatchAll(pedido('/api/agents'), ctx('agents'));
    expect(res.status).toBe(200);
    expect(res.headers.get('x-painel-mock')).toBe('1');
    expect(Array.isArray(await res.json())).toBe(true);

    const nao = await getCatchAll(pedido('/api/chat/threads'), ctx('chat', 'threads'));
    expect(nao.status).toBe(404);
    expect(nao.headers.get('x-painel-mock')).toBe('1');
  });

  it('o stream de demonstração marca X-Painel-Mock e fecha ao cancelar', async () => {
    process.env.PAINEL_MOCK = '1';
    const ctl = new AbortController();
    const res = await getStream(pedido('/api/stream', { signal: ctl.signal }));
    expect(res.headers.get('x-painel-mock')).toBe('1');
    expect(res.headers.get('content-type')).toContain('text/event-stream');
    const leitor = res.body!.getReader();
    const primeiro = await leitor.read();
    expect(new TextDecoder().decode(primeiro.value)).toContain('event:');
    ctl.abort();
  });
});
