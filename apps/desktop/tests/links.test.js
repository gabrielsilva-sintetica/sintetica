'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { caminhoDoLink, acharLink } = require('../src/lib/links');
const { origemDoPainel, compararVersoes } = require('../src/lib/configuracao');
const { posicaoVisivel } = require('../src/lib/janela');

test('foco e spider abrem o mapa; galaxia abre a galáxia (igual ao Android)', () => {
  assert.equal(caminhoDoLink('sintetica://foco/edwin'), '/spider?foco=edwin');
  assert.equal(caminhoDoLink('sintetica://spider/edwin'), '/spider?foco=edwin');
  assert.equal(caminhoDoLink('sintetica://galaxia/aurea-custodia'), '/?foco=aurea-custodia');
  assert.equal(caminhoDoLink('SINTETICA://galaxia/aurea-custodia/'), '/?foco=aurea-custodia');
});

test('rota (e o sinônimo abrir) leva a qualquer tela do painel (.. é normalizado e nunca sai do painel)', () => {
  assert.equal(caminhoDoLink('sintetica://rota/clientes/comercial'), '/clientes/comercial');
  assert.equal(caminhoDoLink('sintetica://rota/spider?foco=x'), '/spider?foco=x');
  assert.equal(caminhoDoLink('sintetica://abrir/clientes/comercial'), '/clientes/comercial');
  assert.equal(caminhoDoLink('sintetica://abrir/spider?foco=x'), '/spider?foco=x');
  assert.equal(caminhoDoLink('sintetica://abrir/../etc'), '/etc');
});

test('link sem sentido vira null', () => {
  assert.equal(caminhoDoLink('https://exemplo.com'), null);
  assert.equal(caminhoDoLink('sintetica://foco/'), null);
  assert.equal(caminhoDoLink('sintetica://foco/<script>'), null);
  assert.equal(caminhoDoLink('sintetica://nada/x'), null);
});

test('acharLink pega o link entre os argumentos', () => {
  assert.equal(acharLink(['painel.exe', '--x', 'sintetica://foco/a']), 'sintetica://foco/a');
  assert.equal(acharLink(['painel.exe']), null);
});

test('origem do painel: argumento, variável, padrão; só http(s)', () => {
  assert.equal(origemDoPainel(['--url=http://localhost:3000/x'], {}), 'http://localhost:3000');
  assert.equal(origemDoPainel([], { SINTETICA_PAINEL_URL: 'https://outro.app/' }), 'https://outro.app');
  assert.equal(origemDoPainel(['--url=file:///c:/x'], {}), 'https://sintetica-painel-olive.vercel.app');
  assert.equal(origemDoPainel([], {}), 'https://sintetica-painel-olive.vercel.app');
});

test('comparar versões', () => {
  assert.equal(compararVersoes('0.1.0', '0.1.1'), -1);
  assert.equal(compararVersoes('1.0.0', '0.9.9'), 1);
  assert.equal(compararVersoes('1.2', '1.2.0'), 0);
});

test('posição fora de qualquer tela não vale', () => {
  const areas = [{ x: 0, y: 0, width: 1920, height: 1040 }];
  assert.equal(posicaoVisivel({ x: 100, y: 100 }, areas), true);
  assert.equal(posicaoVisivel({ x: 3000, y: 100 }, areas), false);
  assert.equal(posicaoVisivel({}, areas), false);
});
