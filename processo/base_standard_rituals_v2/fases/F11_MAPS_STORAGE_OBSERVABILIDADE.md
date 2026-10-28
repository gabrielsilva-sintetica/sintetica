# F11 — Maps, storage extra e observabilidade

```
Fase:        F11
Quando:      mapa / arquivo grande / erro visível no F1
Docs:        developers.google.com/maps/get-started
             docs.sentry.io
             developers.cloudflare.com/r2
UI:          18/09/2026
```

Bucket Supabase (F3b) basta para foto de perfil. Este MD
é o extra.

---

## A. Marcar

- [ ] M Maps (Places / Geocode / JS)
- [ ] S Storage (R2 ou S3) — se o F1 passou de imagem leve
- [ ] E Sentry
- [ ] P PostHog / Vercel Analytics (opcional)

---

## M — Google Maps Platform

1. `https://console.cloud.google.com` — projeto do slug
   (pode ser o mesmo do OAuth F4).
2. Billing **ligado** (F15). Sem billing a key some em dias.
   Demo Key do Maps = só protótipo, não produção.
3. Menu → **Google Maps Platform** → habilitar
   Maps JavaScript API e, se o F1 busca endereço,
   Places API (New) / Geocoding.
4. Credentials → **Create credentials → API key**.
5. Restrict key:
   - Application: HTTP referrers = `https://DOMINIO/*`
     e `http://localhost:3000/*`
   - API restriction: só Maps JS + Places.
6. `NEXT_PUBLIC_GOOGLE_MAPS_KEY=` no txt e Vercel.

Não deixar key `AIza` sem restrição. Quota alert no Billing.

Mapbox: token em account.mapbox.com se o humano recusar Google.

CEP sem mapa = F6 seção Z (ViaCEP). Não abrir Maps.

---

## S — Cloudflare R2 / S3

Supabase Storage primeiro. R2 quando: vídeo, milhares de
objetos, custo S3.

1. dash.cloudflare.com → R2 → Create bucket `slug-prod`.
2. Manage API tokens → Create (Object Read & Write neste
   bucket). Access Key + Secret → txt.
3. Endpoint S3-compatible que o painel mostra.
4. App: SDK S3 (`@aws-sdk/client-s3`) com esse endpoint.
5. Público: custom domain no R2 **ou** signed URL.
   Não bucket world-writable.

AWS S3: mesmo gesto no console AWS (humano no cartão).

---

## E — Sentry

1. `https://sentry.io` → Create project → **Next.js**.
2. Nome = slug. Create.
3. Copiar DSN (Settings → SDK Setup → Client Keys).
   `SENTRY_DSN=` / `NEXT_PUBLIC_SENTRY_DSN=`.
4. No repo (packet de código, agente local):

```
npx @sentry/wizard@latest -i nextjs
```

Wizard pede login Sentry no browser — humano se OAuth.

5. Alert: high priority only. Não “alert all”.
6. Sample rate produção < 1.0 se tráfego alto.

Um DSN por app Next. Não dois projetos “por via”.

---

## P — PostHog / Vercel Analytics

Vercel: projeto → Speed Insights / Analytics → Enable.
Sem key extra.

PostHog: app.posthog.com → Project API key
`NEXT_PUBLIC_POSTHOG_KEY`. EU vs US host.

Não ligar PostHog e três pixels de produto no MVP.

---

## Não

- Maps sem billing e key solta.
- R2 + S3 + Supabase para o mesmo arquivo.
- Sentry replay gravando senha (maskAllText on).

Acceptance: itens marcados · keys restritas · DSN no env.
