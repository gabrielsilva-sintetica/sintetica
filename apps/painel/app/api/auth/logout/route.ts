import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME } from '../../../../lib/auth';
import { COOKIE_API, lerCookie } from '../../../../lib/bff/proxy';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  // Encerra também a sessão da API (melhor esforço: o logout do navegador não depende dela).
  const apiUrl = process.env.PAINEL_API_URL;
  const sessaoApi = lerCookie(request.headers.get('cookie'), COOKIE_API);
  if (apiUrl && sessaoApi && process.env.PAINEL_MOCK !== '1') {
    try {
      await fetch(`${apiUrl.replace(/\/+$/, '')}/v1/painel/auth/logout`, {
        method: 'POST',
        headers: { cookie: `${COOKIE_API}=${sessaoApi}` },
        signal: AbortSignal.timeout(5_000),
      });
    } catch {
      /* API fora do ar: o cookie do navegador sai do mesmo jeito */
    }
  }
  const response = NextResponse.json({ ok: true, message: 'Sessão encerrada com sucesso.' });
  response.cookies.delete(SESSION_COOKIE_NAME);
  response.cookies.delete(COOKIE_API);
  return response;
}
