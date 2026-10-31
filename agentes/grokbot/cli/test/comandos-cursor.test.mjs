// a2a repo achar / a2a cursor ler|alterar (repositório pelo Cloud Cursor pela CLI, 31/10).
import test from 'node:test';
import assert from 'node:assert/strict';
import { contas, livres, textoDoPedido } from '../src/comandos-cursor.js';

test('contas: cursor-2 antes da cursor-1, só as que têm chave', () => {
  assert.deepEqual(contas({ CURSOR_API_KEY: 'a', CURSOR_API_KEY_SINTETICA: 'b' }).map((c) => c.rotulo), ['cursor-2', 'cursor-1']);
  assert.deepEqual(contas({}), []);
});

test('livres: só IDLE do repositório, máquinas nossas (VPS, Grok VM) antes da nuvem, qualquer endereço do repo', () => {
  const itens = [
    { id: 'n', status: 'IDLE', env: { type: 'cloud' }, repos: [{ url: 'https://github.com/gabrielsilva-sintetica/sintetica' }] },
    { id: 'o', status: 'RUNNING', env: { type: 'machine', name: 'vps-sintetica' }, repos: [{ url: 'github.com/gabrielsilva-sintetica/sintetica' }] },
    { id: 'g', status: 'IDLE', env: { type: 'machine', name: 'grok-vm-sintetica' }, repos: [{ url: 'github.com/gabrielsilva-sintetica/sintetica' }] },
    { id: 'f', status: 'IDLE', env: { type: 'machine', name: 'vps-frontend' }, repos: [{ url: 'github-front/gabrielsilva-sintetica/aprendizado-frontend' }] },
  ];
  assert.deepEqual(livres(itens, 'gabrielsilva-sintetica/sintetica').map((a) => a.id), ['g', 'n']);
  assert.deepEqual(livres(itens, 'gabrielsilva-sintetica/aprendizado-frontend').map((a) => a.id), ['f']);
});

test('textoDoPedido: ler é somente leitura no main atual; alterar cria a branch a partir do main e faz push', () => {
  assert.match(textoDoPedido('ler', 'x'), /git checkout --detach FETCH_HEAD[\s\S]*SOMENTE LEITURA/);
  assert.match(textoDoPedido('alterar', 'x', 'cursor/y'), /git checkout -B cursor\/y FETCH_HEAD[\s\S]*push/);
});
