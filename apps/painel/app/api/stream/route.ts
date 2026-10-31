import type { NextRequest } from 'next/server';
import { emDemonstracao } from '../../../lib/demo';
import { erroApiNaoConfigurada, proxyParaApi } from '../../../lib/bff/proxy';
import { encerrarNoPrazo } from '../../../lib/bff/fluxo';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 300;

// Fluxo ao vivo (`GET /v1/painel/stream`): repasse sem buffer, com Last-Event-ID / after_seq para retomar.
// Sem API configurada e sem chave de demonstração: erro claro (nunca eventos inventados).
export async function GET(request: NextRequest): Promise<Response> {
  if (process.env.PAINEL_MOCK === '1' || emDemonstracao()) {
    const inicial = Number(request.headers.get('last-event-id') || request.nextUrl.searchParams.get('after_seq') || 0);
    const { streamMock } = await import('../../../lib/bff/mock');
    return streamMock(request.signal, Number.isFinite(inicial) ? inicial : 0);
  }

  const apiUrl = process.env.PAINEL_API_URL;
  if (!apiUrl) return erroApiNaoConfigurada();

  return encerrarNoPrazo(await proxyParaApi(request, 'stream', { apiUrl, proxyKey: process.env.PAINEL_PROXY_KEY, method: 'GET' }));
}
