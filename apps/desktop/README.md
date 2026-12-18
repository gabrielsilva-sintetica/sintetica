# `apps/desktop/` — Painel A2A como programa de Windows

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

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

### Caminhos de assinatura sem compra, e o custo dos pagos (levantamento de 31/10/2026, só pesquisa)
Nada foi comprado nem alterado no build (`build.win` e `CSC_*` ficam como estão). Os valores abaixo vêm do conhecimento do agente, **sem consulta à web nesta sessão** (a busca não estava liberada): confirmar nas páginas dos fornecedores antes de decidir.

| Caminho | Custo | Tira o SmartScreen? | Observação |
|---|---|---|---|
| Sem assinatura (hoje) | 0 | Não: "Mais informações → Executar assim mesmo" | A reputação do arquivo se forma por downloads, mas cada versão nova é um hash novo; o instalador muda a cada release e recomeça do zero |
| Reputação por download (esperar) | 0 | Só com o tempo e volume; sem assinatura não acumula entre versões | Para 2 pessoas que usam o painel, praticamente nunca chega lá |
| Certificado autoassinado (`New-SelfSignedCertificate` + `CSC_LINK`) | 0 | Não, exceto nas máquinas em que o `.cer` for instalado em "Autoridades de Certificação Raiz Confiáveis" | Serve para **teste** e para as máquinas do Gabriel e do Bruno (importar uma vez); o electron-updater passa a validar o publicador da assinatura |
| SignPath Foundation (assinatura grátis) | 0 | Sim (certificado real) | Exige projeto de **código aberto** com licença OSI e build verificável; o código aqui é privado, então não serve sem abrir o repositório (decisão do Gabriel, não sugerida) |
| Microsoft Store (pacote MSIX; a Microsoft assina) | taxa única de registro de desenvolvedor (valor a confirmar; costumou ser ~US$ 19 pessoa física e ~US$ 99 empresa) | Sim, sem aviso | Muda o formato (MSIX), a atualização passa a ser da loja e some o `electron-updater`; envolve revisão da loja |
| Azure Artifact Signing (antes Trusted Signing) | ~US$ 10/mês (plano básico), a confirmar | Sim (reputação da Microsoft) | Só para organizações/indivíduos de países habilitados (EUA, Canadá, e outros por ondas): **verificar se o Brasil entrou**; o `electron-builder` tem suporte por `azureSignOptions` |
| Certificado OV (Sectigo, SSL.com, Certum etc.) | ~US$ 200 a 400/ano (Certum "open source" e revendas ficam abaixo disso) | Reputação cresce com os downloads; desde 2024 EV e OV se comportam parecido no SmartScreen | Chave obrigatoriamente em HSM/token ou serviço de nuvem (regra do CA/B Forum desde 2023): não há mais `.pfx` solto, o que complica assinar na VPS (precisa assinatura em nuvem ou token USB) |
| Certificado EV | ~US$ 250 a 700/ano | Sem bypass instantâneo desde 2024, mas reputação inicial melhor | Mesmo requisito de HSM; validação de empresa (CNPJ) |
| Assinatura em nuvem de revendedor (SSL.com eSigner, DigiCert KeyLocker) | assinatura mensal ou anual embutida no preço do certificado | idem ao certificado | Único formato pago que combina com build automático na VPS |

**Leitura para o Gabriel (sem recomendar compra):** o que dá para fazer hoje por código é (1) autoassinar para teste e importar o `.cer` nos dois computadores que usam o programa, o que tira o aviso só ali, e (2) deixar o build pronto para receber `CSC_LINK`/`CSC_KEY_PASSWORD` ou `azureSignOptions` quando houver decisão; o ponto já existe. O caminho gratuito para o público geral (SignPath) pede abrir o código; os demais custam de ~US$ 10/mês (Azure, se disponível no Brasil) a ~US$ 200-700/ano.

## Armadilhas
- A página de erro do Chromium também dispara `did-finish-load` com a URL que falhou: o estado "sem conexão" só se desfaz ao tentar de novo, nunca por esse evento.
- O login do painel dura 12 h (cookie `maxAge`); o programa guarda o cookie no perfil, então "o login fica" por esse tempo.
- `setAsDefaultProtocolClient` grava em HKCU e, ao rodar um build de desenvolvimento, aponta `sintetica://` para o Electron solto; abrir o programa instalado uma vez corrige.
- npm 11 bloqueia o postinstall do Electron (`allow-scripts`): rode `node node_modules/electron/install.js`.
- A toast do Windows mostra o nome do app pelo atalho do menu Iniciar com o mesmo AppUserModelID (`ai.sintetica.painel-a2a`).
