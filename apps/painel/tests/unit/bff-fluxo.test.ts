// O repasse do fluxo ao vivo fecha sozinho antes do limite da Vercel (sem "Task timed out" no log) e cancela a API.
import { describe, expect, it } from 'vitest';
import { encerrarNoPrazo } from '../../lib/bff/fluxo';

function fluxoQueNuncaAcaba() {
  let cancelado = false;
  const corpo = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('event: hello\ndata: {}\n\n'));
    },
    cancel() {
      cancelado = true;
    },
  });
  return { resposta: new Response(corpo, { status: 200, headers: { 'content-type': 'text/event-stream' } }), cancelado: () => cancelado };
}

describe('lib/bff/fluxo: encerrarNoPrazo', () => {
  it('repassa os eventos e fecha limpo no prazo, cancelando a conexão com a API', async () => {
    const api = fluxoQueNuncaAcaba();
    const resposta = encerrarNoPrazo(api.resposta, 50);
    expect(resposta.status).toBe(200);
    expect(resposta.headers.get('content-type')).toBe('text/event-stream');
    const texto = await resposta.text(); // só termina porque o prazo fecha o fluxo
    expect(texto).toContain('event: hello');
    expect(api.cancelado()).toBe(true);
  });

  it('resposta de erro ou sem corpo passa intacta', () => {
    const erro = new Response('{"error":{}}', { status: 502 });
    expect(encerrarNoPrazo(erro, 10)).toBe(erro);
  });
});
