# Contrato comum: o painel dentro dos apps nativos (Windows e Android)

> Fonte única que o chat **App Windows** (`apps/desktop/`, Electron) e o chat **App Android** (`apps/android/`, Kotlin + WebView) leem. Escrito pelo App Windows em 31/10/2026 e fechado com o Android no mesmo dia (seção 7 diz o que cada lado já cumpre). Detalhes de cada casco: `apps/desktop/README.md` e `docs/integracoes/app-android.md`.
>
> Os dois apps são **cascos**: carregam o painel de produção. Nenhuma tela é reescrita; a Vercel continua sendo a fonte da verdade e toda mudança do painel chega aos dois na hora, sem reinstalar.

## 1. Como o app carrega o painel
| Item | Windows | Android |
|---|---|---|
| URL | `https://sintetica-painel-olive.vercel.app`, entrada `/` (a mesma do `/app-config.json`, `painel.url`) | a mesma (`urlDoPainel` em `apps/android/versao.properties`) |
| Troca para desenvolvimento | `--url=` ou `SINTETICA_PAINEL_URL` | constante de build |
| Sessão | cookie `sintetica_session` (12 h) guardado no perfil; o app **não** implementa login | idem (cookies gravados a cada pausa) |
| Navegação | mesma origem fica dentro; outro `http(s)` abre no navegador do sistema | idem |
| Sem conexão | tela local "Sem conexão com o painel", nova tentativa a cada 4 s, volta sozinha (`src/offline.html`) | `assets/offline.html`, volta quando a rede volta |
| Permissões | só à origem do painel: microfone, notificações, tela cheia, área de transferência | microfone concedido só ao painel; notificações pelo canal "Avisos do painel" |
| Mídia e GPU | autoplay sem gesto, sem estrangular em segundo plano; WebGL2/canvas acelerados | WebView com aceleração de hardware |

## 2. Como o painel sabe que está dentro do app
1. **User agent** termina com ` SinteticaApp/<plataforma>/<versão>` (`windows` ou `android`). É o que `infoDoApp()` (`apps/painel/lib/app/android.ts`) lê; serve antes do objeto existir (SSR, middleware).
2. **Cabeçalho** `X-Sintetica-App: <plataforma>/<versão>` em toda requisição à origem do painel.
3. **`window.__SINTETICA_APP__`**, injetado antes da página. Campos (o que um lado não tiver fica **ausente**; a página testa `typeof __SINTETICA_APP__?.notificar === 'function'`):
   | Campo | Tipo | Significado |
   |---|---|---|
   | `contrato` | número | versão deste contrato: **1** |
   | `plataforma` | `'windows'` \| `'android'` | |
   | `versao` | `x.y.z` | versão do app (não do painel) |
   | `build` | número (opcional) | número de build (Android: `versionCode`) |
   | `notificar({titulo, corpo, rota?, silenciosa?})` | `Promise<boolean>` | notificação do sistema; ao tocar, abre `rota` (caminho do painel, ex.: `/spider?foco=edwin`) |
   | `telaCheia(ligar?)` | `Promise<boolean>` | tela cheia (Android: modo imersivo) |
   | `buscarAtualizacao()` | `Promise<{estado, versao?}>` | `sem-novidade`, `baixando`, `pronta` ou `erro` |
   | `abrirExterno(url)` | `Promise<boolean>` | navegador do sistema |
   | `tentarAgora()` | — | só na tela local de sem conexão |
   O painel chama **só** `__SINTETICA_APP__`. No Android a ponte nativa `window.SinteticaNativo` (`notificar(titulo, corpo, rota)`, `imersivo`, `abrirNoNavegador`, `versao`) continua existindo por baixo; os campos acima a embrulham.
4. Dentro de qualquer um dos apps o cartão de instalação **não aparece** (`dentroDoApp()`).

## 3. Versão publicada e atualização do casco
- **`GET /app-config.json`** (público, sem sessão, cache de 5 min; constantes em `apps/painel/lib/app/distribuicao.ts`) lista os dois:
  ```json
  { "contrato": 1,
    "painel": { "url": "https://sintetica-painel-olive.vercel.app", "entrada": "/" },
    "apps": {
      "windows": { "versaoMinima": "0.1.0", "instalador": "https://github.com/gabrielsilva-sintetica/painel-a2a-desktop/releases/latest/download/Painel-A2A-Setup.exe", "notas": "https://github.com/gabrielsilva-sintetica/painel-a2a-desktop/releases/latest" },
      "android": { "versaoMinima": "1.0.0", "instalador": "https://sintetica-painel-olive.vercel.app/painel/app/sintetica-painel.apk", "notas": "https://sintetica-painel-olive.vercel.app/painel/app/android.json" } },
    "cabecalhos": { "app": "X-Sintetica-App", "formato": "<plataforma>/<versao>" } }
  ```
  `versaoMinima`: abaixo dela o app procura a atualização na hora, sem esperar o relógio. Sem rede, segue com a versão que tem.
