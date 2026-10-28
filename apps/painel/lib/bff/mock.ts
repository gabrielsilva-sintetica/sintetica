// Respostas de demonstração do BFF. SÓ são usadas quando a chave de demonstração está ligada de forma explícita
// (PAINEL_MOCK=1 ou NEXT_PUBLIC_PAINEL_DEMO=1); as rotas importam este arquivo de forma dinâmica nesse ramo.
// Toda resposta leva `X-Painel-Mock: 1` e a interface acende a faixa "dados de demonstração".
import {
  MOCK_AGENTS,
  MOCK_RUNS,
  MOCK_PENDING_ACTIONS,
  MOCK_DAILY_USAGE,
  MOCK_INITIAL_EVENTS,
} from '../mock-data';

const MARCA = { 'X-Painel-Mock': '1' } as const;

function json(corpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...MARCA },
  });
}

export function respostaMock(caminho: string): Response {
  if (caminho === 'agents') return json(MOCK_AGENTS);
  if (caminho === 'runs') return json(MOCK_RUNS);
  if (caminho === 'commands/pending') return json(MOCK_PENDING_ACTIONS);
  if (caminho.startsWith('commands/') && (caminho.endsWith('/confirm') || caminho.endsWith('/cancel'))) {
    const partes = caminho.split('/');
    return json({
      ok: true,
      actionId: partes[1],
      status: partes[2] === 'confirm' ? 'approved' : 'rejected',
      updatedAt: new Date().toISOString(),
    });
  }
  if (caminho === 'usage') return json(MOCK_DAILY_USAGE);
  return json(
    {
      error: {
        code: 'not_found',
        message: `Recurso '${caminho}' não encontrado no modo de demonstração.`,
        details: [],
        request_id: crypto.randomUUID(),
      },
    },
    404,
  );
}

/** SSE de demonstração (eventos de exemplo + pulso a cada 10 s), com retomada por Last-Event-ID / after_seq. */
export function streamMock(signal: AbortSignal, seqInicial: number): Response {
  const codificador = new TextEncoder();
  let seq = seqInicial;
  let intervalo: ReturnType<typeof setInterval> | undefined;

  const stream = new ReadableStream<Uint8Array>({
    start(controle) {
      for (const evt of MOCK_INITIAL_EVENTS.filter((e) => e.seq > seqInicial)) {
        controle.enqueue(
          codificador.encode(`id: ${evt.seq}\nevent: ${evt.type}\ndata: ${JSON.stringify(evt)}\n\n`),
        );
        seq = Math.max(seq, evt.seq);
      }
      intervalo = setInterval(() => {
        try {
          seq += 1;
          const ping = {
            seq,
            type: 'ping',
            source: 'painel-bff',
            summary: 'Batimento de pulso do servidor SSE (demonstração)',
            timestamp: new Date().toISOString(),
          };
          controle.enqueue(codificador.encode(`id: ${seq}\nevent: ping\ndata: ${JSON.stringify(ping)}\n\n`));
        } catch {
          if (intervalo) clearInterval(intervalo);
        }
      }, 10_000);
      signal.addEventListener('abort', () => {
        if (intervalo) clearInterval(intervalo);
        try {
          controle.close();
        } catch {
          /* já fechado */
        }
      });
    },
    cancel() {
      if (intervalo) clearInterval(intervalo);
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      'X-Accel-Buffering': 'no',
      ...MARCA,
    },
  });
}
