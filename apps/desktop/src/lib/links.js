'use strict';

// Deep links do programa: sintetica://... vira um caminho dentro do painel. Funções puras (testadas em tests/links.test.js).
//
// Mesma tabela do Android (contrato em docs/integracoes/app-desktop-e-mobile.md, seção 4):
//   sintetica://foco/<slug>            → /spider?foco=<slug>      (mapa do Spider: agente, projeto ou empresa)
//   sintetica://spider/<slug>          → /spider?foco=<slug>
//   sintetica://galaxia/<chave>        → /?foco=<chave>           (galáxia: planeta ou estação)
//   sintetica://rota/<caminho>         → /<caminho>               (qualquer tela do painel, ex.: rota/clientes/comercial)
//   sintetica://abrir/<caminho>        → /<caminho>               (sinônimo de rota, da primeira versão)

const PROTOCOLO = 'sintetica';
const SLUG = /^[a-z0-9][a-z0-9._~-]{0,119}$/i;

function ehLink(argumento) {
  return typeof argumento === 'string' && argumento.toLowerCase().startsWith(`${PROTOCOLO}://`);
}

/** Acha o primeiro deep link numa lista de argumentos de linha de comando (segunda instância, abertura pelo protocolo). */
function acharLink(argv) {
  return (argv || []).find(ehLink) || null;
}

/** Devolve o caminho do painel (com query) ou null quando o link não faz sentido. */
function caminhoDoLink(link) {
  if (!ehLink(link)) return null;
  let url;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  // new URL('sintetica://foco/abc'): host = 'foco', pathname = '/abc'
  const comando = url.hostname.toLowerCase();
  const resto = decodeURIComponent(url.pathname || '').replace(/^\/+|\/+$/g, '');

  if (comando === 'foco' || comando === 'spider' || comando === 'galaxia') {
    if (!SLUG.test(resto)) return null;
    return `${comando === 'galaxia' ? '/' : '/spider'}?foco=${encodeURIComponent(resto)}`;
  }
  if (comando === 'rota' || comando === 'abrir') {
    const partes = resto.split('/').filter(Boolean);
    if (partes.some((p) => p === '..' || p === '.')) return null;
    const caminho = '/' + partes.map(encodeURIComponent).join('/');
    return caminho + (url.search || '');
  }
  return null;
}

/** Junta a origem do painel e um caminho. */
function urlDoPainel(origem, caminho) {
  return new URL(caminho || '/', origem).toString();
}

module.exports = { PROTOCOLO, ehLink, acharLink, caminhoDoLink, urlDoPainel };
