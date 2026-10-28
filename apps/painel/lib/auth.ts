export const SESSION_COOKIE_NAME = 'sintetica_session';

export interface UserSession {
  userId: string;
  email: string;
  role: 'operator' | 'admin';
  createdAt: number;
  expiresAt: number;
}

// Em memória no servidor Next.js para controle de taxa e demonstração
const loginAttempts = new Map<string, { count: number; lockedUntil: number }>();

export function checkLoginRateLimit(identifier: string): { allowed: boolean; waitSeconds?: number } {
  const now = Date.now();
  const record = loginAttempts.get(identifier);

  if (!record) return { allowed: true };

  if (record.lockedUntil > now) {
    const waitSeconds = Math.ceil((record.lockedUntil - now) / 1000);
    return { allowed: false, waitSeconds };
  }

  if (record.count >= 5) {
    record.lockedUntil = now + 15 * 60 * 1000; // 15 minutos
    loginAttempts.set(identifier, record);
    return { allowed: false, waitSeconds: 15 * 60 };
  }

  return { allowed: true };
}

export function recordFailedAttempt(identifier: string) {
  const now = Date.now();
  const record = loginAttempts.get(identifier) ?? { count: 0, lockedUntil: 0 };
  record.count += 1;
  if (record.count >= 5) {
    record.lockedUntil = now + 15 * 60 * 1000;
  }
  loginAttempts.set(identifier, record);
}

export function resetLoginAttempts(identifier: string) {
  loginAttempts.delete(identifier);
}

export function createSessionToken(userId: string, email: string): string {
  const session: UserSession = {
    userId,
    email,
    role: 'operator',
    createdAt: Date.now(),
    expiresAt: Date.now() + 12 * 60 * 60 * 1000, // 12h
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
