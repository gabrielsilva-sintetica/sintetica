# `scripts/android/` — build e publicação do APK do Painel A2A

| Arquivo | Para quê |
|---|---|
| `build-apk.sh` | Gera o APK assinado de `apps/android`. Instala o que faltar sem custo (JDK 17 por apt no Linux; Android command-line tools e plataforma 35). Assina com `~/.sintetica/android/keystore.properties` (fora do Git). Entrega `sintetica-painel.apk` e `android.json` (versão, build, tamanho, sha256) em `apps/painel/public/painel/app/` ou na pasta dada. Roda igual na VPS e no Windows (Git Bash). `npm run android:apk` na raiz |
| `vps-publicar.sh` | Roda **na VPS** (timer `android-apk`, 30 em 30 min, `deploy/android-apk.timer`): se `apps/android` ou `scripts/android` mudaram na `main` desde o último APK publicado, sobe o build, compila, assina e publica APK + `android.json` na `main` (a Vercel serve). Clone próprio em `~/android-build/repo` |
| `deploy/` | Unidades systemd da VPS (`android-apk.service`, `android-apk.timer`) e o `instalar-vps.sh` |

## Conexões
- Projeto nativo: `apps/android/`. Download e botão: `apps/painel/components/pwa/`, `apps/painel/lib/app/android.ts`. Contrato: `docs/integracoes/app-android.md`.
- A chave de assinatura (`sintetica-release.jks`) mora em `~/.sintetica/android/` na máquina do Gabriel e na VPS, com cópia no cofre do painel (`painel.acessos`, nome `android-keystore`). Nunca no Git (R5).
