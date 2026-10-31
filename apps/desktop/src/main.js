'use strict';

// Painel A2A para Windows: uma janela própria que carrega o painel de produção (a Vercel é a fonte da verdade).
// Faz o que o navegador não faz: instância única, deep links sintetica://, bandeja, notificações, microfone sem
// perguntar de novo, janela lembrada, tela de "sem conexão" que volta sozinha e atualização automática do programa.

const fs = require('node:fs');
const path = require('node:path');
const {
  app, BrowserWindow, Menu, Notification, Tray, ipcMain, nativeImage, nativeTheme, net, session, shell, screen,
} = require('electron');

const { acharLink, caminhoDoLink, urlDoPainel, PROTOCOLO } = require('./lib/links');
const janelaLib = require('./lib/janela');
const config = require('./lib/configuracao');

const ORIGEM = config.origemDoPainel(process.argv, process.env);
const VERSAO = app.getVersion();
const ID_DO_APP = 'ai.sintetica.painel-a2a';
const ICONE = path.join(__dirname, 'assets', 'icone.png');
const COMECA_ESCONDIDO = process.argv.includes('--oculto');
const DEVE_ATUALIZAR = app.isPackaged && !process.argv.includes('--sem-atualizar');

app.setAppUserModelId(ID_DO_APP);
nativeTheme.themeSource = 'dark';

// Desempenho dos ambientes criativos (canvas/WebGL) e do som: GPU liberada mesmo em placa fora da lista do Chromium,
// e áudio autorizado sem gesto (o rádio e os sons de transição começam sozinhos).
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// Identidade para o painel e para o servidor: o user agent do Chrome, sem a palavra Electron, com a marca do app.
app.userAgentFallback =
  app.userAgentFallback.replace(/\s(Electron|painel-a2a-desktop|PainelA2A)\/\S+/g, '') + ` SinteticaApp/windows/${VERSAO}`;

// ---------------------------------------------------------------- registro em arquivo (para saber o que houve)
let pastaDeDados = null;
function registrar(...partes) {
  const linha = `${new Date().toISOString()} ${partes.map((p) => (p instanceof Error ? p.stack : String(p))).join(' ')}\n`;
  // Sem disco: só não registra. A pasta é criada aqui: na primeira abertura pelo instalador ela pode não existir.
  config.anexarRegistro(pastaDeDados || app.getPath('userData'), linha);
  if (!app.isPackaged) process.stdout.write(linha);
}

// ---------------------------------------------------------------- instância única e deep link
let janela = null;
let bandeja = null;
let saindo = false;
let prefs = null;
let pedidoDeLink = acharLink(process.argv);
let atualizacaoPronta = null; // versão baixada, esperando o reinício

if (!app.requestSingleInstanceLock()) {
  // O instalador/atualizador abriu o app enquanto a cópia antiga ainda segurava a trava: deixa rastro.
  registrar('outra instância já aberta; esta fecha', process.argv.slice(1).join(' '));
  saindo = true;
  app.quit();
} else {
  app.on('second-instance', (_evento, argv) => {
    const link = acharLink(argv);
    mostrar();
    if (link) abrirLink(link);
  });
}

// O protocolo grava em HKCU: não precisa de administrador.
if (process.defaultApp && process.argv.length >= 2) {
  app.setAsDefaultProtocolClient(PROTOCOLO, process.execPath, [path.resolve(process.argv[1])]);
} else {
  app.setAsDefaultProtocolClient(PROTOCOLO);
}

function abrirLink(link) {
  const caminho = caminhoDoLink(link);
  if (!caminho) return registrar('deep link ignorado:', link);
  registrar('deep link:', link, '→', caminho);
  navegar(caminho);
}

function navegar(caminho) {
  if (!janela) return;
  destino = urlDoPainel(ORIGEM, caminho);
  offlineAberto = false; // nova navegação: se falhar de novo, volta para a tela de sem conexão
  janela.loadURL(destino).catch(() => undefined); // falha de rede cai no did-fail-load
}

