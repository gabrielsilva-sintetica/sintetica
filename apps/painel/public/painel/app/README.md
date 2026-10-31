# `public/painel/app/` — downloads do app Android

| Arquivo | O que é |
|---|---|
| `sintetica-painel.apk` | APK assinado mais novo (gerado por `scripts/android/build-apk.sh`; a VPS republica sozinha) |
| `android.json` | `versao`, `build`, `url`, `tamanho`, `sha256`, `commit`, `publicado`: lido pelo botão de download e pelo próprio app para saber se há versão nova |

Pública (o middleware libera `/painel/*`). Não edite à mão. Contrato: `docs/integracoes/app-android.md`.
