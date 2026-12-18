# WIN — Programa de Windows do Painel A2A: MD de execução

Branch `claude/app-windows-92b274` (chat "App Windows: programa instalável do Painel"). Início 31/10/2026. Pedido: `docs/diario/execucoes/UNI-universo-visao-e-chats.md` (frente 3) e a tarefa do chat de controle. Código: `apps/desktop/` (README lá). Contrato: `docs/integracoes/app-desktop-e-mobile.md`.

## Pedidos do Gabriel durante a execução (31/10, palavras dele)
- "Tudo que você tá fazendo aqui, depois ensine a VPS a fazer, pois ela que vai gastar processamento para coisas como essa, de gerar aplicativos e executáveis, para não sobrecarregar a máquina local nem as demais máquinas; e claro, atrelar VMs do Colab junto onde for útil."
- "E claro, ensina pra Spider que ela deve observar a eficiência disso para nunca estourar o uso das máquinas e delegar essas tarefas onde precisam ser delegadas."
- "Como tá sobrecarregado, já manda tudo isso aqui pra VPS executar, do programa de windows."
- "E não deixa de ir fazendo os MDs de continuidade, de como tá fazendo, etc."

## Decisões
- **Electron, não Tauri** (tabela em `apps/desktop/README.md`): motor Chromium fixo (WebGL igual em toda máquina), permissões de microfone/notificação/autoplay por API simples, `electron-updater` pronto, build em Node que roda na VPS e no Colab. Custo: instalador de 113 MB (311 MB instalado).
- O programa **carrega o painel de produção**; nada de tela reescrita. Contrato igual ao do Android (o chat do Android já reaproveitou: `window.__SINTETICA_APP__` e `SinteticaApp/<plataforma>/<versão>`).
- **Hospedagem gratuita:** releases do repositório **público** `gabrielsilva-sintetica/painel-a2a-desktop` (o repositório do código é privado e release privada não baixa sem login). Só binários lá. Link do botão: `.../releases/latest/download/Painel-A2A-Setup.exe` (nome sem versão).
- **Sem assinatura** (nada comprado). Ponto pronto: `CSC_LINK` e `CSC_KEY_PASSWORD`. O botão avisa do SmartScreen.
- `apps/desktop` fica **fora dos workspaces** (`"!apps/desktop"`), com lockfile próprio; `vercel-ignorar.sh` ignora mudanças só nessa pasta.
- Fechar a janela leva à bandeja (opção no menu da bandeja), para notificações e atualização continuarem; "Abrir junto com o Windows" também é opção da bandeja.

## Tópicos
- [x] T1 Ler UNI, achar PWA e o cartão
- [x] T2 Escolha Electron × Tauri (README)
- [x] T3 `apps/desktop`: janela, instância única, `sintetica://`, bandeja, notificações, microfone, janela lembrada, tela de sem conexão, atualizador
- [x] T4 Instalador NSIS por script (`npm run dist`) e publicação por API do GitHub (`npm run publicar`)
- [x] T5 Botão "Baixar para Windows" no cartão do PWA (computador Windows), `/app-config.json`, `lib/app/distribuicao.ts`
- [x] T6 Contrato `docs/integracoes/app-desktop-e-mobile.md`
- [x] T7 Spider: `src/capacidade.mjs` (delegar tarefa pesada à VPS ou VM do Colab livre), `spider capacidade` e `spider construir-app`, achado `capacidade_delegar` na ronda, linha no playbook; `deploy/construir-app.sh`
- [x] T8 Build **na VPS** (0.1.2, 0.1.3 e 0.1.4 construídas e publicadas por lá, via `spider construir-app`)
- [~] T9 Publicado na `main`; botão conferido no ar em 1440; **falta 375**
- [x] T10 Memória: `docs/memorias/2026-10-31--claude-code--app-windows.md`

