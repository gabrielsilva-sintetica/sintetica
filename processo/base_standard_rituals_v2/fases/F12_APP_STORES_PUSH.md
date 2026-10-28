# F12 — App Stores e push

```
Fase:        F12
Quando:      F1 é app iOS/Android ou PWA com push
Não é:       site Next na Vercel (F3b chega)
UI:          18/09/2026
```

Contas developer **pagas**. Review = humano. Agente prepara
build e a ficha; não aperta Submit no primeiro dia sem OK.

---

## A. Precisa

| F1 | Fase |
|---|---|
| Só web | não |
| PWA + push web | seção P (sem loja) |
| App nas lojas | Play +/ou Apple |

---

## P — Push web (VAPID)

1. Gerar par VAPID (web-push) no machine local. Public key
   no front, private no server/env.
2. Service worker no Next (`public/sw.js`) — packet.
3. Permissão: o usuário clica. Não pedir no first paint.
4. Sem Firebase obrigatório. FCM é alternativa se o humano
   já tem Firebase.

---

## G — Google Play

1. `https://play.google.com/console` — conta paga (humano,
   taxa única).
2. Create app → nome, idioma, app ou jogo, gratuito/pago.
3. Teste interno: e-mails do time. AAB assinado.
4. Play App Signing: deixar o Play guardar a key (padrão).
   Upload keystore **fora do git** (`secrets/android/`).
5. Ficha: ícone 512, feature graphic, privacidade URL (F7),
   categoria, classificação de conteúdo (questionário humano).
6. Data safety form — humano.
7. Production release = humano clica após teste interno ok.

SHA-1 do upload key: no Console → App integrity, para
Firebase/OAuth se precisar.

---

## I — Apple

1. `https://developer.apple.com` — Membership pago anual
   (humano, identidade).
2. Certificates, Identifiers & Profiles:
   - App ID (bundle `com.org.slug`)
   - Distribution cert
   - Profile
3. App Store Connect → New App → bundle id.
4. TestFlight: build via Xcode / EAS. Convidar e-mail.
5. Review: screenshots por tamanho, privacidade, login de
   demo se o app exige conta.
6. Submit for Review = humano.

Push iOS: Capability Push + chave APNs (.p8) no Connect.
`.p8` fora do git.

EAS (Expo) se o F1 for RN/Expo: `eas login` + `eas build`.
Credencial Apple no EAS = humano.

---

## Não

- Publicar build de debug.
- Keystore no GitHub.
- Prometer data da review.

Acceptance: conta existe · teste interno/TestFlight ·
Submit só com humano.
