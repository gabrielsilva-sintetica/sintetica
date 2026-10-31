import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from './lib/auth';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Rotas públicas e de desenvolvimento
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/public') ||
    pathname.startsWith('/painel/') ||
    pathname === '/manifest.webmanifest' ||
    pathname === '/sw.js' ||
    pathname === '/app-config.json' ||
    pathname === '/favicon.ico' ||
    pathname.startsWith('/api/auth/login') ||
    (pathname === '/_kit' && process.env.NODE_ENV !== 'production')
  ) {
    return NextResponse.next();
  }

  // Vitrine de componentes: só em desenvolvimento (em produção responde 404)
  if (pathname === '/_kit') {
    return new NextResponse(null, { status: 404 });
  }

  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = sessionCookie ? verifySessionToken(sessionCookie) : null;

  // Se já autenticado e tentando acessar o login, manda para o centro de comando
  if (pathname === '/login') {
    if (session) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    return NextResponse.next();
  }

  // Rotas protegidas (todas as demais do painel)
  if (!session) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        {
          error: {
            code: 'unauthorized',
            message: 'Sessão expirada ou não autenticada. Faça login novamente.',
            details: [],
            request_id: crypto.randomUUID(),
          },
        },
        { status: 401 }
      );
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Proteção CSRF básica para requisições de escrita
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method) && pathname.startsWith('/api/')) {
    const origin = request.headers.get('origin');
    const host = request.headers.get('host');
    if (origin && host && !origin.includes(host)) {
      return NextResponse.json(
        {
          error: {
            code: 'forbidden',
            message: 'Origem de requisição inválida (CSRF detectado).',
            details: [],
            request_id: crypto.randomUUID(),
          },
        },
        { status: 403 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
