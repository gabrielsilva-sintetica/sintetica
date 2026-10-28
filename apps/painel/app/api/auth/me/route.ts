import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '../../../../lib/auth';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json(
      {
        error: {
          code: 'unauthorized',
          message: 'Não autenticado.',
          details: [],
          request_id: crypto.randomUUID(),
        },
      },
      { status: 401 }
    );
  }

  const session = verifySessionToken(token);
  if (!session) {
    return NextResponse.json(
      {
        error: {
          code: 'unauthorized',
          message: 'Sessão inválida ou expirada.',
          details: [],
          request_id: crypto.randomUUID(),
        },
      },
      { status: 401 }
    );
  }

  return NextResponse.json({
    user: {
      id: session.userId,
      email: session.email,
      role: session.role,
    },
  });
}