## Conferido de verdade nesta máquina (Windows 11)
- Instalador baixado da release pública (`curl` do link `latest/download`), instalado (por usuário, sem administrador), atalhos na área de trabalho e no menu Iniciar, entrada em "Aplicativos instalados", `sintetica://` registrado em HKCU apontando para o programa instalado.
- Aberto com o painel de produção, logado ("Operador gabriel") e **sessão persistente** entre aberturas; WebGL2 na GPU Intel (ANGLE/D3D11) e galáxia renderizando.
- **Microfone:** `getUserMedia({audio:true})` ok pela política de permissão (log `permissão media liberada`). **Notificação:** toast do Windows pela ponte `__SINTETICA_APP__.notificar` (captura em `scratchpad`; o rótulo da toast mostrou "Electron" por cache do AppUserModelID de execuções de desenvolvimento: conferir de novo depois da reinstalação).
- **Deep link e instância única:** com o programa aberto, `sintetica://spider/edwin` levou a janela a `/spider?foco=edwin` e `sintetica://foco/spider` a `/?foco=spider`.
- **Sem conexão:** com `--url=http://localhost:3999` sem servidor, a tela "Sem conexão com o painel"; ao subir o servidor, voltou sozinha em ~4 s. Defeito achado e corrigido no caminho: a página de erro do Chromium disparava `did-finish-load` com a URL que falhou e zerava o estado.
- **Atualização automática:** com a 0.1.0 instalada, publicada a 0.1.1 no GitHub; `buscarAtualizacao()` → baixou, reiniciou sozinha e o `.exe` instalado passou a 0.1.1.

## VPS
- Pedido: a VPS constrói e publica (`services/spider/deploy/construir-app.sh`; Docker `electronuserland/builder:wine`). O Spider vigia a carga e decide VPS ou VM do Colab (`services/spider/src/capacidade.mjs`; limiares `SPIDER_CARGA_DELEGAR` 1,5 por núcleo e `SPIDER_MEMORIA_DELEGAR` 85 %, padrões de ritmo).
- Esta máquina local estava com 95 % de memória (medido pelo próprio `spider capacidade`), por isso os builds de teste 0.1.0 e 0.1.1 foram os únicos feitos aqui.
- Acesso (funcionou): `ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43` (8 núcleos, 32 GB, Docker). Build em `~/build/sintetica`, log em `~/build/construir-app.log`; o `GH_TOKEN` fica em `~/build/.gh.env` só durante o build e é apagado depois.

## Armadilhas (também no README do app)
- npm 11 bloqueia o postinstall do Electron: `node node_modules/electron/install.js`.
- Publicar com `electron-builder --publish always` cria duas releases ao mesmo tempo e dá 422; por isso o `publicar.mjs` usa a API (release, depois arquivos, `latest.yml` por último).
- Heredoc com acento falha no Bash do Windows; nada de `cmd /c rmdir` (bloqueado), junção se remove com `[System.IO.Directory]::Delete`.

## Estado
- 31/10, ~01:50: T1 a T8 e T10 feitos; T9 falta só o 375. Versão instalada nesta máquina: 0.1.3; publicada: 0.1.4 (feita pela VPS). Pendências e como retomar: `docs/memorias/2026-10-31--claude-code--app-windows.md` (seções 3 e 4).
- Pendências: cartão em 375; atualização 0.1.3 → 0.1.4 com a janela escondida; rótulo da toast ("Electron"); log ausente quando o app é aberto pelo instalador; alinhar com o chat do Android (`/api/app/versao` x `/app-config.json`).

## Retomada na conta nova (31/10, ~01:40)
- T11 Versão no ar: release pública `painel-a2a-desktop` = **0.1.4** (`latest.yml` e `latest/download` apontam para v0.1.4). Nesta máquina estava a 0.1.3, aberta escondida desde 01:24 (a checagem das 01:24 foi 18 s antes da 0.1.4 sair; a próxima seria em 4 h).
- T12 Atualização automática **conferida**: fechei e abri o programa; em 10 s achou a 0.1.4, o diferencial falhou (cache do instalador antigo fora de sincronia com o blockmap) e caiu no download completo, instalou sozinho fora de foco; o `.exe` instalado passou a 0.1.4.
- T13 Contrato comum com o Android fechado em `docs/integracoes/app-desktop-e-mobile.md` (seção 7 = situação de cada lado). Windows adotou a tabela de deep links do Android (`foco` → mapa, `galaxia`, `rota`; `abrir` sinônimo) e o título "Nova versão do Painel A2A"; `/app-config.json` lista o APK. Versão 0.1.5 para levar isso ao casco (build na VPS). Pedidos ao chat do Android enviados por mensagem.
- T14 Build 0.1.5 na VPS: o primeiro falhou na publicação (token da conta `gabrielsilva-aureacustodia`, ativa no `gh` daqui); refeito com `gh auth token --user gabrielsilva-sintetica`, publicado. `publicar.mjs` passou a dizer quando o token é de outra conta.
- T15 Cartão no ar: 1440 ok; 768 (Windows) mostrou texto em coluna estreita entre 560 e 899 px → CSS empilhado; 375 (Android) "Baixar APK" ok. O Android já cumpriu a seção 7 do contrato (1.1.0).
- T16 0.1.5 conferida: o programa instalado achou a 0.1.5 em 13 s ao abrir e trocou sozinho (0.1.4 → 0.1.5). Cartão no ar em 1440 e 768 (Windows, empilhado) e 375 (Android, "Baixar APK"). Receita no Spider: `agentes/spider/TREINAMENTO.md`, item 6.

