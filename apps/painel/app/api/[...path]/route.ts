import type { NextRequest } from 'next/server';
import { emDemonstracao } from '../../../lib/demo';
import { erroApiNaoConfigurada, proxyParaApi } from '../../../lib/bff/proxy';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type Contexto = { params: Promise<{ path: string[] }> };

// BFF: o navegador só fala com /api/*; daqui o pedido segue para `${PAINEL_API_URL}/v1/painel/*`.
// A resposta da API é repassada como fluxo (SSE do chat passa sem buffer). Dado de exemplo só com a chave de
// demonstração ligada (PAINEL_MOCK=1 ou NEXT_PUBLIC_PAINEL_DEMO=1), e então a resposta leva X-Painel-Mock: 1.
async function tratar(request: NextRequest, contexto: Contexto, method: string): Promise<Response> {
  const { path } = await contexto.params;
  const caminho = path.join('/');

  if (process.env.PAINEL_MOCK === '1' || emDemonstracao()) {
    const { respostaMock } = await import('../../../lib/bff/mock');
    return respostaMock(caminho);
  }

  const apiUrl = process.env.PAINEL_API_URL;
  if (!apiUrl) return erroApiNaoConfigurada();

  return proxyParaApi(request, caminho, { apiUrl, proxyKey: process.env.PAINEL_PROXY_KEY, method });
}

export const GET = (request: NextRequest, contexto: Contexto) => tratar(request, contexto, 'GET');
export const POST = (request: NextRequest, contexto: Contexto) => tratar(request, contexto, 'POST');
export const PATCH = (request: NextRequest, contexto: Contexto) => tratar(request, contexto, 'PATCH');
export const PUT = (request: NextRequest, contexto: Contexto) => tratar(request, contexto, 'PUT');
export const DELETE = (request: NextRequest, contexto: Contexto) => tratar(request, contexto, 'DELETE');
