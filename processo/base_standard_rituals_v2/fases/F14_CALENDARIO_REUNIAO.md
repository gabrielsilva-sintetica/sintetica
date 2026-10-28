# F14 — Calendário e agendamento

```
Fase:        F14
Quando:      F1 agenda reunião / encaixa horário
Não é:       Google Auth de login (F4). Escopo Calendar é outro.
Docs:        developers.google.com/calendar
             developers.calendly.com
UI:          18/09/2026
```

---

## A. Caminho

| F1 | Caminho |
|---|---|
| Link “agende comigo” | Calendly embed (mais rápido) |
| Agenda dentro do produto | Google Calendar API |

Não os dois.

---

## CL — Calendly

1. calendly.com → Event type (15/30 min).
2. Integrations / embed ou API token
   (Integrations → API & webhooks).
3. Embed inline na rota `/agendar` **ou** redirect.
4. Webhook invitee.created → grava no Supabase se o F1
   precisa do evento no painel.

Humano conecta o Google/Outlook **dentro do Calendly**.
Nosso app não pede scope calendar.

---

## GC — Google Calendar API

1. Cloud Console (projeto F4) → Enable **Google Calendar API**.
2. OAuth Client já existente (F4) **não** basta: somar
   scope `https://www.googleapis.com/auth/calendar.events`
   no consent (Auth Platform → Data Access).
3. Scope calendar é **sensível**. Test users no Audience
   até verificação Google. Produção pública = review Google
   (humano, pode levar dias).
4. Fluxo: usuário loga e **aceita** calendar. Refresh token
   offline (`access_type=offline`, `prompt=consent`).
5. Criar event = POST calendar API no server com o token
   daquele user. Nunca usar o token do dono do site para
   escrever na agenda do cliente sem consent.

---

## Não

- Ligar Calendar API “já que tem OAuth”.
- Publicar app External com scope calendar sem review.
- Três tools (Calendly + Cal.com + Google) no MVP.

Acceptance: um caminho · embed ou scope documentado ·
teste com user de teste.
