export const SESSION_COOKIE_NAME = 'sintetica_session';

export interface UserSession {
  userId: string;
  email: string;
  role: 'operator' | 'admin';
  createdAt: number;
  expiresAt: number;
}

// Uso interno: sem limite de tentativas de login. As funções ficam para não quebrar quem as importa.
export function checkLoginRateLimit(_identifier: string): { allowed: boolean; waitSeconds?: number } {
  return { allowed: true };
}

export function recordFailedAttempt(_identifier: string) {}

export function resetLoginAttempts(_identifier: string) {}

export function createSessionToken(userId: string, email: string): string {
  const session: UserSession = {
    userId,
    email,
    role: 'operator',
    createdAt: Date.now(),
    expiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000, // 1 ano
  };
  return Buffer.from(JSON.stringify(session)).toString('base64url');
}

export function verifySessionToken(token: string): UserSession | null {
  try {
    const raw = Buffer.from(token, 'base64url').toString('utf-8');
    const session = JSON.parse(raw) as UserSession;
    if (!session.expiresAt || session.expiresAt < Date.now()) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}
