import { NextResponse, type NextRequest } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  checkLoginRateLimit,
  recordFailedAttempt,
  resetLoginAttempts,
} from '../../../../lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        {
          error: {
            code: 'validation_failed',
            message: 'Identificador e senha são obrigatórios.',
            details: [],
            request_id: crypto.randomUUID(),
          },
        },
        { status: 400 }
      );
    }

    // Rate limit por usuário / IP
    const clientIp = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const rateLimitKey = `${clientIp}:${username}`;
    const rateCheck = checkLoginRateLimit(rateLimitKey);

    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: {
            code: 'rate_limited',
            message: 'Muitas tentativas sem sucesso. Tente novamente mais tarde.',
            details: { waitSeconds: rateCheck.waitSeconds },
            request_id: crypto.randomUUID(),
          },
        },
        { status: 429 }
      );
    }

    const apiUrl = process.env.PAINEL_API_URL;
    const isMock = process.env.PAINEL_MOCK === '1' || !apiUrl;

    if (isMock) {
      // Modo Mock / Demonstração
      // Aceita credenciais válidas de demonstração
      if (password === 'senha-invalida-teste') {
        recordFailedAttempt(rateLimitKey);
        return NextResponse.json(
          {
            error: {
              code: 'unauthorized',
              message: 'Credenciais inválidas. Verifique seu usuário e senha.',
              details: [],
              request_id: crypto.randomUUID(),
            },
          },
          { status: 401 }
        );
      }

      resetLoginAttempts(rateLimitKey);
      const token = createSessionToken('usr_demo_1', username);

      const response = NextResponse.json({
        user: {
          id: 'usr_demo_1',
          email: username,
          role: 'operator',
        },
      });

      response.cookies.set({
        name: SESSION_COOKIE_NAME,
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 12 * 60 * 60, // 12 horas
      });

      return response;
    }

    // Proxy para a API Rust
    const upstreamRes = await fetch(`${apiUrl}/v1/painel/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Painel-Proxy-Key': process.env.PAINEL_PROXY_KEY || '',
      },
      body: JSON.stringify({ username, password }),
    });

    const upstreamData = await upstreamRes.json();

    if (!upstreamRes.ok) {
      recordFailedAttempt(rateLimitKey);
      return NextResponse.json(upstreamData, { status: upstreamRes.status });
    }

    resetLoginAttempts(rateLimitKey);
    const token = createSessionToken(upstreamData.user?.id || 'usr_1', username);

    const response = NextResponse.json(upstreamData);
    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 12 * 60 * 60,
    });

    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erro interno ao processar login';
    return NextResponse.json(
      {
        error: {
          code: 'internal',
          message,
          details: [],
          request_id: crypto.randomUUID(),
        },
      },
      { status: 500 }
    );
  }
}
