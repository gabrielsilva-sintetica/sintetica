'use strict';
// O rótulo da notificação no Windows vem do AppUserModelID. Ele precisa ser igual ao appId do instalador
// (que grava o mesmo ID nos atalhos) e ser definido antes de qualquer Notification.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const pacote = require('../package.json');
const fonte = fs.readFileSync(path.join(__dirname, '..', 'src', 'main.js'), 'utf8');

test('ID do app em main.js é igual ao appId do package.json', () => {
  const m = fonte.match(/const ID_DO_APP = '([^']+)'/);
  assert.ok(m, 'ID_DO_APP não encontrado');
  assert.strictEqual(m[1], pacote.build.appId);
});

test('setAppUserModelId vem antes de qualquer new Notification', () => {
  const a = fonte.indexOf('app.setAppUserModelId(ID_DO_APP)');
  const n = fonte.indexOf('new Notification(');
  assert.ok(a > -1 && n > -1 && a < n);
});
