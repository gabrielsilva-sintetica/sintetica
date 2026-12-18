# Programa de Windows do Painel A2A — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code ("App Windows: programa instalável do Painel") · **Branch:** `claude/app-windows-92b274`, mesclada e empurrada na `main`
- MD de execução: `docs/diario/execucoes/WIN-app-windows--MD_EXECUCAO.md` · Contrato: `docs/integracoes/app-desktop-e-mobile.md` · Código: `apps/desktop/` (README lá)

## 1. Estado em uma tela
Programa de Windows (**Electron**) que carrega o painel de produção, instalado e conferido nesta máquina: janela própria, instância única, `sintetica://`, bandeja, notificações, microfone, sessão persistente, sem conexão que volta sozinha, atualização automática (0.1.0 → 0.1.1 conferido). Instalador sem assinatura em `https://github.com/gabrielsilva-sintetica/painel-a2a-desktop/releases/latest/download/Painel-A2A-Setup.exe` (repositório público só de binários). Botão "Baixar para Windows" no cartão do PWA, no ar e visto em 1440. **A VPS constrói e publica** (`spider construir-app` → `services/spider/deploy/construir-app.sh`, Docker `electronuserland/builder:wine`): 0.1.2, 0.1.3 e 0.1.4 saíram de lá em ~3 min cada. O Spider decide VPS ou VM do Colab pela folga (`services/spider/src/capacidade.mjs`).

## 2. Decisões e o porquê
- Electron em vez de Tauri: motor Chromium fixo para canvas/WebGL, permissões e autoplay simples, `electron-updater` pronto, build em Node que roda na VPS. Custo: 113 MB (311 MB instalado). Tabela no README do app.
- Hospedagem em repositório **público** separado porque release do repositório privado não baixa sem login. Link sem versão no nome do arquivo.
- Sem compra e sem assinatura; ponto pronto: `CSC_LINK` e `CSC_KEY_PASSWORD`.
- Publicação por API do GitHub (`scripts/publicar.mjs`): o `--publish always` do electron-builder cria duas releases em paralelo e dá 422.
- `apps/desktop` fora dos workspaces (`"!apps/desktop"`), `vercel-ignorar.sh` ignora mudança só nessa pasta.
- User agent `SinteticaApp/<plataforma>/<versão>` e `window.__SINTETICA_APP__` iguais aos do Android (o chat do Android já integrou `lib/app/android.ts`).
- Pedido do Gabriel (31/10): build na VPS e Colab, Spider vigiando a carga e delegando. Limiares `SPIDER_CARGA_DELEGAR` 1,5/núcleo e `SPIDER_MEMORIA_DELEGAR` 85 % são padrões de ritmo, não travas (R13).

## 3. Como retomar
1. Subir `version` em `apps/desktop/package.json`, empurrar na `main`.
2. Na VPS (`ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43`, usuário `sintetica`, Docker ok): `cd ~/build/sintetica && git fetch --depth=1 origin main && git reset --hard origin/main`, criar `~/build/.gh.env` (exporta `GH_TOKEN` da conta gabrielsilva-sintetica, `PAINEL_BUILD_DIR=$HOME/build/sintetica`, `PAINEL_BUILD_CACHE=$HOME/build/cache`), `. ~/build/.gh.env && node services/spider/bin/spider.mjs construir-app`, e **apagar o `.gh.env` depois** (o token só fica lá durante o build).
3. O programa instalado se atualiza sozinho (confere ao abrir e a cada 4 h; instala quando a janela está escondida, minimizada ou fora de foco, checando a cada 30 s).

## 4. Pendências (ditas com franqueza)
- Rótulo da toast apareceu como "Electron" (provável cache do AppUserModelID de execuções de desenvolvimento): rever depois de reinstalar.
- App aberto pelo instalador ou pelo atualizador não grava `registro.log`; aberto à mão grava. Causa não achada.
- O token do GitHub vai para a VPS por arquivo temporário; guardar em `/etc/spider/spider.env` fica para o Gabriel decidir.
- Spider da VPS (`/opt/spider`) ainda é a versão antiga (sem `capacidade`); o `construir-app` roda a partir do clone em `~/build/sintetica`. Atualizar `/opt/spider` exige root (`services/spider/deploy/instalar-vps.sh`).

## 5. Armadilhas
- npm 11 bloqueia o postinstall do Electron: `node node_modules/electron/install.js`.
- Página de erro do Chromium dispara `did-finish-load` com a URL que falhou: não use esse evento para sair do "sem conexão".
- Cookie de sessão do painel dura 12 h: "o login fica" só por esse tempo.
- Windows: heredoc com acento falha no Bash; `cmd /c rmdir` é bloqueado (junção: `[System.IO.Directory]::Delete`); `window.close()` por CDP não é o mesmo que o botão de fechar.

## 6. Retomada na conta nova (31/10, ~02:00)
- **Versões:** release pública chegou a **0.1.5** (VPS, `spider construir-app`). Atualização automática **conferida** 0.1.3 → 0.1.4 nesta máquina (fora de foco, troca sozinha; o diferencial falhou por cache e caiu no download completo, sem erro para o usuário) e 0.1.4 → 0.1.5 (achou em 13 s ao abrir, trocou sozinho). Receita replicável no Spider: `agentes/spider/TREINAMENTO.md`, item 6. Pedidos à VPS e ao Antigravity: seção "Para a VPS" do MD de execução.
- **Contrato comum fechado** com o App Android em `docs/integracoes/app-desktop-e-mobile.md` (seção 7 = situação de cada lado; o Android cumpriu tudo na 1.1.0). Deep links: tabela do Android (`foco`/`spider` → mapa, `galaxia` → galáxia, `rota` → tela; `abrir` sinônimo). Aviso: título "Nova versão do Painel A2A" nos dois. `/app-config.json` lista o APK (`apps.android`).
- **Cartão no ar:** "Baixar para Windows" conferido em 1440 e 768 (user agent de Windows); em 375 a ferramenta só emula Android, onde o mesmo cartão vira "Baixar APK" (conferido). Entre 560 e 899 px o texto do Windows virava coluna estreita: corrigido (empilhado). O painel recusa iframe, então 375 com user agent de Windows não dá para emular; abaixo de 560 o layout é o mesmo do APK.
- **Armadilha nova:** o `gh` desta máquina tem a conta ativa `gabrielsilva-aureacustodia`; o token do build tem de vir de `gh auth token --user gabrielsilva-sintetica`, senão a release não é criada (o `publicar.mjs` agora diz isso).
