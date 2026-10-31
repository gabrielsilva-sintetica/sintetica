import assert from 'node:assert/strict';
import test from 'node:test';
import { blocosDeCodigo, montarPrompt, tamanhoDaImagem } from '../src/oficina.mjs';

test('montarPrompt põe a abertura do tipo antes do pedido', () => {
  assert.match(montarPrompt('imagem', 'um gato'), /^Gere uma imagem[\s\S]*\n\num gato$/);
  assert.equal(montarPrompt('outro', 'x'), 'x');
});

test('blocosDeCodigo acha linguagem e nome do arquivo', () => {
  const md = 'Aqui:\n\n`soma.py`\n```python\ndef soma(a, b):\n    return a + b\n```\n\nE:\n```js\nconsole.log(1)\n```';
  const b = blocosDeCodigo(md);
  assert.equal(b.length, 2);
  assert.deepEqual([b[0].nome, b[0].lang], ['soma.py', 'python']);
  assert.match(b[0].codigo, /return a \+ b/);
  assert.equal(b[1].lang, 'js');
  assert.equal(b[1].nome, null);
});

test('tamanhoDaImagem lê PNG e JPEG', () => {
  const png = Buffer.alloc(24);
  Buffer.from([0x89, 0x50, 0x4e, 0x47]).copy(png, 0);
  png.writeUInt32BE(1536, 16);
  png.writeUInt32BE(1024, 20);
  assert.deepEqual(tamanhoDaImagem(png), { w: 1536, h: 1024 });
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x04, 0xe6, 0x04, 0xe6, 0, 0, 0, 0, 0]);
  assert.deepEqual(tamanhoDaImagem(jpg), { w: 1254, h: 1254 });
});
