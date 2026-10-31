'use strict';

// Ponte entre o painel (página remota) e o programa. Roda antes da página, então `window.__SINTETICA_APP__`
// já existe quando o painel começa a carregar. Contrato completo em docs/integracoes/app-desktop-e-mobile.md.
//
// A página só ganha o objeto quando vem da origem do painel (ou da tela local de "sem conexão").

const { contextBridge, ipcRenderer } = require('electron');

const info = ipcRenderer.sendSync('app:info');
const origemConfiavel = location.origin === info.origem || location.protocol === 'file:';

if (origemConfiavel) {
  contextBridge.exposeInMainWorld('__SINTETICA_APP__', {
    /** Versão do contrato entre o painel e os apps nativos (sobe quando algo quebra). */
    contrato: 1,
    plataforma: 'windows',
    versao: info.versao,
    /** Mostra uma notificação do Windows; ao clicar, abre `rota` (caminho do painel, ex.: '/spider?foco=edwin'). */
    notificar: (opcoes) => ipcRenderer.invoke('app:notificar', opcoes || {}),
    /** Tela cheia ligada/desligada (F11 faz o mesmo). */
    telaCheia: (ligar) => ipcRenderer.invoke('app:tela-cheia', ligar),
    /** Procura atualização agora; devolve { estado: 'sem-novidade' | 'baixando' | 'pronta' | 'erro', versao? }. */
    buscarAtualizacao: () => ipcRenderer.invoke('app:buscar-atualizacao'),
    /** Abre um endereço no navegador padrão. */
    abrirExterno: (url) => ipcRenderer.invoke('app:abrir-externo', String(url || '')),
    /** Na tela de "sem conexão": tenta de novo agora. */
    tentarAgora: () => ipcRenderer.send('app:tentar-agora'),
  });
}
