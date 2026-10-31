'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { anexarRegistro } = require('../src/lib/configuracao');

test('anexarRegistro cria a pasta que ainda não existe e acrescenta linhas', () => {
  const pasta = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'reg-')), 'Painel A2A');
  assert.equal(anexarRegistro(pasta, 'a\n'), true);
  assert.equal(anexarRegistro(pasta, 'b\n'), true);
  assert.equal(fs.readFileSync(path.join(pasta, 'registro.log'), 'utf8'), 'a\nb\n');
});