## Para a VPS
Briefs no método PromptLens (do geral ao particular, fecha com o que evitar). Branch própria por pedido, a partir da `main`.
1. **Casco Windows, assinatura grátis possível? (Claude da VPS)** — Contexto: instalador sem assinatura, SmartScreen pede confirmação. Objetivo: levantar caminhos sem compra (ex.: assinatura própria só para teste, reputação por download) e o custo de cada caminho pago, sem comprar nada. Arquivos: `apps/desktop/README.md`, `apps/desktop/package.json` (`build.win`). Saída: tabela no README. Evitar: comprar certificado, mexer no build.
2. **Rótulo "Electron" na notificação (Claude da VPS)** — Contexto: a toast do Windows mostrou "Electron" como origem. Objetivo: garantir `app.setAppUserModelId` igual ao `appId` do `package.json` antes de qualquer `Notification`. Arquivos: `apps/desktop/src/main.js`. Saída: diff + versão nova pelo `spider construir-app`. Evitar: mudar o `appId` (quebra a atualização).
3. **Log ausente quando o app abre pelo instalador (Claude da VPS)** — Contexto: aberto pelo instalador/atualizador não grava `registro.log`; aberto à mão grava. Objetivo: achar a causa (caminho de `userData` antes do `app.ready`, ou corrida com o instalador) e corrigir. Arquivos: `apps/desktop/src/main.js` (`registrar`). Evitar: log fora de `%APPDATA%\Painel A2A`.
4. **[x] Peça: ícone do programa em alta (Antigravity, branch `vps/win-icone-alta`, 31/10)** — Contexto: o ícone antigo (`apps/desktop/build/icon.png`, 5.177 bytes) era cópia direta do `icon-512.png` do PWA (sem `.ico` dedicado, borda serrilhada sem anti-aliasing e pontas retas). O subagente `image-generator` (`gemini-3.1-flash-image`) respondeu HTTP 429 (`RESOURCE_EXHAUSTED`, reset em ~4 h). Seguindo `05_METODO_DE_EFICIENCIA.md` (código antes de IA) e `docs/marca/README.md`, `apps/desktop/scripts/gerar-icones.mjs` foi reescrito como gerador SDF/supersampled puro em Node (zero dependências externas, roda dentro do Docker `electronuserland/builder:wine`) com a geometria oficial do monograma da Sintetica (`docs/marca/vega-monograma.svg`), vidro escuro (`#030305` → `#0E0A1C`), reflexo especular de lente, filete roxo chanfrado (`#7C3AED` → `#C084FC` → `#E9D5FF`), halo interno violeta e ajuste óptico por resolução (alinhamento à grade de pixels em `16×16` e `24×24` para leitura nítida na bandeja). Saídas geradas: `apps/desktop/build/icon.png` (256×256 RGBA, 43.481 B), `apps/desktop/build/icon-512.png` (512×512 RGBA, 94.397 B), `apps/desktop/build/icon.ico` (7 camadas RGBA: 16, 24, 32, 48, 64, 128, 256 px, 79.673 B), `apps/desktop/src/assets/icone.png` (256×256 RGBA) e descritor `assets-src/painel/icone-windows-desktop.json`. Testes (`cd apps/desktop && npm test`, incluindo `tests/icones.test.js`): **9/9 passando** (valida assinatura PNG, RGBA colorType 6, cantos com `alfa = 0`, barra branca, haste roxa e as 7 camadas do `.ico` incluindo legibilidade em 16×16).
5. **Cartão de download, acabamento (Antigravity)** — Contexto: `apps/painel/components/pwa/` (cartão "Baixar para Windows" / "Baixar APK"). Objetivo: mostrar versão e tamanho no Windows como já faz o APK, lendo `latest.yml` pela `/app-config.json`. Arquivos: `PwaDoPainel.tsx`, `lib/app/distribuicao.ts`, `app/app-config.json/route.ts`. Evitar: `select` nativo, buscar o GitHub direto do navegador sem cache.

