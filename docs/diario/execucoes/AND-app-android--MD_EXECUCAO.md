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
Casco **1.1.0 build 6 no ar** (342.488 bytes, sha256 `86ccb2bc…` conferido contra o APK servido; commit `07ab794`). O primeiro build 6 compilou mas teve o push recusado (main andou): `vps-publicar.sh` agora refaz o push com rebase (5 tentativas). Botão conferido no ar; `/app-config.json` lista `apps.android` com mínima 1.0.0. Memória: `docs/memorias/2026-10-31--claude-code--app-android.md`.

## Para a VPS (pedidos que o controle enfileira; cada um em branch própria a partir da `main`)
1. **Claude da VPS — conferir a 1.1.0 no emulador da VPS ou no aparelho** · branch `vps/android-conferir-1-1-0` · arquivos: `apps/android/app/src/main/java/ai/sintetica/painel/{Links,PonteDoApp,Atualizador}.kt`. Brief PromptLens: [contexto] casco Android do Painel A2A, WebView sobre a produção; [objetivo] provar que a 1.1.0 cumpre a §7 de `docs/integracoes/app-desktop-e-mobile.md`; [entrada] APK de `/painel/app/sintetica-painel.apk`; [passos] `adb install`, abrir `sintetica://foco/edwin`, `sintetica://galaxia/sintetica`, `sintetica://abrir/clientes/comercial`, rodar no console `__SINTETICA_APP__.buscarAtualizacao()`; [saída] tabela link → tela aberta, estado devolvido, print 375; [critério] tudo bate com a tabela §4; [registro] MD de execução; [evitar] compilar no PC do Gabriel, mudar o contrato sem avisar o chat do Windows.
2. **Claude da VPS — teste unitário de `Links.kt`** (JVM, sem emulador) · branch `vps/android-teste-links` · arquivo novo `apps/android/app/src/test/java/ai/sintetica/painel/LinksTest.kt` com os casos da tabela §4 (Robolectric ou `Uri` falso); rodar `./gradlew testReleaseUnitTest` na VPS; evitar dependência pesada nova se Robolectric passar de ~20 MB.
3. [x] **Antigravity — peça do cartão "Baixar APK"** · branch `vps/android-cartao-arte` · arquivos: `apps/painel/components/pwa/PwaDoPainel.tsx`, `pwa.module.css`, `apps/painel/public/painel/app/icone-android-{128,256}.{webp,png}`, `assets-src/painel/icone-cartao-android.json`, `apps/painel/tests/unit/app-android.test.ts`. Gerado no subagente `image-generator` (PromptLens 8 blocos com `docs/marca/brandbook-referencia.png` como referência: squircle de vidro obsidiana com chanfro titânio-violeta, dois micro-pinos de antena no topo e a máscara do Vega com contorno `#F4F3F0`, fendas horizontais e corte diagonal lilás `#B1AAE4`), ampliado em 2048² e extraído com alfa real em 128 e 256 px (WebP e PNG RGBA). Aplicado via `<picture>` (`1x`/`2x`) exclusivamente no ramo Android (`caminho === 'apk'`) do cartão, com `.iconeAndroid` transparente e `drop-shadow` na silhueta. Conferido em 375 e 768 px com user agent Android no Chrome headless (`scrollWidth === clientWidth`, `currentSrc` carregando `icone-android-256.webp` em 2x, fundo transparente), `vitest` (15 testes verdes) e `next build` (32 rotas compiladas sem erro).
4. **Transformação de código** · branch `vps/android-cabecalho-total` · estudar `shouldInterceptRequest` para pôr `X-Sintetica-App` também nas sub-requisições da origem do painel (só GET; hoje vai só nas cargas que o app inicia) e medir custo; se piorar o desempenho do canvas, manter como está e registrar.
Casco 1.1.0 empurrado na `main`; build 6 pela VPS. APK build 5 no ar e botão conferido. Memória: `docs/memorias/2026-10-31--claude-code--app-android.md`.

## Conferência da 1.1.0 contra o contrato (31/10, Spider na VPS, branch `vps/android-conferir-1-1-0`)
Método: leitura de `Links.kt`, `PonteDoApp.kt`, `Atualizador.kt`, `MainActivity.kt` e do manifesto contra a §4 e a §7 de `docs/integracoes/app-desktop-e-mobile.md`. Emulador **não** usado: a sessão só enxerga o worktree (sem `/dev/kvm`, `adb` ou `emulator` visíveis) e o treinamento do Spider §5 registra que o emulador fica na máquina local. O contrato não foi alterado.

| Link | Código (`Links.paraUrl`) | Tela / URL devolvida | Estado |
|---|---|---|---|
| `sintetica://foco/edwin` | host `foco`, slug `edwin` válido (`Links.kt:15,20-22`) | `/spider?foco=edwin` (mapa do Spider) | cumpre §4 |
| `sintetica://galaxia/sintetica` | host `galaxia` (`Links.kt:23`) | `/?foco=sintetica` (galáxia) | cumpre §4 |
| `sintetica://abrir/clientes/comercial` | host `abrir` = `rota` (`Links.kt:24`), `alvo` = `clientes/comercial` | `/clientes/comercial` | cumpre §4 |
| `__SINTETICA_APP__.buscarAtualizacao()` | `PonteDoApp.kt:65-69,90` → `Atualizador.verificar(forcar=true)` | `Promise<{estado}>`: `sem-novidade` (publicado ≤ instalado), `baixando` (instalação ou permissão pedida), `erro` (JSON, sha ou download) | cumpre, com a ressalva 2 |

