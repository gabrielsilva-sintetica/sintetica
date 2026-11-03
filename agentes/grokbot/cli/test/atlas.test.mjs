import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { acordarAtlas } from '../src/atlas.js';

const pasta = () => fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-atlas-'));
const falso = () => { const l = []; return { l, lancar: (bin, args, op) => { l.push({ args, op }); return { unref() {} }; } }; };

test('acorda o Atlas uma vez por minuto, com filho solto e sem esperar', () => {
  const d = pasta(); const f = falso();
  const env = { A2A_ATLAS_MARCA_DIR: d };
  assert.equal(acordarAtlas(env, () => 1_000_000, f.lancar), true);
  assert.equal(f.l.length, 1);
  assert.match(f.l[0].args[1], /sintetica-atlas\.fly\.dev\/healthz/);
  assert.equal(f.l[0].op.detached, true);
  assert.equal(acordarAtlas(env, () => Date.now(), f.lancar), false, 'dentro do minuto não repete');
  fs.utimesSync(path.join(d, 'a2a-atlas-acordado'), new Date(0), new Date(0));
  assert.equal(acordarAtlas(env, () => Date.now(), f.lancar), true, 'passado o minuto, acorda de novo');
  assert.equal(f.l.length, 2);
});

test('desligado por A2A_SEM_ATLAS ou URL vazia; erro do filho não derruba o comando', () => {
  const f = falso();
  assert.equal(acordarAtlas({ A2A_SEM_ATLAS: '1', A2A_ATLAS_MARCA_DIR: pasta() }, Date.now, f.lancar), false);
  assert.equal(acordarAtlas({ A2A_ATLAS_URL: '', A2A_ATLAS_MARCA_DIR: pasta() }, Date.now, f.lancar), false);
  assert.equal(f.l.length, 0);
  assert.equal(acordarAtlas({ A2A_ATLAS_MARCA_DIR: pasta() }, Date.now, () => { throw new Error('sem spawn'); }), false);
});
