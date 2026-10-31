import { NextResponse, type NextRequest } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  checkLoginRateLimit,
  recordFailedAttempt,
  resetLoginAttempts,
} from '../../../../lib/auth';
import { emDemonstracao } from '../../../../lib/demo';
import { COOKIE_API, envelopeDeErro, erroApiNaoConfigurada } from '../../../../lib/bff/proxy';

export const runtime = 'nodejs';

const DOZE_HORAS = 365 * 24 * 60 * 60; // sessão de um ano (uso interno)

function cookieDeSessao(response: NextResponse, name: string, value: string) {
  response.cookies.set({
    name,
    value,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: DOZE_HORAS,
  });
}

/** Valor do cookie `painel_session` no Set-Cookie que a API devolve no login. */
function sessaoDaApi(res: Response): string | undefined {
  const lista =
    typeof res.headers.getSetCookie === 'function'
      ? res.headers.getSetCookie()
      : (res.headers.get('set-cookie') ?? '').split(/,(?=\s*[^;,]+=)/);
  for (const linha of lista) {
    const m = new RegExp(`(?:^|\\s)${COOKIE_API}=([^;]*)`).exec(linha);
    if (m && m[1]) return m[1];
  }
  return undefined;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return envelopeDeErro('validation_failed', 'Identificador e senha são obrigatórios.', 400);
    }

    // Rate limit por usuário / IP
    const clientIp = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const rateLimitKey = `${clientIp}:${username}`;
    const rateCheck = checkLoginRateLimit(rateLimitKey);

    if (!rateCheck.allowed) {
      return envelopeDeErro(
        'rate_limited',
        'Muitas tentativas sem sucesso. Tente novamente mais tarde.',
        429,
        { waitSeconds: rateCheck.waitSeconds },
      );
    }

    // Login de demonstração: só com a chave explícita (PAINEL_MOCK=1 ou NEXT_PUBLIC_PAINEL_DEMO=1).
    if (process.env.PAINEL_MOCK === '1' || emDemonstracao()) {
      if (password === 'senha-invalida-teste') {
        recordFailedAttempt(rateLimitKey);
        return envelopeDeErro('unauthorized', 'Credenciais inválidas. Verifique seu usuário e senha.', 401);
      }

      resetLoginAttempts(rateLimitKey);
      const response = NextResponse.json(
        { user: { id: 'usr_demo_1', email: username, role: 'operator' } },
        { headers: { 'X-Painel-Mock': '1' } },
      );
      cookieDeSessao(response, SESSION_COOKIE_NAME, createSessionToken('usr_demo_1', username));
      return response;
    }

    const apiUrl = process.env.PAINEL_API_URL;
    if (!apiUrl) return erroApiNaoConfigurada();

    // Login de verdade na API Rust.
    let upstreamRes: Response;
    try {
      const cabecalhos: Record<string, string> = { 'Content-Type': 'application/json' };
      if (process.env.PAINEL_PROXY_KEY) cabecalhos['X-Painel-Proxy-Key'] = process.env.PAINEL_PROXY_KEY;
      // Aparelho e IP de quem entrou, para "usuários ativos" na Auditoria.
      const agente = request.headers.get('user-agent');
      if (agente) cabecalhos['User-Agent'] = agente.slice(0, 300);
      const ip = request.headers.get('x-forwarded-for') ?? request.headers.get('x-real-ip');
      if (ip) cabecalhos['X-Forwarded-For'] = ip;
      upstreamRes = await fetch(`${apiUrl.replace(/\/+$/, '')}/v1/painel/auth/login`, {
        method: 'POST',
        headers: cabecalhos,
        body: JSON.stringify({ username, password }),
        signal: AbortSignal.timeout(20_000),
      });
    } catch {
      return envelopeDeErro('upstream_failed', 'Não consegui falar com a API do painel para entrar.', 502);
    }

    const texto = await upstreamRes.text();
    let upstreamData: Record<string, unknown> = {};
    try {
      upstreamData = texto ? JSON.parse(texto) : {};
    } catch {
      if (upstreamRes.ok) {
        return envelopeDeErro('upstream_failed', 'A API do painel devolveu uma resposta ilegível no login.', 502);
      }
    }

    if (!upstreamRes.ok) {
      if (upstreamRes.status === 401) recordFailedAttempt(rateLimitKey);
      if (upstreamData && typeof upstreamData === 'object' && 'error' in upstreamData) {
        return NextResponse.json(upstreamData, { status: upstreamRes.status });
      }
      return envelopeDeErro(
        upstreamRes.status === 401 ? 'unauthorized' : 'upstream_failed',
        upstreamRes.status === 401 ? 'Usuário ou senha incorretos' : `A API do painel respondeu com erro ${upstreamRes.status}.`,
        upstreamRes.status,
      );
    }

    resetLoginAttempts(rateLimitKey);
    const userId = String(upstreamData.user_id ?? (upstreamData.user as { id?: string } | undefined)?.id ?? 'usr_1');
    const nome = String(upstreamData.username ?? username);
    const response = NextResponse.json({ user: { id: userId, email: nome, role: 'operator' } });
    cookieDeSessao(response, SESSION_COOKIE_NAME, createSessionToken(userId, nome));
    // A sessão da API (`painel_session`) fica só em cookie HttpOnly; o proxy a repassa à API em cada chamada.
    const sessaoApi = sessaoDaApi(upstreamRes);
    if (sessaoApi) cookieDeSessao(response, COOKIE_API, sessaoApi);
    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erro interno ao processar login';
    return envelopeDeErro('internal', message, 500);
  }
}