`android.json` em `origin/main` = 1.1.0, build 6, sha256 `86ccb2bc…` (commit `60152ae`, publicado pela VPS). §7 confere: `contrato: 1`, `notificar`, `telaCheia`, `abrirExterno`, `buscarAtualizacao` presentes (`PonteDoApp.kt:86-91`); `tentarAgora` ausente, como a §7 diz; `versaoMinima` lida de `/app-config.json` (`Atualizador.kt:167-175`; `distribuicao.ts:20` = `1.0.0`); aviso "Nova versão do Painel A2A" + "Versão x.y.z. …" (`Atualizador.kt:200-203`); `singleTask` e intent filter `sintetica` (`AndroidManifest.xml:26,34-39`).

Divergências pequenas (fatos, nenhuma regra nova):
1. **Link inválido.** A §4 diz "ignorado"; `Links.kt:12,20` abre a tela do tipo sem foco (`foco/a/b` → `/spider`; host desconhecido → home). Decisão: ajustar o texto da §4 ou o código.
2. **`buscarAtualizacao`** devolve só `{estado}`: nunca `pronta` e nunca `versao` (previstos na §2.3; `versao` é opcional). Sem a permissão "apps desconhecidos" devolve `baixando` (`Atualizador.kt:146-150`) sem ter baixado nada.
3. **Injeção "antes da página".** `scriptDeIdentidade` roda em `onPageStarted` (`MainActivity.kt:141-143`), que não garante vir antes dos scripts do painel. Só pesa se o painel testar `__SINTETICA_APP__` no carregamento do módulo; o user agent (`MainActivity.kt:114`) cobre o SSR. Conserto por código: `WebViewCompat.addDocumentStartJavaScript` (androidx.webkit), limitado à origem do painel.
4. `X-Sintetica-App` só nas cargas por `loadUrl` (já documentado na §7).

## `android-apk.service` em `failed`
**Causa não provada:** `journalctl -u android-apk` e `systemctl show` pedem aprovação e a sessão não podia obtê-la. O que o código mostra: o próprio serviço publicou o build 6 (`60152ae`), então a unidade funciona; uma `oneshot` fica `failed` até a próxima rodada com sucesso. Hipóteses em ordem de probabilidade:
1. `git push origin main` recusado (`vps-publicar.sh:44`): a `main` recebe merges a cada minuto e o build leva ~3 min entre o `fetch` (linha 20) e o push, então vira non-fast-forward. Checar: `journalctl -u android-apk | grep -i 'rejected\|non-fast'`. Conserto por código: `git pull --rebase origin main` antes do push (o script só toca `versao.properties` e `public/painel/app`), com 3 tentativas.
2. `exec 9>"$BASE/.trava"` (linha 15) vem **antes** do `mkdir -p "$BASE"` (linha 17): falha se `~/android-build` não existe. Conserto: inverter as duas linhas.
3. OOM: `MemoryMax=6G` com Gradle `-Xmx2g` mais o daemon do Kotlin. Checar `systemctl show android-apk -p Result` (`oom-kill` ou `exit-code`).
4. `keystore.properties` ausente ou SDK/licença (`build-apk.sh:52-53`).
Comando para quem tem a VPS: `journalctl -u android-apk --no-pager -n 80; systemctl show android-apk -p Result,ExecMainStatus`.

Sem conferir: instalação do APK e execução dos links em aparelho/emulador; log real do serviço. Nenhum teste automatizado rodado (só leitura; nenhum código alterado).

## 31/10/2026: item 2 da VPS feito (`vps/android-teste-links`)
- `Links.kt`: a montagem da URL saiu para `Links.montar(base, host, segmentos, query)` (pura, `internal`); `paraUrl(Uri)` só a chama. Comportamento igual. Sem Robolectric: nenhuma dependência pesada, só `junit:junit:4.13.2`.
- Novo `app/src/test/java/ai/sintetica/painel/LinksTest.kt`: 11 casos da tabela §4 (foco, spider, galaxia, rota/abrir com e sem query, slug válido/inválido/120/121, host desconhecido).
- `sh ./gradlew testReleaseUnitTest` (JDK 17, SDK em `~/android-sdk`, `local.properties` local fora do Git): BUILD SUCCESSFUL em 31 s, todos passaram. O `gradlew` está sem bit de execução no repositório (rodar com `sh`).
- Sem conferir: `paraUrl(Uri)` em si (precisa de Android/Robolectric), instalação no emulador (item 1).

## 2026-10-31 — Merge com a main (Spider, pedido 053422ad)
- `git merge origin/main` conflitou em 3 arquivos: `apps/painel/tests/unit/app-android.test.ts` (casos do ícone do cartão + caso `lerLatestYml` do Windows), `agentes/distilla/memorias/APLICACOES.md` (linha do ícone de cartão + 3 linhas da main) e `agentes/spider/TREINAMENTO.md` (linha "Gerar imagem" nos dois lados). Todos resolvidos mantendo os dois lados.
- `vitest run tests/unit/app-android.test.ts tests/unit/pwa-instalacao.test.ts`: 12 passam. `npx tsc --noEmit` em `apps/painel`: sem erros.
