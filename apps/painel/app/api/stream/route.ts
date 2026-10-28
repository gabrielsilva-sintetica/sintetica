import { NextRequest } from 'next/server';
import { MOCK_INITIAL_EVENTS } from '../../../lib/mock-data';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const apiUrl = process.env.PAINEL_API_URL;
  const isMock = process.env.PAINEL_MOCK === '1' || !apiUrl;

  const lastEventIdHeader = request.headers.get('Last-Event-ID');
  const afterSeqQuery = request.nextUrl.searchParams.get('after_seq');
  const startingSeq = Number(lastEventIdHeader || afterSeqQuery || 0);

  // Modo Produção: Proxy direto para a API Rust no Fly
  if (!isMock && apiUrl) {
    const upstreamUrl = new URL(`${apiUrl}/v1/painel/stream`);
    if (startingSeq > 0) {
      upstreamUrl.searchParams.set('after_seq', String(startingSeq));
    }

    const upstreamRes = await fetch(upstreamUrl.toString(), {
      headers: {
        'Accept': 'text/event-stream',
        'X-Painel-Proxy-Key': process.env.PAINEL_PROXY_KEY || '',
        ...(lastEventIdHeader ? { 'Last-Event-ID': lastEventIdHeader } : {}),
      },
    });

    return new Response(upstreamRes.body, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    });
  }

  // Modo Mock / Demonstração com suporte a Last-Event-ID e reconexão
  const encoder = new TextEncoder();
  let currentSeq = startingSeq;

  const stream = new ReadableStream({
    start(controller) {
      // Se há eventos não entregues posteriores a startingSeq, envia primeiro
      const missedEvents = MOCK_INITIAL_EVENTS.filter((e) => e.seq > startingSeq);
      missedEvents.forEach((evt) => {
        const payload = `id: ${evt.seq}\nevent: ${evt.type}\ndata: ${JSON.stringify(evt)}\n\n`;
        controller.enqueue(encoder.encode(payload));
        currentSeq = Math.max(currentSeq, evt.seq);
      });

      // Emite pings e eventos simulados em loop
      const interval = setInterval(() => {
        try {
          currentSeq += 1;
          const pingPayload = `id: ${currentSeq}\nevent: ping\ndata: ${JSON.stringify({
            seq: currentSeq,
            type: 'ping',
            source: 'painel-bff',
            summary: 'Batimento de pulso do servidor SSE',
            timestamp: new Date().toISOString(),
          })}\n\n`;
          controller.enqueue(encoder.encode(pingPayload));
        } catch {
          clearInterval(interval);
        }
      }, 10000);

      // Limpeza ao fechar
      request.signal.addEventListener('abort', () => {
        clearInterval(interval);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
