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


## Retomada na conta nova (31/10, chat "App Android: conferir no ar e alinhar com o Windows")
- [x] T9 `git merge origin/main` (já com o APK build 5 da VPS, `1f7c854`).
- [x] T10 Botão no ar: em **375** com user agent Android, o cartão "Instale o Painel A2A" mostra **Baixar APK · v1.0.0 · 0,3 MB**, o passo a passo abre e o link é `/painel/app/sintetica-painel.apk`. Em **1440** (Windows) o mesmo cartão vira "Baixar para Windows". A página lê `android.json` com `build: 5`; o APK servido (340.388 bytes) tem o sha256 do JSON (`dd28a7bb…`).
- [x] T11 Atualizador: `Atualizador.verificar` lê `URL_DO_PAINEL + /painel/app/android.json`, compara `build` (5) com o `versionCode` instalado e baixa pela URL relativa; conferido por código contra a produção (JSON e APK com o sha certo). Aparelho com build ≤ 4 acha o 5; com o 5 não repete.
- [x] T12 Alinhado ao contrato do Windows (`docs/integracoes/app-desktop-e-mobile.md`): deep links pela tabela comum (`foco`/`spider` → mapa, `galaxia` → galáxia, `rota` e o sinônimo `abrir`), `__SINTETICA_APP__` com `contrato`, `notificar`, `telaCheia`, `buscarAtualizacao`, `abrirExterno`; cabeçalho `X-Sintetica-App` nas cargas do app; `versaoMinima` do `/app-config.json` (Android preenchido em `distribuicao.ts`: APK, `android.json`, mínima 1.0.0). Versão 1.1.0; o build sai da VPS (timer `android-apk`).
- O chat Casco Windows publicou o contrato comum durante a execução (`app-desktop-e-mobile.md`, `foco` abre o mapa); o Android seguiu a tabela dele e a §7 marca o Android como cumprindo. Aviso de versão igual: título "Nova versão do Painel A2A", corpo "Versão x.y.z. …".

## Cabeçalho `X-Sintetica-App` nas sub-requisições (Spider, 31/10, pedido `vps/android-cabecalho-total`)
Diagnóstico por código, sem mudar o app. **Mantido como está.**
- Hoje o cabeçalho vai só nos `loadUrl(..., PonteDoApp.CABECALHOS)` (`MainActivity.kt:132,163,212,232`); o user agent `SinteticaApp/android/<versão>` (`MainActivity.kt:114`) vai em todas as requisições.
- Nada no servidor lê o cabeçalho: `apps/painel/lib/app/android.ts` identifica o app pelo user agent; o cabeçalho só aparece em `apps/painel/app/app-config.json/route.ts:15` como descrição do contrato.
- `shouldInterceptRequest` não deixa alterar a requisição: para pôr o cabeçalho seria preciso refazer cada GET com `HttpURLConnection`/OkHttp e devolver um `WebResourceResponse`. Isso tira a pilha de rede do Chromium (HTTP/2, cache, cookies, streaming) de todo asset do painel e roda em thread do pool: custo no carregamento do canvas sem ganho de identificação (o UA já identifica).
- Não medido em aparelho (sem emulador na VPS); a conclusão vem da API do WebView.
- Se o servidor precisar do cabeçalho um dia: derivá-lo do UA no servidor ou no proxy.

## Estado
Casco 1.1.0 empurrado na `main`; build 6 pela VPS. APK build 5 no ar e botão conferido. Memória: `docs/memorias/2026-10-31--claude-code--app-android.md`.
