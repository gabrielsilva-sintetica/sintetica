# `apps/android/app/` — módulo do app

| Arquivo | O que faz |
|---|---|
| `build.gradle.kts` | applicationId `ai.sintetica.painel`, minSdk 26, targetSdk 35, release com R8, assinatura pela chave fora do Git; só 4 dependências (core, activity, splashscreen, work) |
| `proguard-rules.pro` | mantém a ponte JS |
| `src/main/AndroidManifest.xml` | permissões (internet, microfone, notificações, instalar pacotes), deep link `sintetica://`, atalhos, receptor da instalação |
| `.../MainActivity.kt` | WebView em tela cheia: cookies, voz, offline, botão voltar, recuperação se a WebView cair, rede |
| `.../Links.kt` | `sintetica://` → URL do painel |
| `.../PonteDoApp.kt` | `window.SinteticaNativo` e `window.__SINTETICA_APP__` |
| `.../Avisos.kt`, `AvisosWorker.kt` | notificações e a leitura dos avisos a cada 15 min |
| `.../Atualizador.kt` | atualização do app: lê `android.json`, baixa, confere sha256, instala (ou notifica) |
| `src/main/assets/offline.html` | tela sem conexão |
| `src/main/res/` | ícone adaptativo e splash da marca (a partir de `public/painel/brand/icon-maskable-512.png`), tema escuro, atalhos |