// ---------------------------------------------------------------- janela
let destino = ORIGEM + '/';
let offlineAberto = false;
let tentativa = null;

function criarJanela() {
  const estado = janelaLib.ler(pastaDeDados);
  const areas = screen.getAllDisplays().map((d) => d.workArea);
  const posicao = janelaLib.posicaoVisivel(estado, areas) ? { x: estado.x, y: estado.y } : {};

  janela = new BrowserWindow({
    width: estado.largura,
    height: estado.altura,
    ...posicao,
    minWidth: 480,
    minHeight: 640,
    show: false,
    backgroundColor: '#000000',
    title: 'Painel A2A',
    icon: ICONE,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      // O rádio, os sons e a câmera do mapa continuam rodando com a janela minimizada ou na bandeja.
      backgroundThrottling: false,
      spellcheck: false,
    },
  });

  janela.once('ready-to-show', () => {
    if (COMECA_ESCONDIDO) return;
    if (estado.maximizada) janela.maximize();
    janela.show();
    if (estado.telaCheia) janela.setFullScreen(true);
  });

  const guardar = () => {
    if (!janela || janela.isDestroyed() || janela.isMinimized()) return;
    const tela = janela.isFullScreen();
    const maximizada = janela.isMaximized();
    // Em tela cheia ou maximizada, o retângulo "normal" é o que fica guardado.
    const b = tela || maximizada ? janela.getNormalBounds() : janela.getBounds();
    janelaLib.gravar(pastaDeDados, { largura: b.width, altura: b.height, x: b.x, y: b.y, maximizada, telaCheia: tela });
  };
  let adiar = null;
  const guardarLogo = () => { clearTimeout(adiar); adiar = setTimeout(guardar, 400); };
  janela.on('resize', guardarLogo);
  janela.on('move', guardarLogo);
  janela.on('maximize', guardarLogo);
  janela.on('unmaximize', guardarLogo);
  janela.on('enter-full-screen', guardarLogo);
  janela.on('leave-full-screen', guardarLogo);

  janela.on('close', (evento) => {
    guardar();
    if (!saindo && prefs.fecharVaiParaBandeja) {
      evento.preventDefault();
      janela.hide();
      if (!prefs.avisouBandeja) {
        prefs.avisouBandeja = true;
        config.gravarPreferencias(pastaDeDados, prefs);
        new Notification({
          title: 'Painel A2A continua aberto',
          body: 'Ele fica na bandeja, perto do relógio, e avisa por lá. Clique no ícone para voltar.',
          icon: ICONE,
        }).show();
      }
    }
  });
  janela.on('closed', () => { janela = null; });
  janela.on('hide', instalarSePronta);

  // Navegação: o painel fica dentro; o resto do mundo abre no navegador padrão.
  const dentro = (url) => {
    try { return new URL(url).origin === ORIGEM || url.startsWith('file:'); } catch { return false; }
  };
  const fora = (url) => { if (/^https?:/i.test(url)) void shell.openExternal(url); };
  janela.webContents.setWindowOpenHandler(({ url }) => {
    if (dentro(url) && !url.startsWith('file:')) navegar(url.slice(ORIGEM.length) || '/');
    else fora(url);
    return { action: 'deny' };
  });
  janela.webContents.on('will-navigate', (evento, url) => {
    if (!dentro(url)) { evento.preventDefault(); fora(url); }
  });

  // Sem conexão: tela própria e nova tentativa sozinha.
  janela.webContents.on('did-fail-load', (_e, codigo, descricao, url, principal) => {
    if (!principal || codigo === -3) return; // -3 = carga cancelada por outra navegação
    registrar('falha de carga', codigo, descricao, url);
    mostrarSemConexao();
  });
  janela.webContents.on('page-title-updated', (evento, titulo) => {
    evento.preventDefault();
    janela.setTitle(titulo && !titulo.includes('Painel A2A') ? `${titulo} — Painel A2A` : titulo || 'Painel A2A');
  });

  const inicial = pedidoDeLink ? caminhoDoLink(pedidoDeLink) : null;
  pedidoDeLink = null;
  destino = urlDoPainel(ORIGEM, inicial || '/');
  janela.loadURL(destino).catch(() => undefined);
}

