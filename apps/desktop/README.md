# `apps/desktop/` — Painel A2A como programa de Windows

Pedido do Gabriel (31/10/2026): "assim como fizemos PWA, isso vai virar um programa de windows também instalável". O programa é uma **janela própria que carrega o painel de produção** (`https://sintetica-painel-olive.vercel.app`): a Vercel continua sendo a fonte da verdade, então toda tela nova chega sem reinstalar. O que o programa traz é o que o navegador não dá: instância única, deep links, bandeja, notificações, microfone sem perguntar, janela lembrada, tela de "sem conexão" e atualização automática dele mesmo.

Fica **fora** dos workspaces do monorepo (`"!apps/desktop"` no `package.json` da raiz): tem `node_modules` e `package-lock.json` próprios, e o `npm ci` da Vercel não baixa o Electron.

## Decisão: Electron, não Tauri (31/10/2026)
| Critério | Electron (escolhido) | Tauri 2 (WebView2) |
|---|---|---|
| Canvas e WebGL pesados (galáxia, mapa do Spider, Universo) | Chromium embutido e fixo na versão do app: o mesmo motor do Chrome, igual em toda máquina. Medido aqui: WebGL2 em ANGLE/D3D11 na GPU | WebView2 é Chromium também, mas é o runtime instalado no Windows do usuário (versão que a Microsoft atualiza); funciona, porém o motor varia por máquina |
| Voz do Vega (microfone), som, rádio | `session.setPermissionRequestHandler` libera `media` e `notifications` só para a origem do painel; `autoplay-policy` liberada; `backgroundThrottling: false` mantém rádio e canvas vivos na bandeja | Permissão de microfone passa pelo diálogo do WebView2; autoplay e background exigem configuração por plataforma |
| Atualização automática | `electron-updater` lê `latest.yml` das releases do GitHub, baixa o instalador novo e troca sozinho (testado: 0.1.0 → 0.1.1) | `tauri-plugin-updater` também, com chaves de assinatura próprias e feed JSON; mais peças para montar |
| Notificações, bandeja, deep link, instância única | APIs prontas no processo principal; a página usa `window.__SINTETICA_APP__` | Plugins separados (Rust) e permissões por capacidade; chamar de página remota exige configurar origens |
| Mesmo contrato para o Android | O Android carrega o mesmo painel por WebView (Chromium): comportamento igual | WebView2 no Windows, WebKit/Android WebView nos outros: três motores |
| Tamanho | **Instalador de 113 MB**, 311 MB instalado | 5 a 10 MB |
| Build | Node puro; roda na VPS e no Colab (Wine só para gerar o `.exe` num Linux) | Rust + MSVC no Windows; sem cross-build de Windows num Linux |
O custo do Electron é o tamanho; para este uso (painel interno, páginas de visualização pesadas, voz) o motor fixo e o caminho pronto de atualização pesam mais. Se o Gabriel quiser o instalador menor, o painel não muda: só se troca o casco.

