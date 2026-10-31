'use client';
/**
 * Formulário de contato acessível (guia 23).
 * - <label> visível por campo; autocomplete; erro por campo com aria-invalid + aria-describedby
 * - Resumo/estado em região aria-live; foco vai ao PRIMEIRO campo inválido
 * - Honeypot (campo "website" fora da tela, tabindex -1, aria-hidden) contra bots simples
 * - Só mostra "enviado" quando a API devolve 200 (a API só devolve 200 após entregar de fato)
 * - noValidate: usamos nossas mensagens (mesmas regras do servidor, lib/contact.ts)
 */
import { useId, useRef, useState, type FormEvent } from 'react';
import { LIMITS, validateContact, type ContactErrors, type ContactField } from '@/lib/contact';

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'ok' }
  | { kind: 'error'; message: string };

const ORDER: ContactField[] = ['name', 'email', 'message'];

export function ContactForm() {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const id = (f: string) => `${uid}-${f}`;

  function focusFirst(errs: ContactErrors) {
    const first = ORDER.find((f) => errs[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status.kind === 'sending') return;
    const fd = new FormData(e.currentTarget);
    const raw = { name: fd.get('name'), email: fd.get('email'), message: fd.get('message') };
    const check = validateContact(raw);
    setErrors(check.errors);
    if (!check.ok) {
      setStatus({ kind: 'idle' });
      focusFirst(check.errors);
      return;
    }
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...check.value, website: fd.get('website') ?? '' }),
      });
      const body = (await res.json().catch(() => ({}))) as { errors?: ContactErrors; message?: string };
      if (res.ok) {
        setStatus({ kind: 'ok' });
        formRef.current?.reset();
        return;
      }
      if (res.status === 400 && body.errors) {
        setErrors(body.errors);
        setStatus({ kind: 'idle' });
        focusFirst(body.errors);
        return;
      }
      setStatus({
        kind: 'error',
        message: body.message ?? 'Não foi possível enviar sua mensagem agora. Tente novamente em instantes.',
      });
    } catch {
      setStatus({ kind: 'error', message: 'Falha de conexão. Verifique sua internet e tente de novo.' });
    }
  }

  const field = (f: ContactField) => ({
    id: id(f),
    name: f,
    'aria-invalid': errors[f] ? (true as const) : undefined,
    'aria-describedby': errors[f] ? `${id(f)}-err` : undefined,
    required: true,
  });
  const err = (f: ContactField) =>
    errors[f] ? (
      <p className="field__error" id={`${id(f)}-err`}>
        {errors[f]}
      </p>
    ) : null;

  return (
    <form ref={formRef} className="form" onSubmit={onSubmit} noValidate aria-describedby={id('status')}>
      <div className="field">
        <label htmlFor={id('name')}>Nome</label>
        <input type="text" autoComplete="name" maxLength={LIMITS.name} {...field('name')} />
        {err('name')}
      </div>
      <div className="field">
        <label htmlFor={id('email')}>E-mail</label>
        <input type="email" autoComplete="email" inputMode="email" maxLength={LIMITS.email} {...field('email')} />
        {err('email')}
      </div>
      <div className="field">
        <label htmlFor={id('message')}>Mensagem</label>
        <textarea rows={5} maxLength={LIMITS.message} {...field('message')} />
        {err('message')}
      </div>

      {/* honeypot: invisível para pessoas e leitores de tela; bots preenchem */}
      <div className="hp" aria-hidden="true">
        <label htmlFor={id('website')}>Não preencha este campo</label>
        <input id={id('website')} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <button className="btn" type="submit" disabled={status.kind === 'sending'}>
        {status.kind === 'sending' ? 'Enviando…' : 'Enviar mensagem'}
      </button>

      <div id={id('status')} className="form__status" role="status" aria-live="polite">
        {status.kind === 'ok' && <p className="form__ok">Mensagem enviada. Responderemos em breve.</p>}
        {status.kind === 'error' && <p className="field__error">{status.message}</p>}
        {Object.keys(errors).length > 0 && status.kind === 'idle' && (
          <p className="field__error">Corrija os campos destacados e envie de novo.</p>
        )}
      </div>
    </form>
  );
}