- **Feed de cada casco** (o arquivo que diz qual é a mais nova):
  | | Windows | Android |
  |---|---|---|
  | Feed | `latest.yml` nas releases do repositório público `gabrielsilva-sintetica/painel-a2a-desktop` | `/painel/app/android.json` (`versao`, `build`, `url`, `tamanho`, `sha256`) |
  | Quando confere | 10 s depois de abrir e a cada 4 h | ao abrir e a cada 15 min |
  | Como instala | `electron-updater` baixa e troca sozinho quando a janela está escondida, minimizada ou fora de foco (checagem a cada 30 s) | baixa, confere o sha256 e instala pelo `PackageInstaller`; se o Android pede um toque, avisa |
  | Quem constrói | a VPS: `spider construir-app` | a VPS: timer `android-apk` (30 em 30 min quando `apps/android` muda) |
- **Aviso de versão (o mesmo nos dois):** notificação do sistema com o título **"Nova versão do Painel A2A"** e o corpo começando por `Versão <x.y.z>.`; tocar/clicar instala agora. Windows a partir da 0.1.5.

## 4. Deep links `sintetica://` (mesma tabela nos dois)
| Link | Abre |
|---|---|
| `sintetica://foco/<slug>` | `/spider?foco=<slug>` (mapa do Spider: agente, projeto ou empresa) |
| `sintetica://spider/<slug>` | `/spider?foco=<slug>` |
| `sintetica://galaxia/<chave>` | `/?foco=<chave>` (galáxia: planeta ou estação) |
| `sintetica://rota/<caminho>[?query]` | `/<caminho>` (qualquer tela do painel; é o que as notificações usam) |
| `sintetica://abrir/<caminho>[?query]` | sinônimo de `rota` (primeira versão do Windows) |
`<slug>`: letras, números, `.`, `_`, `~`, `-` (até 120). Link inválido é ignorado. Com o app aberto, o link vai à janela existente (Windows: instância única; Android: `singleTask`). Registro do esquema: Windows em HKCU na primeira abertura; Android por intent filter. Implementações: `apps/desktop/src/lib/links.js` (testada) e `apps/android/.../Links.kt`. Sem sessão, o painel manda ao login e o destino do link se perde (limitação atual do painel).

## 5. Botão de download no painel (um cartão só)
`apps/painel/components/pwa/PwaDoPainel.tsx`, cartão "Instale o Painel A2A":
| Onde o painel é aberto | O cartão oferece |
|---|---|
| Computador com Windows (user agent `Windows NT`, sem toque) | **"Baixar para Windows"**: link direto a `apps.windows.instalador`, com o aviso "O Windows pode pedir confirmação na primeira vez" (instalador sem assinatura) |
| Android no navegador | **"Baixar APK"** com versão e tamanho lidos de `/painel/app/android.json`, passo a passo de fontes desconhecidas; o PWA fica como reserva |
| iPhone, iPad e outros | o PWA |
| Dentro de um dos apps | nada |

## 6. Publicar uma versão nova do casco
1. Subir a versão (Windows: `version` em `apps/desktop/package.json`; Android: `versao.properties`) e empurrar na `main`.
2. **Construir na VPS, nunca na máquina do Gabriel:** Windows `spider construir-app` (a Spider escolhe VPS ou VM do Colab pela folga); Android: o timer da VPS faz sozinho.
3. Mudou o contrato (campo, cabeçalho, esquema)? Subir `contrato` aqui, no preload do Windows, na injeção do Android e no `/app-config.json`.

## 7. Situação de cada lado (31/10/2026)
| Ponto | Windows | Android |
|---|---|---|
| URL e sessão (1) | cumpre | cumpre |
| User agent e cabeçalho (2.1, 2.2) | cumpre | user agent em todas as requisições; `X-Sintetica-App` nas cargas que o app faz (o WebView não deixa pôr cabeçalho em toda sub-requisição) — 1.1.0 |
| `__SINTETICA_APP__` com os nomes da tabela (2.3) | cumpre (`apps/desktop/src/preload.js`) | cumpre desde a 1.1.0 (`PonteDoApp.scriptDeIdentidade`: `contrato: 1`, `notificar`, `telaCheia`, `abrirExterno`, `buscarAtualizacao` sobre `SinteticaNativo`; `tentarAgora` ausente, a tela offline tem o botão) |
| `/app-config.json` (3) | lê `apps.windows` | lê `apps.android.versaoMinima` (`Atualizador.verificar`; mínima `1.0.0`) — 1.1.0 |
| Aviso "Nova versão do Painel A2A" (3) | 0.1.5 | título e corpo iguais desde a 1.1.0 |
| Deep links (4) | 0.1.5 (`foco` passou a abrir o mapa, como no Android; `galaxia` e `rota` novos) | cumpre (1.1.0 aceita `abrir/` como sinônimo de `rota/` e valida o slug) |
| Botão de download (5) | cumpre | cumpre |
