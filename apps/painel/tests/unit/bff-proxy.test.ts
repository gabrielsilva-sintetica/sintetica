// @vitest-environment node
import { afterEach, describe, expect, it } from 'vitest';
import { ehRotaDeStream, lerCookie, proxyParaApi } from '../../lib/bff/proxy';
import { esperar, esperarAte, subirServidorFalso, type ServidorFalso } from './apoio/servidor-falso';

const abertos: ServidorFalso[] = [];
afterEach(async () => {
  while (abertos.length) await abertos.pop()!.fechar();
});

async function subir(...args: Parameters<typeof subirServidorFalso>) {
  const s = await subirServidorFalso(...args);
  abertos.push(s);
  return s;
}

/** Upstream que emite um evento SSE a cada `passoMs`, `quantos` vezes, e só então termina. */
const sseComIntervalo = (quantos: number, passoMs: number) =>
  ((req, res, _corpo) => {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
      'Set-Cookie': 'painel_session=segredo-da-api; HttpOnly',
      'X-Painel-Internal-Debug': 'interno',
    });
    let i = 0;
    const enviar = () => {
      if (res.destroyed) return;
      i += 1;
      res.write(`id: ${i}\nevent: text_delta\ndata: {"text":"parte ${i}"}\n\n`);
      if (i >= quantos) {
        res.end('event: done\ndata: {"stop_reason":"end_turn"}\n\n');
        return;
      }
      setTimeout(enviar, passoMs);
    };
    enviar();
    req.on('close', () => {});
  }) satisfies Parameters<typeof subirServidorFalso>[0];

function pedidoDeMensagem(extra: RequestInit = {}, sinal?: AbortSignal) {
  return new Request('http://painel.test/api/chat/threads/abc/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'text/event-stream' },
    body: JSON.stringify({ text: 'oi' }),
    signal: sinal,
    ...extra,
  });
}

describe('proxy do BFF: streaming sem buffer', () => {
  it('entrega o primeiro evento muito antes do fim do upstream', async () => {
    // 6 eventos a cada 250 ms: o upstream só termina ~1250 ms depois do primeiro.
    const api = await subir(sseComIntervalo(6, 250));
    const t0 = Date.now();
    const res = await proxyParaApi(pedidoDeMensagem(), 'chat/threads/abc/messages', { apiUrl: api.url });
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/event-stream');

    const leitor = res.body!.getReader();
    const primeiro = await leitor.read();
    const tPrimeiro = Date.now() - t0;
    expect(new TextDecoder().decode(primeiro.value)).toContain('parte 1');
    expect(tPrimeiro).toBeLessThan(600);

    // Lê o resto: o fim do fluxo chega bem depois do primeiro byte.
    let texto = '';
    for (;;) {
      const { done, value } = await leitor.read();
      if (done) break;
      texto += new TextDecoder().decode(value);
    }
    const tFim = Date.now() - t0;
    expect(texto).toContain('event: done');
    expect(tFim - tPrimeiro).toBeGreaterThan(800);
  });

  it('põe os cabeçalhos de SSE e não deixa vazar cookie, credencial nem cabeçalho interno', async () => {
    const api = await subir(sseComIntervalo(2, 20));
    const res = await proxyParaApi(pedidoDeMensagem(), 'chat/threads/abc/messages', { apiUrl: api.url });
    expect(res.headers.get('cache-control')).toContain('no-store');
    expect(res.headers.get('x-accel-buffering')).toBe('no');
    expect(res.headers.get('set-cookie')).toBeNull();
    expect(res.headers.get('authorization')).toBeNull();
    expect(res.headers.get('x-painel-internal-debug')).toBeNull();
    await res.text();
  });

  it('repassa corpo, chave do proxy, Last-Event-ID, Accept e os cookies de sessão para a API', async () => {
    const api = await subir(sseComIntervalo(1, 1));
    const req = new Request('http://painel.test/api/stream?after_seq=7', {
      method: 'GET',
      headers: {
        accept: 'text/event-stream',
        'last-event-id': '7',
        cookie: 'sintetica_session=abc123; painel_session=sessao-da-api; outro=1',
      },
    });
    const res = await proxyParaApi(req, 'stream', { apiUrl: `${api.url}/`, proxyKey: 'chave-do-proxy' });
    await res.text();
    const g = api.gravacoes[0];
    expect(g.method).toBe('GET');
    expect(g.url).toBe('/v1/painel/stream?after_seq=7');
    expect(g.headers['x-painel-proxy-key']).toBe('chave-do-proxy');
    expect(g.headers['last-event-id']).toBe('7');
    expect(g.headers['x-painel-user-session']).toBe('abc123');
    expect(g.headers['cookie']).toBe('painel_session=sessao-da-api');

    const post = await proxyParaApi(pedidoDeMensagem(), 'chat/threads/abc/messages', { apiUrl: api.url });
    await post.text();
    const p = api.gravacoes[1];
    expect(p.method).toBe('POST');
    expect(p.url).toBe('/v1/painel/chat/threads/abc/messages');
    expect(JSON.parse(p.body)).toEqual({ text: 'oi' });
  });
});

