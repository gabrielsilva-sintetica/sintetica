/**
 * POST /api/contact
 * Regras: valida no servidor, limita tamanho, rate limit simples em memória e
 * NUNCA responde sucesso sem ter ENTREGADO a mensagem.
 *  - Sem provider configurado (RESEND_API_KEY+CONTACT_TO+CONTACT_FROM ou CONTACT_WEBHOOK_URL) => 503.
 *  - Falha do provider => 502.
 * Limitação conhecida: o rate limit em memória vale por instância (serverless/multi-instância
 * não compartilha estado). Para produção séria troque por Redis/Upstash/KV ou o WAF da hospedagem.
 */
import { LIMITS, singleLine, validateContact, type ContactInput } from '@/lib/contact';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    // evita crescer sem limite: descarta entradas expiradas
    for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  }
  return false;
}

function json(body: Record<string, unknown>, status: number, headers?: Record<string, string>) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

function clientIp(req: Request): string {
  // Atrás de proxy/CDN confiável o primeiro IP de x-forwarded-for é o do cliente.
  const xff = req.headers.get('x-forwarded-for');
  return (xff?.split(',')[0] ?? req.headers.get('x-real-ip') ?? 'desconhecido').trim();
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

type Provider = 'resend' | 'webhook' | null;
function provider(): Provider {
  if (process.env.RESEND_API_KEY && process.env.CONTACT_TO && process.env.CONTACT_FROM) return 'resend';
  if (process.env.CONTACT_WEBHOOK_URL) return 'webhook';
  return null;
}

async function deliver(kind: Exclude<Provider, null>, v: ContactInput): Promise<boolean> {
  const signal = AbortSignal.timeout(8000);
  try {
    if (kind === 'resend') {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        signal,
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM,
          to: [process.env.CONTACT_TO],
          reply_to: v.email,
          subject: `Contato pelo site: ${singleLine(v.name).slice(0, 80)}`,
          text: `Nome: ${v.name}\nE-mail: ${v.email}\n\n${v.message}`,
          html: `<p><b>Nome:</b> ${escapeHtml(v.name)}<br><b>E-mail:</b> ${escapeHtml(v.email)}</p><p>${escapeHtml(v.message).replace(/\n/g, '<br>')}</p>`,
        }),
      });
      return res.ok;
    }
    const res = await fetch(process.env.CONTACT_WEBHOOK_URL as string, {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(v),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  // 1) mesma origem (defesa básica contra POST de outros sites)
  const origin = req.headers.get('origin');
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.get('host')) return json({ error: 'forbidden' }, 403);
    } catch {
      return json({ error: 'forbidden' }, 403);
    }
  }

  // 2) tipo e tamanho do corpo
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) {
    return json({ error: 'unsupported_media_type' }, 415);
  }
  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > LIMITS.body) return json({ error: 'payload_too_large' }, 413);
  const text = await req.text();
  if (text.length > LIMITS.body) return json({ error: 'payload_too_large' }, 413);

  // 3) rate limit
  if (rateLimited(clientIp(req))) {
    return json({ error: 'rate_limited', message: 'Muitas tentativas. Aguarde alguns minutos.' }, 429, { 'Retry-After': '600' });
  }

  let data: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error('shape');
    data = parsed as Record<string, unknown>;
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  // 4) honeypot: campo que humanos não veem. Rejeita (não finge sucesso).
  if (typeof data.website === 'string' && data.website.trim() !== '') {
    return json({ error: 'rejected' }, 400);
  }

  // 5) validação no servidor
  const { ok, errors, value } = validateContact(data);
  if (!ok) return json({ error: 'validation', errors }, 400);

  // 6) entrega: sem provider => 503 claro; nunca "success" sem enviar
  const kind = provider();
  if (!kind) {
    return json(
      { error: 'not_configured', message: 'O envio de mensagens ainda não está configurado neste site. Fale conosco por e-mail.' },
      503,
    );
  }
  const delivered = await deliver(kind, value);
  if (!delivered) {
    return json({ error: 'delivery_failed', message: 'Não conseguimos enviar agora. Tente novamente em instantes.' }, 502);
  }
  return json({ ok: true }, 200);
}

// Outros métodos: 405 explícito
export function GET() {
  return json({ error: 'method_not_allowed' }, 405, { Allow: 'POST' });
}
