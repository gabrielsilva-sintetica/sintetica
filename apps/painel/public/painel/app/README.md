# `public/painel/app/` — downloads do app Android

| Arquivo | O que é |
|---|---|
| `sintetica-painel.apk` | APK assinado mais novo (gerado por `scripts/android/build-apk.sh`; a VPS republica sozinha) |
| `android.json` | `versao`, `build`, `url`, `tamanho`, `sha256`, `commit`, `publicado`: lido pelo botão de download e pelo próprio app para saber se há versão nova |
| `icone-android-128.webp`, `icone-android-256.webp` | Ícone do app Android com canal alfa (128 e 256 px, WebP) exibido no ramo Android do cartão "Instale o Painel A2A" (`components/pwa/PwaDoPainel.tsx`) |
| `icone-android-128.png`, `icone-android-256.png` | Reserva em PNG com canal alfa (128 e 256 px) do ícone do cartão Android |

Pública (o middleware libera `/painel/*`). Não edite à mão. Contrato: `docs/integracoes/app-android.md`.