describe('proxy do BFF: cancelamento', () => {
  it('abortar o pedido do navegador aborta a chamada à API', async () => {
    const api = await subir(sseComIntervalo(40, 100)); // duraria ~4 s
    const ctl = new AbortController();
    const res = await proxyParaApi(pedidoDeMensagem({}, ctl.signal), 'chat/threads/abc/messages', { apiUrl: api.url });
    const leitor = res.body!.getReader();
    await leitor.read();
    const t = Date.now();
    ctl.abort();
    expect(await esperarAte(() => api.fechadas.length > 0, 1500)).toBe(true);
    expect(api.fechadas[0].terminouNormalmente).toBe(false);
    expect(api.fechadas[0].quando - t).toBeLessThan(1000);
    await leitor.read().catch(() => undefined);
  });

  it('cancelar o corpo da resposta (navegador fechou a conexão) também aborta a API', async () => {
    const api = await subir(sseComIntervalo(40, 100));
    const res = await proxyParaApi(pedidoDeMensagem(), 'chat/threads/abc/messages', { apiUrl: api.url });
    const leitor = res.body!.getReader();
    await leitor.read();
    await leitor.cancel();
    expect(await esperarAte(() => api.fechadas.length > 0, 1500)).toBe(true);
    expect(api.fechadas[0].terminouNormalmente).toBe(false);
  });

  it('pedido já abortado nem chega a ser reenviado como sucesso', async () => {
    const api = await subir(sseComIntervalo(2, 10));
    const ctl = new AbortController();
    ctl.abort();
    const res = await proxyParaApi(pedidoDeMensagem({}, ctl.signal), 'chat/threads/abc/messages', { apiUrl: api.url });
    expect(res.status).toBe(499);
  });
});

describe('proxy do BFF: erro de upstream vira envelope do contrato 06', () => {
  const envelope = async (res: Response) => {
    const j = await res.json();
    expect(j.error).toBeTruthy();
    expect(typeof j.error.code).toBe('string');
    expect(typeof j.error.message).toBe('string');
    expect(Array.isArray(j.error.details)).toBe(true);
    expect(typeof j.error.request_id).toBe('string');
    return j.error as { code: string; message: string };
  };

  it('API fora do ar -> 502 upstream_failed', async () => {
    const api = await subir(() => {});
    const url = api.url;
    await api.fechar();
    abertos.length = 0;
    const res = await proxyParaApi(new Request('http://painel.test/api/tasks'), 'tasks', { apiUrl: url });
    expect(res.status).toBe(502);
    expect((await envelope(res)).code).toBe('upstream_failed');
  });

  it('API que não responde os cabeçalhos no prazo -> 504 upstream_failed', async () => {
    const api = await subir((_req, res) => {
      setTimeout(() => {
        if (!res.destroyed) res.end('[]');
      }, 800);
    });
    const res = await proxyParaApi(new Request('http://painel.test/api/tasks'), 'tasks', {
      apiUrl: api.url,
      prazoCabecalhosMs: 100,
    });
    expect(res.status).toBe(504);
    expect((await envelope(res)).code).toBe('upstream_failed');
  });

  it('HTML de erro do proxy da hospedagem (502) -> envelope', async () => {
    const api = await subir((_req, res) => {
      res.writeHead(502, { 'Content-Type': 'text/html' });
      res.end('<html><body>Bad gateway</body></html>');
    });
    const res = await proxyParaApi(new Request('http://painel.test/api/tasks'), 'tasks', { apiUrl: api.url });
    expect(res.status).toBe(502);
    const e = await envelope(res);
    expect(e.code).toBe('upstream_failed');
    expect(e.message).not.toContain('<html>');
  });

  it('404 de texto puro -> not_found; envelope da própria API passa sem mudança', async () => {
    const api = await subir((req, res) => {
      if (req.url?.includes('/nada')) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('nada aqui');
        return;
      }
      res.writeHead(409, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: { code: 'conflict', message: 'Conversa ocupada.', details: [], request_id: 'r1' } }));
    });
    const r1 = await proxyParaApi(new Request('http://painel.test/api/nada'), 'nada', { apiUrl: api.url });
    expect(r1.status).toBe(404);
    expect((await envelope(r1)).code).toBe('not_found');

    const r2 = await proxyParaApi(pedidoDeMensagem(), 'chat/threads/abc/messages', { apiUrl: api.url });
    expect(r2.status).toBe(409);
    const e2 = await r2.json();
    expect(e2.error).toEqual({ code: 'conflict', message: 'Conversa ocupada.', details: [], request_id: 'r1' });
  });

  it('JSON comum de sucesso passa inteiro', async () => {
    const api = await subir((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end('[{"id":1}]');
    });
    const res = await proxyParaApi(new Request('http://painel.test/api/tasks'), 'tasks', { apiUrl: api.url });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([{ id: 1 }]);
  });
});

describe('funções puras do proxy', () => {
  it('reconhece as rotas que podem ser SSE', () => {
    expect(ehRotaDeStream('GET', 'stream')).toBe(true);
    expect(ehRotaDeStream('POST', 'chat/threads/9f/messages')).toBe(true);
    expect(ehRotaDeStream('POST', 'chat/actions/9f/approve')).toBe(true);
    expect(ehRotaDeStream('POST', 'chat/actions/9f/reject')).toBe(true);
    expect(ehRotaDeStream('GET', 'chat/threads')).toBe(false);
    expect(ehRotaDeStream('GET', 'tasks')).toBe(false);
    expect(ehRotaDeStream('GET', 'tasks', 'text/event-stream')).toBe(true);
  });

  it('lê cookie por nome', () => {
    expect(lerCookie('a=1; sintetica_session=xyz; b=2', 'sintetica_session')).toBe('xyz');
    expect(lerCookie('a=1', 'sintetica_session')).toBeUndefined();
    expect(lerCookie(null, 'a')).toBeUndefined();
    expect(lerCookie('a=; b=2', 'a')).toBeUndefined();
  });
});

// mantém o import usado mesmo se os testes mudarem
void esperar;
