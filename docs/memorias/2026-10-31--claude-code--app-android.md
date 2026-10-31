# App Android do Painel A2A — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code ("App Android: conferir no ar e alinhar com o Windows") · **Branch:** `claude/app-android-e200d3`, empurrada na `main`
- MD de execução: `docs/diario/execucoes/AND-app-android--MD_EXECUCAO.md` · Contratos: `docs/integracoes/app-android.md` e `docs/integracoes/app-desktop-e-mobile.md` · Código: `apps/android/`, build: `scripts/android/`

## 1. Estado em uma tela
Casco nativo Kotlin + WebView (0,33 MB) que carrega o painel de produção. APK **build 5 (1.0.0)** no ar em `/painel/app/sintetica-painel.apk`, dados em `/painel/app/android.json` (versão, build, tamanho, sha256). Botão **Baixar APK** conferido no ar em 375 (Android) e o mesmo cartão vira "Baixar para Windows" em 1440. A **1.1.0** alinha o Android ao contrato do Windows (deep links, `__SINTETICA_APP__` completo, `X-Sintetica-App`, `versaoMinima` do `/app-config.json`) e está no ar como **build 6** (sha conferido). `vps-publicar.sh` refaz o push com rebase quando outro chat empurra na `main` no meio do build.

## 2. Decisões e o porquê
- Todo build do Gradle na VPS (`scripts/android/vps-publicar.sh`, timer `android-apk` de 30 em 30 min): ele sobe o `build` sozinho quando `apps/android` muda, compila, assina com `~/.sintetica/android/sintetica-release.jks` e publica o APK e o `android.json` na `main`. No PC só edição e Git.
- Deep links pela tabela comum escrita pelo chat do Windows (`foco`/`spider` → mapa, `galaxia` → galáxia, `rota` e `abrir` → qualquer tela). Aviso de versão igual nos dois: título "Nova versão do Painel A2A", corpo "Versão x.y.z. …".
- O WebView não deixa pôr cabeçalho em toda sub-requisição: `X-Sintetica-App` vai nas cargas que o app inicia; o user agent `SinteticaApp/android/<versão>` vai em todas.
- `buscarAtualizacao()` da página roda o `Atualizador` numa thread e responde a promessa por `evaluateJavascript`.

## 3. Como retomar
1. Mudar o casco em `apps/android/`, subir `versao` em `apps/android/versao.properties` se mudar o contrato, empurrar na `main`.
2. A VPS publica no próximo ciclo do timer (ou na hora: `ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43` e rodar `bash ~/android-build/repo/scripts/android/vps-publicar.sh` ou o serviço `android-apk`).
3. Conferir: `curl <painel>/painel/app/android.json` (build novo) e o sha256 do APK servido; no celular, o app instalado acha o build novo ao abrir.

## 4. Pendências
- Conferir no aparelho/emulador a 1.1.0 (deep links e `buscarAtualizacao`): pedido 1 da seção "Para a VPS" do MD de execução.
- Android com tela acima de 1366 px (tablet grande deitado) não vê o cartão (`ehCelularOuTablet`).
