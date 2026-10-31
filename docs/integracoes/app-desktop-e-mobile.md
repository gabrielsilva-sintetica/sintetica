# Contrato: o painel dentro de um app nativo (Windows hoje; Android a seguir)

> Escrito pelo chat **App Windows** (31/10/2026); o chat **App Android** reaproveitou e escreveu o dele em `docs/integracoes/app-android.md` (ponte e user agent no mesmo formato). O app nativo é um **casco**: carrega o painel de produção por WebView/Chromium. Nenhuma tela é reescrita; a Vercel continua sendo a fonte da verdade.

## 1. Como o app carrega o painel
| Item | Valor |
|---|---|
| URL de produção | `https://sintetica-painel-olive.vercel.app` (entrada `/`). Troca por argumento `--url=` ou variável `SINTETICA_PAINEL_URL` no Windows (para apontar ao `localhost:3000` em desenvolvimento); no Android, por constante de build |
| Sessão | O painel usa o cookie `sintetica_session` (login, 12 h). O app guarda o perfil do WebView (cookies e armazenamento) entre aberturas: o login fica pelo tempo do cookie. O app **não** implementa login |
| Navegação | Fica dentro: mesma origem do painel. Qualquer outro `http(s)` abre no navegador do sistema. `window.open` da mesma origem navega na própria janela |
| Offline | Falha de carga da página principal → tela local "Sem conexão com o painel", nova tentativa a cada 4 s (qualquer resposta do servidor basta) e recarrega sozinha. Modelo: `apps/desktop/src/offline.html` e `main.js` (`tentarVoltar`) |
| Permissões | Liberar à origem do painel: **microfone** (`media`, voz do Vega), **notificações**, **tela cheia**, escrita na área de transferência. Nada para outras origens |
| Mídia | Autoplay liberado sem gesto (rádio, sons de transição) e **sem estrangular** a página em segundo plano (Windows: `backgroundThrottling: false`) |
| GPU | WebGL2 e canvas aceleradas (galáxia, mapa do Spider, Universo). Windows: `ignore-gpu-blocklist` + `enable-gpu-rasterization`. Android: WebView com aceleração de hardware ligada |

## 2. Como o painel sabe que está dentro do app
1. **`window.__SINTETICA_APP__`** — objeto injetado **antes** da página (preload do Windows; `addJavascriptInterface`/`WebViewCompat.addDocumentStartJavaScript` no Android). Campos:
   | Campo | Tipo | Significado |
   |---|---|---|
   | `contrato` | número | versão deste contrato (hoje `1`); sobe só quando algo quebra |
   | `plataforma` | `'windows'` \| `'android'` | |
   | `versao` | texto `x.y.z` | versão do app (não do painel) |
   | `notificar({titulo, corpo, rota?, silenciosa?})` | `Promise<boolean>` | notificação do sistema; ao tocar, abre `rota` (caminho do painel, ex.: `/spider?foco=edwin`) |
   | `telaCheia(ligar?)` | `Promise<boolean>` | liga/desliga tela cheia (Android: modo imersivo) |
   | `buscarAtualizacao()` | `Promise<{estado, versao?}>` | `sem-novidade`, `baixando`, `pronta` ou `erro` |
   | `abrirExterno(url)` | `Promise<boolean>` | navegador do sistema |
   | `tentarAgora()` | — | só na tela local de sem conexão |
   O Android implementa os campos que fizerem sentido e **mantém os nomes**; o que não existir deve estar ausente (a página testa `typeof __SINTETICA_APP__?.notificar === 'function'`).
2. **User agent** — termina com ` SinteticaApp/<plataforma>/<versao>` (ex.: `... Safari/537.36 SinteticaApp/windows/0.1.2`; no Android `SinteticaApp/android/<versão>`), sem a palavra `Electron` quando possível. É o formato que `infoDoApp()` (`apps/painel/lib/app/android.ts`) lê. Serve onde o objeto ainda não existe (SSR, middleware).
3. **Cabeçalho** em toda requisição à origem do painel: `X-Sintetica-App: <plataforma>/<versao>` (ex.: `windows/0.1.1`). O servidor pode registrar e decidir pela versão.
No painel: `dentroDoApp()` em `apps/painel/lib/app/android.ts` (objeto ou user agent); dentro do app o cartão de instalação **não aparece** (`rodandoComoApp()` devolve `true`).