function mostrarSemConexao() {
  if (!janela || offlineAberto) return;
  offlineAberto = true;
  janela.loadFile(path.join(__dirname, 'offline.html')).catch(() => undefined);
  clearInterval(tentativa);
  tentativa = setInterval(tentarVoltar, 4000);
}

async function tentarVoltar() {
  if (!janela || !offlineAberto) { clearInterval(tentativa); return; }
  try {
    // Qualquer resposta (inclusive redirecionamento para o login) prova que há rota até o painel.
    await net.fetch(ORIGEM + '/manifest.webmanifest', { method: 'GET', redirect: 'manual', cache: 'no-store' });
  } catch (e) {
    registrar('ainda sem conexão:', e.message);
    return;
  }
  clearInterval(tentativa);
  offlineAberto = false;
  registrar('conexão de volta; recarregando', destino);
  janela.loadURL(destino).catch(() => undefined);
}

function mostrar() {
  if (!janela) { criarJanela(); return; }
  if (janela.isMinimized()) janela.restore();
  janela.show();
  janela.focus();
}

// ---------------------------------------------------------------- menu e bandeja
function alternarTelaCheia(ligar) {
  if (!janela) return false;
  const novo = typeof ligar === 'boolean' ? ligar : !janela.isFullScreen();
  janela.setFullScreen(novo);
  return novo;
}

