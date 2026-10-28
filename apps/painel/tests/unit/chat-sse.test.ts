// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { criarParserSse, lerSse, type EventoSse } from '../../features/chat/lib/sse';

function coletar(partes: string[]): EventoSse[] {
  const eventos: EventoSse[] = [];
  const p = criarParserSse((e) => eventos.push(e));
  for (const parte of partes) p.alimentar(parte);
  return eventos;
}

describe('parser SSE', () => {
  it('lê eventos nomeados com id', () => {
    const e = coletar(['id: 1\nevent: text_delta\ndata: {"text":"oi"}\n\n']);
    expect(e).toEqual([{ event: 'text_delta', data: '{"text":"oi"}', id: '1' }]);
  });

  it('aguenta o evento cortado em qualquer ponto (chunks de 1 caractere)', () => {
    const bruto = 'event: layer\ndata: {"layer":"manager"}\n\nevent: done\ndata: {}\n\n';
    const e = coletar(bruto.split(''));
    expect(e.map((x) => x.event)).toEqual(['layer', 'done']);
    expect(e[0].data).toBe('{"layer":"manager"}');
  });

  it('aceita \\r\\n e \\r, inclusive quando o \\r e o \\n chegam em chunks diferentes', () => {
    expect(coletar(['event: a\r\ndata: 1\r\n\r\n']).map((x) => x.data)).toEqual(['1']);
    expect(coletar(['event: a\rdata: 2\r\r']).map((x) => x.data)).toEqual(['2']);
    expect(coletar(['event: a\r', '\ndata: 3\r', '\n\r', '\n']).map((x) => x.data)).toEqual(['3']);
  });

  it('junta várias linhas data com \\n, ignora comentários e usa "message" sem nome', () => {
    const e = coletar([': ping\n\ndata: linha1\ndata: linha2\n\n']);
    expect(e).toEqual([{ event: 'message', data: 'linha1\nlinha2' }]);
  });

  it('descarta o evento que ficou pela metade quando a conexão cai', () => {
    const e = coletar(['event: text_delta\ndata: {"text":"a"}\n\nevent: text_delta\ndata: {"te']);
    expect(e).toHaveLength(1);
  });

  it('data sem espaço depois dos dois pontos', () => {
    expect(coletar(['data:x\n\n'])[0].data).toBe('x');
  });
});

describe('lerSse', () => {
  const corpoDe = (partes: Uint8Array[], fechar = true) =>
    new ReadableStream<Uint8Array>({
      start(c) {
        for (const p of partes) c.enqueue(p);
        if (fechar) c.close();
      },
    });

  it('decodifica UTF-8 cortado no meio do caractere', async () => {
    const bytes = new TextEncoder().encode('event: text_delta\ndata: {"text":"ação ✓"}\n\n');
    const corte = bytes.indexOf(0xc3) + 1; // no meio do "ç"
    const eventos: EventoSse[] = [];
    await lerSse(corpoDe([bytes.slice(0, corte), bytes.slice(corte)]), (e) => eventos.push(e));
    expect(JSON.parse(eventos[0].data).text).toBe('ação ✓');
  });

  it('abortar interrompe a leitura com AbortError', async () => {
    const ctl = new AbortController();
    const corpo = corpoDe([new TextEncoder().encode('event: a\ndata: 1\n\n')], false);
    const eventos: EventoSse[] = [];
    const leitura = lerSse(corpo, (e) => eventos.push(e), ctl.signal);
    await new Promise((ok) => setTimeout(ok, 30));
    ctl.abort();
    await expect(leitura).rejects.toMatchObject({ name: 'AbortError' });
    expect(eventos).toHaveLength(1);
  });

  it('erro de rede no meio do fluxo rejeita (a conexão caiu)', async () => {
    let enviado = false;
    const corpo = new ReadableStream<Uint8Array>({
      pull(c) {
        if (!enviado) {
          enviado = true;
          c.enqueue(new TextEncoder().encode('event: a\ndata: 1\n\n'));
          return;
        }
        c.error(new TypeError('network error'));
      },
    });
    const eventos: EventoSse[] = [];
    await expect(lerSse(corpo, (e) => eventos.push(e))).rejects.toThrow();
    expect(eventos).toHaveLength(1);
  });
});