## 3. O que muda de versão para versão
- **URL, versão mínima e instalador** vêm de **`GET /app-config.json`** (público, sem sessão, cache de 5 min; `apps/painel/app/app-config.json/route.ts`, constantes em `apps/painel/lib/app/distribuicao.ts`):
  ```json
  { "contrato": 1,
    "painel": { "url": "https://sintetica-painel-olive.vercel.app", "entrada": "/" },
    "apps": { "windows": { "versaoMinima": "0.1.0", "instalador": "https://github.com/.../releases/latest/download/Painel-A2A-Setup.exe", "notas": "…" },
              "android": { "versaoMinima": null, "instalador": null, "notas": null } },
    "cabecalhos": { "app": "X-Sintetica-App", "formato": "<plataforma>/<versao>" } }
  ```
  O app lê isto na partida (Windows: 10 s depois de abrir, em `conferirVersaoMinima`; Android: em `Atualizador.verificar`); abaixo de `versaoMinima` registra e procura atualização na hora, sem esperar o relógio. Sem rede, segue com a versão que tem. **Android:** `apps.android` preenchido (APK em `/painel/app/sintetica-painel.apk`, dados em `/painel/app/android.json`, mínima `1.0.0`).
- **Atualização do casco:** Windows por `electron-updater` (feed `latest.yml` nas releases do repositório público `gabrielsilva-sintetica/painel-a2a-desktop`). Android: o próprio app baixa o APK publicado pela VPS (`/painel/app/android.json`: build e sha256) e instala pelo `PackageInstaller`, com checagem de `versaoMinima` (detalhes em `app-android.md` §5).
- **Atualização das telas:** nenhuma; chegam sozinhas pela Vercel (o service worker `sw.js` só guarda casco estático).

## 4. Deep links
Esquema `sintetica://` (Windows registra em HKCU na primeira abertura; Android: intent filter):
| Link | Abre |
|---|---|
| `sintetica://foco/<slug>` | `/?foco=<slug>` (galáxia: planeta ou estação) |
| `sintetica://foco/<slug>?em=spider` ou `sintetica://spider/<slug>` | `/spider?foco=<slug>` (mapa: agente, projeto ou empresa) |
| `sintetica://abrir/<caminho>[?query]` | qualquer tela do painel (`/clientes/comercial`, …) |
`<slug>`: letras, números, `.`, `_`, `~`, `-` (até 120). Link inválido é ignorado e registrado. Com o app aberto, o link leva a janela existente (instância única). Implementação de referência: `apps/desktop/src/lib/links.js` (testada). Se ainda não há sessão, o painel manda ao login e depois à entrada (o destino do link se perde: limitação atual do painel, não do app).

## 5. Botão de download no painel
`components/pwa/PwaDoPainel.tsx`: em **computador com Windows** (user agent `Windows NT`, sem toque) o cartão "Instale o Painel A2A" vira **"Baixar para Windows"**, link direto ao instalador mais novo, com o aviso "O Windows pode pedir confirmação na primeira vez" (SmartScreen, instalador sem assinatura). Celular/tablet e demais sistemas: o PWA como antes. Em Android: "Baixar APK" com versão e tamanho lidos de `/painel/app/android.json` (o mesmo arquivo de `DISTRIBUICAO.android.instalador`), e o PWA vira reserva.

## 6. Publicar uma versão nova do casco
1. Subir `version` em `apps/desktop/package.json` (Android: no projeto dele).
2. **Construir na VPS (ou Colab), não na máquina do Gabriel:** `spider construir-app` (decide VPS ou Colab pela folga) ou `bash services/spider/deploy/construir-app.sh`. Detalhes: `apps/desktop/README.md` e `docs/integracoes/spider.md`.
3. Se mudar o contrato (campo, cabeçalho, esquema), subir `contrato` aqui, em `preload.js` e em `app-config.json`.