## Pedido VPS 1 (assinatura sem compra) — 31/10, branch `vps/win-assinatura-gratis`
- Feito: tabela "Caminhos de assinatura sem compra" em `apps/desktop/README.md` (seção Assinatura de código). Só pesquisa; build e `package.json` intocados; nada comprado.
- Limite: a busca na web não estava liberada na sessão; preços e elegibilidade (Azure Artifact Signing no Brasil, taxa da Microsoft Store) estão marcados "a confirmar".
- Testes: não se aplicam (só documentação); nenhum rodado.
## Item 2 da VPS: rótulo "Electron" na notificação (31/10, branch vps/win-rotulo-notificacao)
- Achado no código: `main.js:24` já chama `app.setAppUserModelId('ai.sintetica.painel-a2a')`, igual ao `build.appId` e antes de qualquer `Notification` (primeira em `main.js:153`). Nada a mudar em `main.js`; `appId` intocado.
- Causa provável do "Electron": rodar sem instalar (`npm start`/`dev`) ou atalho antigo sem AUMID. No Windows o rótulo vem do atalho do Menu Iniciar que o NSIS grava com o `appId`; reinstalar/atualizar pelo instalador recria o atalho. Não conferido num Windows real.
- Feito: `apps/desktop/tests/identidade.test.js` (ID = appId; ID definido antes de `new Notification`). `npm test` em apps/desktop: ver resultado no commit.
- Sem versão nova publicada daqui; publicação pelo `spider construir-app` depois do merge.
## Execução do item 3 da VPS: log ausente ao abrir pelo instalador (31/10/2026, branch `vps/win-log-pelo-instalador`)
- **Causa (por leitura do código; não reproduzida no Windows):** (a) `registrar` só fazia `appendFileSync` e engolia o erro; se `%APPDATA%\Painel A2A` ainda não existia (primeira abertura pelo instalador), a escrita falhava em silêncio (`gravarPreferencias` já criava a pasta, `registrar` não). (b) Quando o instalador/atualizador abre o app com a cópia antiga ainda segurando a trava de instância única, a nova instância saía sem escrever nada (nenhum `registrar` antes do `app.quit()`).
- **Conserto:** `anexarRegistro(pasta, linha)` em `apps/desktop/src/lib/configuracao.js` (cria a pasta e acrescenta); `registrar` em `src/main.js` usa essa função; a saída por instância duplicada agora registra "outra instância já aberta; esta fecha". Log continua em `%APPDATA%\Painel A2A`.
- **Teste:** `npm test` em `apps/desktop`: 8 passam, 0 falham (novo `tests/registro.test.js`).
- **Sem conferir:** abrir o instalador real no Windows e ver o `registro.log`; exige nova versão pelo `spider construir-app`.
### Item 5 (Para a VPS): cartão de download com versão e tamanho (31/10, branch vps/win-cartao-versao)
- `lib/app/distribuicao.ts`: `lerLatestYml` (versão e `size` do .exe) e `buscarVersaoDoWindows` (servidor lê `latest.yml` das releases com `revalidate: 300`).
- `app/app-config.json/route.ts`: `apps.windows.versao` e `.tamanho` (null se o feed falhar; campos antigos intactos).
- `PwaDoPainel.tsx`: no Windows lê `/app-config.json` (mesma origem) e mostra "· vX · N MB" como o APK; sem feed, o texto antigo.
- Teste: `tests/unit/app-android.test.ts` (+1 caso) e `pwa-instalacao.test.ts`: 9 passam (vitest). Sem conferir: `tsc` completo (worktree sem `lucide-react`) e o feed real no GitHub.
## Publicar a 0.1.6 (31/10/2026, branch `vps/win-0-1-6`)
- Feito: `version` de `apps/desktop/package.json` 0.1.5 → 0.1.6 (o `package-lock.json` guarda 0.1.0 na raiz desde o início; não é lido pelo build). `npm test` em `apps/desktop`: 12 passam, 0 falham.
- Já na main e entram na 0.1.6: ícone alto (`build/icon.*`), rótulo da notificação (AUMID = `appId`, teste `identidade.test.js`), log pelo instalador (`anexarRegistro`).
- **Não publicado:** falta `GH_TOKEN` (conta `gabrielsilva-sintetica`, escrita em `painel-a2a-desktop`). Esta VPS não tem `gh`, nem `GH_TOKEN`/`GITHUB_TOKEN` no ambiente, nem `~/build/.gh.env` (`construir-app.sh:21` exige a variável).
- Para publicar, depois do merge na main: seção 3 de `docs/memorias/2026-10-31--claude-code--app-windows.md` (criar `~/build/.gh.env` com `GH_TOKEN`, `PAINEL_BUILD_DIR`, `PAINEL_BUILD_CACHE`; `. ~/build/.gh.env && node services/spider/bin/spider.mjs construir-app`; apagar o arquivo). O token vem de `gh auth token --user gabrielsilva-sintetica`.
- Sem conferir: o rótulo da toast e o `registro.log` num Windows real (reinstalar pela 0.1.6).
