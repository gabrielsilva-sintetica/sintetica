# F10 — Canais: WhatsApp, SMS, pixels, GA4, GTM, Search Console

```
Fase:        F10
Quando:      F1 fala com humano (WA/SMS) OU mede tráfego
Não misturar: Periskope = runtime ZomBee; este MD é o app novo
Docs:        developers.facebook.com/docs/whatsapp
             analytics.google.com · tagmanager.google.com
             search.google.com/search-console
             console.twilio.com
UI:          18/09/2026
```

Marcar só o que o F1 pediu. Pixel sem anúncio = opcional.

---

## A. Decisão da sessão

- [ ] W1 WhatsApp (Periskope **ou** Cloud API)
- [ ] W2 SMS (Twilio / Zenvia)
- [ ] A1 GTM + GA4
- [ ] A2 Meta Pixel
- [ ] A3 Search Console
- [ ] A4 Google Ads tag (só se já tem conta Ads)

Padrão “site no ar”: **A1 + A3**. WhatsApp só se canal no F1.

---

## W1-P — Periskope (preferir se o domínio já é ZomBee)

Não criar segundo WABA. Gravar no CONTRATO: eventos
`event_type` que o Sim Studio já usa. Token Periskope no
txt do **outro** produto, não duplicar.

Se o app novo só dispara aviso: webhook/outbound que o
packet definir. Não reconfigurar o número.

---

## W1-M — Meta Cloud API (WABA próprio)

Doc get-started: developers.facebook.com/docs/whatsapp/cloud-api/get-started  
Webhook: developers.facebook.com/docs/whatsapp/webhooks

Humano: Business Portfolio, verificação da empresa, número.

1. `https://developers.facebook.com` → My Apps → **Create App**.
2. Use case **Connect with customers through WhatsApp** → Next.
3. Portfolio existente ou criar.
4. Create app.
5. App Dashboard → WhatsApp → **API Setup**: número de teste,
   token temporário (some). Token permanente = System User
   no Business Settings (humano).
6. WhatsApp → **Configuration**: Callback URL =
   `https://DOMINIO/api/webhooks/whatsapp`
   Verify token = string no txt `WA_VERIFY_TOKEN`.
   Endpoint precisa responder o GET de desafio (hub.challenge).
7. Subscribe field **messages**.
8. Template: WhatsApp Manager → message templates.
   Texto livre fora da janela 24 h = recusado. Humano aprova
   template.

App secret / WABA id / Phone number id → txt. Não commitar.

Z-API / Evolution: só se o humano recusar Cloud API.
Painel deles → instance token → CONTRATO.

---

## W2 — Twilio SMS

1. `https://console.twilio.com` login.
2. Dashboard **Account Info**: Account SID (`AC…`) e
   Auth Token (olho Show) — humano se 2FA.
3. Phone Numbers → Buy (humano, cartão) **ou** número trial
   (só verifica números cadastrados).
4. Messaging → try SMS. From = número Twilio.
5. Webhook no número: A MESSAGE COMES IN →
   `https://DOMINIO/api/webhooks/twilio`.

Zenvia: painel → API token. Mesmo ritual.

OTP: não logar o código em Relatório.

---

## A1 — GTM + GA4

1. `https://tagmanager.google.com` → Create Account →
   Container Web → slug. Copiar `GTM-XXXX`.
2. `https://analytics.google.com` → Admin (engrenagem) →
   Create Property GA4 → Web stream → URL do F4/Vercel.
   Measurement ID `G-XXXX`.
3. No Next: snippet GTM no `app/layout.tsx` (head + noscript)
   **ou** `@next/third-parties/google`. Um jeito só.
4. GTM → Tags → New → **Google Analytics: GA4 Configuration**
   → `G-XXXX` → trigger All Pages → Save.
5. Preview no GTM. Tag Fired = ok. **Submit** / Publish.

Sem GTM: só `G-` no layout. Preferir GTM se também houver pixel.

---

## A2 — Meta Pixel

1. `https://business.facebook.com` → Events Manager →
   Data Sources → Add Pixel. ID 15–16 dígitos.
2. GTM → Templates → Search Gallery → **Meta Pixel**
   (publisher = Meta, não community).
3. Tag nova, Pixel ID, All Pages. Publish GTM.
4. Events Manager → Test events com a URL no ar.

Sem anúncio Meta no F1: pode pular.

---

## A3 — Search Console

1. `https://search.google.com/search-console` → Add property.
2. Tipo **Domain** (recomendado) = TXT no DNS (F4, um record).
   Prefixo URL = meta tag / arquivo se não quiser DNS.
3. Verify. Sitemap: `https://DOMINIO/sitemap.xml` → Sitemaps
   → Add. Next precisa gerar sitemap (packet se não existe).
4. GA4 Admin → Search Console Links → Link a property.

Não verificar 4 propriedades iguais (www, apex, vercel.app).

---

## A4 — Google Ads

Só com conta Ads existente. GTM tag Google Ads Conversion
+ Conversion ID da conta. Humano escolhe a conversão.

---

## App

Env: `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA_ID`,
`NEXT_PUBLIC_META_PIXEL`. Tokens WA/Twilio = Secret.

CONTRATO.md: o que dispara Purchase (F5) vs PageView.

Não: quatro snippets GTM no layout; pixel no `dangerouslySetInnerHTML`
e no GTM ao mesmo tempo.

Acceptance: o que estava marcado na sessão · IDs no txt ·
GTM Published se A1 · Search Console verified se A3.
