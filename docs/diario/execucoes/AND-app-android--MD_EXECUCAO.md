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

## Estado
Casco **1.1.0 build 6 no ar** (342.488 bytes, sha256 `86ccb2bc…` conferido contra o APK servido; commit `07ab794`). O primeiro build 6 compilou mas teve o push recusado (main andou): `vps-publicar.sh` agora refaz o push com rebase (5 tentativas). Botão conferido no ar; `/app-config.json` lista `apps.android` com mínima 1.0.0. Memória: `docs/memorias/2026-10-31--claude-code--app-android.md`.

## Para a VPS (pedidos que o controle enfileira; cada um em branch própria a partir da `main`)
1. **Claude da VPS — conferir a 1.1.0 no emulador da VPS ou no aparelho** · branch `vps/android-conferir-1-1-0` · arquivos: `apps/android/app/src/main/java/ai/sintetica/painel/{Links,PonteDoApp,Atualizador}.kt`. Brief PromptLens: [contexto] casco Android do Painel A2A, WebView sobre a produção; [objetivo] provar que a 1.1.0 cumpre a §7 de `docs/integracoes/app-desktop-e-mobile.md`; [entrada] APK de `/painel/app/sintetica-painel.apk`; [passos] `adb install`, abrir `sintetica://foco/edwin`, `sintetica://galaxia/sintetica`, `sintetica://abrir/clientes/comercial`, rodar no console `__SINTETICA_APP__.buscarAtualizacao()`; [saída] tabela link → tela aberta, estado devolvido, print 375; [critério] tudo bate com a tabela §4; [registro] MD de execução; [evitar] compilar no PC do Gabriel, mudar o contrato sem avisar o chat do Windows.
2. **Claude da VPS — teste unitário de `Links.kt`** (JVM, sem emulador) · branch `vps/android-teste-links` · arquivo novo `apps/android/app/src/test/java/ai/sintetica/painel/LinksTest.kt` com os casos da tabela §4 (Robolectric ou `Uri` falso); rodar `./gradlew testReleaseUnitTest` na VPS; evitar dependência pesada nova se Robolectric passar de ~20 MB.
3. [x] **Antigravity — peça do cartão "Baixar APK"** · branch `vps/android-cartao-arte` · arquivos: `apps/painel/components/pwa/PwaDoPainel.tsx`, `pwa.module.css`, `apps/painel/public/painel/app/icone-android-{128,256}.{webp,png}`, `assets-src/painel/icone-cartao-android.json`, `apps/painel/tests/unit/app-android.test.ts`. Gerado no subagente `image-generator` (PromptLens 8 blocos com `docs/marca/brandbook-referencia.png` como referência: squircle de vidro obsidiana com chanfro titânio-violeta, dois micro-pinos de antena no topo e a máscara do Vega com contorno `#F4F3F0`, fendas horizontais e corte diagonal lilás `#B1AAE4`), ampliado em 2048² e extraído com alfa real em 128 e 256 px (WebP e PNG RGBA). Aplicado via `<picture>` (`1x`/`2x`) exclusivamente no ramo Android (`caminho === 'apk'`) do cartão, com `.iconeAndroid` transparente e `drop-shadow` na silhueta. Conferido em 375 e 768 px com user agent Android no Chrome headless (`scrollWidth === clientWidth`, `currentSrc` carregando `icone-android-256.webp` em 2x, fundo transparente), `vitest` (15 testes verdes) e `next build` (32 rotas compiladas sem erro).
4. **Transformação de código** · branch `vps/android-cabecalho-total` · estudar `shouldInterceptRequest` para pôr `X-Sintetica-App` também nas sub-requisições da origem do painel (só GET; hoje vai só nas cargas que o app inicia) e medir custo; se piorar o desempenho do canvas, manter como está e registrar.
