# AND — App Android: APK que substitui o PWA

Branch `claude/app-android-e200d3`. Pedido: `docs/diario/execucoes/UNI-universo-visao-e-chats.md` (frente 4) + pedidos do Gabriel de 31/10 (app leve, estável, sempre atualizado, build na VPS, Spider vigiando a carga). Contrato e decisões: `docs/integracoes/app-android.md`.

## Ler / Touch / Do not touch
- Ler: UNI, `components/pwa/`, `lib/pwa/`, `public/sw.js`, `app/manifest.ts`.
- Touch: `apps/android/` (novo), `scripts/android/` (novo), `apps/painel/{components/pwa,lib/pwa,lib/app,public/painel/app,tests/unit/app-android.test.ts}`, `docs/integracoes/app-android.md`, `agentes/spider/TREINAMENTO.md` (seção 5), `.gitignore`, `package.json` (script `android:apk`).
- Não tocar: telas de visualização, pasta do chat Windows.

## Tópicos
- [x] T1 Via escolhida: casco nativo Kotlin + WebView (0,33 MB), sem Capacitor/TWA; justificativa em `docs/integracoes/app-android.md` §1.
- [x] T2 Ambiente: JDK 17 (já havia), Android SDK em `C:\Users\Gabriel\Android\Sdk` (command-line tools, plataforma 35, build-tools 35, emulador, imagem Google APIs x86_64), Gradle wrapper 8.10.2; emulador `painel_pixel`. Na VPS o `build-apk.sh` instala JDK 17 e o SDK sozinho (`~/android-sdk`).
- [x] T3 App: tela cheia, barras pretas, voz, notificações, deep links, atalhos, offline, voltar, recuperação da WebView.
- [x] T4 Assinatura: `sintetica-release.jks` em `~/.sintetica/android/` (local e VPS). Cópia no cofre: ver Estado.
- [x] T5 Botão: ramo Android no cartão "Instale o Painel A2A" (Baixar APK com versão e tamanho, passo a passo de fontes desconhecidas, PWA como reserva).
- [x] T6 Atualização: `Atualizador.kt` (android.json + sha256 + PackageInstaller + notificação) e `vps-publicar.sh` (timer na VPS).
- [x] T7 Build na VPS: compilou e assinou o APK idêntico ao local (337.744 bytes em build 1; build 2 com atualizador = 340.156 bytes) em ~3 min.
- [x] T8 Spider: `agentes/spider/TREINAMENTO.md` §5 (onde cada build roda, o que observar, falhas).

## Verificado
- APK assinado (esquema v2) gerado local e na VPS; instalado no emulador (Android 35): abre, splash, carrega o painel de produção (tela de login), pede notificações.
- Testes unitários novos e os do PWA passam (7). `tsc` sem erro nos arquivos tocados.

## Estado
Ver o final deste arquivo (atualizado ao fim da execução).
