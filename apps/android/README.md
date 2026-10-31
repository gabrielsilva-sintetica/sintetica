# `apps/android/` — APK do Painel A2A

Casco nativo mínimo (Kotlin + WebView, 0,33 MB) que carrega o painel de produção em tela cheia e acrescenta voz, notificações, deep links, atalhos, offline e atualização automática. Substitui o PWA no Android (mesmo botão de download). Escolha da via, contrato e atualização: `docs/integracoes/app-android.md`.

## Arquivos
| Caminho | O que é |
|---|---|
| `versao.properties` | Fonte única de `versao`, `build` (sobe a cada APK novo) e `urlDoPainel` |
| `settings.gradle.kts`, `build.gradle.kts`, `gradle.properties`, `gradlew*`, `gradle/` | Projeto Gradle (AGP 8.7.3, Kotlin 2.0.21, Gradle 8.10.2 pelo wrapper). Fica fora dos workspaces do npm (sem `package.json`) |
| `app/` | O módulo do app (ver `app/README.md`) |
| `local.properties` | Caminho do SDK desta máquina (não vai ao Git) |

## Como gerar
`bash scripts/android/build-apk.sh` (raiz do repositório). Assina com `~/.sintetica/android/keystore.properties`. Na VPS roda sozinho (`scripts/android/vps-publicar.sh`).

## Conexões
Painel (botão e detecção): `apps/painel/components/pwa/`, `apps/painel/lib/app/android.ts`. Saída: `apps/painel/public/painel/app/`.
