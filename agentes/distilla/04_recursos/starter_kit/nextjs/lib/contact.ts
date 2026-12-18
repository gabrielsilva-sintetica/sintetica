/**
 * Regras de validação do contato, COMPARTILHADAS entre o formulário (cliente) e a rota (servidor).
 * O servidor é a fonte da verdade: a validação do cliente é só conforto (guia 23).
 */
export const LIMITS = { name: 100, email: 254, message: 2000, minMessage: 10, body: 10_000 } as const;

export type ContactField = 'name' | 'email' | 'message';
export type ContactErrors = Partial<Record<ContactField, string>>;
export type ContactInput = { name: string; email: string; message: string };

// Simples de propósito (existência de @ e domínio); a confirmação real é responder o e-mail.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Remove quebras de linha/controle de campos de uma linha (evita injeção de cabeçalho/assunto). */
export function singleLine(s: string): string {
  return s.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();
}

export function validateContact(raw: Partial<Record<ContactField, unknown>>): {
  ok: boolean;
  errors: ContactErrors;
  value: ContactInput;
} {
  const name = typeof raw.name === 'string' ? singleLine(raw.name) : '';
  const email = typeof raw.email === 'string' ? singleLine(raw.email) : '';
  const message = typeof raw.message === 'string' ? raw.message.trim() : '';
  const errors: ContactErrors = {};

  if (!name) errors.name = 'Informe seu nome.';
  else if (name.length > LIMITS.name) errors.name = `Use no máximo ${LIMITS.name} caracteres.`;

  if (!email) errors.email = 'Informe seu e-mail.';
  else if (email.length > LIMITS.email || !EMAIL_RE.test(email)) errors.email = 'Informe um e-mail válido, como nome@empresa.com.';

  if (!message) errors.message = 'Escreva sua mensagem.';
  else if (message.length < LIMITS.minMessage) errors.message = `Escreva pelo menos ${LIMITS.minMessage} caracteres.`;
  else if (message.length > LIMITS.message) errors.message = `Use no máximo ${LIMITS.message} caracteres.`;

  return { ok: Object.keys(errors).length === 0, errors, value: { name, email, message } };
}
