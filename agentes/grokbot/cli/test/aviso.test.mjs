import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AVISO_DO_METODO, comAviso } from '../src/aviso.js';

test('aviso da CLI é igual ao canônico do repositório', () => {
  const canonico = fs.readFileSync(new URL('../../../../docs/integracoes/aviso-do-metodo.txt', import.meta.url), 'utf8').trim();
  assert.equal(AVISO_DO_METODO, canonico);
});

test('comAviso acompanha cada comando sem tirar campos', () => {
  const r = comAviso([{ id: 'x', seq: 1 }]);
  assert.equal(r[0].id, 'x');
  assert.equal(r[0].aviso_do_metodo, AVISO_DO_METODO);
  assert.equal(comAviso(null), null);
});