function montarMenu() {
  const modelo = [
    {
      label: 'Painel',
      submenu: [
        { label: 'Recarregar', accelerator: 'CmdOrCtrl+R', click: () => janela && (offlineAberto ? tentarVoltar() : janela.webContents.reload()) },
        { label: 'Recarregar sem cache', accelerator: 'CmdOrCtrl+Shift+R', click: () => janela && janela.webContents.reloadIgnoringCache() },
        { label: 'Voltar', accelerator: 'Alt+Left', click: () => janela && janela.webContents.navigationHistory.canGoBack() && janela.webContents.navigationHistory.goBack() },
        { label: 'Avançar', accelerator: 'Alt+Right', click: () => janela && janela.webContents.navigationHistory.canGoForward() && janela.webContents.navigationHistory.goForward() },
        { type: 'separator' },
        { label: 'Tela cheia', accelerator: 'F11', click: () => alternarTelaCheia() },
        { label: 'Aproximar', accelerator: 'CmdOrCtrl+=', role: 'zoomIn' },
        { label: 'Afastar', accelerator: 'CmdOrCtrl+-', role: 'zoomOut' },
        { label: 'Tamanho normal', accelerator: 'CmdOrCtrl+0', role: 'resetZoom' },
        { type: 'separator' },
        { label: 'Ferramentas do desenvolvedor', accelerator: 'CmdOrCtrl+Shift+I', role: 'toggleDevTools' },
        { type: 'separator' },
        { label: 'Sair', accelerator: 'CmdOrCtrl+Q', click: sair },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(modelo));
}

function montarBandeja() {
  const imagem = nativeImage.createFromPath(ICONE).resize({ width: 32, height: 32 });
  bandeja = new Tray(imagem);
  bandeja.setToolTip('Painel A2A');
  bandeja.on('click', mostrar);
  atualizarMenuDaBandeja();
}

function atualizarMenuDaBandeja() {
  if (!bandeja) return;
  const abrirComWindows = app.getLoginItemSettings().openAtLogin;
  const itens = [
    { label: 'Abrir o Painel A2A', click: mostrar },
    { label: 'Tela cheia', click: () => { mostrar(); alternarTelaCheia(); } },
    { type: 'separator' },
    {
      label: 'Fechar a janela leva para a bandeja',
      type: 'checkbox',
      checked: prefs.fecharVaiParaBandeja,
      click: (item) => { prefs.fecharVaiParaBandeja = item.checked; config.gravarPreferencias(pastaDeDados, prefs); },
    },
    {
      label: 'Abrir junto com o Windows',
      type: 'checkbox',
      checked: abrirComWindows,
      click: (item) => {
        app.setLoginItemSettings({ openAtLogin: item.checked, args: ['--oculto'] });
        atualizarMenuDaBandeja();
      },
    },
    { type: 'separator' },
    atualizacaoPronta
      ? { label: `Reiniciar para atualizar (v${atualizacaoPronta})`, click: () => reiniciarParaAtualizar() }
      : { label: `Versão ${VERSAO} — procurar atualização`, enabled: DEVE_ATUALIZAR, click: () => void buscarAtualizacao() },
    { label: 'Sair', click: sair },
  ];
  bandeja.setContextMenu(Menu.buildFromTemplate(itens));
}

function sair() {
  saindo = true;
  app.quit();
}

// ---------------------------------------------------------------- permissões (microfone, notificações, tela cheia)
function configurarPermissoes() {
  const ses = session.defaultSession;
  const confiavel = (url) => {
    try { return new URL(url).origin === ORIGEM; } catch { return false; }
  };
  const liberadas = new Set(['media', 'notifications', 'fullscreen', 'clipboard-sanitized-write', 'clipboard-read', 'audioCapture']);
  ses.setPermissionRequestHandler((_wc, permissao, resposta, detalhes) => {
    const ok = liberadas.has(permissao) && confiavel(detalhes.requestingUrl);
    registrar('permissão', permissao, ok ? 'liberada' : 'negada', detalhes.requestingUrl);
    resposta(ok);
  });
  ses.setPermissionCheckHandler((_wc, permissao, origem) => liberadas.has(permissao) && confiavel(origem));

  // Cabeçalho que diz ao servidor que a chamada vem do programa (e de que versão).
  ses.webRequest.onBeforeSendHeaders({ urls: [`${ORIGEM}/*`] }, (detalhes, resposta) => {
    detalhes.requestHeaders['X-Sintetica-App'] = `windows/${VERSAO}`;
    resposta({ requestHeaders: detalhes.requestHeaders });
  });
}

// ---------------------------------------------------------------- IPC (a ponte do preload)
function configurarIpc() {
  ipcMain.on('app:info', (evento) => { evento.returnValue = { origem: ORIGEM, versao: VERSAO }; });
  ipcMain.handle('app:notificar', (_e, o) => {
    if (!Notification.isSupported()) return false;
    const n = new Notification({ title: String(o.titulo || 'Painel A2A').slice(0, 120), body: String(o.corpo || '').slice(0, 400), icon: ICONE, silent: !!o.silenciosa });
    n.on('click', () => { mostrar(); if (typeof o.rota === 'string' && o.rota.startsWith('/')) navegar(o.rota); });
    n.show();
    return true;
  });
  ipcMain.handle('app:tela-cheia', (_e, ligar) => alternarTelaCheia(ligar));
  ipcMain.handle('app:buscar-atualizacao', () => buscarAtualizacao());
  ipcMain.handle('app:abrir-externo', (_e, url) => { if (/^https?:/i.test(url)) { void shell.openExternal(url); return true; } return false; });
  ipcMain.on('app:tentar-agora', () => void tentarVoltar());
}

// ---------------------------------------------------------------- atualização automática (GitHub Releases, canal estável)
let autoUpdater = null;
function prepararAtualizador() {
  if (!DEVE_ATUALIZAR) return;
  ({ autoUpdater } = require('electron-updater'));
  autoUpdater.logger = { info: registrar, warn: registrar, error: registrar, debug: () => undefined };
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.allowPrerelease = false; // canal estável
  autoUpdater.on('update-available', (i) => registrar('atualização disponível', i.version));
  autoUpdater.on('update-downloaded', (i) => {
    atualizacaoPronta = i.version;
    atualizarMenuDaBandeja();
    registrar('atualização baixada', i.version);
    if (!janela || !janela.isVisible() || !janela.isFocused()) {
      reiniciarParaAtualizar();
      return;
    }
    const n = new Notification({ title: 'Nova versão do Painel A2A', body: `Versão ${i.version}. Clique para reiniciar agora; senão ela entra quando a janela ficar em segundo plano.`, icon: ICONE });
    n.on('click', reiniciarParaAtualizar);
    n.show();
  });
  autoUpdater.on('error', (e) => registrar('erro do atualizador', e));
  // Atualização pronta e a janela escondida, minimizada ou fora de foco: troca sozinha (verificação a cada 30 s).
  setInterval(() => {
    if (atualizacaoPronta && (!janela || !janela.isVisible() || janela.isMinimized() || !janela.isFocused())) reiniciarParaAtualizar();
  }, 30_000);
  setTimeout(() => void conferirVersaoMinima().then(() => buscarAtualizacao()), 10_000);
  setInterval(() => void buscarAtualizacao(), 4 * 60 * 60 * 1000);
}

// /app-config.json (público) diz a versão mínima do app; abaixo dela a atualização é procurada na hora, sem esperar o relógio de 4 h.
async function conferirVersaoMinima() {
  try {
    const r = await net.fetch(ORIGEM + '/app-config.json', { cache: 'no-store' });
    const cfg = await r.json();
    const minima = cfg && cfg.apps && cfg.apps.windows && cfg.apps.windows.versaoMinima;
    if (minima && config.compararVersoes(VERSAO, minima) < 0) registrar('versão abaixo da mínima', VERSAO, '<', minima);
    return minima || null;
  } catch (e) {
    registrar('app-config.json indisponível:', e.message);
    return null;
  }
}

async function buscarAtualizacao() {
  if (!autoUpdater) return { estado: 'erro', motivo: 'atualização automática só vale no programa instalado' };
  if (atualizacaoPronta) return { estado: 'pronta', versao: atualizacaoPronta };
  try {
    const r = await autoUpdater.checkForUpdates();
    const nova = r && r.updateInfo && r.updateInfo.version;
    if (nova && config.compararVersoes(nova, VERSAO) > 0) return { estado: 'baixando', versao: nova };
    return { estado: 'sem-novidade' };
  } catch (e) {
    registrar('falha ao procurar atualização', e);
    return { estado: 'erro' };
  }
}

function instalarSePronta() {
  registrar('janela escondida; atualização pendente:', atualizacaoPronta || 'nenhuma');
  if (atualizacaoPronta) reiniciarParaAtualizar();
}

function reiniciarParaAtualizar() {
  if (!autoUpdater || !atualizacaoPronta) return;
  registrar('reiniciando para instalar', atualizacaoPronta);
  saindo = true;
  autoUpdater.quitAndInstall(true, true); // silencioso, e reabre o programa depois
}

// ---------------------------------------------------------------- arranque
app.whenReady().then(() => {
  if (saindo) return;
  pastaDeDados = app.getPath('userData');
  prefs = config.lerPreferencias(pastaDeDados);
  registrar(`Painel A2A ${VERSAO} abrindo; painel em ${ORIGEM}`);
  configurarPermissoes();
  configurarIpc();
  montarMenu();
  montarBandeja();
  criarJanela();
  prepararAtualizador();
});

app.on('before-quit', () => { saindo = true; });
app.on('window-all-closed', () => {
  // Com a janela destruída (saída de verdade) o app encerra; escondida na bandeja ela continua existindo.
  if (saindo) app.quit();
});
