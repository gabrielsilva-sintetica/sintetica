# App Android do Painel A2A (APK)

> Pedido do Gabriel (31/10/2026): "substituiremos o PWA por um APK mesmo (com o mesmo botão de download) para as funções ficarem muito mais alto nível"; "garanta estabilidade e perfeita conexão com tudo do painel no mobile, sem travas, app leve"; "quero meu APK sempre atualizado automaticamente; se não for possível, ao menos notificação do sistema para atualizar, puxando do nosso servidor"; "a VPS gera os aplicativos e executáveis para não sobrecarregar as máquinas". Código: `apps/android/`. Build: `scripts/android/`.

## 1. Escolha da via: casco nativo mínimo (Kotlin + WebView), sem Capacitor e sem TWA
| Critério | Casco nativo (escolhido) | Capacitor | TWA (Bubblewrap) |
|---|---|---|---|
| Tamanho | **0,33 MB** | ~4 a 6 MB (ponte e plugins) | ~1 MB, mas depende do Chrome |
| Desempenho do canvas/WebGL | WebView do sistema = motor do Chrome, aceleração por hardware ligada | igual | Chrome inteiro (igual) |
| Microfone/voz do Vega | `onPermissionRequest` concede só ao próprio painel; pede a permissão do Android uma vez | plugin ou mesmo código | permissão do site no Chrome, pergunta de novo em cada limpeza |
| Notificações | nativas (WorkManager lê os avisos do painel a cada 15 min, sem Firebase) + ponte JS | plugin (push exige Firebase) | Web Push do Chrome |
| Deep links, atalhos, barras, voltar, offline, imersivo | código próprio, 100% controlado | plugins | limitado (sem custom scheme fácil, sem página offline própria) |
| Atualização do conteúdo | o app carrega o painel de produção: toda mudança do painel chega na hora | idem | idem |
| Atualização do próprio app | **o app baixa e instala o APK novo** (item 5) | exige plugin | só pela loja |
| Dependências npm / lockfile | nenhuma (não entra no workspace do Node) | várias | CLI |
O painel já é o produto; o que falta é a casca com o que o navegador não dá. Capacitor traria uma ponte e plugins que não usamos (peso e mais superfície de falha); a TWA depende da versão do Chrome do aparelho. O casco próprio é o mais leve e o que mais dá controle.

## 2. O que o app faz
- **Tela cheia** com barras do sistema pretas (cor do painel), conteúdo afastado delas e do teclado; orientação livre (celular e tablet); botão imersivo pela ponte.
- **Carrega** `https://sintetica-painel-olive.vercel.app` (`urlDoPainel` em `apps/android/versao.properties`). Link de fora (Drive, GitHub, Google) abre no navegador do aparelho.
- **Sessão persistente:** cookies gravados a cada pausa; o login vale entre aberturas.
- **Offline:** página própria (`assets/offline.html`) com tentativa automática quando a rede volta; o service worker do painel continua guardando o casco estático.
- **Estabilidade:** `onRenderProcessGone` recria a WebView em vez de travar; `singleTask`; mudanças de tela/orientação não recriam a atividade; estado da WebView salvo.
- **Voltar:** volta no histórico do painel; na primeira tela vai para a tela inicial do Android (não mata a sessão).
- **Voz do Vega:** permissão de microfone pedida uma vez, concedida só ao painel.
- **Notificações:** canal "Avisos do painel"; `AvisosWorker` lê `GET /api/notices` com a sessão do app a cada 15 min e notifica o que for novo (sem despejar o histórico na primeira leitura); o painel também pode chamar `SinteticaNativo.notificar(titulo, corpo, rota)`.
- **Deep links:** `sintetica://foco/<slug>` e `sintetica://spider/<slug>` → `/spider?foco=<slug>`; `sintetica://galaxia/<chave>` → `/?foco=<chave>`; `sintetica://rota/<caminho>` → `/<caminho>`. Atalhos do ícone: Galáxia, Mapa do Spider, Chat com o Vega.
- **Identidade para o painel:** `window.__SINTETICA_APP__ = { plataforma: 'android', versao, build, nativo: true }` e user agent com sufixo ` SinteticaApp/android/<versão>` (mesmo contrato do app de desktop; o painel não oferece "Instalar" dentro do app).

## 3. Ponte JS (`window.SinteticaNativo`)
`notificar(titulo, corpo, rota)`, `imersivo(ligado)`, `abrirNoNavegador(url)`, `versao()`. Só o painel de produção roda na WebView.

## 4. Botão de download no painel
`components/pwa/PwaDoPainel.tsx` (mesmo cartão "Instale o Painel A2A"): em **Android no navegador** lê `/painel/app/android.json` e oferece **Baixar APK** (versão e tamanho), com o passo a passo de "instalar de fontes desconhecidas"; o PWA continua à mão em "Instalar pelo navegador". Dentro do app o cartão não aparece. iPhone e iPad seguem no PWA.

## 5. Atualização sem loja
1. A VPS (timer `android-apk`, 30 em 30 min) recompila e publica o APK na `main` quando `apps/android` muda; `vps-publicar.sh` sobe o `build` (o Android só aceita `versionCode` maior, assinado com a mesma chave).
2. O app lê `/painel/app/android.json` ao abrir e a cada 15 min (WorkManager). Se o `build` publicado é maior: baixa o APK, confere o **sha256** e instala pelo `PackageInstaller` (Android 12+: sem perguntar quando o app é o instalador de origem; senão o sistema pede um toque).
3. Se falta a permissão "instalar apps desconhecidos" para o próprio app, ou o Android pede confirmação, aparece **notificação do sistema** "Nova versão do Painel A2A" que leva direto à tela certa.
4. Mudanças do **painel** (web, inclusive as do app Windows) chegam ao APK **na hora**, porque o app carrega a produção. O APK só precisa ser refeito quando o casco muda; isso é automático na VPS.

## 6. Assinatura
Chave própria `sintetica-release.jks` (RSA 4096, 10 mil dias). Fica em `~/.sintetica/android/` (máquina do Gabriel e VPS) com cópia no cofre do painel (`a2a acesso gravar android-keystore`). Perder a chave obriga a desinstalar para instalar de novo: a cópia no cofre evita isso.

## 7. Play Store (decisão do Gabriel)
Não criada (conta paga de desenvolvedor, US$ 25 uma vez). Caminho se ele quiser: gerar o `.aab` (`./gradlew bundleRelease`), criar a conta, e usar a assinatura do Play (a chave atual vira chave de upload). Nada disso foi feito.

## 8. Build e VPS
`bash scripts/android/build-apk.sh` (ou `npm run android:apk`). Na VPS: `scripts/android/deploy/instalar-vps.sh`. O emulador não roda na VPS (sem `/dev/kvm` exposto ao usuário); a conferência visual é no emulador local (`painel_pixel`, Android 35) ou no aparelho.
