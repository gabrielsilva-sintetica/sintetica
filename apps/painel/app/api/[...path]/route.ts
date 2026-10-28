import { NextRequest, NextResponse } from 'next/server';
import {
  MOCK_AGENTS,
  MOCK_RUNS,
  MOCK_PENDING_ACTIONS,
  MOCK_DAILY_USAGE,
} from '../../../lib/mock-data';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const pathStr = path.join('/');

  return handleProxyOrMock(request, pathStr, 'GET');
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const pathStr = path.join('/');

  return handleProxyOrMock(request, pathStr, 'POST');
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const pathStr = path.join('/');

  return handleProxyOrMock(request, pathStr, 'PATCH');
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const pathStr = path.join('/');

  return handleProxyOrMock(request, pathStr, 'DELETE');
}

async function handleProxyOrMock(request: NextRequest, path: string, method: string) {
  const apiUrl = process.env.PAINEL_API_URL;
  const isMock = process.env.PAINEL_MOCK === '1' || !apiUrl;

  // Modo Mock para rotas principais
  if (isMock) {
    if (path === 'agents') {
      return NextResponse.json(MOCK_AGENTS);
    }
    if (path === 'runs') {
      return NextResponse.json(MOCK_RUNS);
    }
    if (path === 'commands/pending') {
      return NextResponse.json(MOCK_PENDING_ACTIONS);
    }
    if (path.startsWith('commands/') && (path.endsWith('/confirm') || path.endsWith('/cancel'))) {
      const parts = path.split('/');
      const actionId = parts[1];
      const isConfirm = parts[2] === 'confirm';
      return NextResponse.json({
        ok: true,
        actionId,
        status: isConfirm ? 'approved' : 'rejected',
        updatedAt: new Date().toISOString(),
      });
    }
    if (path === 'usage') {
      return NextResponse.json(MOCK_DAILY_USAGE);
    }

    return NextResponse.json(
      {
        error: {
          code: 'not_found',
          message: `Recurso '${path}' não encontrado no modo de demonstração.`,
          details: [],
          request_id: crypto.randomUUID(),
        },
      },
      { status: 404 }
    );
  }

  // Modo Produção: Proxy autenticado para a API Rust
  try {
    const targetUrl = new URL(`${apiUrl}/v1/painel/${path}${request.nextUrl.search}`);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000); // 20s timeout

    let bodyData: BodyInit | undefined = undefined;
    if (['POST', 'PUT', 'PATCH'].includes(method)) {
      bodyData = await request.text();
    }

    const upstreamHeaders: HeadersInit = {
      'Content-Type': request.headers.get('content-type') || 'application/json',
      'X-Painel-Proxy-Key': process.env.PAINEL_PROXY_KEY || '',
      'X-Painel-User-Session': request.cookies.get('sintetica_session')?.value || '',
    };

    const upstreamRes = await fetch(targetUrl.toString(), {
      method,
      headers: upstreamHeaders,
      body: bodyData,
      signal: controller.signal,
    });

    clearTimeout(timeout);

    // Sanitiza cabeçalhos: nenhum segredo ou cabeçalho interno vaza ao cliente
    const clientHeaders = new Headers();
    upstreamRes.headers.forEach((val, key) => {
      const lower = key.toLowerCase();
      if (!lower.startsWith('x-painel-internal') && lower !== 'set-cookie' && lower !== 'authorization') {
        clientHeaders.set(key, val);
      }
    });

    const data = await upstreamRes.arrayBuffer();
    return new NextResponse(data, {
      status: upstreamRes.status,
      headers: clientHeaders,
    });
  } catch (err: unknown) {
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    return NextResponse.json(
      {
        error: {
          code: isTimeout ? 'upstream_timeout' : 'upstream_failed',
          message: isTimeout
            ? 'Tempo limite de resposta da API excedido (20s).'
            : 'Falha de comunicação com o serviço de retaguarda.',
          details: [],
          request_id: crypto.randomUUID(),
        },
      },
      { status: isTimeout ? 504 : 502 }
    );
  }
}
