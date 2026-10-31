import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listarKits, resolver } from '../bin/kits.mjs';

test('lista os kits desta pasta, as ferramentas e as peças do painel', () => {
  const k = listarKits();
  assert.ok(k['geracao-de-imagens'].scripts.includes('imagem_para_web.sh'));
  assert.ok(k.ferramentas.scripts.includes('auditoria-botoes-campos.py'));
  assert.ok(k.pecas.scripts.includes('baixar_link_compartilhado.py'));
  assert.ok(k.pecas.scripts.includes('loop_fechar.sh'));
  assert.equal(k.bin, undefined);
});

test('resolve com ou sem extensão e escolhe o interpretador', () => {
  assert.deepEqual(resolver('pecas/fonte_quadrada').comando.slice(0, 2), ['python', '-I']);
  assert.equal(resolver('pecas/loop_fechar').comando[0], 'bash');
  assert.equal(resolver('geracao-de-imagens/imagem_para_web.sh').comando[0], 'bash');
  assert.equal(resolver('ferramentas/capturar-telas').comando[0], 'node');
  assert.equal(resolver('nao/existe'), null);
});
