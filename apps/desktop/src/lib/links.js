'use strict';

// Deep links do programa: sintetica://... vira um caminho dentro do painel. Funções puras (testadas em tests/links.test.js).
//
//   sintetica://foco/<slug>            → /?foco=<slug>            (galáxia: planeta ou estação)
//   sintetica://foco/<slug>?em=spider  → /spider?foco=<slug>      (mapa do Spider: agente, projeto ou empresa)
//   sintetica://spider/<slug>          → /spider?foco=<slug>
//   sintetica://abrir/<caminho>        → /<caminho>               (qualquer tela do painel, ex.: abrir/clientes/comercial)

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

  if (comando === 'foco' || comando === 'spider') {
    if (!SLUG.test(resto)) return null;
    const noSpider = comando === 'spider' || url.searchParams.get('em') === 'spider';
    return `${noSpider ? '/spider' : '/'}?foco=${encodeURIComponent(resto)}`;
  }
  if (comando === 'abrir') {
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
