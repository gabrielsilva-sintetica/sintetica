# F13 — CRM e suporte (chat)

```
Fase:        F13
Quando:      F1 tem pipeline comercial ou chat no site
Docs:        developers.hubspot.com · developers.rdstation.com
             crisp.chat · developer.zendesk.com
UI:          18/09-2026
```

Um CRM. Um chat. Não os quatro.

---

## A. Marcar

- [ ] HubSpot
- [ ] RD Station
- [ ] Crisp / widget
- [ ] Zendesk

Signup no site já grava no Supabase. CRM = cópia para o
time comercial.

---

## HS — HubSpot

1. `https://app.hubspot.com` login.
2. Settings → Integrations → Private Apps → Create.
   Scopes: contacts write, (deals se F1 pediu).
3. Token `pat-…` → `HUBSPOT_TOKEN` Secret.
4. Ou OAuth se o app for marketplace — MVP = private app.
5. Form no site: POST contacts API no server (não no browser
   com o token).
6. Tracking code HubSpot: só se o F1 quer comportamento
   no portal. Senão F10 GTM basta.

---

## RD — RD Station

1. App rdstation.com → integrações / API.
2. Client id/secret + OAuth da conta do cliente.
3. Conversão: payload de lead (email obrigatório).
4. Token refresh no server.

---

## CR — Crisp (chat leve)

1. `https://app.crisp.chat` → Website settings → Setup.
2. Website ID. Snippet oficial **ou** `crisp-sdk-web`.
3. Não token secreto no front. ID é público.
4. Equipe responde no inbox Crisp. Sem ticket Zendesk no MVP.

---

## ZE — Zendesk

1. Subdomínio `.zendesk.com` → Admin Center → Apps e
   integrações → API → Add token.
2. Email do agente + token = Basic.
3. Web Widget no site (snippet) **ou** API tickets.
4. Humano define filas. Agente não cria 12 triggers.

---

## Não

- Chat + Zendesk + HubSpot live chat juntos.
- Token CRM no `NEXT_PUBLIC_`.

Acceptance: um destino de lead · widget se marcado ·
CONTRATO do evento “novo cadastro”.