## Arquivos
| Arquivo | Para quê |
|---|---|
| `src/main.js` | Processo principal: instância única, `sintetica://`, janela (tamanho, posição, maximizada e tela cheia lembrados em `janela.json`), bandeja, menu, permissões, cabeçalho `X-Sintetica-App`, tela de sem conexão, atualizador |
| `src/preload.js` | Injeta `window.__SINTETICA_APP__` (contrato 1) só na origem do painel e na tela local de sem conexão |
| `src/offline.html` | "Sem conexão com o painel": tenta a cada 4 s e volta sozinha; botão "Tentar agora" |
| `src/lib/links.js` | mesma tabela do Android: `sintetica://foco/<slug>` e `spider/<slug>` → `/spider?foco=`; `galaxia/<chave>` → `/?foco=`; `rota/<caminho>` (ou `abrir/`) → qualquer tela |
| `src/lib/janela.js`, `src/lib/configuracao.js` | Janela lembrada; origem do painel (`--url=`, `SINTETICA_PAINEL_URL`), preferências da bandeja, comparação de versões |
| `src/assets/icone.png`, `build/icon.png`, `build/icon-512.png`, `build/icon.ico` | Ícone da marca em vidro escuro (`#030305`) e filete roxo (`#7C3AED` → `#C084FC` → `#E9D5FF`) com alfa (PNG 256 px, master 512 px e `.ico` multi-tamanho 16/24/32/48/64/128/256 px com ajuste óptico para leitura nítida em 16 px na bandeja) |
| `scripts/gerar-icones.mjs`, `scripts/publicar.mjs` | Gerador SDF/supersampled dos ícones PNG + `.ico` multi-tamanho (zero dependências externas); build e publicação da release (API do GitHub, sem `gh`) |
| `tests/links.test.js`, `tests/icones.test.js` | Testes sem Electron (`npm test`): deep links, configuração, janela e integridade/legibilidade do PNG 256 RGBA e das 7 camadas do `.ico` |
| `package.json` → `build` | Configuração do electron-builder (NSIS por usuário, sem administrador, atalho na área de trabalho e no menu) |

## Comandos
```bash
cd apps/desktop && npm install      # instala em separado (o Electron baixa na primeira vez)
node node_modules/electron/install.js   # se o npm bloquear o postinstall do Electron
npm run dev                          # abre apontando para http://localhost:3000
npm start                            # abre apontando para produção
npm test
npm run dist                         # gera dist/Painel-A2A-Setup.exe (sem publicar)
npm run publicar                     # dist + release no GitHub (suba "version" antes; precisa GH_TOKEN da conta Sintetica)
```

## Onde constrói e onde fica o instalador
- **Quem constrói: a VPS** (e VMs do Colab), não a máquina do Gabriel: `services/spider/deploy/construir-app.sh` (Docker `electronuserland/builder:wine`) e o comando `spider construir-app`, que escolhe VPS ou Colab conforme a folga das máquinas (`services/spider/src/capacidade.mjs`). Ainda não rodou na VPS (falta IP/SSH); as versões 0.1.0 e 0.1.1 foram construídas na máquina local por falta desse acesso.
- **Hospedagem (gratuita):** releases do repositório público `gabrielsilva-sintetica/painel-a2a-desktop` (só binários; o código fica no repositório privado). Link do botão: `.../releases/latest/download/Painel-A2A-Setup.exe` (o nome não leva versão).
- **Atualização:** o programa lê `latest.yml` dessas releases na partida (10 s depois) e a cada 4 h; baixa e reinicia sozinho quando a janela não está em foco ou está na bandeja, senão avisa por notificação.

## Assinatura de código (não comprada)
O instalador sai **sem assinatura**: o Windows pode pedir confirmação na primeira vez (SmartScreen: "Mais informações → Executar assim mesmo"), e o botão do painel avisa isso. O ponto de assinatura está pronto: com `CSC_LINK` (caminho ou base64 do `.pfx`) e `CSC_KEY_PASSWORD` no ambiente, `npm run dist` assina sozinho. Nenhum certificado foi comprado; é decisão do Gabriel.

## Armadilhas
- A página de erro do Chromium também dispara `did-finish-load` com a URL que falhou: o estado "sem conexão" só se desfaz ao tentar de novo, nunca por esse evento.
- O login do painel dura 12 h (cookie `maxAge`); o programa guarda o cookie no perfil, então "o login fica" por esse tempo.
- `setAsDefaultProtocolClient` grava em HKCU e, ao rodar um build de desenvolvimento, aponta `sintetica://` para o Electron solto; abrir o programa instalado uma vez corrige.
- npm 11 bloqueia o postinstall do Electron (`allow-scripts`): rode `node node_modules/electron/install.js`.
- A toast do Windows mostra o nome do app pelo atalho do menu Iniciar com o mesmo AppUserModelID (`ai.sintetica.painel-a2a`).
